/**
 * Resolve human references to resources: ids, IRIs, titles, numbers ("3.A"), dates, e-mails, abbreviations.
 * Exact matches win over case-insensitive matches, which win over substring matches. More than one hit at
 * the best level is an `ambiguous` error (exit 7) listing the candidates.
 */
import type { Client, HalResource } from './client.js'
import { idFromIri } from './client.js'
import { EcampError } from './errors.js'
import {
  toActivity,
  toCamp,
  toCategory,
  toChecklist,
  toCollaborator,
  toDay,
  toMaterialList,
  toPeriod,
  toProgressLabel,
  type Activity,
  type Camp,
  type Category,
  type Checklist,
  type Collaborator,
  type Day,
  type MaterialList,
  type Period,
  type ProgressLabel,
} from './model.js'
import { parseDate } from './time.js'

const ID_RE = /^[0-9a-f]{12}$/

export function isId(s: string) {
  return ID_RE.test(s)
}

export function pickOne<T>(
  ref: string,
  items: T[],
  kind: string,
  keys: ((t: T) => string | null | undefined)[],
  label: (t: T) => string,
  id: (t: T) => string,
): T {
  const r = ref.trim()
  const byId = items.filter((t) => id(t) === r || id(t) === idFromIri(r))
  if (byId.length === 1) return byId[0]
  const vals = (t: T) => keys.map((k) => k(t)).filter((v): v is string => !!v)
  const levels: ((v: string) => boolean)[] = [
    (v) => v === r,
    (v) => v.toLowerCase() === r.toLowerCase(),
    (v) => v.toLowerCase().includes(r.toLowerCase()),
  ]
  for (const test of levels) {
    const hits = items.filter((t) => vals(t).some(test))
    if (hits.length === 1) return hits[0]
    if (hits.length > 1) {
      throw new EcampError('ambiguous', `"${ref}" matches ${hits.length} ${plural(kind)}`, {
        candidates: hits.map((t) => ({ id: id(t), label: label(t) })),
        hint: 'Use the id instead',
      })
    }
  }
  // suggest the closest few (shared words / prefix), else the first few
  const words = r.toLowerCase().split(/\s+/).filter((w) => w.length > 1)
  const score = (t: T) => vals(t).reduce((s, v) => s + words.filter((w) => v.toLowerCase().includes(w.slice(0, 3))).length, 0)
  const ranked = [...items].sort((a, b) => score(b) - score(a))
  throw new EcampError('not_found', `No ${kind} matches "${ref}"`, {
    candidates: ranked.slice(0, 8).map((t) => ({ id: id(t), label: label(t) })),
    ...(items.length > 8 && { hint: `${items.length} ${plural(kind)} in total; list them with --json` }),
  })
}

export function plural(kind: string) {
  return kind.endsWith('y') && !/[aeiou]y$/.test(kind) ? kind.slice(0, -1) + 'ies' : kind + 's'
}

export async function currentUserIri(client: Client): Promise<string> {
  if (client.cred?.user) return client.cred.user
  throw new EcampError('auth_required', 'Not logged in')
}

export async function listMyCamps(client: Client): Promise<Camp[]> {
  const user = await currentUserIri(client)
  return (await client.list('camps', { campCollaborator: user })).map(toCamp)
}

export async function listPrototypes(client: Client): Promise<Camp[]> {
  return (await client.list('camps', { isPrototype: 'true' })).map(toCamp)
}

