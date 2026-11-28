import { Command } from 'commander'
import { setDefaultCamp } from '../config.js'
import { getClient } from '../context.js'
import { EcampError } from '../errors.js'
import { toCamp, toCollaborator, toPeriod, type Camp } from '../model.js'
import { out, printList, printObject, printResult, info } from '../output.js'
import { confirm } from '../prompt.js'
import {
  campIri,
  campLabel,
  listActivities,
  listCategories,
  listCollaborators,
  listMyCamps,
  listPeriods,
  listPrototypes,
  pickOne,
  resolveCamp,
  resolveCollaborator,
} from '../resolve.js'
import { action, campOption, collect, examples, reportDryRun } from '../cmd.js'
import { parseDate, addMinutes } from '../time.js'
import { describeCamp } from '../describe.js'

const CAMP_FIELDS: Record<string, string> = {
  title: 'title',
  'short-title': 'shortTitle',
  motto: 'motto',
  'address-name': 'addressName',
  'address-street': 'addressStreet',
  'address-zipcode': 'addressZipcode',
  'address-city': 'addressCity',
  organizer: 'organizer',
  kind: 'kind',
  'coach-name': 'coachName',
  'course-number': 'courseNumber',
  'course-kind': 'courseKind',
  'training-advisor-name': 'trainingAdvisorName',
}

function addCampFieldOptions(cmd: Command) {
  cmd
    .option('--short-title <s>', 'Kurztitel, e.g. "SoLa 26"')
    .option('--motto <s>', 'Motto / Lagerthema')
    .option('--address-name <s>', 'Lagerplatz / Lagerhaus')
    .option('--address-street <s>', 'street')
    .option('--address-zipcode <s>', 'PLZ')
    .option('--address-city <s>', 'Ort')
    .option('--organizer <s>', 'Veranstalter (e.g. Pfadi Meilen-Herrliberg)')
    .option('--kind <s>', 'Lagerart (e.g. Sommerlager)')
    .option('--coach-name <s>', 'J+S Coach')
    .option('--course-number <s>', 'J+S Kursnummer')
    .option('--course-kind <s>', 'Kursart')
    .option('--training-advisor-name <s>', 'LKB / Kursbetreuer')
    .option('--print-ys-logo <bool>', 'J+S logo on the Picasso (true/false)')
    .option('--shared <bool>', 'make the programme publicly readable (true/false)')
  return cmd
}

function campFieldsFrom(o: Record<string, unknown>): Record<string, unknown> {
  const body: Record<string, unknown> = {}
  for (const [flag, key] of Object.entries(CAMP_FIELDS)) {
    const optKey = flag.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    if (o[optKey] !== undefined) body[key] = o[optKey] === '' ? null : o[optKey]
  }
  if (o.printYsLogo !== undefined) body.printYSLogoOnPicasso = String(o.printYsLogo) === 'true'
  if (o.shared !== undefined) body.isShared = String(o.shared) === 'true'
  return body
}

/** "2026-07-11..2026-07-18" or "2026-07-11..2026-07-18=Hauptlager" */
export function parsePeriodSpec(spec: string): { start: string; end: string; description: string } {
  const [range, ...desc] = spec.split('=')
  const [a, b] = range.split('..')
  if (!a || !b) throw new EcampError('usage', `Invalid period "${spec}" (use START..END[=description])`)
  const start = parseDate(a)
  const end = parseDate(b)
  if (end < start) throw new EcampError('usage', `Period ends before it starts: ${spec}`)
  return { start, end, description: desc.join('=') || 'Lager' }
}

const campColumns = [
  { key: 'id', header: 'ID' },
  { key: 'shortTitle', header: 'SHORT' },
  { key: 'title', header: 'TITLE' },
  { key: 'motto', header: 'MOTTO' },
]

