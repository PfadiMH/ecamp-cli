/** Exports: PDF via the instance's print service, CSV, iCal, and the JSON/YAML plan format (re-importable). */
import { Command } from 'commander'
import { writeFileSync } from 'node:fs'
import { stringify as yamlStringify } from 'yaml'
import type { Client } from '../client.js'
import { getClient } from '../context.js'
import { EcampError } from '../errors.js'
import type { Camp } from '../model.js'
import { info, out, printJson, printResult } from '../output.js'
import {
  campLabel,
  listActivities,
  listCategories,
  listCollaborators,
  listPeriods,
  resolveActivity,
  resolveCamp,
  resolvePeriod,
} from '../resolve.js'
import { action, campOption, examples } from '../cmd.js'
import { fmtTime } from '../time.js'
import { exportPlan } from '../plan.js'

const CONTENT_TYPES: Record<string, string> = {
  cover: 'Cover',
  picasso: 'Picasso',
  story: 'Story',
  program: 'Program',
  programm: 'Program',
  toc: 'Toc',
  activitylist: 'ActivityList',
  safety: 'SafetyConsiderations',
  safetyconsiderations: 'SafetyConsiderations',
}

const emptyFilter = () => ({ period: null, category: [], day: [], responsible: [], progressLabel: [], activityCount: 0 })

export function slug(s: string) {
  return (
    s
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'ecamp'
  )
}

export async function buildPrintConfig(
  client: Client,
  camp: Camp,
  o: { contents?: string; period?: string; activity?: string; lang?: string; pageSize?: string; pageNumbers?: boolean; name?: string },
) {
  const campIri = client.iri(`camps/${camp.id}`)
  const periods = o.period ? [await resolvePeriod(client, camp, o.period)] : await listPeriods(client, camp)
  const pIris = periods.map((p) => client.iri(`periods/${p.id}`))
  let contents: { type: string; options: Record<string, unknown> }[] = []
  let documentName = o.name ?? camp.shortTitle ?? camp.title
  if (o.activity) {
    const a = await resolveActivity(client, camp, o.activity)
    const entry = a.scheduleEntries.find((s) => s.number === o.activity) ?? a.scheduleEntries[0]
    contents = [{ type: 'Activity', options: { activity: client.iri(`activities/${a.id}`), scheduleEntry: entry ? client.iri(`schedule_entries/${entry.id}`) : null } }]
    documentName = o.name ?? a.title
  } else {
    const wanted = (o.contents ?? 'cover,picasso,story,program,toc').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
    for (const w of wanted) {
      const type = CONTENT_TYPES[w]
      if (!type) throw new EcampError('usage', `Unknown print content "${w}" (${Object.keys(CONTENT_TYPES).join(', ')})`)
      switch (type) {
        case 'Cover':
        case 'Toc':
          contents.push({ type, options: {} })
          break
        case 'Picasso':
          contents.push({ type, options: { periods: pIris, orientation: 'L', filter: emptyFilter() } })
          break
        case 'Story':
          for (const p of pIris) contents.push({ type, options: { periods: [p], contentType: 'Storycontext', filter: emptyFilter() } })
          break
        case 'SafetyConsiderations':
          for (const p of pIris) contents.push({ type, options: { periods: [p], contentType: 'SafetyConsiderations', filter: emptyFilter() } })
          break
        case 'Program':
          for (const p of pIris) contents.push({ type, options: { periods: [p], dayOverview: true, filter: emptyFilter() } })
          break
        case 'ActivityList':
          contents.push({ type, options: { periods: pIris, filter: emptyFilter() } })
          break
      }
    }
  }
  return {
    language: o.lang ?? 'de',
    documentName: slug(documentName),
    options: { pageNumbers: !!o.pageNumbers, pageSize: o.pageSize ?? 'A4' },
    camp: campIri,
    contents,
  }
}