/** Resolve --camp / ECAMP_CAMP / profile default camp. */
export async function resolveCamp(client: Client, ref: string | undefined): Promise<Camp> {
  const r = ref ?? process.env.ECAMP_CAMP ?? client.info.defaultCamp
  if (!r) {
    const camps = await listMyCamps(client)
    if (camps.length === 1) return camps[0]
    throw new EcampError('usage', 'Which camp? Pass --camp <id|title|shortTitle> (or set one: ecamp camp use <camp>)', {
      candidates: camps.map((c) => ({ id: c.id, label: campLabel(c) })),
    })
  }
  if (isId(r) || r.startsWith('/')) {
    try {
      return toCamp(await client.get(`camps/${idFromIri(r)}`))
    } catch (e) {
      if (!(e instanceof EcampError && e.code === 'not_found')) throw e
    }
  }
  const camps = await listMyCamps(client)
  return pickOne(r, camps, 'camp', [(c) => c.shortTitle, (c) => c.title], campLabel, (c) => c.id)
}

export function campLabel(c: Camp) {
  return c.shortTitle && c.shortTitle !== c.title ? `${c.title} (${c.shortTitle})` : c.title
}

export const campIri = (client: Client, camp: { id: string }) => client.iri(`camps/${camp.id}`)

export async function listPeriods(client: Client, camp: Camp): Promise<Period[]> {
  const ps = (await client.list('periods', { camp: campIri(client, camp) })).map(toPeriod)
  return ps.sort((a, b) => a.start.localeCompare(b.start))
}

/** Period by id, description, or 1-based index. Default: the only period. */
export async function resolvePeriod(client: Client, camp: Camp, ref?: string): Promise<Period> {
  const ps = await listPeriods(client, camp)
  if (!ref) {
    if (ps.length === 1) return ps[0]
    throw new EcampError('usage', `Camp has ${ps.length} periods; pass --period <id|description|number>`, {
      candidates: ps.map((p) => ({ id: p.id, label: periodLabel(p) })),
    })
  }
  if (/^\d{1,2}$/.test(ref) && Number(ref) >= 1 && Number(ref) <= ps.length) return ps[Number(ref) - 1]
  return pickOne(ref, ps, 'period', [(p) => p.description], periodLabel, (p) => p.id)
}

export const periodLabel = (p: Period) => `${p.description ?? ''} ${p.start}..${p.end}`.trim()

export async function listDays(client: Client, period: Period): Promise<Day[]> {
  return (await client.list(`periods/${period.id}/days`)).map(toDay).sort((a, b) => a.number - b.number)
}

/**
 * A day by number (within a period), date (in any period), or id.
 * Returns the day and its period.
 */
export async function resolveDay(
  client: Client,
  camp: Camp,
  ref: string,
  periodRef?: string,
): Promise<{ day: Day; period: Period }> {
  const periods = periodRef ? [await resolvePeriod(client, camp, periodRef)] : await listPeriods(client, camp)
  if (/^\d{1,3}$/.test(ref)) {
    const period = periodRef ? periods[0] : await resolvePeriod(client, camp, undefined)
    const days = await listDays(client, period)
    const day = days.find((d) => d.number === Number(ref))
    if (!day) throw new EcampError('not_found', `Period has no day ${ref} (it has ${days.length})`)
    return { day, period }
  }
  if (isId(ref)) {
    for (const p of periods) {
      const d = (await listDays(client, p)).find((x) => x.id === ref)
      if (d) return { day: d, period: p }
    }
    throw new EcampError('not_found', `No day with id ${ref}`)
  }
  const date = parseDate(ref)
  for (const p of periods) {
    if (date < p.start || date > p.end) continue
    const d = (await listDays(client, p)).find((x) => x.date === date)
    if (d) return { day: d, period: p }
  }
  throw new EcampError('not_found', `No camp day on ${date}`, {
    candidates: periods.map((p) => ({ id: p.id, label: periodLabel(p) })),
  })
}

export async function listCategories(client: Client, camp: Camp): Promise<Category[]> {
  return (await client.list(`camps/${camp.id}/categories`)).map(toCategory)
}

export async function resolveCategory(client: Client, camp: Camp, ref: string, cats?: Category[]): Promise<Category> {
  const list = cats ?? (await listCategories(client, camp))
  return pickOne(ref, list, 'category', [(c) => c.short, (c) => c.name], (c) => `${c.short} ${c.name}`, (c) => c.id)
}

