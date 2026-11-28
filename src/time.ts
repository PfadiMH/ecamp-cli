/**
 * eCamp stores times as "floating" local camp time encoded in UTC: 15:00 at the camp is sent and returned as
 * 2037-07-16T15:00:00+00:00. So we never convert time zones: what you type is what eCamp shows.
 */
import { EcampError } from './errors.js'

/** "2026-07-12" -> same; "12.7.2026" -> "2026-07-12"; "today"/"heute" allowed. */
export function parseDate(input: string): string {
  const s = input.trim().toLowerCase()
  if (s === 'today' || s === 'heute') return new Date().toISOString().slice(0, 10)
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  let ymd: [string, string, string] | undefined
  if (m) ymd = [m[1], m[2], m[3]]
  m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/)
  if (m) ymd = [m[3], m[2], m[1]]
  if (!ymd) throw new EcampError('usage', `Invalid date "${input}" (use YYYY-MM-DD or DD.MM.YYYY)`)
  const iso = `${ymd[0]}-${ymd[1].padStart(2, '0')}-${ymd[2].padStart(2, '0')}`
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) {
    throw new EcampError('usage', `"${input}" is not a calendar date`)
  }
  return iso
}

/** "HH:MM" or "H" -> "HH:MM" */
export function parseClock(input: string): string {
  const m = input.trim().match(/^(\d{1,2})(?::|h|\.)?(\d{2})?$/)
  if (!m) throw new EcampError('usage', `Invalid time "${input}" (use HH:MM)`)
  const h = Number(m[1])
  const min = Number(m[2] ?? '0')
  if (h > 24 || min > 59) throw new EcampError('usage', `Invalid time "${input}"`)
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

/** Accepts "2026-07-12 14:00", "2026-07-12T14:00", ISO with offset (offset ignored, see above). */
export function parseDateTime(input: string): string {
  const s = input.trim()
  const m = s.match(/^(\S+?)[ T](\d{1,2}(?::\d{2})?)(?::\d{2})?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/)
  if (!m) throw new EcampError('usage', `Invalid date/time "${input}" (use "YYYY-MM-DD HH:MM")`)
  return `${parseDate(m[1])}T${parseClock(m[2])}:00+00:00`
}

/** Add minutes to an eCamp datetime string. */
export function addMinutes(iso: string, minutes: number): string {
  const d = new Date(iso)
  d.setUTCMinutes(d.getUTCMinutes() + minutes)
  return toEcamp(d)
}

export function toEcamp(d: Date): string {
  return d.toISOString().replace(/\.\d{3}Z$/, '+00:00')
}

/** "1h30", "90m", "90", "1:30", "2h" -> minutes */
export function parseDuration(input: string): number {
  const s = input.trim().toLowerCase()
  let m = s.match(/^(\d+)h(?:(\d+)m?)?$/)
  if (m) return Number(m[1]) * 60 + Number(m[2] ?? 0)
  m = s.match(/^(\d+):(\d{2})$/)
  if (m) return Number(m[1]) * 60 + Number(m[2])
  m = s.match(/^(\d+)(?:m|min)?$/)
  if (m) return Number(m[1])
  throw new EcampError('usage', `Invalid duration "${input}" (e.g. 90m, 1h30, 1:30)`)
}

/** Display form: "2026-07-12 14:00" */
export function fmtDateTime(iso: string | undefined | null): string {
  if (!iso) return ''
  return iso.replace('T', ' ').replace(/:\d{2}([+-]\d{2}:\d{2}|Z)?$/, '')
}

export function fmtTime(iso: string | undefined | null): string {
  if (!iso) return ''
  return iso.slice(11, 16)
}

export function dateOf(iso: string): string {
  return iso.slice(0, 10)
}

/** Minutes between two eCamp datetimes. */
export function minutesBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 60000)
}

/** Date of day N (1-based) of a period starting at `start`. */
export function dayDate(periodStart: string, dayNumber: number): string {
  const d = new Date(`${periodStart}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dayNumber - 1)
  return d.toISOString().slice(0, 10)
}