export function registerCamp(program: Command) {
  const camp = program.command('camp').alias('camps').description('Lager: list, show, create, copy, update, delete, collaborators')

  examples(
    camp
      .command('list')
      .alias('ls')
      .description('List your camps (or templates with --prototypes)')
      .option('--prototypes', 'list camp templates (Vorlagen) instead')
      .option('--with-periods', 'include periods (one extra request per camp)')
      .action(
        action(async (_a, o, g) => {
          const client = await getClient(g)
          const camps = o.prototypes ? await listPrototypes(client) : await listMyCamps(client)
          let rows: (Camp & { periods?: unknown })[] = camps
          if (o.withPeriods) {
            rows = await Promise.all(camps.map(async (c) => ({ ...c, periods: await listPeriods(client, c) })))
          }
          printList(rows, [
            ...campColumns,
            ...(o.withPeriods
              ? [{ key: 'periods', header: 'PERIODS', get: (r: { periods?: unknown }) => (r.periods as { start: string; end: string }[]).map((p) => `${p.start}..${p.end}`).join(', ') }]
              : []),
          ], { empty: 'No camps.' })
        }),
      ),
    ['ecamp camp list', 'ecamp camp list --json | jq -r ".[].title"', 'ecamp camp list --prototypes'],
  )

  camp
    .command('show [camp]')
    .description('Show camp details (Lagerdaten)')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const client = await getClient(g)
        const c = await resolveCamp(client, (ref as string) ?? (o.camp as string | undefined))
        const periods = await listPeriods(client, c)
        printObject({ ...c, periods } as unknown as Record<string, unknown>)
      }),
    )

  examples(
    camp
      .command('describe [camp]')
      .description('Compact overview of a whole camp (periods, people, categories, programme per day); fits an LLM context')
      .addOption(campOption())
      .option('--content', 'include activity content (Programm, Sicherheitsüberlegungen, ...), as plain text')
      .option('--max-chars <n>', 'truncate each content text to n characters', '400')
      .action(
        action(async ([ref], o, g) => {
          const client = await getClient(g)
          const c = await resolveCamp(client, (ref as string) ?? (o.camp as string | undefined))
          const d = await describeCamp(client, c, { content: !!o.content, maxChars: Number(o.maxChars) })
          if (out.json) process.stdout.write(JSON.stringify(d.json, null, 2) + '\n')
          else process.stdout.write(d.text)
        }),
      ),
    ['ecamp camp describe "SoLa 26"', 'ecamp camp describe --content --json > camp.json'],
  )

  camp
    .command('use [camp]')
    .description('Set the default camp for this profile (used when --camp is omitted); --clear to unset')
    .option('--clear', 'unset the default camp')
    .action(
      action(async ([ref], o, g) => {
        const client = await getClient(g)
        if (o.clear) {
          setDefaultCamp(client.profileName, undefined)
          return printResult('Default camp cleared', { ok: true, defaultCamp: null })
        }
        if (!ref) throw new EcampError('usage', 'Which camp? ecamp camp use <camp>')
        const c = await resolveCamp(client, ref as string)
        setDefaultCamp(client.profileName, c.id)
        printResult(`Default camp: ${campLabel(c)} (${c.id})`, { ok: true, defaultCamp: c.id, title: c.title })
      }),
    )

  examples(
    addCampFieldOptions(
      camp
        .command('create <title>')
        .description('Create a camp (Lager erstellen) with one or more periods (Lagerabschnitte)')
        .requiredOption('-p, --period <start..end[=description]>', 'period, repeatable', collect)
        .option('-t, --template <camp>', 'copy categories, progress labels, material lists and checklists from a template (Vorlage) or another camp'),
    ).action(
      action(async ([title], o, g) => {
        const client = await getClient(g)
        const periods = (o.period as string[]).map(parsePeriodSpec)
        const body: Record<string, unknown> = { title, periods, ...campFieldsFrom(o) }
        body.shortTitle ??= null
        body.printYSLogoOnPicasso ??= false
        if (o.template) {
          const tpl = await resolveTemplate(client, o.template as string)
          if (tpl.title !== o.template) info(`Using template "${campLabel(tpl)}" (${tpl.id})`)
          body.campPrototype = campIri(client, tpl)
        }
        const created = await client.post('camps', body)
        if (reportDryRun(client)) return
        const c = toCamp(created)
        printResult(`Created camp ${c.title} (${c.id})`, c as unknown as Record<string, unknown>)
      }),
    ),
    [
      'ecamp camp create "Sommerlager 2026" --short-title "SoLa 26" -p 2026-07-11..2026-07-18=Hauptlager',
      'ecamp camp create "HeLa 27" -p 9.10.2027..16.10.2027 --template "J+S Lager ab 2027"   # Vorlage, see camp list --prototypes',
      'ecamp camp create "Test" -p 2026-08-01..2026-08-02 --dry-run --json',
    ],
  )

  examples(
    camp
      .command('copy <source> <title>')
      .description('Copy a whole camp incl. all activities, content and schedule, shifted to a new start date')
      .requiredOption('-s, --start <date>', 'start date of the new camp (periods keep their relative offsets)')
      .option('--short-title <s>', 'short title of the new camp')
      .option('--no-schedule', 'copy activities but do not schedule them')
      .action(
        action(async ([src, title], o, g) => {
          const client = await getClient(g)
          const source = await resolveCamp(client, src as string)
          const result = await copyCamp(client, source, title as string, {
            start: parseDate(o.start as string),
            shortTitle: o.shortTitle as string | undefined,
            schedule: o.schedule !== false,
          })
          if (reportDryRun(client)) return
          printResult(`Copied ${campLabel(source)} -> ${result.camp.title} (${result.camp.id}): ${result.activities} activities, ${result.scheduleEntries} schedule entries`, {
            ...(result.camp as unknown as Record<string, unknown>),
            copiedActivities: result.activities,
            copiedScheduleEntries: result.scheduleEntries,
          })
        }),
      ),
    ['ecamp camp copy "SoLa 25" "Sommerlager 2026" --start 2026-07-11 --short-title "SoLa 26"'],
  )

  examples(
    addCampFieldOptions(camp.command('update [camp]').description('Update camp details').addOption(campOption()).option('--title <s>', 'Titel')).action(
      action(async ([ref], o, g) => {
        const client = await getClient(g)
        const c = await resolveCamp(client, (ref as string) ?? (o.camp as string | undefined))
        const body = campFieldsFrom(o)
        if (!Object.keys(body).length) throw new EcampError('usage', 'Nothing to update (pass e.g. --motto "...")')
        const res = await client.patch(`camps/${c.id}`, body)
        if (reportDryRun(client)) return
        const nc = toCamp(res)
        printResult(`Updated ${campLabel(nc)}`, nc as unknown as Record<string, unknown>)
      }),
    ),
    ['ecamp camp update "SoLa 26" --motto "Zeitreise" --address-city Gstaad', 'ecamp camp update --address-city ""   # clear a field'],
  )

  camp
    .command('delete <camp>')
    .alias('rm')
    .description('Delete a camp with everything in it (asks for confirmation; --yes for scripts)')
    .action(
      action(async ([ref], _o, g) => {
        const client = await getClient(g)
        const c = await resolveCamp(client, ref as string)
        if (!client.dryRun) await confirm(`Delete camp "${campLabel(c)}" (${c.id}) and ALL its content?`, g.yes)
        await client.delete(`camps/${c.id}`)
        if (reportDryRun(client)) return
        if (client.info.defaultCamp === c.id) setDefaultCamp(client.profileName, undefined)
        printResult(`Deleted camp ${campLabel(c)}`, { ok: true, deleted: c.id })
      }),
    )

  registerCollaborators(camp)
}

