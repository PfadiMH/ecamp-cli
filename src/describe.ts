/**
 * `ecamp camp describe`: one compact view of a whole camp, made for reading by people and LLMs.
 * Loads everything with a fixed number of requests (not one per activity).
 */
import type { Client, HalResource } from './client.js'
import { idFromIri, link } from './client.js'
import { htmlToText, truncate } from './html.js'
import {
  toContentNode,
  toMaterialItem,
  type Activity,
  type Camp,
  type Category,
  type Collaborator,
  type ContentNode,
  type Day,
  type MaterialItem,
  type Period,
} from './model.js'
import {
  campIri,
  listActivities,
  listCategories,
  listCollaborators,
  listDays,
  listPeriods,
  listProgressLabels,
} from './resolve.js'
import { fmtTime } from './time.js'

const WEEKDAYS_DE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

export function weekday(date: string) {
  return WEEKDAYS_DE[new Date(`${date}T00:00:00Z`).getUTCDay()]
}

/** Text of one content node (or null for layout nodes / empty content). */
export function contentNodeText(n: ContentNode, materials: MaterialItem[] = []): string | null {
  const d = (n.data ?? {}) as Record<string, unknown>
  switch (n.kind) {
    case 'single_texts':
      return htmlToText(d.html as string) || null
    case 'storyboards': {
      const sections = Object.values((d.sections ?? {}) as Record<string, Record<string, unknown>>).sort(
        (a, b) => ((a.position as number) ?? 0) - ((b.position as number) ?? 0),
      )
      const rows = sections
        .map((s) => [s.column1, htmlToText(s.column2Html as string), s.column3].map((x) => String(x ?? '').trim()))
        .filter((r) => r.some(Boolean))
        .map((r) => `${r[0] ? r[0] + ' | ' : ''}${r[1]}${r[2] ? ' | ' + r[2] : ''}`)
      return rows.length ? rows.join('\n') : null
    }
    case 'multi_selects': {
      const opts = (d.options ?? {}) as Record<string, { checked?: boolean }>
      const on = Object.entries(opts)
        .filter(([, v]) => v?.checked)
        .map(([k]) => k)
      return on.length ? on.join(', ') : null
    }
    case 'material_nodes': {
      const items = materials.filter((m) => m.materialNodeId === n.id)
      return items.length ? items.map((m) => [m.quantity, m.unit, m.article].filter((x) => x !== null && x !== '').join(' ')).join('; ') : null
    }
    default:
      return null
  }
}

export interface Described {
  text: string
  json: Record<string, unknown>
}