export async function listActivities(client: Client, camp: Camp): Promise<Activity[]> {
  return (await client.list(`camps/${camp.id}/activities`)).map(toActivity)
}

/** Activity by id, schedule entry number ("3.A", "1.2") or title. */
export async function resolveActivity(client: Client, camp: Camp, ref: string, acts?: Activity[]): Promise<Activity> {
  if (isId(ref)) {
    try {
      return toActivity(await client.get(`activities/${ref}`))
    } catch (e) {
      if (!(e instanceof EcampError && e.code === 'not_found')) throw e
    }
  }
  const list = acts ?? (await listActivities(client, camp))
  const byNumber = list.filter((a) => a.scheduleEntries.some((s) => s.number === ref))
  if (byNumber.length === 1) return byNumber[0]
  return pickOne(ref, list, 'activity', [(a) => a.title], activityLabel, (a) => a.id)
}

export const activityLabel = (a: Activity) =>
  `${a.scheduleEntries.map((s) => s.number).filter(Boolean).join(',')} ${a.title}`.trim()

export async function listCollaborators(client: Client, camp: Camp): Promise<Collaborator[]> {
  return (await client.list('camp_collaborations', { camp: campIri(client, camp) })).map(toCollaborator)
}

/** Collaborator by id, e-mail (invite), name, abbreviation, or user id. "me" = the logged-in user. */
export async function resolveCollaborator(
  client: Client,
  camp: Camp,
  ref: string,
  list?: Collaborator[],
): Promise<Collaborator> {
  const cs = list ?? (await listCollaborators(client, camp))
  if (ref === 'me') {
    const me = idFromIri(client.cred?.user)
    const hit = cs.find((c) => c.userId === me)
    if (hit) return hit
    throw new EcampError('not_found', 'You are not a collaborator of this camp')
  }
  const byUser = cs.filter((c) => c.userId === ref)
  if (byUser.length === 1) return byUser[0]
  return pickOne(
    ref,
    cs,
    'collaborator',
    [(c) => c.name, (c) => c.inviteEmail, (c) => c.abbreviation],
    (c) => `${c.name ?? c.inviteEmail} (${c.role}, ${c.status})`,
    (c) => c.id,
  )
}

export async function listProgressLabels(client: Client, camp: Camp): Promise<ProgressLabel[]> {
  return (await client.list(`camps/${camp.id}/activity_progress_labels`))
    .map(toProgressLabel)
    .sort((a, b) => a.position - b.position)
}

export async function resolveProgressLabel(client: Client, camp: Camp, ref: string): Promise<ProgressLabel> {
  const ls = await listProgressLabels(client, camp)
  return pickOne(ref, ls, 'progress label', [(l) => l.title], (l) => l.title, (l) => l.id)
}

export async function listMaterialLists(client: Client, camp: Camp): Promise<MaterialList[]> {
  return (await client.list('material_lists', { camp: campIri(client, camp) })).map(toMaterialList)
}

export async function resolveMaterialList(client: Client, camp: Camp, ref: string): Promise<MaterialList> {
  const ls = await listMaterialLists(client, camp)
  return pickOne(ref, ls, 'material list', [(l) => l.name], (l) => l.name, (l) => l.id)
}

export async function listChecklists(client: Client, camp: Camp): Promise<Checklist[]> {
  return (await client.list(`camps/${camp.id}/checklists`)).map(toChecklist)
}

export async function resolveChecklist(client: Client, camp: Camp, ref: string): Promise<Checklist> {
  const ls = await listChecklists(client, camp)
  return pickOne(ref, ls, 'checklist', [(l) => l.name], (l) => l.name, (l) => l.id)
}

export async function contentTypes(client: Client): Promise<HalResource[]> {
  return client.list('content_types')
}