async function resolveTemplate(client: Awaited<ReturnType<typeof getClient>>, ref: string): Promise<Camp> {
  const protos = await listPrototypes(client)
  try {
    return pickOne(ref, protos, 'template', [(c) => c.title, (c) => c.shortTitle], campLabel, (c) => c.id)
  } catch (e) {
    if (!(e instanceof EcampError) || e.code !== 'not_found') throw e
    return resolveCamp(client, ref) // any camp you can read works as a template
  }
}

export async function copyCamp(
  client: Awaited<ReturnType<typeof getClient>>,
  source: Camp,
  title: string,
  opts: { start: string; shortTitle?: string; schedule: boolean },
) {
  const srcPeriods = await listPeriods(client, source)
  if (!srcPeriods.length) throw new EcampError('validation', 'Source camp has no periods')
  const shiftDays = Math.round((Date.parse(opts.start) - Date.parse(srcPeriods[0].start)) / 86400000)
  const shift = (d: string) => {
    const x = new Date(`${d}T00:00:00Z`)
    x.setUTCDate(x.getUTCDate() + shiftDays)
    return x.toISOString().slice(0, 10)
  }
  const created = await client.post('camps', {
    title,
    shortTitle: opts.shortTitle ?? null,
    motto: source.motto,
    printYSLogoOnPicasso: source.printYSLogoOnPicasso,
    campPrototype: campIri(client, source),
    periods: srcPeriods.map((p) => ({ description: p.description, start: shift(p.start), end: shift(p.end) })),
    ...Object.fromEntries(
      (['addressName', 'addressStreet', 'addressZipcode', 'addressCity', 'organizer', 'kind', 'coachName', 'courseNumber', 'courseKind', 'trainingAdvisorName'] as const).map((k) => [k, source[k]]),
    ),
  })
  const camp = toCamp(created)
  // map source -> new periods and categories
  const newPeriods = client.dryRun
    ? srcPeriods.map((p, i) => ({ ...p, id: `dryrun-period-${i + 1}` }))
    : (await client.list('periods', { camp: campIri(client, camp) })).map(toPeriod).sort((a, b) => a.start.localeCompare(b.start))
  const periodMap = new Map(srcPeriods.map((p, i) => [p.id, newPeriods[i]?.id]))
  const srcCats = await listCategories(client, source)
  const newCats = client.dryRun ? srcCats : await listCategories(client, camp)
  const catMap = new Map(srcCats.map((c) => [c.id, newCats.find((n) => n.short === c.short && n.name === c.name)?.id]))
  const acts = await listActivities(client, source)
  let entries = 0
  for (const a of acts) {
    const cat = a.categoryId ? catMap.get(a.categoryId) : undefined
    if (!cat) {
      info(`skipping "${a.title}": no matching category in the copy`)
      continue
    }
    const scheduleEntries = opts.schedule
      ? a.scheduleEntries
          .filter((s) => s.periodId && periodMap.get(s.periodId))
          .map((s) => {
            const mins = shiftDays * 24 * 60
            return {
              period: client.iri(`periods/${periodMap.get(s.periodId!)}`),
              start: addMinutes(s.start, mins),
              end: addMinutes(s.end, mins),
            }
          })
      : []
    if (!scheduleEntries.length) {
      // the API needs at least one schedule entry; put unscheduled copies at the start of period 1
      scheduleEntries.push({
        period: client.iri(`periods/${newPeriods[0].id}`),
        start: `${newPeriods[0].start}T00:00:00+00:00`,
        end: `${newPeriods[0].start}T01:00:00+00:00`,
      })
    }
    entries += scheduleEntries.length
    await client.post('activities', {
      title: a.title,
      location: a.location,
      category: client.iri(`categories/${cat}`),
      copyActivitySource: client.iri(`activities/${a.id}`),
      scheduleEntries,
    })
  }
  return { camp, activities: acts.length, scheduleEntries: entries }
}

