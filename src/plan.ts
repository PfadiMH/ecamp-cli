/**
 * Plan files: a whole camp programme as JSON or YAML, exported by `ecamp export plan` and applied by
 * `ecamp import`. Import is idempotent: activities are matched by title (and category), schedule entries by
 * start time, categories by short name, so re-running a plan only applies the difference.
 * Schema: docs/plan-format.md and schemas/plan.schema.json.
 */
import { randomUUID } from 'node:crypto'
import type { Client, HalResource } from './client.js'
import { idFromIri, link } from './client.js'
import { EcampError } from './errors.js'
import { htmlToMarkdown, textToHtml } from './html.js'
import {
  toActivity,
  toCategory,
  toContentNode,
  toMaterialItem,
  toMaterialList,
  type Activity,
  type Camp,
  type Category,
  type Collaborator,
  type ContentNode,
  type MaterialList,
  type Period,
} from './model.js'
import {
  campIri,
  listActivities,
  listCategories,
  listCollaborators,
  listDays,
  listMaterialLists,
  listPeriods,
  listProgressLabels,
  resolveCollaborator,
} from './resolve.js'
import { addMinutes, fmtTime, parseClock, parseDate, parseDateTime, parseDuration, dayDate } from './time.js'
import { contentTypeIris } from './commands/program.js'
import { log } from './output.js'

export interface PlanScheduleEntry {
  start?: string // "2026-07-12 07:30"
  end?: string // "08:00" or full date/time
  day?: number // day number within the period
  date?: string
  at?: string // "07:30" with day/date
  duration?: string // "30m"
  period?: number | string
}

export interface PlanStoryboardRow {
  time?: string
  text?: string
  responsible?: string
}

export interface PlanMaterial {
  article: string
  quantity?: number | null
  unit?: string | null
  list?: string
}

export interface PlanActivity {
  title: string
  category: string
  location?: string
  progress?: string | null
  responsibles?: string[]
  schedule?: PlanScheduleEntry[]
  /** keyed by content type name (Storycontext, Storyboard, SafetyConsiderations, Notes, Material, LAThematicArea, ...) or instance name */
  content?: Record<string, string | PlanStoryboardRow[] | PlanMaterial[] | string[]>
}

export interface Plan {
  version?: number
  camp?: Partial<Camp> & { title?: string }
  periods?: { description?: string | null; start: string; end: string }[]
  categories?: { short: string; name: string; color?: string; numberingStyle?: string; contentTypes?: string[] }[]
  materialLists?: string[]
  progressLabels?: string[]
  activities?: PlanActivity[]
  dayResponsibles?: { day?: number; date?: string; period?: number | string; who: string[] }[]
}

// ---------------------------------------------------------------- export

const SKIP_KINDS = new Set(['column_layouts', 'responsive_layouts'])

