import { describe, expect, it } from 'vitest'
import { Client, credentialsFromCookies, parseSetCookies } from '../../src/client'
import { normalizeUrl } from '../../src/config'
import { EcampError, EXIT } from '../../src/errors'
import { parseEnvironmentJs } from '../../src/instance'
import { pickOne } from '../../src/resolve'
import { addMinutes, parseDate, parseDateTime, parseDuration, dayDate } from '../../src/time'
import { checkPlanSchedule, planShiftDays, validatePlan } from '../../src/plan'
import { parsePeriodSpec } from '../../src/commands/camp'
import { TOOLS } from '../../src/mcp'

const jwt = (claims: object) =>
  `${Buffer.from('{"alg":"none"}').toString('base64url')}.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.sig`

const info = { url: 'https://x.test', apiRoot: 'https://x.test/api', cookiePrefix: 'x_', printUrl: 'https://x.test/print' }

describe('time', () => {
  it('parses dates and times as floating camp time', () => {
    expect(parseDate('2026-7-3')).toBe('2026-07-03')
    expect(parseDate('3.7.2026')).toBe('2026-07-03')
    expect(parseDateTime('2026-07-03 9:15')).toBe('2026-07-03T09:15:00+00:00')
    expect(parseDateTime('2026-07-03T09:15:00+02:00')).toBe('2026-07-03T09:15:00+00:00')
    expect(() => parseDate('tomorrow')).toThrow(EcampError)
  })
  it('parses durations', () => {
    expect(parseDuration('90m')).toBe(90)
    expect(parseDuration('1h30')).toBe(90)
    expect(parseDuration('1:30')).toBe(90)
    expect(parseDuration('2h')).toBe(120)
    expect(parseDuration('45')).toBe(45)
  })
  it('does date arithmetic', () => {
    expect(addMinutes('2026-07-03T23:30:00+00:00', 60)).toBe('2026-07-04T00:30:00+00:00')
    expect(dayDate('2026-07-30', 3)).toBe('2026-08-01')
  })
})

describe('config + instance', () => {
  it('normalizes instance URLs', () => {
    expect(normalizeUrl('camp.pfadimh.ch')).toBe('https://camp.pfadimh.ch')
    expect(normalizeUrl('https://dev.ecamp3.ch/api/')).toBe('https://dev.ecamp3.ch')
  })
  it('reads environment.js', () => {
    const src = `window.environment = {\n  API_ROOT_URL: '/api',\n  COOKIE_PREFIX: 'ecamp_',\n  PRINT_URL: "/print",\n}`
    expect(parseEnvironmentJs(src, 'https://camp.pfadimh.ch')).toEqual({
      apiRoot: 'https://camp.pfadimh.ch/api',
      cookiePrefix: 'ecamp_',
      printUrl: 'https://camp.pfadimh.ch/print',
    })
  })
  it('parses camp period specs', () => {
    expect(parsePeriodSpec('2026-07-11..2026-07-18=Hauptlager')).toEqual({ start: '2026-07-11', end: '2026-07-18', description: 'Hauptlager' })
    expect(() => parsePeriodSpec('2026-07-18..2026-07-11')).toThrow(/ends before/)
  })
})

describe('resolve', () => {
  const items = [
    { id: 'aaaaaaaaaaaa', t: 'Sommerlager 2026' },
    { id: 'bbbbbbbbbbbb', t: 'Sommerlager 2025' },
    { id: 'cccccccccccc', t: 'Pfingstlager' },
  ]
  const pick = (r: string) => pickOne(r, items, 'camp', [(x) => x.t], (x) => x.t, (x) => x.id)
  it('prefers id, then exact, then case-insensitive, then substring', () => {
    expect(pick('cccccccccccc').t).toBe('Pfingstlager')
    expect(pick('pfingst').t).toBe('Pfingstlager')
    expect(pick('Sommerlager 2025').id).toBe('bbbbbbbbbbbb')
  })
  it('reports ambiguity with candidates and exit code 7', () => {
    try {
      pick('sommer')
      throw new Error('no throw')
    } catch (e) {
      expect(e).toBeInstanceOf(EcampError)
      expect((e as EcampError).code).toBe('ambiguous')
      expect((e as EcampError).exitCode).toBe(EXIT.CONFLICT)
      expect((e as EcampError).candidates).toHaveLength(2)
    }
  })
  it('reports not found with exit code 4', () => {
    expect(() => pick('Herbstlager')).toThrow(expect.objectContaining({ code: 'not_found' }))
  })
})