function registerCollaborators(camp: Command) {
  const col = camp
    .command('collaborator')
    .alias('collab')
    .alias('team')
    .description('Lagerteam: list, invite, change role, remove')

  col
    .command('list')
    .alias('ls')
    .description('List collaborators with role and status')
    .addOption(campOption())
    .option('--all', 'include inactive collaborators')
    .action(
      action(async (_a, o, g) => {
        const client = await getClient(g)
        const c = await resolveCamp(client, o.camp as string | undefined)
        let cs = await listCollaborators(client, c)
        if (!o.all) cs = cs.filter((x) => x.status !== 'inactive')
        printList(cs, [
          { key: 'id', header: 'ID' },
          { key: 'name', header: 'NAME', get: (r) => r.name ?? r.inviteEmail },
          { key: 'abbreviation', header: 'ABBR' },
          { key: 'role', header: 'ROLE' },
          { key: 'status', header: 'STATUS' },
        ])
      }),
    )

  examples(
    col
      .command('invite <email>')
      .description('Invite someone by e-mail (eCamp sends the invitation mail)')
      .addOption(campOption())
      .option('-r, --role <role>', 'manager (Lagerleitung), member (Leiter*in) or guest (Gast)', 'member')
      .option('--abbreviation <s>', 'Kürzel shown in the schedule')
      .option('--color <hex>', 'colour, e.g. #4caf50')
      .action(
        action(async ([email], o, g) => {
          const client = await getClient(g)
          const c = await resolveCamp(client, o.camp as string | undefined)
          const role = checkRole(o.role as string)
          const existing = (await listCollaborators(client, c)).find(
            (x) => x.inviteEmail?.toLowerCase() === String(email).toLowerCase(),
          )
          if (existing && existing.status !== 'inactive') {
            // idempotent: already invited
            return printResult(`${email} is already ${existing.status} as ${existing.role}`, existing as unknown as Record<string, unknown>)
          }
          const res = await client.post('camp_collaborations', {
            camp: campIri(client, c),
            inviteEmail: email,
            role,
            ...(o.abbreviation !== undefined && { abbreviation: o.abbreviation }),
            ...(o.color !== undefined && { color: o.color }),
          })
          if (reportDryRun(client)) return
          const r = toCollaborator(res)
          printResult(`Invited ${email} as ${r.role}`, r as unknown as Record<string, unknown>)
        }),
      ),
    ['ecamp camp team invite leiter@example.com --role member -c "SoLa 26"'],
  )

  col
    .command('update <collaborator>')
    .description('Change role, Kürzel or colour (collaborator = id, name, e-mail, Kürzel or "me")')
    .addOption(campOption())
    .option('-r, --role <role>', 'manager, member or guest')
    .option('--abbreviation <s>', 'Kürzel')
    .option('--color <hex>', 'colour')
    .action(
      action(async ([ref], o, g) => {
        const client = await getClient(g)
        const c = await resolveCamp(client, o.camp as string | undefined)
        const col = await resolveCollaborator(client, c, ref as string)
        const body: Record<string, unknown> = {}
        if (o.role) body.role = checkRole(o.role as string)
        if (o.abbreviation !== undefined) body.abbreviation = o.abbreviation
        if (o.color !== undefined) body.color = o.color
        if (!Object.keys(body).length) throw new EcampError('usage', 'Nothing to update')
        const res = await client.patch(`camp_collaborations/${col.id}`, body)
        if (reportDryRun(client)) return
        const r = toCollaborator(res)
        printResult(`Updated ${r.name ?? r.inviteEmail}`, r as unknown as Record<string, unknown>)
      }),
    )

  col
    .command('remove <collaborator>')
    .alias('rm')
    .description('Remove from the camp: pending invitations are deleted, members are deactivated')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const client = await getClient(g)
        const c = await resolveCamp(client, o.camp as string | undefined)
        const col = await resolveCollaborator(client, c, ref as string)
        const label = col.name ?? col.inviteEmail
        if (!client.dryRun) await confirm(`Remove ${label} from ${campLabel(c)}?`, g.yes)
        if (col.status === 'invited') await client.delete(`camp_collaborations/${col.id}`)
        else await client.patch(`camp_collaborations/${col.id}`, { status: 'inactive' })
        if (reportDryRun(client)) return
        printResult(`Removed ${label}`, { ok: true, removed: col.id, status: col.status === 'invited' ? 'deleted' : 'inactive' })
      }),
    )

  col
    .command('resend <collaborator>')
    .description('Re-send the invitation mail')
    .addOption(campOption())
    .action(
      action(async ([ref], o, g) => {
        const client = await getClient(g)
        const c = await resolveCamp(client, o.camp as string | undefined)
        const col = await resolveCollaborator(client, c, ref as string)
        await client.patch(`camp_collaborations/${col.id}/resend_invitation`, {})
        if (reportDryRun(client)) return
        printResult(`Invitation re-sent to ${col.inviteEmail ?? col.name}`, { ok: true, id: col.id })
      }),
    )
}

function checkRole(r: string): string {
  const map: Record<string, string> = { lagerleitung: 'manager', leiter: 'member', gast: 'guest' }
  const role = map[r.toLowerCase()] ?? r.toLowerCase()
  if (!['manager', 'member', 'guest'].includes(role)) throw new EcampError('usage', `Invalid role "${r}" (manager, member, guest)`)
  return role
}
