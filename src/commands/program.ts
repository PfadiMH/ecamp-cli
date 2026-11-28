/** Periods, days, categories, activities and schedule entries (Lagerabschnitte, Tage, Blockkategorien, Blöcke, Programm). */
import { Command } from 'commander'
import type { Client } from '../client.js'
import { idFromIri } from '../client.js'
import { getClient } from '../context.js'
import { EcampError } from '../errors.js'
import {
  toActivity,
  toCategory,
  toContentNode,
  toPeriod,
  toScheduleEntry,
  type Activity,
  type Camp,
  type Period,
  type ScheduleEntry,
} from '../model.js'
import { printList, printObject, printResult, out, printJson } from '../output.js'
import { confirm } from '../prompt.js'
import {
  activityLabel,
  campIri,
  listActivities,
  listCategories,
  listCollaborators,
  listDays,
  listPeriods,
  periodLabel,
  resolveActivity,
  resolveCamp,
  resolveCategory,
  resolveCollaborator,
  resolveDay,
  resolvePeriod,
  resolveProgressLabel,
  listProgressLabels,
} from '../resolve.js'
import { action, campOption, collect, examples, reportDryRun } from '../cmd.js'
import { addMinutes, fmtDateTime, fmtTime, minutesBetween, parseClock, parseDate, parseDateTime, parseDuration } from '../time.js'
import { weekday, contentNodeText } from '../describe.js'

async function ctx(g: Parameters<typeof getClient>[0], o: Record<string, unknown>) {
  const client = await getClient(g)
  const camp = await resolveCamp(client, o.camp as string | undefined)
  return { client, camp }
}

/**
 * When does something happen? Accepts
 *   "2026-07-12 14:00"   date + time
 *   "3 14:00"            day number (of --period or the only period) + time
 *   "14:00" with --day   time on the given day
 */
export async function parseWhen(
  client: Client,
  camp: Camp,
  spec: string,
  opts: { day?: string; period?: string } = {},
): Promise<{ start: string; period: Period }> {
  const s = spec.trim()
  let m = s.match(/^(\d{1,3})\s+(\d{1,2}(?::\d{2})?)$/)
  if (m) {
    const { day, period } = await resolveDay(client, camp, m[1], opts.period)
    return { start: `${day.date}T${parseClock(m[2])}:00+00:00`, period }
  }
  m = s.match(/^(\d{1,2}(?::\d{2})?)$/)
  if (m) {
    if (!opts.day) throw new EcampError('usage', `"${spec}" has no day: use "DATE HH:MM", "DAYNUMBER HH:MM" or pass --day`)
    const { day, period } = await resolveDay(client, camp, opts.day, opts.period)
    return { start: `${day.date}T${parseClock(m[1])}:00+00:00`, period }
  }
  const start = parseDateTime(s)
  const date = start.slice(0, 10)
  const periods = opts.period ? [await resolvePeriod(client, camp, opts.period)] : await listPeriods(client, camp)
  const period = periods.find((p) => date >= p.start && date <= p.end)
  if (!period) {
    throw new EcampError('validation', `${date} is not inside any period of this camp`, {
      candidates: periods.map((p) => ({ id: p.id, label: periodLabel(p) })),
    })
  }
  return { start, period }
}

function endFrom(start: string, o: Record<string, unknown>, fallbackMinutes = 60): string {
  if (o.end) {
    const e = String(o.end)
    if (/^\d{1,2}(:\d{2})?$/.test(e)) return `${start.slice(0, 10)}T${parseClock(e)}:00+00:00`
    return parseDateTime(e)
  }
  return addMinutes(start, o.duration ? parseDuration(String(o.duration)) : fallbackMinutes)
}

export function registerProgram(program: Command) {
  registerPeriods(program)
  registerCategories(program)
  registerActivities(program)
  registerSchedule(program)
}