describe('client', () => {
  it('maps paths and IRIs', () => {
    const c = new Client({ profileName: 'x', info })
    expect(c.url('camps')).toBe('https://x.test/api/camps')
    expect(c.url('/api/camps/abc')).toBe('https://x.test/api/camps/abc')
    expect(c.iri('camps/abc')).toBe('/api/camps/abc')
    expect(c.iri('https://x.test/api/camps/abc')).toBe('/api/camps/abc')
  })

  it('joins split JWT cookies into credentials', () => {
    const token = jwt({ exp: 2000000000, user: '/api/users/u1', username: 'a@b.c' })
    const [h, p, s] = token.split('.')
    const headers = new Headers()
    headers.append('set-cookie', `x_jwt_hp=${h}.${p}; path=/`)
    headers.append('set-cookie', `x_jwt_s=${s}; path=/; httponly`)
    headers.append('set-cookie', `x_refresh_token=r1; path=/; httponly`)
    const cred = credentialsFromCookies(parseSetCookies(headers), 'x_', 'password')!
    expect(cred.token).toBe(token)
    expect(cred.refreshToken).toBe('r1')
    expect(cred.user).toBe('/api/users/u1')
  })

  it('refreshes once on 401 and retries', async () => {
    const old = jwt({ exp: 2000000000, user: '/api/users/u1' })
    const fresh = jwt({ exp: 2000000001, user: '/api/users/u1' })
    const [fh, fp, fs] = fresh.split('.')
    const calls: string[] = []
    const fetchImpl = (async (url: string, init: RequestInit) => {
      calls.push(`${init.method} ${url}`)
      if (String(url).endsWith('/token/refresh')) {
        const h = new Headers()
        h.append('set-cookie', `x_jwt_hp=${fh}.${fp}`)
        h.append('set-cookie', `x_jwt_s=${fs}`)
        h.append('set-cookie', `x_refresh_token=r2`)
        return new Response(null, { status: 204, headers: h })
      }
      const auth = (init.headers as Record<string, string>).Authorization
      if (auth === `Bearer ${old}`) return new Response('{}', { status: 401 })
      return new Response(JSON.stringify({ ok: 1 }), { status: 200 })
    }) as unknown as typeof fetch
    const c = new Client({ profileName: 'x', info, cred: { token: old, refreshToken: 'r1' }, persistCredentials: false, fetchImpl })
    expect(await c.get('camps')).toEqual({ ok: 1 })
    expect(calls).toEqual(['GET https://x.test/api/camps', 'POST https://x.test/api/token/refresh', 'GET https://x.test/api/camps'])
    expect(c.cred?.token).toBe(fresh)
    expect(c.cred?.refreshToken).toBe('r2')
  })

  it('maps API errors to stable codes', async () => {
    const fetchImpl = (async () =>
      new Response(JSON.stringify({ detail: 'bad', violations: [{ propertyPath: 'title', message: 'required' }] }), { status: 422 })) as unknown as typeof fetch
    const c = new Client({ profileName: 'x', info, cred: { token: jwt({ exp: 2000000000 }) }, fetchImpl })
    await expect(c.post('camps', {})).rejects.toMatchObject({ code: 'validation', exitCode: EXIT.VALIDATION, violations: [{ propertyPath: 'title', message: 'required' }] })
  })

  it('records writes instead of sending them in dry-run mode', async () => {
    const fetchImpl = (async () => {
      throw new Error('must not be called')
    }) as unknown as typeof fetch
    const c = new Client({ profileName: 'x', info, cred: { token: jwt({ exp: 2000000000 }) }, fetchImpl })
    c.dryRun = true
    const r = await c.post('activities', { title: 'A' })
    expect(r.id).toMatch(/^dryrun-/)
    await c.delete('activities/abc')
    expect(c.planned).toEqual([
      { method: 'POST', path: '/api/activities', body: { title: 'A' } },
      { method: 'DELETE', path: '/api/activities/abc' },
    ])
  })
})

