/**
 * Flat, stable views of eCamp resources. `--json` output always uses these shapes (documented in
 * docs/json-schemas.md), never raw HAL, so scripts don't break when the API adds links or embeds.
 * Use `ecamp api get <path>` for raw HAL.
 */
import { embeddedItems, idFromIri, link, type HalResource } from './client.js'

const str = (v: unknown) => (v === undefined ? null : (v as string | null))

function embedded(r: HalResource, rel: string): HalResource | undefined {
  const e = r._embedded?.[rel]
  return Array.isArray(e) ? undefined : e
}
function embeddedList(r: HalResource, rel: string): HalResource[] {
  const e = r._embedded?.[rel]
  return Array.isArray(e) ? e : []
}

export interface Camp {
  id: string
  title: string
  shortTitle: string | null
  motto: string | null
  isPrototype: boolean
  isShared: boolean
  kind: string | null
  organizer: string | null
  addressName: string | null
  addressStreet: string | null
  addressZipcode: string | null
  addressCity: string | null
  coachName: string | null
  courseNumber: string | null
  courseKind: string | null
  trainingAdvisorName: string | null
  printYSLogoOnPicasso: boolean
  creatorId: string | null
}

export function toCamp(r: HalResource): Camp {
  return {
    id: r.id as string,
    title: r.title as string,
    shortTitle: str(r.shortTitle),
    motto: str(r.motto),
    isPrototype: !!r.isPrototype,
    isShared: !!r.isShared,
    kind: str(r.kind),
    organizer: str(r.organizer),
    addressName: str(r.addressName),
    addressStreet: str(r.addressStreet),
    addressZipcode: str(r.addressZipcode),
    addressCity: str(r.addressCity),
    coachName: str(r.coachName),
    courseNumber: str(r.courseNumber),
    courseKind: str(r.courseKind),
    trainingAdvisorName: str(r.trainingAdvisorName),
    printYSLogoOnPicasso: !!r.printYSLogoOnPicasso,
    creatorId: idFromIri(link(r, 'creator')) ?? null,
  }
}

export interface Period {
  id: string
  campId: string
  description: string | null
  start: string
  end: string
}
export function toPeriod(r: HalResource): Period {
  return {
    id: r.id as string,
    campId: idFromIri(link(r, 'camp'))!,
    description: str(r.description),
    start: r.start as string,
    end: r.end as string,
  }
}

export interface Day {
  id: string
  periodId: string
  number: number
  dayOffset: number
  date: string
  responsibles: string[]
}
export function toDay(r: HalResource): Day {
  return {
    id: r.id as string,
    periodId: idFromIri(link(r, 'period'))!,
    number: r.number as number,
    dayOffset: r.dayOffset as number,
    date: String(r.start).slice(0, 10),
    responsibles: embeddedList(r, 'dayResponsibles')
      .map((d) => idFromIri(link(d, 'campCollaboration')))
      .filter((x): x is string => !!x),
  }
}

export interface Category {
  id: string
  campId: string
  short: string
  name: string
  color: string
  numberingStyle: string
  preferredContentTypes: string[]
}
export function toCategory(r: HalResource): Category {
  return {
    id: r.id as string,
    campId: idFromIri(link(r, 'camp'))!,
    short: r.short as string,
    name: r.name as string,
    color: r.color as string,
    numberingStyle: r.numberingStyle as string,
    preferredContentTypes: embeddedList(r, 'preferredContentTypes').map((c) => c.name as string),
  }
}

export interface ScheduleEntry {
  id: string
  activityId: string
  periodId: string | null
  dayId: string | null
  number: string | null
  dayNumber: number | null
  start: string
  end: string
  left: number | null
  width: number | null
  /** filled in when listing schedule entries together with their activities */
  title?: string
  category?: string
  location?: string
}
export function toScheduleEntry(r: HalResource): ScheduleEntry {
  return {
    id: r.id as string,
    activityId: idFromIri(link(r, 'activity'))!,
    periodId: idFromIri(link(r, 'period')) ?? null,
    dayId: idFromIri(link(r, 'day')) ?? null,
    number: str(r.number),
    dayNumber: (r.dayNumber as number) ?? null,
    start: r.start as string,
    end: r.end as string,
    left: (r.left as number) ?? null,
    width: (r.width as number) ?? null,
  }
}

export interface Activity {
  id: string
  campId: string
  title: string
  location: string
  categoryId: string | null
  progressLabelId: string | null
  progressLabel: string | null
  rootContentNodeId: string | null
  scheduleEntries: ScheduleEntry[]
  responsibles: string[]
}
export function toActivity(r: HalResource): Activity {
  const pl = embedded(r, 'progressLabel')
  return {
    id: r.id as string,
    campId: idFromIri(link(r, 'camp'))!,
    title: r.title as string,
    location: (r.location as string) ?? '',
    categoryId: idFromIri(link(r, 'category')) ?? null,
    progressLabelId: idFromIri(link(r, 'progressLabel')) ?? null,
    progressLabel: (pl?.title as string) ?? null,
    rootContentNodeId: idFromIri(link(r, 'rootContentNode')) ?? null,
    scheduleEntries: embeddedList(r, 'scheduleEntries').map(toScheduleEntry),
    responsibles: embeddedList(r, 'activityResponsibles')
      .map((a) => idFromIri(link(a, 'campCollaboration')))
      .filter((x): x is string => !!x),
  }
}