export async function exportPlan(client: Client, camp: Camp, opts: { content: boolean }): Promise<Plan> {
  const [periods, cats, cols, acts, mlists, labels] = await Promise.all([
    listPeriods(client, camp),
    listCategories(client, camp),
    listCollaborators(client, camp),
    listActivities(client, camp),
    listMaterialLists(client, camp),
    listProgressLabels(client, camp),
  ])
  let nodesByRoot = new Map<string, ContentNode[]>()
  let materials: ReturnType<typeof toMaterialItem>[] = []
  if (opts.content) {
    const lists = await Promise.all(periods.map((p) => client.list('content_nodes', { period: client.iri(`periods/${p.id}`) })))
    for (const r of lists.flat()) {
      const root = idFromIri(link(r, 'root'))
      if (!root) continue
      const arr = nodesByRoot.get(root) ?? []
      if (!arr.some((x) => x.id === r.id)) arr.push(toContentNode(r))
      nodesByRoot.set(root, arr)
    }
    materials = (await client.list('material_items', { camp: campIri(client, camp) })).map(toMaterialItem)
  }
  const colName = (id: string) => {
    const c = cols.find((x) => x.id === id)
    return c?.name || c?.inviteEmail || c?.abbreviation || id
  }
  const listName = new Map(mlists.map((l) => [l.id, l.name]))

  const activities: PlanActivity[] = acts
    .sort((a, b) => (a.scheduleEntries[0]?.start ?? '').localeCompare(b.scheduleEntries[0]?.start ?? ''))
    .map((a) => {
      const pa: PlanActivity = {
        title: a.title,
        category: cats.find((c) => c.id === a.categoryId)?.short ?? '',
        ...(a.location && { location: a.location }),
        ...(a.progressLabel && { progress: a.progressLabel }),
        ...(a.responsibles.length && { responsibles: a.responsibles.map(colName) }),
        schedule: a.scheduleEntries
          .sort((x, y) => x.start.localeCompare(y.start))
          .map((s) => ({
            start: `${s.start.slice(0, 10)} ${fmtTime(s.start)}`,
            end: s.end.slice(0, 10) === s.start.slice(0, 10) ? fmtTime(s.end) : `${s.end.slice(0, 10)} ${fmtTime(s.end)}`,
          })),
      }
      if (opts.content && a.rootContentNodeId) {
        const content: NonNullable<PlanActivity['content']> = {}
        const nodes = (nodesByRoot.get(a.rootContentNodeId) ?? []).filter((n) => !SKIP_KINDS.has(n.kind)).sort((x, y) => x.position - y.position)
        for (const n of nodes) {
          const key = n.instanceName || n.type
          const d = (n.data ?? {}) as Record<string, unknown>
          if (n.kind === 'single_texts') {
            const t = htmlToMarkdown(d.html as string)
            if (t) content[key] = t
          } else if (n.kind === 'storyboards') {
            const rows = Object.values((d.sections ?? {}) as Record<string, Record<string, unknown>>)
              .sort((x, y) => (x.position as number) - (y.position as number))
              .map((s) => ({
                ...(s.column1 ? { time: String(s.column1) } : {}),
                text: htmlToMarkdown(s.column2Html as string),
                ...(s.column3 ? { responsible: String(s.column3) } : {}),
              }))
              .filter((r) => r.time || r.text || r.responsible)
            if (rows.length) content[key] = rows
          } else if (n.kind === 'multi_selects') {
            const on = Object.entries((d.options ?? {}) as Record<string, { checked?: boolean }>)
              .filter(([, v]) => v?.checked)
              .map(([k]) => k)
            if (on.length) content[key] = on
          } else if (n.kind === 'material_nodes') {
            const items = materials
              .filter((m) => m.materialNodeId === n.id)
              .map((m) => ({
                article: m.article,
                ...(m.quantity !== null && { quantity: m.quantity }),
                ...(m.unit && { unit: m.unit }),
                list: listName.get(m.materialListId) ?? undefined,
              }))
            if (items.length) content[key] = items as PlanMaterial[]
          }
        }
        if (Object.keys(content).length) pa.content = content
      }
      return pa
    })

  const dayResponsibles: NonNullable<Plan['dayResponsibles']> = []
  for (const [pi, p] of periods.entries()) {
    for (const d of await listDays(client, p)) {
      if (d.responsibles.length) dayResponsibles.push({ period: pi + 1, day: d.number, who: d.responsibles.map(colName) })
    }
  }

  return {
    version: 1,
    camp: {
      title: camp.title,
      shortTitle: camp.shortTitle,
      motto: camp.motto,
      addressName: camp.addressName,
      addressStreet: camp.addressStreet,
      addressZipcode: camp.addressZipcode,
      addressCity: camp.addressCity,
      organizer: camp.organizer,
      kind: camp.kind,
    },
    periods: periods.map((p) => ({ description: p.description, start: p.start, end: p.end })),
    categories: cats.map((c) => ({ short: c.short, name: c.name, color: c.color, numberingStyle: c.numberingStyle, contentTypes: c.preferredContentTypes })),
    materialLists: mlists.filter((l) => !l.personalForCollaboratorId).map((l) => l.name),
    ...(labels.length && { progressLabels: labels.map((l) => l.title) }),
    activities,
    ...(dayResponsibles.length && { dayResponsibles }),
  }
}