describe('plan', () => {
  const periods = [{ id: 'p1', campId: 'c', description: 'Lager', start: '2026-07-11', end: '2026-07-14' }]
  it('validates structure', () => {
    expect(() => validatePlan({ activities: [{ title: 'x' }] })).toThrow(expect.objectContaining({ code: 'validation' }))
    expect(validatePlan({ activities: [{ title: 'x', category: 'LS' }] })).toBeTruthy()
  })
  it('checks every schedule entry before writing', () => {
    const plan = {
      periods: [{ start: '2026-07-11', end: '2026-07-14' }],
      activities: [
        { title: 'ok', category: 'LS', schedule: [{ day: 2, at: '14:00', duration: '2h' }, { start: '2026-07-14 20:00', end: '22:00' }] },
        { title: 'bad', category: 'LS', schedule: [{ start: '2026-08-01 10:00' }] },
      ],
    }
    expect(() => checkPlanSchedule(plan, { periods, planPeriods: plan.periods, shiftDays: 0 })).toThrow(/1 schedule entry does not fit/)
  })
  it('shifts plans to a new start date', () => {
    const plan = { periods: [{ start: '2025-07-12', end: '2025-07-19' }] }
    expect(planShiftDays(plan, '2026-07-11')).toBe(364)
    const shifted = { periods: plan.periods, activities: [{ title: 'a', category: 'LS', schedule: [{ start: '2025-07-13 10:00' }] }] }
    const target = [{ id: 'p', campId: 'c', description: null, start: '2026-07-11', end: '2026-07-18' }]
    expect(() => checkPlanSchedule(shifted, { periods: target, planPeriods: plan.periods, shiftDays: 364 })).not.toThrow()
  })
})

describe('mcp', () => {
  it('exposes tools with schemas that build CLI args', () => {
    const names = TOOLS.map((t) => t.name)
    expect(names).toContain('ecamp_describe')
    expect(names).toContain('ecamp_import_plan')
    for (const t of TOOLS) expect(t.inputSchema.type).toBe('object')
    const create = TOOLS.find((t) => t.name === 'ecamp_activity_create')!
    expect(create.args({ title: 'Postenlauf', category: 'LS', at: '2 14:00', responsibles: ['me', 'AB'], dryRun: true })).toEqual([
      'activity', 'create', 'Postenlauf', '--category', 'LS', '--at', '2 14:00', '--responsible', 'me', '--responsible', 'AB', '--dry-run',
    ])
  })
})

describe('qa regressions', () => {
  it('rejects impossible calendar dates', () => {
    expect(() => parseDate('31.02.2037')).toThrow(/not a calendar date/)
    expect(() => parseDate('2037-13-01')).toThrow(/not a calendar date/)
    expect(parseDate('29.2.2028')).toBe('2028-02-29')
  })
  it('pluralizes kinds', async () => {
    const { plural } = await import('../../src/resolve')
    expect(plural('activity')).toBe('activities')
    expect(plural('camp')).toBe('camps')
    expect(plural('day')).toBe('days')
  })
  it('limits not-found candidates to the closest few', () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ id: String(i).padStart(12, '0'), t: i === 17 ? 'Postenlauf Wald' : `Block ${i}` }))
    try {
      pickOne('Postenlauf See', items, 'activity', [(x) => x.t], (x) => x.t, (x) => x.id)
    } catch (e) {
      const c = (e as EcampError).candidates!
      expect(c).toHaveLength(8)
      expect(c[0].label).toBe('Postenlauf Wald')
    }
  })
})