export interface Collaborator {
  id: string
  campId: string
  userId: string | null
  name: string | null
  inviteEmail: string | null
  role: 'manager' | 'member' | 'guest' | string
  status: 'invited' | 'established' | 'inactive' | string
  abbreviation: string | null
  color: string | null
}
export function toCollaborator(r: HalResource): Collaborator {
  const u = embedded(r, 'user')
  return {
    id: r.id as string,
    campId: idFromIri(link(r, 'camp'))!,
    userId: idFromIri(link(r, 'user')) ?? null,
    name: (u?.displayName as string) ?? null,
    inviteEmail: str(r.inviteEmail),
    role: r.role as string,
    status: r.status as string,
    abbreviation: str(r.abbreviation) ?? (u?.abbreviation as string) ?? null,
    color: str(r.color) ?? (u?.color as string) ?? null,
  }
}

export function collaboratorLabel(c: Collaborator): string {
  return c.name ?? c.inviteEmail ?? c.id
}

export interface ProgressLabel {
  id: string
  campId: string
  title: string
  position: number
}
export function toProgressLabel(r: HalResource): ProgressLabel {
  return {
    id: r.id as string,
    campId: idFromIri(link(r, 'camp'))!,
    title: r.title as string,
    position: r.position as number,
  }
}

export interface ContentNode {
  id: string
  /** content type name, e.g. Storyboard, Storycontext, Notes, Material, LAThematicArea */
  type: string
  /** API collection, e.g. single_texts, storyboards */
  kind: string
  parentId: string | null
  slot: string | null
  position: number
  instanceName: string | null
  data: unknown
  iri: string
}
export function toContentNode(r: HalResource): ContentNode {
  const iri = link(r, 'self')!
  const parts = iri.split('/')
  return {
    id: r.id as string,
    type: r.contentTypeName as string,
    kind: parts[parts.length - 2],
    parentId: idFromIri(link(r, 'parent')) ?? null,
    slot: str(r.slot),
    position: (r.position as number) ?? 0,
    instanceName: str(r.instanceName),
    data: r.data ?? null,
    iri,
  }
}

export interface MaterialList {
  id: string
  campId: string
  name: string
  itemCount: number | null
  personalForCollaboratorId: string | null
}
export function toMaterialList(r: HalResource): MaterialList {
  return {
    id: r.id as string,
    campId: idFromIri(link(r, 'camp'))!,
    name: r.name as string,
    itemCount: (r.itemCount as number) ?? null,
    personalForCollaboratorId: idFromIri(link(r, 'campCollaboration')) ?? null,
  }
}

export interface MaterialItem {
  id: string
  materialListId: string
  article: string
  quantity: number | null
  unit: string | null
  periodId: string | null
  materialNodeId: string | null
  done?: boolean
}
export function toMaterialItem(r: HalResource): MaterialItem {
  return {
    id: r.id as string,
    materialListId: idFromIri(link(r, 'materialList'))!,
    article: r.article as string,
    quantity: (r.quantity as number) ?? null,
    unit: str(r.unit),
    periodId: idFromIri(link(r, 'period')) ?? null,
    materialNodeId: idFromIri(link(r, 'materialNode')) ?? null,
    ...(r.done !== undefined && { done: !!r.done }),
  }
}

export interface Checklist {
  id: string
  campId: string | null
  name: string
  isPrototype: boolean
}
export function toChecklist(r: HalResource): Checklist {
  return {
    id: r.id as string,
    campId: idFromIri(link(r, 'camp')) ?? null,
    name: r.name as string,
    isPrototype: !!r.isPrototype,
  }
}

export interface ChecklistItem {
  id: string
  checklistId: string
  parentId: string | null
  text: string
  position: number
}
export function toChecklistItem(r: HalResource): ChecklistItem {
  return {
    id: r.id as string,
    checklistId: idFromIri(link(r, 'checklist'))!,
    parentId: idFromIri(link(r, 'parent')) ?? null,
    text: r.text as string,
    position: (r.position as number) ?? 0,
  }
}

export interface Comment {
  id: string
  campId: string
  activityId: string | null
  parentId: string | null
  author: string | null
  textHtml: string
  createTime: string | null
}
export function toComment(r: HalResource): Comment {
  const a = embedded(r, 'author')
  return {
    id: r.id as string,
    campId: idFromIri(link(r, 'camp'))!,
    activityId: idFromIri(link(r, 'activity')) ?? null,
    parentId: idFromIri(link(r, 'parent')) ?? null,
    author: (a?.displayName as string) ?? idFromIri(link(r, 'author')) ?? null,
    textHtml: (r.textHtml as string) ?? '',
    createTime: str(r.createTime),
  }
}

export { embeddedItems }