// ---------------------------------------------------------------- import

export interface ImportReport {
  camp: { id: string; title: string; created: boolean }
  created: Record<string, number>
  updated: Record<string, number>
  deleted: Record<string, number>
  unchanged: Record<string, number>
  warnings: string[]
  activities: { title: string; id: string; action: 'created' | 'updated' | 'unchanged' }[]
}

export interface ImportOptions {
  /** shift all plan dates so the plan's first period starts on this date */
  shiftTo?: string
  /** remove schedule entries of matched activities that are not in the plan */
  pruneSchedule?: boolean
  /** delete activities in the camp that are not in the plan (dangerous; needs --yes upstream) */
  pruneActivities?: boolean
  /** skip content */
  noContent?: boolean
}

const bump = (o: Record<string, number>, k: string, n = 1) => (o[k] = (o[k] ?? 0) + n)

export function validatePlan(plan: unknown): Plan {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)) throw new EcampError('validation', 'Plan must be an object')
  const p = plan as Plan
  const errs: { propertyPath: string; message: string }[] = []
  if (p.activities !== undefined && !Array.isArray(p.activities)) errs.push({ propertyPath: 'activities', message: 'must be a list' })
  for (const [i, a] of (p.activities ?? []).entries()) {
    if (!a || typeof a !== 'object') {
      errs.push({ propertyPath: `activities[${i}]`, message: 'must be an object' })
      continue
    }
    if (!a.title) errs.push({ propertyPath: `activities[${i}].title`, message: 'required' })
    if (!a.category) errs.push({ propertyPath: `activities[${i}].category`, message: 'required' })
    if (a.schedule !== undefined && !Array.isArray(a.schedule)) errs.push({ propertyPath: `activities[${i}].schedule`, message: 'must be a list' })
  }
  for (const [i, c] of (p.categories ?? []).entries()) {
    if (!c.short || !c.name) errs.push({ propertyPath: `categories[${i}]`, message: 'short and name are required' })
  }
  for (const [i, pr] of (p.periods ?? []).entries()) {
    if (!pr.start || !pr.end) errs.push({ propertyPath: `periods[${i}]`, message: 'start and end are required' })
  }
  if (errs.length) throw new EcampError('validation', `Plan is invalid (${errs.length} problem${errs.length > 1 ? 's' : ''})`, { violations: errs })
  return p
}

/** Throws a validation error listing every schedule entry that does not fit the camp's periods. */
export function checkPlanSchedule(plan: Plan, ctx: { periods: Period[]; planPeriods: NonNullable<Plan['periods']>; shiftDays: number }) {
  const errs: { propertyPath: string; message: string }[] = []
  for (const [i, a] of (plan.activities ?? []).entries()) {
    for (const [j, e] of (a.schedule ?? []).entries()) {
      try {
        resolveEntry(e, ctx)
      } catch (err) {
        errs.push({ propertyPath: `activities[${i}].schedule[${j}] (${a.title})`, message: (err as Error).message })
      }
    }
  }
  if (errs.length) throw new EcampError('validation', `${errs.length} schedule entr${errs.length > 1 ? 'ies do' : 'y does'} not fit the camp`, { violations: errs, hint: 'Check the dates, or use --shift-to <start date>' })
}

/** Days between the plan's first period and a target start date. */
export function planShiftDays(plan: Plan, target: string | undefined): number {
  if (!target || !plan.periods?.[0]) return 0
  return Math.round((Date.parse(parseDate(target)) - Date.parse(parseDate(String(plan.periods[0].start)))) / 86400000)
}

function shiftDate(date: string, days: number) {
  return dayDate(date, days + 1)
}

