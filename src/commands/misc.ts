/** import, api (raw requests), schema (live OpenAPI lookup), completion. */
import { Command } from 'commander'
import { readFileSync } from 'node:fs'
import { parse as yamlParse } from 'yaml'
import { getClient } from '../context.js'
import { EcampError } from '../errors.js'
import { toCamp } from '../model.js'
import { out, printJson, printList, printResult, info } from '../output.js'
import { confirm } from '../prompt.js'
import { campLabel, resolveCamp } from '../resolve.js'
import { action, campOption, examples, parseJsonArg } from '../cmd.js'
import { checkPlanSchedule, importPlan, planShiftDays, validatePlan, type Plan } from '../plan.js'
import { parseDate } from '../time.js'

export function readStructured(file: string): unknown {
  let text: string
  try {
    text = file === '-' ? readFileSync(0, 'utf8') : readFileSync(file, 'utf8')
  } catch (e) {
    throw new EcampError('usage', `Cannot read ${file}: ${(e as Error).message}`)
  }
  try {
    return /\.json$/i.test(file) ? JSON.parse(text) : yamlParse(text) // YAML is a superset of JSON
  } catch (e) {
    throw new EcampError('validation', `Cannot parse ${file}: ${(e as Error).message}`)
  }
}

export function registerMisc(program: Command) {
  examples(
    program
      .command('import <file>')
      .description('Apply a plan file (YAML/JSON) to a camp: categories, activities, schedule, content, materials. Idempotent')
      .addOption(campOption())
      .option('--create', 'create a new camp from the plan\'s camp + periods instead of using --camp')
      .option('--title <s>', 'with --create: title of the new camp (default: plan camp.title)')
      .option('--shift-to <date>', 'move all plan dates so the first plan period starts on this date')
      .option('--prune-schedule', 'delete schedule entries of planned activities that are not in the plan')
      .option('--prune-activities', 'delete activities of the camp that are not in the plan (asks; --yes)')
      .option('--no-content', 'ignore activity content')
      .addHelpText(
        'after',
        `
Plan format (YAML or JSON; full reference: docs/plan-format.md in the repo):
  categories:     [{short, name, color?, numberingStyle?, contentTypes?: [Storyboard, ...]}]   created if missing
  progressLabels: [title, ...]      materialLists: [name, ...]
  activities:
    - title, category (short or name; must exist in the camp or under categories:)
      location?, progress?, responsibles?: [name | e-mail | Kürzel | me]
      schedule: [{start: "YYYY-MM-DD HH:MM", end: "HH:MM"} | {day: N, at: "HH:MM", duration: 90m, period?: N}]
      content?: {Storycontext: text, SafetyConsiderations: text, Notes: text,
                 Storyboard: [{time, text, responsible}], Material: [{article, quantity, unit, list}],
                 <multi-select type>: [optionKey, ...]}
  dayResponsibles: [{day: N | date: YYYY-MM-DD, who: [...]}]
Matching: activities by title, schedule entries by start time. Moved an entry in the web app or with
"schedule move"? Update the plan too, or the old time is added again (use --prune-schedule to sync exactly).`,
      )
      .action(
        action(async ([file], o, g) => {
          const plan: Plan = validatePlan(readStructured(file as string))
          const client = await getClient(g)
          let camp
          let created = false
          if (o.create) {
            const title = (o.title as string) ?? plan.camp?.title
            if (!title) throw new EcampError('usage', '--create needs a title (--title or camp.title in the plan)')
            if (!plan.periods?.length) throw new EcampError('validation', '--create needs periods in the plan')
            const shift = planShiftDays(plan, o.shiftTo as string | undefined)
            const sh = (d: string) => {
              const x = new Date(`${parseDate(d)}T00:00:00Z`)
              x.setUTCDate(x.getUTCDate() + shift)
              return x.toISOString().slice(0, 10)
            }
            // check the programme fits before creating anything
            const future = plan.periods.map((p, i) => ({ id: `p${i}`, campId: '', description: p.description ?? null, start: sh(String(p.start)), end: sh(String(p.end)) }))
            checkPlanSchedule(plan, { periods: future, planPeriods: plan.periods, shiftDays: shift })
            const { title: _t, ...campFields } = plan.camp ?? {}
            void _t
            const allowed = ['shortTitle', 'motto', 'addressName', 'addressStreet', 'addressZipcode', 'addressCity', 'organizer', 'kind', 'coachName', 'courseNumber', 'courseKind', 'trainingAdvisorName']
            const res = await client.post('camps', {
              title,
              printYSLogoOnPicasso: false,
              ...Object.fromEntries(Object.entries(campFields).filter(([k]) => allowed.includes(k))),
              periods: plan.periods.map((p) => ({ description: p.description ?? 'Lager', start: sh(String(p.start)), end: sh(String(p.end)) })),
            })
            camp = toCamp(res)
            created = true
            info(`${client.dryRun ? 'Would create' : 'Created'} camp ${camp.title} (${camp.id})`)
          } else {
            camp = await resolveCamp(client, o.camp as string | undefined)
          }
          if (o.pruneActivities && !client.dryRun) await confirm(`Delete all activities of "${campLabel(camp)}" that are not in ${file}?`, g.yes)
          const report = await importPlan(
            client,
            camp,
            plan,
            {
              shiftTo: o.shiftTo as string | undefined,
              pruneSchedule: !!o.pruneSchedule,
              pruneActivities: !!o.pruneActivities,
              noContent: o.content === false,
            },
            created,
          )
          const result = { ...report, ...(client.dryRun && { dryRun: true, requests: client.planned }) }
          if (out.json) return printJson(result)
          const fmt = (r: Record<string, number>) => Object.entries(r).map(([k, v]) => `${v} ${k}`).join(', ') || '-'
          process.stdout.write(
            `${client.dryRun ? 'DRY RUN ' : ''}${campLabel(camp)} (${camp.id})\n` +
              `  created:   ${fmt(report.created)}\n  updated:   ${fmt(report.updated)}\n  deleted:   ${fmt(report.deleted)}\n  unchanged: ${fmt(report.unchanged)}\n`,
          )
          for (const w of report.warnings) process.stdout.write(`  warning: ${w}\n`)
          if (client.dryRun) process.stdout.write(`  ${client.planned.length} write request(s) would be sent (add --json to see them)\n`)
        }),
      ),
    [
      'ecamp import programm.yaml -c "SoLa 26" --dry-run',
      'ecamp import programm.yaml -c "SoLa 26"',
      'ecamp export plan -c "SoLa 25" -o sola25.yaml && ecamp import sola25.yaml --create --title "SoLa 26" --shift-to 2026-07-11',
    ],
  )

  const api = program.command('api').description('Raw API access (HAL JSON) for everything the commands do not cover')
  const raw = (method: string) =>
    action(async ([path], o, g) => {
      const client = await getClient(g, { requireAuth: !o.anonymous })
      let body: unknown
      if (o.data !== undefined) body = String(o.data).startsWith('@') ? readStructured(String(o.data).slice(1)) : parseJsonArg(String(o.data), '--data')
      if (method === 'DELETE' && !client.dryRun) await confirm(`DELETE ${path}?`, g.yes)
      const query: Record<string, string[]> = {}
      for (const q of (o.query as string[]) ?? []) {
        const i = q.indexOf('=')
        if (i < 1) throw new EcampError('usage', `--query needs key=value, got "${q}"`)
        ;(query[q.slice(0, i)] ??= []).push(q.slice(i + 1))
      }
      const res = await client.request(method, path as string, { body, query, auth: !o.anonymous })
      if (client.dryRun) return printJson({ dryRun: true, requests: client.planned })
      if (res === undefined) return printResult(`${method} ${path}: done`, { ok: true })
      printJson(res)
    })
  const withOpts = (c: Command, hasBody: boolean) => {
    c.option('-q, --query <key=value>', 'query parameter (repeatable)', (v: string, p: string[] = []) => [...p, v])
    c.option('--anonymous', 'send without token')
    if (hasBody) c.option('-d, --data <json|@file>', 'request body (JSON, or @file.json / @file.yaml)')
    return c
  }
  examples(withOpts(api.command('get <path>').description('GET a path or IRI'), false).action(raw('GET')), [
    'ecamp api get camps/1a2b3c4d5e6f',
    'ecamp api get schedule_entries -q period=/api/periods/1a2b3c4d5e6f',
    'ecamp api get / --anonymous   # entry point with all collections',
  ])
  withOpts(api.command('post <path>').description('POST (create)'), true).action(raw('POST'))
  withOpts(api.command('patch <path>').description('PATCH (merge-patch update)'), true).action(raw('PATCH'))
  withOpts(api.command('delete <path>').description('DELETE (asks; --yes)'), false).action(raw('DELETE'))

  examples(
    program
      .command('schema [resource]')
      .description('Show the fields the instance accepts for a resource (from its live OpenAPI spec)')
      .option('--raw', 'print the matching OpenAPI schemas as JSON')
      .action(
        action(async ([resource], o, g) => {
          const client = await getClient(g, { requireAuth: false })
          const spec = (await client.request('GET', 'docs.jsonopenapi', { auth: false, accept: 'application/vnd.openapi+json' })) as {
            paths: Record<string, Record<string, unknown>>
            components: { schemas: Record<string, { properties?: Record<string, { type?: unknown; description?: string; enum?: unknown[]; example?: unknown }>; required?: string[] }> }
          }
          if (!resource) {
            const rows = Object.entries(spec.paths)
              .filter(([p]) => !p.includes('{'))
              .map(([p, ops]) => ({ path: p, methods: Object.keys(ops).filter((m) => ['get', 'post'].includes(m)).map((m) => m.toUpperCase()) }))
            return printList(rows, [
              { key: 'path', header: 'COLLECTION' },
              { key: 'methods', header: 'METHODS' },
            ], { idKey: 'path' })
          }
          const want = String(resource).toLowerCase().replace(/[_\s-]/g, '')
          const names = Object.keys(spec.components.schemas).filter((n) => {
            const base = n.split(/[-.]/)[0].toLowerCase()
            return (base === want || base + 's' === want || base.replace(/y$/, 'ies') === want) && !n.includes('jsonhal') && !n.includes('jsonld')
          })
          if (!names.length) throw new EcampError('not_found', `No schema for "${resource}"`, { hint: 'Run ecamp schema without arguments to list collections' })
          if (o.raw) return printJson(Object.fromEntries(names.map((n) => [n, spec.components.schemas[n]])))
          const read = names.find((n) => /-read$/.test(n)) ?? names.find((n) => n.includes('read')) ?? names[0]
          const create = names.find((n) => /write_create(_|$)/.test(n) && !n.includes('jsonMergePatch')) ?? names.find((n) => n.includes('write_create'))
          const update = names.find((n) => /write(_update)?(_validation[^]*)?\.jsonMergePatch$/.test(n) && !n.includes('create'))
          const props = new Map<string, { type: string; description: string; create: string; update: boolean; enum?: unknown[] }>()
          const add = (schema: string | undefined, mode: 'read' | 'create' | 'update') => {
            if (!schema) return
            const s = spec.components.schemas[schema]
            for (const [k, v] of Object.entries(s.properties ?? {})) {
              const p = props.get(k) ?? { type: '', description: '', create: '', update: false }
              p.type ||= Array.isArray(v.type) ? (v.type as string[]).join('|') : String(v.type ?? (JSON.stringify(v).includes('$ref') || JSON.stringify(v).includes('iri') ? 'iri' : ''))
              p.description ||= (v.description ?? '').replace(/\s+/g, ' ').trim()
              if (v.enum) p.enum = v.enum
              if (mode === 'create') p.create = s.required?.includes(k) ? 'required' : 'optional'
              if (mode === 'update') p.update = true
              props.set(k, p)
            }
          }
          add(read, 'read')
          add(create, 'create')
          add(update, 'update')
          const rows = [...props.entries()].map(([field, p]) => ({ field, ...p }))
          printList(rows, [
            { key: 'field', header: 'FIELD' },
            { key: 'type', header: 'TYPE' },
            { key: 'create', header: 'CREATE' },
            { key: 'update', header: 'UPDATE', get: (r) => (r.update ? 'yes' : '') },
            { key: 'description', header: 'DESCRIPTION', width: 70 },
          ], { idKey: 'field' })
        }),
      ),
    ['ecamp schema activity', 'ecamp schema camp --json', 'ecamp schema   # all collections'],
  )
}
