/**
 * Output: human tables on a TTY, stable JSON with --json (or when stdout is not a TTY and ECAMP_OUTPUT=json).
 * JSON always goes to stdout; logs, progress and human-readable errors go to stderr.
 */
import { EcampError } from './errors.js'

export interface OutputOptions {
  json: boolean
  quiet: boolean
  verbose: boolean
  color: boolean
}

export const out: OutputOptions = {
  json: false,
  quiet: false,
  verbose: false,
  color: false,
}

export function configureOutput(o: Partial<OutputOptions>) {
  Object.assign(out, o)
}

const c = (code: string) => (s: string) => (out.color ? `\x1b[${code}m${s}\x1b[0m` : s)
export const bold = c('1')
export const dim = c('2')
export const red = c('31')
export const green = c('32')
export const yellow = c('33')
export const cyan = c('36')

export function log(msg: string) {
  if (out.verbose) process.stderr.write(dim(msg) + '\n')
}

/** Informational line for humans (stderr, suppressed by --quiet and --json). */
export function info(msg: string) {
  if (!out.quiet && !out.json) process.stderr.write(msg + '\n')
}

export function printJson(data: unknown) {
  process.stdout.write(JSON.stringify(data, null, 2) + '\n')
}

export interface Column<T> {
  key: string
  header: string
  get?: (row: T) => unknown
  width?: number
}

function cell(v: unknown): string {
  if (v === null || v === undefined) return ''
  if (typeof v === 'boolean') return v ? 'yes' : 'no'
  if (Array.isArray(v)) return v.map(cell).join(', ')
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v).replace(/\s+/g, ' ')
}

function visibleLen(s: string) {
  // eslint-disable-next-line no-control-regex
  return s.replace(/\x1b\[[0-9;]*m/g, '').length
}

export function renderTable<T>(rows: T[], cols: Column<T>[]): string {
  const maxW = Math.max(40, (process.stdout.columns || 120) - 2)
  const data = rows.map((r) => cols.map((col) => cell(col.get ? col.get(r) : (r as Record<string, unknown>)[col.key])))
  const widths = cols.map((col, i) =>
    Math.min(col.width ?? 60, Math.max(col.header.length, ...data.map((d) => visibleLen(d[i])))),
  )
  // shrink the widest column until the table fits
  while (widths.reduce((a, b) => a + b + 2, 0) > maxW) {
    const i = widths.indexOf(Math.max(...widths))
    if (widths[i] <= 8) break
    widths[i]--
  }
  const fit = (s: string, w: number) => {
    const len = visibleLen(s)
    if (len > w) return s.slice(0, Math.max(0, w - 1)) + '…'
    return s + ' '.repeat(w - len)
  }
  const lines = [cols.map((col, i) => bold(fit(col.header, widths[i]))).join('  ')]
  for (const d of data) lines.push(d.map((v, i) => fit(v, widths[i])).join('  ').trimEnd())
  return lines.join('\n')
}

/** Print a list: JSON array with --json, table otherwise, ids only with --quiet. */
export function printList<T extends object>(rows: T[], cols: Column<T>[], opts: { idKey?: string; empty?: string } = {}) {
  if (out.json) return printJson(rows)
  if (out.quiet) {
    const k = opts.idKey ?? 'id'
    for (const r of rows) process.stdout.write(String((r as Record<string, unknown>)[k] ?? '') + '\n')
    return
  }
  if (!rows.length) {
    process.stderr.write(dim(opts.empty ?? 'Nothing found.') + '\n')
    return
  }
  process.stdout.write(renderTable(rows, cols) + '\n')
}

/** Print one object: JSON with --json, key/value lines otherwise, its id with --quiet. */
export function printObject(obj: Record<string, unknown>, opts: { idKey?: string; fields?: string[] } = {}) {
  if (out.json) return printJson(obj)
  if (out.quiet) {
    const id = obj[opts.idKey ?? 'id']
    if (id !== undefined) process.stdout.write(String(id) + '\n')
    return
  }
  const keys = opts.fields ?? Object.keys(obj)
  const w = Math.max(...keys.map((k) => k.length))
  for (const k of keys) {
    const v = obj[k]
    if (v === undefined) continue
    const s = typeof v === 'object' && v !== null ? JSON.stringify(v) : cell(v)
    process.stdout.write(`${dim(k.padEnd(w))}  ${s}\n`)
  }
}

/** Print a success message for a write (or the resulting object with --json). */
export function printResult(message: string, obj?: Record<string, unknown>) {
  if (out.json) return printJson(obj ?? { ok: true, message })
  if (out.quiet) {
    if (obj?.id !== undefined) process.stdout.write(String(obj.id) + '\n')
    return
  }
  process.stdout.write(green('✓') + ' ' + message + '\n')
}

export function printError(e: unknown) {
  const err =
    e instanceof EcampError
      ? e
      : new EcampError('error', e instanceof Error ? e.message : String(e))
  if (out.json) {
    process.stderr.write(JSON.stringify(err.toJSON()) + '\n')
  } else {
    process.stderr.write(red('error') + ': ' + err.message + '\n')
    for (const v of err.violations ?? []) process.stderr.write(`  - ${v.propertyPath}: ${v.message}\n`)
    if (err.candidates?.length) {
      process.stderr.write('  candidates:\n')
      for (const cnd of err.candidates.slice(0, 10)) process.stderr.write(`    ${cnd.id}  ${cnd.label}\n`)
    }
    if (err.hint) process.stderr.write(dim('hint: ' + err.hint) + '\n')
    if (out.verbose && !(e instanceof EcampError) && e instanceof Error && e.stack) process.stderr.write(dim(e.stack) + '\n')
  }
  return err.exitCode
}