/** Resolve a plan schedule entry to start/end (+ period) in the target camp. */
function resolveEntry(
  e: PlanScheduleEntry,
  ctx: { periods: Period[]; planPeriods: NonNullable<Plan['periods']>; shiftDays: number },
): { start: string; end: string; period: Period } {
  let start: string
  if (e.start) {
    start = parseDateTime(String(e.start))
    if (ctx.shiftDays) start = addMinutes(start, ctx.shiftDays * 1440)
  } else if (e.day !== undefined || e.date) {
    if (!e.at) throw new EcampError('validation', 'schedule entry with day/date needs "at"')
    let date: string
    if (e.date) date = shiftDate(parseDate(String(e.date)), ctx.shiftDays)
    else {
      const pi = e.period !== undefined ? Number(e.period) - 1 : 0
      const p = ctx.periods[pi]
      if (!p) throw new EcampError('validation', `schedule entry: no period ${e.period}`)
      date = dayDate(p.start, Number(e.day))
    }
    start = `${date}T${parseClock(String(e.at))}:00+00:00`
  } else throw new EcampError('validation', 'schedule entry needs start, or day/date + at')
  let end: string
  if (e.end) {
    const s = String(e.end)
    end = /^\d{1,2}(:\d{2})?$/.test(s) ? `${start.slice(0, 10)}T${parseClock(s)}:00+00:00` : parseDateTime(s)
    if (e.start && !/^\d{1,2}(:\d{2})?$/.test(s) && ctx.shiftDays) end = addMinutes(end, ctx.shiftDays * 1440)
    if (end <= start) end = addMinutes(end, 1440) // "22:00-01:00" crosses midnight
  } else end = addMinutes(start, e.duration ? parseDuration(String(e.duration)) : 60)
  const date = start.slice(0, 10)
  const period = ctx.periods.find((p) => date >= p.start && date <= p.end)
  if (!period) throw new EcampError('validation', `${date} is outside every period of the camp`)
  return { start, end, period }
}

/** Find the content node for a plan content key, creating it in the activity's layout if missing. */
export async function findOrCreateContentNode(
  client: Client,
  key: string,
  nodes: ContentNode[],
  types: HalResource[],
  report: ImportReport,
): Promise<ContentNode | undefined> {
  const k = key.toLowerCase()
  const hit = nodes.find((n) => n.instanceName?.toLowerCase() === k) ?? nodes.find((n) => n.type.toLowerCase() === k && !SKIP_KINDS.has(n.kind))
  if (hit) return hit
  const type = types.find((t) => String(t.name).toLowerCase() === k)
  if (!type) {
    report.warnings.push(`unknown content type "${key}" (known: ${types.map((t) => t.name).join(', ')})`)
    return undefined
  }
  const responsive = nodes.find((n) => n.kind === 'responsive_layouts')
  const root = nodes.find((n) => n.kind === 'column_layouts' && !n.parentId) ?? nodes.find((n) => n.kind === 'column_layouts')
  const parent = responsive ?? root
  if (!parent) {
    report.warnings.push(`no layout to add "${key}" to`)
    return undefined
  }
  let slot = '1'
  if (parent.kind === 'responsive_layouts') slot = ['Storyboard', 'Material'].includes(String(type.name)) ? 'main' : 'aside-top'
  else slot = ((parent.data as { columns?: { slot: string }[] })?.columns?.[0]?.slot as string) ?? '1'
  const siblings = nodes.filter((n) => n.parentId === parent.id && n.slot === slot)
  const contentNodesHref = link(type, 'contentNodes') ?? ''
  const collection = contentNodesHref.split('?')[0] // e.g. /api/content_node/single_texts
  const res = await client.post(collection, {
    parent: parent.iri,
    slot,
    position: siblings.length ? Math.max(...siblings.map((s) => s.position)) + 1 : 0,
    contentType: client.iri(`content_types/${type.id}`),
  })
  bump(report.created, 'contentNodes')
  const node = client.dryRun
    ? { id: String(res.id), type: String(type.name), kind: collection.split('/').pop()!, parentId: parent.id, slot, position: 0, instanceName: null, data: null, iri: link(res, 'self')! }
    : toContentNode(res)
  nodes.push(node)
  return node
}