function registerPeriods(program: Command) {
  const period = program.command('period').alias('periods').description('Lagerabschnitte (periods) and their days')

  period
    .command('list')
    .alias('ls')
    .description('List periods')
    .addOption(campOption())
    .action(
      action(async (_a, o, g) => {
        const { client, camp } = await ctx(g, o)
        const ps = await listPeriods(client, camp)
        printList(ps, [
          { key: 'id', header: 'ID' },
          { key: 'description', header: 'DESCRIPTION' },
          { key: 'start', header: 'START' },
          { key: 'end', header: 'END' },
        ])
      }),
    )

  examples(
    period
      .command('add <start..end>')
      .description('Add a period, e.g. a Vorweekend')
      .addOption(campOption())
      .option('-d, --description <s>', 'Beschreibung', 'Lager')
      .action(
        action(async ([range], o, g) => {
          const { client, camp } = await ctx(g, o)
          const [a, b] = String(range).split('..')
          if (!b) throw new EcampError('usage', 'Use START..END, e.g. 2026-07-11..2026-07-18')
          const res = await client.post('periods', {
            camp: campIri(client, camp),
            description: o.description,
            start: parseDate(a),
            end: parseDate(b),
            moveScheduleEntries: true,
          })
          if (reportDryRun(client)) return
          const p = toPeriod(res)
          printResult(`Added period ${periodLabel(p)} (${p.id})`, p as unknown as Record<string, unknown>)
        }),
      ),
    ['ecamp period add 2026-05-30..2026-05-31 -d Vorweekend'],
  )

  examples(
    period
      .command('update <period>')
      .description('Change description or dates. Moving the start moves the programme along (unless --keep-schedule)')
      .addOption(campOption())
      .option('-d, --description <s>', 'Beschreibung')
      .option('--start <date>', 'new start date')
      .option('--end <date>', 'new end date')
      .option('--keep-schedule', 'keep schedule entries at their dates instead of moving them with the start')
      .action(
        action(async ([ref], o, g) => {
          const { client, camp } = await ctx(g, o)
          const p = await resolvePeriod(client, camp, ref as string)
          const body: Record<string, unknown> = { moveScheduleEntries: !o.keepSchedule }
          if (o.description !== undefined) body.description = o.description
          if (o.start) body.start = parseDate(o.start as string)
          if (o.end) body.end = parseDate(o.end as string)
          const res = await client.patch(`periods/${p.id}`, body)
          if (reportDryRun(client)) return
          const np = toPeriod(res)
          printResult(`Updated period ${periodLabel(np)}`, np as unknown as Record<string, unknown>)
        }),
      ),
    ['ecamp period update 1 --start 2026-07-12 --end 2026-07-19   # shift the whole camp by a day'],
  )

  period
    .command('delete <period>')
    .alias('rm')
    .description('Delete a period and its schedule entries')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const p = await resolvePeriod(client, camp, ref as string)
        if (!client.dryRun) await confirm(`Delete period ${periodLabel(p)} and its schedule?`, g.yes)
        await client.delete(`periods/${p.id}`)
        if (reportDryRun(client)) return
        printResult(`Deleted period ${periodLabel(p)}`, { ok: true, deleted: p.id })
      }),
    )

  const day = program.command('day').alias('days').description('Lagertage and Tagesverantwortliche (day responsibles)')
  day
    .command('list')
    .alias('ls')
    .description('List days of all periods (or --period)')
    .addOption(campOption())
    .option('-p, --period <period>', 'only this period')
    .action(
      action(async (_a, o, g) => {
        const { client, camp } = await ctx(g, o)
        const periods = o.period ? [await resolvePeriod(client, camp, o.period as string)] : await listPeriods(client, camp)
        const cols = await listCollaborators(client, camp)
        const name = (id: string) => {
          const c = cols.find((x) => x.id === id)
          return c?.abbreviation || c?.name || id
        }
        const rows = []
        for (const p of periods) {
          for (const d of await listDays(client, p)) {
            rows.push({ ...d, weekday: weekday(d.date), period: p.description, responsibleNames: d.responsibles.map(name) })
          }
        }
        printList(rows, [
          { key: 'id', header: 'ID' },
          { key: 'period', header: 'PERIOD' },
          { key: 'number', header: 'DAY' },
          { key: 'weekday', header: '' },
          { key: 'date', header: 'DATE' },
          { key: 'responsibleNames', header: 'RESPONSIBLE' },
        ])
      }),
    )

  examples(
    day
      .command('assign <day> <collaborator...>')
      .description('Add Tagesverantwortliche (day = number, date or id; collaborator = name, e-mail, Kürzel or "me")')
      .addOption(campOption())
      .option('-p, --period <period>', 'period for day numbers')
      .action(
        action(async ([dayRef, refs], o, g) => {
          const { client, camp } = await ctx(g, o)
          const { day: d } = await resolveDay(client, camp, dayRef as string, o.period as string | undefined)
          const cols = await listCollaborators(client, camp)
          const added: string[] = []
          for (const r of refs as string[]) {
            const c = await resolveCollaborator(client, camp, r, cols)
            if (d.responsibles.includes(c.id)) continue // idempotent
            await client.post('day_responsibles', { day: client.iri(`days/${d.id}`), campCollaboration: client.iri(`camp_collaborations/${c.id}`) })
            added.push(c.id)
          }
          if (reportDryRun(client)) return
          printResult(`Day ${d.number} (${d.date}): ${added.length} responsible(s) added`, { ok: true, dayId: d.id, added })
        }),
      ),
    ['ecamp day assign 2 me "Bruce Wayne"', 'ecamp day assign 2026-07-12 AB'],
  )

  day
    .command('unassign <day> <collaborator...>')
    .description('Remove Tagesverantwortliche')
    .addOption(campOption())
    .option('-p, --period <period>', 'period for day numbers')
    .action(
      action(async ([dayRef, refs], o, g) => {
        const { client, camp } = await ctx(g, o)
        const { day: d } = await resolveDay(client, camp, dayRef as string, o.period as string | undefined)
        const cols = await listCollaborators(client, camp)
        const drs = await client.list(`days/${d.id}/day_responsibles`)
        const removed: string[] = []
        for (const r of refs as string[]) {
          const c = await resolveCollaborator(client, camp, r, cols)
          const dr = drs.find((x) => idFromIri((x._links?.campCollaboration as { href: string })?.href) === c.id)
          if (!dr) continue
          await client.delete(`day_responsibles/${dr.id}`)
          removed.push(c.id)
        }
        if (reportDryRun(client)) return
        printResult(`Day ${d.number}: ${removed.length} responsible(s) removed`, { ok: true, dayId: d.id, removed })
      }),
    )
}