function csvEscape(v: unknown): string {
  const s = v === null || v === undefined ? '' : Array.isArray(v) ? v.join(', ') : String(v)
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function icsEscape(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

function icsFold(line: string) {
  const out: string[] = []
  let l = line
  while (Buffer.byteLength(l) > 74) {
    let n = 74
    while (Buffer.byteLength(l.slice(0, n)) > 74) n--
    out.push(l.slice(0, n))
    l = ' ' + l.slice(n)
  }
  out.push(l)
  return out.join('\r\n')
}

async function scheduleRows(client: Client, camp: Camp) {
  const [acts, cats, cols] = await Promise.all([listActivities(client, camp), listCategories(client, camp), listCollaborators(client, camp)])
  return acts
    .flatMap((a) =>
      a.scheduleEntries.map((s) => ({
        id: s.id,
        activityId: a.id,
        number: s.number,
        date: s.start.slice(0, 10),
        start: s.start,
        end: s.end,
        category: cats.find((c) => c.id === a.categoryId)?.short ?? '',
        categoryName: cats.find((c) => c.id === a.categoryId)?.name ?? '',
        title: a.title,
        location: a.location,
        responsibles: a.responsibles.map((id) => cols.find((c) => c.id === id)?.name ?? id),
        progressLabel: a.progressLabel ?? '',
      })),
    )
    .sort((x, y) => x.start.localeCompare(y.start))
}

function writeOrPrint(data: string | Buffer, file: string | undefined, what: string) {
  if (!file || file === '-') {
    process.stdout.write(data)
    return
  }
  writeFileSync(file, data)
  printResult(`Wrote ${what} to ${file}`, { ok: true, file, bytes: Buffer.byteLength(data) })
}

export function registerExport(program: Command) {
  const exp = program.command('export').description('Export: PDF (print service), CSV, iCal, JSON/YAML plan')

  examples(
    exp
      .command('pdf')
      .description('Render a PDF with the instance print service (same as "Drucken" in the web app)')
      .addOption(campOption())
      .option('-o, --output <file>', 'output file (default: <camp>.pdf)')
      .option('--contents <list>', 'comma list: cover,picasso,story,program,safety,activitylist,toc', 'cover,picasso,story,program,toc')
      .option('-p, --period <period>', 'only this period')
      .option('-a, --activity <activity>', 'print a single activity (Block) instead')
      .option('--lang <lang>', 'language: de, fr, it, en, rm, de-CH-scout', 'de')
      .option('--page-size <size>', 'A4, A5 or A3', 'A4')
      .option('--page-numbers', 'add page numbers')
      .option('--config <json>', 'raw print config JSON (overrides everything else)')
      .action(
        action(async (_a, o, g) => {
          const client = await getClient(g)
          const camp = await resolveCamp(client, o.camp as string | undefined)
          const config = o.config
            ? JSON.parse(o.config as string)
            : await buildPrintConfig(client, camp, {
                contents: o.contents as string,
                period: o.period as string,
                activity: o.activity as string,
                lang: o.lang as string,
                pageSize: o.pageSize as string,
                pageNumbers: !!o.pageNumbers,
              })
          const file = (o.output as string) ?? `${config.documentName}.pdf`
          if (client.dryRun) {
            return printJson({ dryRun: true, printUrl: `${client.info.printUrl}/api/pdf`, config, output: file })
          }
          info(`Rendering PDF for ${campLabel(camp)} (this can take a minute)...`)
          const url = new URL(`${client.info.printUrl}/api/pdf`)
          url.searchParams.set('config', JSON.stringify(config))
          const res = await client.request<Response>('GET', url.toString(), {
            raw: true,
            accept: 'application/pdf',
            timeoutMs: 300_000,
          })
          const buf = Buffer.from(await res.arrayBuffer())
          if (buf.subarray(0, 4).toString() !== '%PDF') {
            const html = (res.headers.get('content-type') ?? '').includes('text/html')
            throw new EcampError('server', html ? `${client.info.url} has no server-side print service at ${client.info.printUrl}` : `Print service did not return a PDF (HTTP ${res.status})`, {
              hint: html
                ? 'This instance renders PDFs in the browser only. Use the web app (Drucken), or export csv / ical / plan.'
                : res.status === 503
                  ? 'The print queue is full, retry in a minute'
                  : undefined,
            })
          }
          if (buf.length < 60_000 && buf.includes('Could not fetch')) {
            info('warning: the PDF may contain an error page from the print service')
          }
          writeOrPrint(buf, file, 'PDF')
        }),
      ),
    [
      'ecamp export pdf -c "SoLa 26"                      # Deckblatt, Picasso, Roter Faden, Programm, Inhaltsverzeichnis',
      'ecamp export pdf --contents picasso -o picasso.pdf',
      'ecamp export pdf --activity 2.3 -o block.pdf',
    ],
  )

  examples(
    exp
      .command('csv')
      .description('Programme as CSV (one row per schedule entry)')
      .addOption(campOption())
      .option('-o, --output <file>', 'output file (default stdout)')
      .option('--delimiter <c>', 'field delimiter', ',')
      .action(
        action(async (_a, o, g) => {
          const client = await getClient(g)
          const camp = await resolveCamp(client, o.camp as string | undefined)
          const rows = await scheduleRows(client, camp)
          const d = o.delimiter as string
          const head = ['number', 'date', 'start', 'end', 'category', 'title', 'location', 'responsibles', 'progressLabel', 'activityId', 'scheduleEntryId']
          const lines = [head.join(d)]
          for (const r of rows) {
            lines.push([r.number, r.date, fmtTime(r.start), fmtTime(r.end), r.category, r.title, r.location, r.responsibles, r.progressLabel, r.activityId, r.id].map(csvEscape).join(d))
          }
          writeOrPrint(lines.join('\n') + '\n', o.output as string, 'CSV')
        }),
      ),
    ['ecamp export csv -o programm.csv', 'ecamp export csv --delimiter ";" > excel.csv'],
  )

  examples(
    exp
      .command('ical')
      .alias('ics')
      .description('Programme as an iCalendar file (import into Google/Apple/Outlook calendars)')
      .addOption(campOption())
      .option('-o, --output <file>', 'output file (default stdout)')
      .option('--tz <zone>', 'time zone for the events', 'Europe/Zurich')
      .option('--floating', 'floating local times (no time zone)')
      .action(
        action(async (_a, o, g) => {
          const client = await getClient(g)
          const camp = await resolveCamp(client, o.camp as string | undefined)
          const rows = await scheduleRows(client, camp)
          const host = new URL(client.info.url).hostname
          const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
          const dt = (iso: string) => iso.slice(0, 16).replace(/[-:]/g, '') + '00'
          const tz = o.floating ? '' : `;TZID=${o.tz}`
          const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PfadiMH//ecamp-cli//DE', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${icsEscape(camp.title)}`]
          if (!o.floating) L.push(`X-WR-TIMEZONE:${o.tz}`)
          for (const r of rows) {
            const desc = [r.categoryName && `${r.category} ${r.categoryName}`, r.responsibles.length && `Verantwortlich: ${r.responsibles.join(', ')}`, `${client.info.url}/camps/${camp.id}`]
              .filter(Boolean)
              .join('\n')
            L.push(
              'BEGIN:VEVENT',
              `UID:${r.id}@${host}`,
              `DTSTAMP:${stamp}`,
              `DTSTART${tz}:${dt(r.start)}`,
              `DTEND${tz}:${dt(r.end)}`,
              `SUMMARY:${icsEscape(`${r.number ? r.number + ' ' : ''}${r.title}`)}`,
              ...(r.location ? [`LOCATION:${icsEscape(r.location)}`] : []),
              `DESCRIPTION:${icsEscape(desc)}`,
              ...(r.category ? [`CATEGORIES:${icsEscape(r.category)}`] : []),
              'END:VEVENT',
            )
          }
          L.push('END:VCALENDAR')
          writeOrPrint(L.map(icsFold).join('\r\n') + '\r\n', o.output as string, 'iCal')
        }),
      ),
    ['ecamp export ical -o sola.ics'],
  )

  examples(
    exp
      .command('plan')
      .alias('json')
      .description('Whole camp as a plan file (JSON or YAML) that `ecamp import` can apply to another camp')
      .addOption(campOption())
      .option('-o, --output <file>', 'output file (default stdout); .yaml/.yml writes YAML')
      .option('--format <f>', 'json or yaml (default: from the file name, else json)')
      .option('--no-content', 'leave out activity content')
      .action(
        action(async (_a, o, g) => {
          const client = await getClient(g)
          const camp = await resolveCamp(client, o.camp as string | undefined)
          const plan = await exportPlan(client, camp, { content: o.content !== false })
          const file = o.output as string | undefined
          const fmt = (o.format as string) ?? (file && /\.ya?ml$/i.test(file) ? 'yaml' : 'json')
          const text = fmt === 'yaml' ? yamlStringify(plan, { lineWidth: 0 }) : JSON.stringify(plan, null, 2) + '\n'
          if (!file && out.json && fmt === 'json') return printJson(plan)
          writeOrPrint(text, file, 'plan')
        }),
      ),
    ['ecamp export plan -c "SoLa 25" -o sola25.yaml', 'ecamp export json > camp.json'],
  )
}