export async function applyContent(
  client: Client,
  camp: Camp,
  node: ContentNode,
  value: unknown,
  deps: { materialLists: MaterialList[]; report: ImportReport },
): Promise<void> {
  const { report } = deps
  const d = (node.data ?? {}) as Record<string, unknown>
  switch (node.kind) {
    case 'single_texts': {
      const html = textToHtml(String(value ?? ''))
      if ((d.html ?? '') === html) return void bump(report.unchanged, 'content')
      await client.patch(node.iri, { data: { html } })
      return void bump(report.updated, 'content')
    }
    case 'storyboards': {
      const rows = (Array.isArray(value) ? value : [{ text: String(value ?? '') }]) as PlanStoryboardRow[]
      const old = (d.sections ?? {}) as Record<string, Record<string, unknown>>
      const oldRows = Object.values(old)
        .sort((x, y) => (x.position as number) - (y.position as number))
        .map((s) => [String(s.column1 ?? ''), String(s.column2Html ?? ''), String(s.column3 ?? '')].join('\u0000'))
      const newRows = rows.map((r) => [String(r.time ?? ''), textToHtml(String(r.text ?? '')), String(r.responsible ?? '')].join('\u0000'))
      if (JSON.stringify(oldRows) === JSON.stringify(newRows)) return void bump(report.unchanged, 'content')
      const sections: Record<string, unknown> = {}
      for (const id of Object.keys(old)) sections[id] = null
      rows.forEach((r, i) => {
        sections[randomUUID()] = { column1: String(r.time ?? ''), column2Html: textToHtml(String(r.text ?? '')), column3: String(r.responsible ?? ''), position: i }
      })
      await client.patch(node.iri, { data: { sections } })
      return void bump(report.updated, 'content')
    }
    case 'multi_selects': {
      const want = new Set((Array.isArray(value) ? value : [value]).map((x) => String(x)))
      const opts = (d.options ?? {}) as Record<string, { checked?: boolean }>
      const known = Object.keys(opts)
      for (const w of want) if (!known.includes(w)) report.warnings.push(`${node.type}: unknown option "${w}" (known: ${known.join(', ')})`)
      const next: Record<string, { checked: boolean }> = {}
      let changed = false
      for (const k of known) {
        next[k] = { checked: want.has(k) }
        if (!!opts[k]?.checked !== want.has(k)) changed = true
      }
      if (!changed) return void bump(report.unchanged, 'content')
      await client.patch(node.iri, { data: { options: next } })
      return void bump(report.updated, 'content')
    }
    case 'material_nodes': {
      const items = (Array.isArray(value) ? value : []) as PlanMaterial[]
      const existing = node.id.startsWith('dryrun')
        ? []
        : (await client.list('material_items', { materialNode: node.iri })).map(toMaterialItem)
      const seen = new Set<string>()
      for (const it of items) {
        if (!it?.article) continue
        const listNameWanted = it.list ?? deps.materialLists.find((l) => !l.personalForCollaboratorId)?.name ?? 'Material'
        let list = deps.materialLists.find((l) => l.name.toLowerCase() === listNameWanted.toLowerCase())
        if (!list) {
          const res = await client.post('material_lists', { camp: campIri(client, camp), name: listNameWanted })
          list = client.dryRun ? { id: String(res.id), campId: camp.id, name: listNameWanted, itemCount: 0, personalForCollaboratorId: null } : toMaterialList(res)
          deps.materialLists.push(list)
          bump(report.created, 'materialLists')
        }
        const match = existing.find((m) => m.article.toLowerCase() === it.article.toLowerCase() && !seen.has(m.id))
        const body = { article: it.article, quantity: it.quantity ?? null, unit: it.unit ?? null, materialList: client.iri(`material_lists/${list.id}`) }
        if (match) {
          seen.add(match.id)
          if (match.quantity === body.quantity && (match.unit ?? null) === body.unit && match.materialListId === list.id) {
            bump(report.unchanged, 'materialItems')
            continue
          }
          await client.patch(`material_items/${match.id}`, body)
          bump(report.updated, 'materialItems')
        } else {
          await client.post('material_items', { ...body, materialNode: node.iri })
          bump(report.created, 'materialItems')
        }
      }
      for (const m of existing) {
        if (seen.has(m.id)) continue
        await client.delete(`material_items/${m.id}`)
        bump(report.deleted, 'materialItems')
      }
      return
    }
    default:
      report.warnings.push(`content "${node.type}" (${node.kind}) cannot be set from a plan`)
  }
}