function registerCategories(program: Command) {
  const cat = program.command('category').alias('categories').description('Blockkategorien (LS, LA, LP, ES, ...)')
  cat
    .command('list')
    .alias('ls')
    .addOption(campOption())
    .description('List categories')
    .action(
      action(async (_a, o, g) => {
        const { client, camp } = await ctx(g, o)
        printList(await listCategories(client, camp), [
          { key: 'id', header: 'ID' },
          { key: 'short', header: 'SHORT' },
          { key: 'name', header: 'NAME' },
          { key: 'color', header: 'COLOR' },
          { key: 'numberingStyle', header: 'NUM' },
          { key: 'preferredContentTypes', header: 'CONTENT TYPES' },
        ])
      }),
    )

  const contentTypeOpt = (c: Command) =>
    c.option('--content-type <name>', 'preferred content type (repeatable): Storyboard, Storycontext, SafetyConsiderations, Material, Notes, LAThematicArea, ...', collect)

  examples(
    contentTypeOpt(
      cat
        .command('create <short> <name>')
        .description('Create a category')
        .addOption(campOption())
        .option('--color <hex>', 'colour', '#4DBB52')
        .option('--numbering <style>', 'numbering style: 1, a, A, i, I', '1')
        .option('--copy-from <category>', 'copy content template from a category (id) of any camp'),
    ).action(
      action(async ([short, name], o, g) => {
        const { client, camp } = await ctx(g, o)
        const existing = (await listCategories(client, camp)).find((c) => c.short === short)
        if (existing) return printResult(`Category ${short} already exists`, existing as unknown as Record<string, unknown>)
        const types = await contentTypeIris(client, (o.contentType as string[]) ?? [])
        const res = await client.post('categories', {
          camp: campIri(client, camp),
          short,
          name,
          color: o.color,
          numberingStyle: o.numbering,
          preferredContentTypes: types,
          ...(o.copyFrom ? { copyCategorySource: client.iri(`categories/${idFromIri(o.copyFrom as string)}`) } : {}),
        })
        if (reportDryRun(client)) return
        const c = toCategory(res)
        printResult(`Created category ${c.short} ${c.name}`, c as unknown as Record<string, unknown>)
      }),
    ),
    ['ecamp category create LP Lagerprogramm --color "#4DBB52" --content-type Storyboard --content-type SafetyConsiderations'],
  )

  contentTypeOpt(
    cat
      .command('update <category>')
      .description('Update a category')
      .addOption(campOption())
      .option('--short <s>', 'Kürzel')
      .option('--name <s>', 'Name')
      .option('--color <hex>', 'colour')
      .option('--numbering <style>', 'numbering style'),
  ).action(
    action(async ([ref], o, g) => {
      const { client, camp } = await ctx(g, o)
      const c = await resolveCategory(client, camp, ref as string)
      const body: Record<string, unknown> = {}
      for (const k of ['short', 'name', 'color'] as const) if (o[k] !== undefined) body[k] = o[k]
      if (o.numbering) body.numberingStyle = o.numbering
      if (o.contentType) body.preferredContentTypes = await contentTypeIris(client, o.contentType as string[])
      const res = await client.patch(`categories/${c.id}`, body)
      if (reportDryRun(client)) return
      const nc = toCategory(res)
      printResult(`Updated category ${nc.short}`, nc as unknown as Record<string, unknown>)
    }),
  )

  cat
    .command('delete <category>')
    .alias('rm')
    .description('Delete a category (only possible without activities)')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const c = await resolveCategory(client, camp, ref as string)
        if (!client.dryRun) await confirm(`Delete category ${c.short} ${c.name}?`, g.yes)
        await client.delete(`categories/${c.id}`)
        if (reportDryRun(client)) return
        printResult(`Deleted category ${c.short}`, { ok: true, deleted: c.id })
      }),
    )
}