export async function describeCamp(
  client: Client,
  camp: Camp,
  opts: { content: boolean; maxChars: number },
): Promise<Described> {
  const [periods, categories, collaborators, activities, labels] = await Promise.all([
    listPeriods(client, camp),
    listCategories(client, camp),
    listCollaborators(client, camp),
    listActivities(client, camp),
    listProgressLabels(client, camp),
  ])
  const daysByPeriod = new Map<string, Day[]>()
  await Promise.all(periods.map(async (p) => daysByPeriod.set(p.id, await listDays(client, p))))

  let nodesByRoot = new Map<string, ContentNode[]>()
  let materials: MaterialItem[] = []
  if (opts.content) {
    const [nodeLists, mats] = await Promise.all([
      Promise.all(periods.map((p) => client.list('content_nodes', { period: client.iri(`periods/${p.id}`) }))),
      client.list('material_items', { camp: campIri(client, camp) }),
    ])
    materials = mats.map(toMaterialItem)
    nodesByRoot = new Map()
    for (const r of nodeLists.flat() as HalResource[]) {
      const root = idFromIri(link(r, 'root'))
      if (!root) continue
      const arr = nodesByRoot.get(root) ?? []
      if (!arr.some((x) => x.id === r.id)) arr.push(toContentNode(r))
      nodesByRoot.set(root, arr)
    }
  }

  const catById = new Map(categories.map((c) => [c.id, c]))
  const colById = new Map(collaborators.map((c) => [c.id, c]))
  const who = (ids: string[]) =>
    ids
      .map((id) => colById.get(id))
      .filter((c): c is Collaborator => !!c)
      .map((c) => c.abbreviation || c.name || c.inviteEmail || c.id)

  const activityContent = (a: Activity) => {
    if (!opts.content || !a.rootContentNodeId) return undefined
    const nodes = (nodesByRoot.get(a.rootContentNodeId) ?? []).sort((x, y) => x.position - y.position)
    const out: Record<string, string> = {}
    for (const n of nodes) {
      const t = contentNodeText(n, materials)
      if (!t) continue
      const key = n.instanceName || n.type
      out[key] = truncate(out[key] ? out[key] + '\n' + t : t, opts.maxChars)
    }
    return out
  }

  // JSON form
  const json = {
    camp: {
      id: camp.id,
      title: camp.title,
      shortTitle: camp.shortTitle,
      motto: camp.motto,
      place: [camp.addressName, camp.addressStreet, [camp.addressZipcode, camp.addressCity].filter(Boolean).join(' ')].filter(Boolean).join(', ') || null,
      organizer: camp.organizer,
      kind: camp.kind,
    },
    team: collaborators
      .filter((c) => c.status !== 'inactive')
      .map((c) => ({ id: c.id, name: c.name ?? c.inviteEmail, abbreviation: c.abbreviation, role: c.role, status: c.status })),
    categories: categories.map((c) => ({ id: c.id, short: c.short, name: c.name, color: c.color })),
    progressLabels: labels.map((l) => l.title),
    periods: periods.map((p) => ({
      id: p.id,
      description: p.description,
      start: p.start,
      end: p.end,
      days: (daysByPeriod.get(p.id) ?? []).map((d) => ({
        id: d.id,
        number: d.number,
        date: d.date,
        weekday: weekday(d.date),
        responsibles: who(d.responsibles),
        entries: activities
          .flatMap((a) => a.scheduleEntries.filter((s) => s.dayId === d.id).map((s) => ({ a, s })))
          .sort((x, y) => x.s.start.localeCompare(y.s.start) || (x.s.left ?? 0) - (y.s.left ?? 0))
          .map(({ a, s }) => ({
            scheduleEntryId: s.id,
            activityId: a.id,
            number: s.number,
            start: fmtTime(s.start),
            end: fmtTime(s.end),
            category: catById.get(a.categoryId ?? '')?.short ?? null,
            title: a.title,
            location: a.location || null,
            responsibles: who(a.responsibles),
            progress: a.progressLabel,
            ...(opts.content && { content: activityContent(a) }),
          })),
      })),
    })),
    unscheduledActivities: activities
      .filter((a) => !a.scheduleEntries.length)
      .map((a) => ({ id: a.id, title: a.title, category: catById.get(a.categoryId ?? '')?.short ?? null })),
  }

  // Text form
  const L: string[] = []
  L.push(`# ${camp.title}${camp.shortTitle ? ` (${camp.shortTitle})` : ''}  [${camp.id}]`)
  if (camp.motto) L.push(`Motto: ${camp.motto}`)
  if (json.camp.place) L.push(`Ort: ${json.camp.place}`)
  if (camp.organizer) L.push(`Veranstalter: ${camp.organizer}`)
  L.push(`Team: ${json.team.map((t) => `${t.name}${t.abbreviation ? ' [' + t.abbreviation + ']' : ''} (${t.role}${t.status === 'invited' ? ', eingeladen' : ''})`).join('; ') || '-'}`)
  L.push(`Kategorien: ${categories.map((c: Category) => `${c.short}=${c.name}`).join(', ') || '-'}`)
  for (const p of json.periods) {
    L.push('')
    L.push(`## ${p.description ?? 'Abschnitt'} ${p.start}..${p.end}  [${p.id}]`)
    for (const d of p.days) {
      L.push(`### Tag ${d.number} ${d.weekday} ${d.date}${d.responsibles.length ? '  Tagesverantwortlich: ' + d.responsibles.join(', ') : ''}`)
      if (!d.entries.length) L.push('  (kein Programm)')
      for (const e of d.entries) {
        const meta = [e.location && `@${e.location}`, e.responsibles.length && `wer: ${e.responsibles.join(',')}`, e.progress && `[${e.progress}]`].filter(Boolean)
        L.push(`  ${e.start}-${e.end} ${e.number ?? ''} ${e.category ? e.category + ' ' : ''}${e.title}${meta.length ? '  ' + meta.join('  ') : ''}  {${e.activityId}}`)
        if (e.content) {
          for (const [k, v] of Object.entries(e.content)) {
            L.push(`      ${k}: ${v.replace(/\n/g, '\n        ')}`)
          }
        }
      }
    }
  }
  if (json.unscheduledActivities.length) {
    L.push('')
    L.push(`## Ohne Termin: ${json.unscheduledActivities.map((a) => a.title).join(', ')}`)
  }
  return { text: L.join('\n') + '\n', json }
}

export type { Period }