export async function importPlan(client: Client, camp: Camp, plan: Plan, opts: ImportOptions, createdCamp = false): Promise<ImportReport> {
  const report: ImportReport = {
    camp: { id: camp.id, title: camp.title, created: createdCamp },
    created: {},
    updated: {},
    deleted: {},
    unchanged: {},
    warnings: [],
    activities: [],
  }
  const periods = createdCamp && client.dryRun
    ? (plan.periods ?? []).map((p, i) => ({ id: `dryrun-period-${i + 1}`, campId: camp.id, description: p.description ?? null, start: parseDate(String(p.start)), end: parseDate(String(p.end)) }))
    : await listPeriods(client, camp)
  if (!periods.length) throw new EcampError('validation', 'Camp has no periods')
  const planPeriods = plan.periods ?? []
  let shiftDays = 0
  if (opts.shiftTo && planPeriods[0]) {
    shiftDays = Math.round((Date.parse(parseDate(opts.shiftTo)) - Date.parse(parseDate(String(planPeriods[0].start)))) / 86400000)
  }

  // validate every schedule entry before the first write, so a bad plan changes nothing
  const ctx = { periods, planPeriods, shiftDays }
  checkPlanSchedule(plan, ctx)

  // categories
  let cats: Category[] = createdCamp && client.dryRun ? [] : await listCategories(client, camp)
  for (const pc of plan.categories ?? []) {
    const ex = cats.find((c) => c.short === pc.short)
    if (ex) {
      bump(report.unchanged, 'categories')
      continue
    }
    const res = await client.post('categories', {
      camp: campIri(client, camp),
      short: pc.short,
      name: pc.name,
      color: pc.color ?? '#4DBB52',
      numberingStyle: pc.numberingStyle ?? '1',
      preferredContentTypes: await contentTypeIris(client, pc.contentTypes ?? []),
    })
    cats.push(client.dryRun ? { id: String(res.id), campId: camp.id, short: pc.short, name: pc.name, color: pc.color ?? '', numberingStyle: '1', preferredContentTypes: [] } : toCategory(res))
    bump(report.created, 'categories')
  }
  const catFor = (ref: string) => {
    const c = cats.find((x) => x.short === ref) ?? cats.find((x) => x.name.toLowerCase() === ref.toLowerCase()) ?? cats.find((x) => x.short.toLowerCase() === ref.toLowerCase())
    if (!c) throw new EcampError('validation', `Unknown category "${ref}" (camp has: ${cats.map((x) => x.short).join(', ')}). Add it under "categories:" in the plan.`)
    return c
  }

  // material lists
  const materialLists: MaterialList[] = createdCamp && client.dryRun ? [] : await listMaterialLists(client, camp)
  for (const name of plan.materialLists ?? []) {
    if (materialLists.some((l) => l.name.toLowerCase() === name.toLowerCase())) {
      bump(report.unchanged, 'materialLists')
      continue
    }
    const res = await client.post('material_lists', { camp: campIri(client, camp), name })
    materialLists.push(client.dryRun ? { id: String(res.id), campId: camp.id, name, itemCount: 0, personalForCollaboratorId: null } : toMaterialList(res))
    bump(report.created, 'materialLists')
  }

  const cols: Collaborator[] = createdCamp && client.dryRun ? [] : await listCollaborators(client, camp)
  const labels = createdCamp && client.dryRun ? [] : await listProgressLabels(client, camp)
  for (const [i, title] of (plan.progressLabels ?? []).entries()) {
    if (labels.some((l) => l.title.toLowerCase() === title.toLowerCase())) {
      bump(report.unchanged, 'progressLabels')
      continue
    }
    const res = await client.post('activity_progress_labels', { camp: campIri(client, camp), title, position: labels.length + i + 1 })
    labels.push({ id: String(res.id), campId: camp.id, title, position: labels.length + 1 })
    bump(report.created, 'progressLabels')
  }
  const types = plan.activities?.some((a) => a.content) && !opts.noContent ? await client.list('content_types') : []
  const colIds = async (refs: string[] | undefined) => {
    const ids: string[] = []
    for (const r of refs ?? []) {
      try {
        ids.push((await resolveCollaborator(client, camp, r, cols)).id)
      } catch (e) {
        report.warnings.push(`responsible "${r}": ${(e as Error).message}`)
      }
    }
    return ids
  }

  let acts: Activity[] = createdCamp && client.dryRun ? [] : await listActivities(client, camp)
  const matched = new Set<string>()

  for (const pa of plan.activities ?? []) {
    const cat = catFor(pa.category)
    const entries = (pa.schedule ?? []).map((e) => resolveEntry(e, ctx))
    let act =
      acts.find((a) => !matched.has(a.id) && a.title === pa.title && a.categoryId === cat.id) ??
      acts.find((a) => !matched.has(a.id) && a.title === pa.title)
    let action: 'created' | 'updated' | 'unchanged' = 'unchanged'
    const label = pa.progress ? labels.find((l) => l.title.toLowerCase() === String(pa.progress).toLowerCase()) : undefined
    if (pa.progress && !label) report.warnings.push(`${pa.title}: unknown progress label "${pa.progress}"`)

    if (!act) {
      const first = entries[0] ?? resolveEntry({ start: `${periods[0].start} 00:00`, duration: '60' }, { ...ctx, shiftDays: 0 })
      if (!entries.length) report.warnings.push(`${pa.title}: no schedule in plan, placed at ${periods[0].start} 00:00`)
      const res = await client.post('activities', {
        title: pa.title,
        location: pa.location ?? '',
        category: client.iri(`categories/${cat.id}`),
        ...(label && { progressLabel: client.iri(`activity_progress_labels/${label.id}`) }),
        scheduleEntries: [{ period: client.iri(`periods/${first.period.id}`), start: first.start, end: first.end }],
      })
      act = client.dryRun
        ? { id: String(res.id), campId: camp.id, title: pa.title, location: pa.location ?? '', categoryId: cat.id, progressLabelId: null, progressLabel: null, rootContentNodeId: null, scheduleEntries: [{ id: 'dryrun-entry', activityId: String(res.id), periodId: first.period.id, dayId: null, number: null, dayNumber: null, start: first.start, end: first.end, left: null, width: null }], responsibles: [] }
        : toActivity(res)
      acts.push(act)
      bump(report.created, 'activities')
      bump(report.created, 'scheduleEntries')
      action = 'created'
    } else {
      const body: Record<string, unknown> = {}
      if (pa.location !== undefined && pa.location !== act.location) body.location = pa.location
      if (act.categoryId !== cat.id) body.category = client.iri(`categories/${cat.id}`)
      if (label && act.progressLabelId !== label.id) body.progressLabel = client.iri(`activity_progress_labels/${label.id}`)
      if (Object.keys(body).length) {
        await client.patch(`activities/${act.id}`, body)
        bump(report.updated, 'activities')
        action = 'updated'
      } else bump(report.unchanged, 'activities')
    }
    matched.add(act.id)

    // schedule entries: ensure each plan entry exists (matched by start), optionally prune others
    const have = [...act.scheduleEntries]
    const used = new Set<string>()
    for (const e of entries) {
      const ex = have.find((s) => !used.has(s.id) && s.start === e.start)
      if (ex) {
        used.add(ex.id)
        if (ex.end !== e.end) {
          await client.patch(`schedule_entries/${ex.id}`, { end: e.end })
          bump(report.updated, 'scheduleEntries')
          if (action === 'unchanged') action = 'updated'
        } else if (action !== 'created' || ex.id !== have[0]?.id) bump(report.unchanged, 'scheduleEntries')
        continue
      }
      await client.post('schedule_entries', {
        activity: client.iri(`activities/${act.id}`),
        period: client.iri(`periods/${e.period.id}`),
        start: e.start,
        end: e.end,
      })
      bump(report.created, 'scheduleEntries')
      if (action === 'unchanged') action = 'updated'
    }
    const stale = entries.length && !opts.pruneSchedule ? have.filter((s) => !used.has(s.id) && !s.id.startsWith('dryrun')) : []
    if (stale.length) {
      report.warnings.push(
        `${pa.title}: ${stale.length} schedule entr${stale.length > 1 ? 'ies' : 'y'} in the camp not in the plan (${stale.map((s) => fmtTime(s.start) + ' ' + s.start.slice(0, 10)).join(', ')}); moved in the web app? Update the plan or use --prune-schedule`,
      )
    }
    if (opts.pruneSchedule && entries.length) {
      for (const s of have) {
        if (used.has(s.id)) continue
        await client.delete(`schedule_entries/${s.id}`)
        bump(report.deleted, 'scheduleEntries')
        if (action === 'unchanged') action = 'updated'
      }
    }

    // responsibles
    for (const id of await colIds(pa.responsibles)) {
      if (act.responsibles.includes(id)) continue
      await client.post('activity_responsibles', { activity: client.iri(`activities/${act.id}`), campCollaboration: client.iri(`camp_collaborations/${id}`) })
      act.responsibles.push(id)
      bump(report.created, 'responsibles')
      if (action === 'unchanged') action = 'updated'
    }

    // content
    if (pa.content && !opts.noContent) {
      let nodes: ContentNode[] = []
      if (act.id.startsWith('dryrun')) {
        for (const [key, value] of Object.entries(pa.content)) {
          client.planned.push({ method: 'CONTENT', path: `/api/activities/${act.id}#${key}`, body: value })
        }
        bump(report.created, 'contentBlocks (preview)', Object.keys(pa.content).length)
      } else {
        const fresh = toActivity(await client.get(`activities/${act.id}`))
        if (fresh.rootContentNodeId) {
          const rootHref = link(await client.get(`activities/${act.id}`), 'rootContentNode')!
          nodes = (await client.list('content_nodes', { root: rootHref })).map(toContentNode)
        }
        for (const [key, value] of Object.entries(pa.content)) {
          const node = await findOrCreateContentNode(client, key, nodes, types, report)
          if (!node) continue
          const before = { ...report.updated }
          await applyContent(client, camp, node, value, { materialLists, report })
          if (action === 'unchanged' && JSON.stringify(before) !== JSON.stringify(report.updated)) action = 'updated'
        }
      }
    }
    report.activities.push({ title: pa.title, id: act.id, action })
    log(`${action}: ${pa.title}`)
  }

  if (opts.pruneActivities) {
    for (const a of acts) {
      if (matched.has(a.id)) continue
      await client.delete(`activities/${a.id}`)
      bump(report.deleted, 'activities')
    }
  }

  // day responsibles
  for (const dr of plan.dayResponsibles ?? []) {
    const pi = dr.period !== undefined ? Number(dr.period) - 1 : 0
    let date: string
    if (dr.date) date = shiftDate(parseDate(String(dr.date)), shiftDays)
    else if (periods[pi]) date = dayDate(periods[pi].start, Number(dr.day))
    else {
      report.warnings.push(`dayResponsibles: no period ${dr.period}`)
      continue
    }
    const period = periods.find((p) => date >= p.start && date <= p.end)
    if (!period || period.id.startsWith('dryrun')) {
      if (!period) report.warnings.push(`dayResponsibles: ${date} is outside the camp`)
      continue
    }
    const day = (await listDays(client, period)).find((d) => d.date === date)
    if (!day) continue
    for (const id of await colIds(dr.who)) {
      if (day.responsibles.includes(id)) {
        bump(report.unchanged, 'dayResponsibles')
        continue
      }
      await client.post('day_responsibles', { day: client.iri(`days/${day.id}`), campCollaboration: client.iri(`camp_collaborations/${id}`) })
      bump(report.created, 'dayResponsibles')
    }
  }
  return report
}