export async function contentTypeIris(client: Client, names: string[]): Promise<string[]> {
  if (!names.length) return []
  const all = await client.list('content_types')
  return names.map((n) => {
    const hit = all.find((t) => String(t.name).toLowerCase() === n.toLowerCase() || t.id === n)
    if (!hit) {
      throw new EcampError('not_found', `Unknown content type "${n}"`, {
        candidates: all.map((t) => ({ id: String(t.id), label: String(t.name) })),
      })
    }
    return client.iri(`content_types/${hit.id}`)
  })
}

function entryRow(a: Activity, s: ScheduleEntry, catShort: string | undefined, names: string[]) {
  return {
    id: s.id,
    activityId: a.id,
    number: s.number,
    dayNumber: s.dayNumber,
    date: s.start.slice(0, 10),
    weekday: weekday(s.start.slice(0, 10)),
    start: s.start,
    end: s.end,
    category: catShort ?? null,
    title: a.title,
    location: a.location || null,
    responsibles: names,
    progressLabel: a.progressLabel,
  }
}

function registerActivities(program: Command) {
  const act = program.command('activity').alias('activities').alias('block').description('Blöcke / Aktivitäten')

  examples(
    act
      .command('list')
      .alias('ls')
      .description('List activities with their schedule')
      .addOption(campOption())
      .option('--category <category>', 'only this category')
      .action(
        action(async (_a, o, g) => {
          const { client, camp } = await ctx(g, o)
          let acts = await listActivities(client, camp)
          const cats = await listCategories(client, camp)
          if (o.category) {
            const c = await resolveCategory(client, camp, o.category as string, cats)
            acts = acts.filter((a) => a.categoryId === c.id)
          }
          const cols = await listCollaborators(client, camp)
          const rows = acts.map((a) => ({
            ...a,
            category: cats.find((c) => c.id === a.categoryId)?.short ?? null,
            responsibleNames: a.responsibles.map((id) => {
              const c = cols.find((x) => x.id === id)
              return c?.abbreviation || c?.name || id
            }),
          }))
          rows.sort((x, y) => (x.scheduleEntries[0]?.start ?? '9').localeCompare(y.scheduleEntries[0]?.start ?? '9'))
          printList(rows, [
            { key: 'id', header: 'ID' },
            { key: 'numbers', header: 'NR', get: (r) => r.scheduleEntries.map((s) => s.number).join(',') },
            { key: 'category', header: 'CAT' },
            { key: 'title', header: 'TITLE' },
            { key: 'when', header: 'WHEN', get: (r) => r.scheduleEntries.map((s) => fmtDateTime(s.start)).join(', ') },
            { key: 'responsibleNames', header: 'RESPONSIBLE' },
            { key: 'progressLabel', header: 'PROGRESS' },
          ])
        }),
      ),
    ['ecamp activity list --category LS', 'ecamp activity list --json | jq ".[] | {title, n: .scheduleEntries | length}"'],
  )

  examples(
    act
      .command('show <activity>')
      .description('Show an activity with schedule, responsibles and content (activity = id, number like 2.3, or title)')
      .addOption(campOption())
      .option('--raw', 'include raw content node data')
      .action(
        action(async ([ref], o, g) => {
          const { client, camp } = await ctx(g, o)
          const a = await resolveActivity(client, camp, ref as string)
          const [cats, cols, nodes, mats] = await Promise.all([
            listCategories(client, camp),
            listCollaborators(client, camp),
            a.rootContentNodeId ? client.list('content_nodes', { root: client.iri(`content_node/column_layouts/${a.rootContentNodeId}`) }) : Promise.resolve([]),
            client.list('material_items', { camp: campIri(client, camp) }),
          ])
          const { toMaterialItem } = await import('../model.js')
          const materials = mats.map(toMaterialItem)
          const contentNodes = nodes.map(toContentNode).sort((x, y) => (x.parentId ?? '').localeCompare(y.parentId ?? '') || x.position - y.position)
          const result = {
            ...a,
            category: cats.find((c) => c.id === a.categoryId)?.short ?? null,
            responsibleNames: a.responsibles.map((id) => cols.find((c) => c.id === id)?.name ?? id),
            content: contentNodes
              .filter((n) => !['column_layouts', 'responsive_layouts'].includes(n.kind))
              .map((n) => ({
                id: n.id,
                type: n.type,
                kind: n.kind,
                instanceName: n.instanceName,
                slot: n.slot,
                position: n.position,
                text: contentNodeText(n, materials),
                ...(o.raw || out.json ? { data: n.data } : {}),
                ...(n.kind === 'material_nodes' ? { materialItems: materials.filter((m) => m.materialNodeId === n.id) } : {}),
              })),
          }
          if (out.json) return printJson(result)
          printObject({
            id: a.id,
            title: a.title,
            category: result.category,
            location: a.location,
            progress: a.progressLabel,
            responsibles: result.responsibleNames.join(', '),
            schedule: a.scheduleEntries.map((s) => `${s.number} ${weekday(s.start.slice(0, 10))} ${fmtDateTime(s.start)}-${fmtTime(s.end)} [${s.id}]`).join('; '),
          })
          for (const c of result.content) {
            process.stdout.write(`\n— ${c.instanceName || c.type} [${c.kind}/${c.id}]\n`)
            process.stdout.write((c.text ? c.text : '(leer)') + '\n')
          }
        }),
      ),
    ['ecamp activity show 2.3', 'ecamp activity show "Geländespiel" --json'],
  )

  examples(
    act
      .command('create <title>')
      .description('Create an activity and schedule it (eCamp needs at least one schedule entry)')
      .addOption(campOption())
      .requiredOption('--category <category>', 'Blockkategorie (short or name, e.g. LS)')
      .requiredOption('--at <when>', 'start: "2026-07-12 14:00", "2 14:00" (day 2), or "14:00" with --day')
      .option('--day <day>', 'day number or date (with --at HH:MM)')
      .option('-p, --period <period>', 'period (for day numbers)')
      .option('--duration <d>', 'duration, e.g. 90m, 1h30 (default 1h)')
      .option('--end <time>', 'end time (HH:MM or full date/time) instead of --duration')
      .option('-l, --location <s>', 'Ort')
      .option('-r, --responsible <collaborator>', 'responsible (repeatable)', collect)
      .option('--progress <label>', 'progress label (e.g. "In Planung")')
      .option('--copy-from <activity>', 'copy content from another activity (id, any camp you can read)')
      .action(
        action(async ([title], o, g) => {
          const { client, camp } = await ctx(g, o)
          const a = await createActivity(client, camp, {
            title: title as string,
            category: o.category as string,
            at: o.at as string,
            day: o.day as string | undefined,
            period: o.period as string | undefined,
            duration: o.duration as string | undefined,
            end: o.end as string | undefined,
            location: o.location as string | undefined,
            responsibles: o.responsible as string[] | undefined,
            progress: o.progress as string | undefined,
            copyFrom: o.copyFrom as string | undefined,
          })
          if (reportDryRun(client)) return
          printResult(`Created ${activityLabel(a)} (${a.id})`, a as unknown as Record<string, unknown>)
        }),
      ),
    [
      'ecamp activity create "Morgensport" --category ES --at "2 07:30" --duration 30m',
      'ecamp activity create "Postenlauf" --category LS --at "2026-07-13 14:00" --end 17:00 -l Wald -r me -r AB',
    ],
  )

  act
    .command('update <activity>')
    .description('Change title, location, category or progress label')
    .addOption(campOption())
    .option('--title <s>', 'Titel')
    .option('-l, --location <s>', 'Ort')
    .option('--category <category>', 'Blockkategorie')
    .option('--progress <label>', 'progress label ("" to clear)')
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const a = await resolveActivity(client, camp, ref as string)
        const body: Record<string, unknown> = {}
        if (o.title !== undefined) body.title = o.title
        if (o.location !== undefined) body.location = o.location
        if (o.category) body.category = client.iri(`categories/${(await resolveCategory(client, camp, o.category as string)).id}`)
        if (o.progress !== undefined) {
          body.progressLabel = o.progress === '' ? null : client.iri(`activity_progress_labels/${(await resolveProgressLabel(client, camp, o.progress as string)).id}`)
        }
        if (!Object.keys(body).length) throw new EcampError('usage', 'Nothing to update')
        const res = await client.patch(`activities/${a.id}`, body)
        if (reportDryRun(client)) return
        const na = toActivity(res)
        printResult(`Updated ${na.title}`, na as unknown as Record<string, unknown>)
      }),
    )

  act
    .command('delete <activity>')
    .alias('rm')
    .description('Delete an activity with all its schedule entries and content')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const a = await resolveActivity(client, camp, ref as string)
        if (!client.dryRun) await confirm(`Delete activity "${activityLabel(a)}"?`, g.yes)
        await client.delete(`activities/${a.id}`)
        if (reportDryRun(client)) return
        printResult(`Deleted ${a.title}`, { ok: true, deleted: a.id })
      }),
    )

  act
    .command('assign <activity> <collaborator...>')
    .description('Add responsibles (Verantwortliche) to an activity')
    .addOption(campOption())
    .action(
      action(async ([ref, refs], o, g) => {
        const { client, camp } = await ctx(g, o)
        const a = await resolveActivity(client, camp, ref as string)
        const cols = await listCollaborators(client, camp)
        const added: string[] = []
        for (const r of refs as string[]) {
          const c = await resolveCollaborator(client, camp, r, cols)
          if (a.responsibles.includes(c.id)) continue
          await client.post('activity_responsibles', { activity: client.iri(`activities/${a.id}`), campCollaboration: client.iri(`camp_collaborations/${c.id}`) })
          added.push(c.id)
        }
        if (reportDryRun(client)) return
        printResult(`${a.title}: ${added.length} responsible(s) added`, { ok: true, activityId: a.id, added })
      }),
    )

  act
    .command('unassign <activity> <collaborator...>')
    .description('Remove responsibles from an activity')
    .addOption(campOption())
    .action(
      action(async ([ref, refs], o, g) => {
        const { client, camp } = await ctx(g, o)
        const a = await resolveActivity(client, camp, ref as string)
        const cols = await listCollaborators(client, camp)
        const ars = await client.list('activity_responsibles', { activity: client.iri(`activities/${a.id}`) })
        const removed: string[] = []
        for (const r of refs as string[]) {
          const c = await resolveCollaborator(client, camp, r, cols)
          const ar = ars.find((x) => idFromIri((x._links?.campCollaboration as { href: string })?.href) === c.id)
          if (!ar) continue
          await client.delete(`activity_responsibles/${ar.id}`)
          removed.push(c.id)
        }
        if (reportDryRun(client)) return
        printResult(`${a.title}: ${removed.length} responsible(s) removed`, { ok: true, activityId: a.id, removed })
      }),
    )

  const pl = act.command('progress-label').alias('labels').description('Bearbeitungsstand labels')
  pl.command('list')
    .alias('ls')
    .addOption(campOption())
    .action(
      action(async (_a, o, g) => {
        const { client, camp } = await ctx(g, o)
        printList(await listProgressLabels(client, camp), [
          { key: 'id', header: 'ID' },
          { key: 'position', header: 'POS' },
          { key: 'title', header: 'TITLE' },
        ])
      }),
    )
  pl.command('create <title>')
    .addOption(campOption())
    .option('--position <n>', 'position', '99')
    .action(
      action(async ([title], o, g) => {
        const { client, camp } = await ctx(g, o)
        const res = await client.post('activity_progress_labels', { camp: campIri(client, camp), title, position: Number(o.position) })
        if (reportDryRun(client)) return
        printResult(`Created label ${title}`, { id: res.id, title })
      }),
    )
  pl.command('delete <label>')
    .alias('rm')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const l = await resolveProgressLabel(client, camp, ref as string)
        if (!client.dryRun) await confirm(`Delete progress label ${l.title}?`, g.yes)
        await client.delete(`activity_progress_labels/${l.id}`)
        if (reportDryRun(client)) return
        printResult(`Deleted label ${l.title}`, { ok: true, deleted: l.id })
      }),
    )
}

