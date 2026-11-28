/**
 * End-to-end test of the built CLI (dist/ecamp.mjs) against the public eCamp test instance dev.ecamp3.ch
 * with its public demo account. It only touches camps it creates itself (title prefix "ecamp-cli-it-")
 * and deletes them at the end. Run: npm run build && npm run test:integration
 * Override with ECAMP_IT_URL / ECAMP_IT_EMAIL / ECAMP_IT_PASSWORD (e.g. a local docker eCamp).
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const URL_ = process.env.ECAMP_IT_URL ?? 'https://dev.ecamp3.ch'
const EMAIL = process.env.ECAMP_IT_EMAIL ?? 'test@example.com'
const PASSWORD = process.env.ECAMP_IT_PASSWORD ?? 'test'
const BIN = join(__dirname, '../../dist/ecamp.mjs')
const dir = mkdtempSync(join(tmpdir(), 'ecamp-it-'))
const env = { ...process.env, ECAMP_CONFIG_DIR: dir, ECAMP_URL: URL_, NO_COLOR: '1', ECAMP_NO_MAIN: '' }
const title = `ecamp-cli-it-${Date.now()}`

function run(args: string[], input?: string) {
  const r = spawnSync('node', [BIN, ...args], { env, input, encoding: 'utf8', timeout: 180_000 })
  return { code: r.status ?? 1, out: r.stdout, err: r.stderr }
}
function json(args: string[]) {
  const r = run([...args, '--json'])
  if (r.code !== 0) throw new Error(`ecamp ${args.join(' ')} -> ${r.code}\n${r.err}`)
  return JSON.parse(r.out)
}

let campId = ''

describe(`ecamp CLI against ${URL_}`, { timeout: 600_000 }, () => {
  beforeAll(() => {
    const r = run(['login', '--email', EMAIL, '--password-stdin', '--json'], PASSWORD + '\n')
    if (r.code !== 0) throw new Error(`login failed: ${r.err}`)
    // remove leftovers of earlier aborted runs (only our own test camps)
    for (const c of json(['camp', 'list'])) {
      if (String(c.title).startsWith('ecamp-cli-it-') && Date.now() - Number(String(c.title).split('-').pop()) > 3600_000) {
        run(['camp', 'delete', c.id, '--yes'])
      }
    }
  })

  afterAll(() => {
    if (campId) run(['camp', 'delete', campId, '--yes'])
    rmSync(dir, { recursive: true, force: true })
  })

  it('whoami', () => {
    expect(json(['whoami']).email).toBe(EMAIL)
  })

  it('creates a camp (dry-run first)', () => {
    const dry = json(['camp', 'create', title, '-p', '2037-07-11..2037-07-14=Hauptlager', '--short-title', 'it', '--dry-run'])
    expect(dry.dryRun).toBe(true)
    expect(dry.requests[0].method).toBe('POST')
    const c = json(['camp', 'create', title, '-p', '2037-07-11..2037-07-14=Hauptlager', '--short-title', 'it'])
    campId = c.id
    expect(c.title).toBe(title)
  })

  it('creates categories, activities and schedule', () => {
    json(['category', 'create', 'LS', 'Lagersport', '-c', campId, '--content-type', 'Storyboard', '--content-type', 'SafetyConsiderations', '--content-type', 'Material'])
    const again = json(['category', 'create', 'LS', 'Lagersport', '-c', campId]) // idempotent
    expect(again.short).toBe('LS')
    const a = json(['activity', 'create', 'Postenlauf', '-c', campId, '--category', 'LS', '--at', '2 14:00', '--duration', '2h', '-l', 'Wald', '-r', 'me'])
    expect(a.scheduleEntries[0].start).toBe('2037-07-12T14:00:00+00:00')
    expect(a.scheduleEntries[0].end).toBe('2037-07-12T16:00:00+00:00')
    json(['schedule', 'add', a.id, '-c', campId, '--at', '2037-07-13 09:00'])
    const day2 = json(['schedule', 'list', '-c', campId, '--day', '2'])
    expect(day2.map((e: { title: string }) => e.title)).toEqual(['Postenlauf'])
    const moved = json(['schedule', 'move', day2[0].id, '-c', campId, '--at', '2 15:00'])
    expect(moved.end).toBe('2037-07-12T17:00:00+00:00')
  })

  it('edits content', () => {
    json(['content', 'set', 'Postenlauf', 'SafetyConsiderations', '-c', campId, '--text', 'Gruppen nie allein.\n\n- Erste Hilfe'])
    json(['content', 'set', 'Postenlauf', 'Storyboard', '-c', campId, '--json-value', JSON.stringify([{ time: "0'", text: 'Einstieg' }, { time: "20'", text: 'Posten' }])])
    json(['content', 'set', 'Postenlauf', 'Material', '-c', campId, '--json-value', JSON.stringify([{ article: 'Seil', quantity: 2, unit: 'Stk', list: 'Baumarkt' }])])
    const show = json(['activity', 'show', 'Postenlauf', '-c', campId])
    const byType = Object.fromEntries(show.content.map((c: { type: string; text: string }) => [c.type, c.text]))
    expect(byType.SafetyConsiderations).toBe('Gruppen nie allein.\n\n- Erste Hilfe')
    expect(byType.Storyboard).toContain('Einstieg')
    expect(byType.Material).toBe('2 Stk Seil')
  })

  it('exports csv, ical and a plan that re-imports with no changes', () => {
    const csv = run(['export', 'csv', '-c', campId])
    expect(csv.out.split('\n')[1]).toContain('Postenlauf')
    const ics = run(['export', 'ical', '-c', campId])
    expect(ics.out).toContain('BEGIN:VEVENT')
    const planFile = join(dir, 'plan.yaml')
    run(['export', 'plan', '-c', campId, '-o', planFile])
    expect(readFileSync(planFile, 'utf8')).toContain('Postenlauf')
    const rep = json(['import', planFile, '-c', campId])
    expect(rep.created).toEqual({})
    expect(rep.updated).toEqual({})
  })

  it('imports a new plan idempotently', () => {
    const plan = {
      activities: [
        { title: 'Morgensport', category: 'LS', schedule: [{ day: 2, at: '07:30', duration: '30m' }, { day: 3, at: '07:30', duration: '30m' }], content: { Storyboard: [{ time: "0'", text: 'Aufwärmen' }] } },
      ],
    }
    const f = join(dir, 'p.json')
    writeFileSync(f, JSON.stringify(plan))
    const dry = json(['import', f, '-c', campId, '--dry-run'])
    expect(dry.dryRun).toBe(true)
    expect(dry.created.activities).toBe(1)
    const r1 = json(['import', f, '-c', campId])
    expect(r1.created.activities).toBe(1)
    expect(r1.created.scheduleEntries).toBe(2)
    const r2 = json(['import', f, '-c', campId])
    expect(r2.created).toEqual({})
    expect(r2.updated).toEqual({})
    // moved outside the plan -> re-import warns about the entry that is not in the plan
    const entry = json(['schedule', 'list', '-c', campId, '--day', '3']).find((e: { title: string }) => e.title === 'Morgensport')
    json(['schedule', 'move', entry.id, '-c', campId, '--at', '3 08:00'])
    const r3 = json(['import', f, '-c', campId])
    expect(r3.created.scheduleEntries).toBe(1)
    expect(r3.warnings.join(' ')).toMatch(/not in the plan/)
    const r4 = json(['import', f, '-c', campId, '--prune-schedule'])
    expect(r4.deleted.scheduleEntries).toBe(1)
  })

  it('rejects bad input with usage errors', () => {
    expect(run(['content', 'set', 'Postenlauf', 'Storyboard', '-c', campId, '--json-value', '{bad']).code).toBe(2)
    expect(run(['camp', 'create', 'x', '-p', '31.02.2037..05.03.2037', '--dry-run']).code).toBe(2)
  })

  it('describes the camp compactly', () => {
    const r = run(['camp', 'describe', campId, '--content'])
    expect(r.code).toBe(0)
    expect(r.out).toContain('Postenlauf')
    expect(r.out).toContain('Morgensport')
  })

  it('refuses destructive actions without --yes and returns exit 10', () => {
    const r = run(['activity', 'delete', 'Postenlauf', '-c', campId])
    expect(r.code).toBe(10)
  })

  it('reports machine-readable errors', () => {
    const r = run(['activity', 'show', 'does-not-exist', '-c', campId, '--json'])
    expect(r.code).toBe(4)
    expect(JSON.parse(r.err).error.code).toBe('not_found')
  })
})