export interface CreateActivityInput {
  title: string
  category: string
  at: string
  day?: string
  period?: string
  duration?: string
  end?: string
  location?: string
  responsibles?: string[]
  progress?: string
  copyFrom?: string
}

export async function createActivity(client: Client, camp: Camp, i: CreateActivityInput): Promise<Activity> {
  const cat = await resolveCategory(client, camp, i.category)
  const when = await parseWhen(client, camp, i.at, { day: i.day, period: i.period })
  const end = endFrom(when.start, { end: i.end, duration: i.duration })
  if (end <= when.start) throw new EcampError('usage', 'End must be after start')
  const body: Record<string, unknown> = {
    title: i.title,
    location: i.location ?? '',
    category: client.iri(`categories/${cat.id}`),
    scheduleEntries: [{ period: client.iri(`periods/${when.period.id}`), start: when.start, end }],
  }
  if (i.progress) body.progressLabel = client.iri(`activity_progress_labels/${(await resolveProgressLabel(client, camp, i.progress)).id}`)
  if (i.copyFrom) body.copyActivitySource = client.iri(`activities/${idFromIri(i.copyFrom)}`)
  const res = await client.post('activities', body)
  const a = toActivity(res)
  if (i.responsibles?.length) {
    const cols = await listCollaborators(client, camp)
    for (const r of i.responsibles) {
      const c = await resolveCollaborator(client, camp, r, cols)
      await client.post('activity_responsibles', { activity: client.iri(`activities/${a.id}`), campCollaboration: client.iri(`camp_collaborations/${c.id}`) })
      a.responsibles.push(c.id)
    }
  }
  return a
}

/** Schedule entry by id or number ("3.A"). */
export async function resolveEntry(client: Client, camp: Camp, ref: string): Promise<{ entry: ScheduleEntry; activity: Activity }> {
  const acts = await listActivities(client, camp)
  for (const a of acts) {
    const e = a.scheduleEntries.find((s) => s.id === ref || s.number === ref)
    if (e) return { entry: e, activity: a }
  }
  throw new EcampError('not_found', `No schedule entry "${ref}" (use the id or a number like 2.3)`)
}

function registerSchedule(program: Command) {
  const sch = program.command('schedule').alias('programm').description('Programm / schedule entries (Tagesprogramm)')

  examples(
    sch
      .command('list')
      .alias('ls')
      .description('List the programme, per day or for the whole camp')
      .addOption(campOption())
      .option('-d, --day <day>', 'day number or date')
      .option('-p, --period <period>', 'period')
      .action(
        action(async (_a, o, g) => {
          const { client, camp } = await ctx(g, o)
          const [acts, cats, cols] = await Promise.all([listActivities(client, camp), listCategories(client, camp), listCollaborators(client, camp)])
          let dayId: string | undefined
          let periodId: string | undefined
          if (o.day) dayId = (await resolveDay(client, camp, o.day as string, o.period as string | undefined)).day.id
          else if (o.period) periodId = (await resolvePeriod(client, camp, o.period as string)).id
          const rows = acts
            .flatMap((a) =>
              a.scheduleEntries.map((s) =>
                entryRow(
                  a,
                  s,
                  cats.find((c) => c.id === a.categoryId)?.short,
                  a.responsibles.map((id) => {
                    const c = cols.find((x) => x.id === id)
                    return c?.abbreviation || c?.name || id
                  }),
                ),
              ),
            )
            .filter((r) => {
              const s = acts.find((a) => a.id === r.activityId)!.scheduleEntries.find((x) => x.id === r.id)!
              return (!dayId || s.dayId === dayId) && (!periodId || s.periodId === periodId)
            })
            .sort((x, y) => x.start.localeCompare(y.start))
          printList(rows, [
            { key: 'id', header: 'ID' },
            { key: 'number', header: 'NR' },
            { key: 'day', header: 'DAY', get: (r) => `${r.weekday} ${r.date}` },
            { key: 'time', header: 'TIME', get: (r) => `${fmtTime(r.start)}-${fmtTime(r.end)}` },
            { key: 'category', header: 'CAT' },
            { key: 'title', header: 'TITLE' },
            { key: 'location', header: 'LOCATION' },
            { key: 'responsibles', header: 'RESPONSIBLE' },
          ], { empty: 'No programme yet.' })
        }),
      ),
    ['ecamp schedule list --day 2', 'ecamp schedule list --day 2026-07-13 --json'],
  )

  examples(
    sch
      .command('add <activity>')
      .description('Schedule an existing activity (again), e.g. a second Morgensport')
      .addOption(campOption())
      .requiredOption('--at <when>', 'start: "2026-07-12 14:00", "2 14:00", or "14:00" with --day')
      .option('--day <day>', 'day number or date')
      .option('-p, --period <period>', 'period')
      .option('--duration <d>', 'duration (default: same as the first entry, else 1h)')
      .option('--end <time>', 'end time')
      .action(
        action(async ([ref], o, g) => {
          const { client, camp } = await ctx(g, o)
          const a = await resolveActivity(client, camp, ref as string)
          const when = await parseWhen(client, camp, o.at as string, { day: o.day as string, period: o.period as string })
          const first = a.scheduleEntries[0]
          const fallback = first ? minutesBetween(first.start, first.end) : 60
          const end = endFrom(when.start, o, fallback)
          const res = await client.post('schedule_entries', {
            activity: client.iri(`activities/${a.id}`),
            period: client.iri(`periods/${when.period.id}`),
            start: when.start,
            end,
          })
          if (reportDryRun(client)) return
          const s = toScheduleEntry(res)
          printResult(`Scheduled ${a.title} ${fmtDateTime(s.start)}-${fmtTime(s.end)} (${s.number ?? s.id})`, s as unknown as Record<string, unknown>)
        }),
      ),
    ['ecamp schedule add Morgensport --at "3 07:30"'],
  )

  examples(
    sch
      .command('move <entry>')
      .description('Move a schedule entry (entry = id or number like 2.3); keeps the duration unless --duration/--end')
      .addOption(campOption())
      .option('--at <when>', 'new start')
      .option('--day <day>', 'day (with --at HH:MM, or alone to keep the time)')
      .option('-p, --period <period>', 'period')
      .option('--duration <d>', 'new duration')
      .option('--end <time>', 'new end')
      .action(
        action(async ([ref], o, g) => {
          const { client, camp } = await ctx(g, o)
          const { entry, activity } = await resolveEntry(client, camp, ref as string)
          let at = o.at as string | undefined
          if (!at && o.day) at = fmtTime(entry.start)
          let start = entry.start
          let periodId = entry.periodId
          if (at) {
            const w = await parseWhen(client, camp, at, { day: o.day as string, period: o.period as string })
            start = w.start
            periodId = w.period.id
          }
          const end = o.end || o.duration ? endFrom(start, o) : addMinutes(start, minutesBetween(entry.start, entry.end))
          const res = await client.patch(`schedule_entries/${entry.id}`, {
            start,
            end,
            ...(periodId !== entry.periodId && { period: client.iri(`periods/${periodId}`) }),
          })
          if (reportDryRun(client)) return
          const s = toScheduleEntry(res)
          printResult(`Moved ${activity.title} to ${fmtDateTime(s.start)}-${fmtTime(s.end)}`, s as unknown as Record<string, unknown>)
        }),
      ),
    ['ecamp schedule move 2.3 --at "3 15:00"', 'ecamp schedule move 2.3 --day 4   # same time, other day', 'ecamp schedule move 2.3 --duration 2h'],
  )

  sch
    .command('delete <entry>')
    .alias('rm')
    .description('Remove a schedule entry (the activity stays if it has other entries)')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const { client, camp } = await ctx(g, o)
        const { entry, activity } = await resolveEntry(client, camp, ref as string)
        if (activity.scheduleEntries.length === 1) {
          throw new EcampError('validation', `"${activity.title}" has only this schedule entry; eCamp needs at least one`, {
            hint: `Delete the activity instead: ecamp activity delete ${activity.id}`,
          })
        }
        if (!client.dryRun) await confirm(`Remove ${activity.title} at ${fmtDateTime(entry.start)}?`, g.yes)
        await client.delete(`schedule_entries/${entry.id}`)
        if (reportDryRun(client)) return
        printResult(`Removed ${activity.title} at ${fmtDateTime(entry.start)}`, { ok: true, deleted: entry.id })
      }),
    )
}
