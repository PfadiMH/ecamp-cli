/**
 * `ecamp mcp`: a Model Context Protocol server over stdio. Every tool runs the same CLI command in a child
 * process with --json, so tools and commands behave identically (same auth, profiles, errors, dry-run).
 */
import { Command } from 'commander'
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { action } from './cmd.js'

declare const __VERSION__: string

type Json = Record<string, unknown>

interface Tool {
  name: string
  description: string
  inputSchema: Json
  args: (i: Json) => string[]
  /** writes a temp file from an input field before running */
  file?: (i: Json) => { name: string; content: string } | undefined
}

const campProp = { camp: { type: 'string', description: 'camp id, title or short title (default: the profile default camp)' } }
const writeProps = {
  dryRun: { type: 'boolean', description: 'only show the requests that would be sent' },
}
const c = (i: Json) => (i.camp ? ['--camp', String(i.camp)] : [])
const dry = (i: Json) => (i.dryRun ? ['--dry-run'] : [])
const opt = (flag: string, v: unknown) => (v === undefined || v === null || v === '' ? [] : [flag, String(v)])
const many = (flag: string, v: unknown) => (Array.isArray(v) ? v.flatMap((x) => [flag, String(x)]) : [])

export const TOOLS: Tool[] = [
  {
    name: 'ecamp_whoami',
    description: 'Show the logged-in eCamp user, instance and default camp.',
    inputSchema: { type: 'object', properties: {} },
    args: () => ['whoami'],
  },
  {
    name: 'ecamp_camps',
    description: 'List the camps (Lager) the user collaborates on.',
    inputSchema: { type: 'object', properties: { prototypes: { type: 'boolean', description: 'list camp templates instead' } } },
    args: (i) => ['camp', 'list', '--with-periods', ...(i.prototypes ? ['--prototypes'] : [])],
  },
  {
    name: 'ecamp_describe',
    description:
      'Compact overview of a whole camp: team, categories, periods, every day with its programme (time, number, category, title, responsibles). Start here. Set content=true to include activity texts.',
    inputSchema: { type: 'object', properties: { ...campProp, content: { type: 'boolean' }, maxChars: { type: 'number' } } },
    args: (i) => ['camp', 'describe', ...(i.camp ? [String(i.camp)] : []), ...(i.content ? ['--content'] : []), ...opt('--max-chars', i.maxChars)],
  },
  {
    name: 'ecamp_schedule',
    description: 'List the programme (schedule entries), optionally for one day (number or date).',
    inputSchema: { type: 'object', properties: { ...campProp, day: { type: 'string' }, period: { type: 'string' } } },
    args: (i) => ['schedule', 'list', ...c(i), ...opt('--day', i.day), ...opt('--period', i.period)],
  },
  {
    name: 'ecamp_activity_show',
    description: 'Show one activity (Block) with schedule, responsibles and all content blocks. activity = id, number like "2.3", or title.',
    inputSchema: { type: 'object', required: ['activity'], properties: { ...campProp, activity: { type: 'string' } } },
    args: (i) => ['activity', 'show', String(i.activity), ...c(i)],
  },
  {
    name: 'ecamp_activity_create',
    description: 'Create and schedule an activity. at = "YYYY-MM-DD HH:MM" or "<day number> HH:MM". duration like "90m" or "1h30".',
    inputSchema: {
      type: 'object',
      required: ['title', 'category', 'at'],
      properties: {
        ...campProp,
        title: { type: 'string' },
        category: { type: 'string', description: 'category short (e.g. LS, LA, ES) or name' },
        at: { type: 'string' },
        duration: { type: 'string' },
        end: { type: 'string' },
        location: { type: 'string' },
        responsibles: { type: 'array', items: { type: 'string' }, description: 'names, Kürzel, e-mails or "me"' },
        ...writeProps,
      },
    },
    args: (i) => ['activity', 'create', String(i.title), ...c(i), '--category', String(i.category), '--at', String(i.at), ...opt('--duration', i.duration), ...opt('--end', i.end), ...opt('--location', i.location), ...many('--responsible', i.responsibles), ...dry(i)],
  },
  {
    name: 'ecamp_activity_update',
    description: 'Change title, location, category or progress label of an activity.',
    inputSchema: { type: 'object', required: ['activity'], properties: { ...campProp, activity: { type: 'string' }, title: { type: 'string' }, location: { type: 'string' }, category: { type: 'string' }, progress: { type: 'string' }, ...writeProps } },
    args: (i) => ['activity', 'update', String(i.activity), ...c(i), ...opt('--title', i.title), ...opt('--location', i.location), ...opt('--category', i.category), ...(i.progress !== undefined ? ['--progress', String(i.progress)] : []), ...dry(i)],
  },
  {
    name: 'ecamp_schedule_move',
    description: 'Move a schedule entry (id or number like "2.3") to a new start; keeps the duration unless duration/end is given.',
    inputSchema: { type: 'object', required: ['entry'], properties: { ...campProp, entry: { type: 'string' }, at: { type: 'string' }, day: { type: 'string' }, duration: { type: 'string' }, end: { type: 'string' }, ...writeProps } },
    args: (i) => ['schedule', 'move', String(i.entry), ...c(i), ...opt('--at', i.at), ...opt('--day', i.day), ...opt('--duration', i.duration), ...opt('--end', i.end), ...dry(i)],
  },
  {
    name: 'ecamp_content_set',
    description:
      'Replace a content block of an activity. block = Storycontext, Storyboard, SafetyConsiderations, Notes, Material, LAThematicArea, ... For text blocks pass text (light markdown). For Storyboard pass value=[{time,text,responsible}], Material value=[{article,quantity,unit,list}], multi-selects value=["optionKey"].',
    inputSchema: { type: 'object', required: ['activity', 'block'], properties: { ...campProp, activity: { type: 'string' }, block: { type: 'string' }, text: { type: 'string' }, value: {}, ...writeProps } },
    args: (i) => ['content', 'set', String(i.activity), String(i.block), ...c(i), ...opt('--text', i.text), ...(i.value !== undefined ? ['--json-value', JSON.stringify(i.value)] : []), ...dry(i)],
  },
  {
    name: 'ecamp_import_plan',
    description:
      'Apply a plan (whole programme as JSON: categories, activities with schedule and content, materialLists, dayResponsibles) to a camp. Idempotent: matches activities by title. Use dryRun first. See the plan format in the ecamp skill / docs/plan-format.md.',
    inputSchema: { type: 'object', required: ['plan'], properties: { ...campProp, plan: { type: 'object' }, create: { type: 'boolean', description: 'create a new camp from plan.camp + plan.periods' }, shiftTo: { type: 'string' }, pruneSchedule: { type: 'boolean' }, ...writeProps } },
    file: (i) => ({ name: 'plan.json', content: JSON.stringify(i.plan) }),
    args: (i) => ['import', '@FILE', ...c(i), ...(i.create ? ['--create'] : []), ...opt('--shift-to', i.shiftTo), ...(i.pruneSchedule ? ['--prune-schedule'] : []), ...dry(i)],
  },
  {
    name: 'ecamp_export_plan',
    description: 'Export a camp as a plan (JSON) that ecamp_import_plan can apply elsewhere.',
    inputSchema: { type: 'object', properties: { ...campProp, content: { type: 'boolean', default: true } } },
    args: (i) => ['export', 'plan', ...c(i), ...(i.content === false ? ['--no-content'] : [])],
  },
  {
    name: 'ecamp_export_pdf',
    description: 'Render a PDF with the instance print service and save it to a local path.',
    inputSchema: { type: 'object', required: ['output'], properties: { ...campProp, output: { type: 'string' }, contents: { type: 'string', description: 'cover,picasso,story,program,safety,activitylist,toc' }, activity: { type: 'string' } } },
    args: (i) => ['export', 'pdf', ...c(i), '-o', String(i.output), ...opt('--contents', i.contents), ...opt('--activity', i.activity)],
  },
  {
    name: 'ecamp_run',
    description:
      'Run any ecamp CLI command (argv without the leading "ecamp", e.g. ["material","items","--list","Baumarkt"]). --json is added. Destructive commands need "--yes". Use for everything the other tools do not cover.',
    inputSchema: { type: 'object', required: ['args'], properties: { args: { type: 'array', items: { type: 'string' } } } },
    args: (i) => (i.args as string[]).map(String),
  },
]

function runSelf(args: string[]): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [process.argv[1], ...args, '--json'], {
      env: { ...process.env, ECAMP_NO_BROWSER: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let stdout = ''
    let stderr = ''
    p.stdout.on('data', (d) => (stdout += d))
    p.stderr.on('data', (d) => (stderr += d))
    p.on('close', (code) => resolve({ code: code ?? 1, stdout, stderr }))
  })
}

export async function callTool(name: string, input: Json): Promise<{ isError: boolean; text: string }> {
  const tool = TOOLS.find((t) => t.name === name)
  if (!tool) return { isError: true, text: `unknown tool ${name}` }
  let dir: string | undefined
  try {
    let args = tool.args(input ?? {})
    const f = tool.file?.(input ?? {})
    if (f) {
      dir = mkdtempSync(join(tmpdir(), 'ecamp-mcp-'))
      const path = join(dir, f.name)
      writeFileSync(path, f.content, { mode: 0o600 })
      args = args.map((a) => (a === '@FILE' ? path : a))
    }
    const r = await runSelf(args)
    const text = (r.stdout.trim() || r.stderr.trim() || `exit ${r.code}`).slice(0, 200_000)
    return { isError: r.code !== 0, text: r.code !== 0 && r.stdout.trim() ? `${r.stdout.trim()}\n${r.stderr.trim()}` : text }
  } catch (e) {
    return { isError: true, text: (e as Error).message }
  } finally {
    if (dir) rmSync(dir, { recursive: true, force: true })
  }
}

export async function serveMcp() {
  const send = (msg: Json) => process.stdout.write(JSON.stringify(msg) + '\n')
  const rl = createInterface({ input: process.stdin })
  const pending: Promise<void>[] = []
  for await (const line of rl) {
    if (!line.trim()) continue
    let msg: Json
    try {
      msg = JSON.parse(line)
    } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })
      continue
    }
    const id = msg.id as string | number | undefined
    const method = msg.method as string
    const params = (msg.params ?? {}) as Json
    if (id === undefined) continue // notification
    const reply = (result: unknown) => send({ jsonrpc: '2.0', id, result })
    switch (method) {
      case 'initialize':
        reply({
          protocolVersion: (params.protocolVersion as string) ?? '2025-06-18',
          capabilities: { tools: {} },
          serverInfo: { name: 'ecamp', version: typeof __VERSION__ !== 'undefined' ? __VERSION__ : 'dev' },
          instructions:
            'eCamp v3 camp planning. Start with ecamp_describe (whole camp in one call). Times are camp-local ("2026-07-12 14:00" or "2 14:00" = day 2). Use dryRun before bulk writes. Errors come back as JSON {error:{code,message,hint,candidates}}.',
        })
        break
      case 'ping':
        reply({})
        break
      case 'tools/list':
        reply({ tools: TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: t.inputSchema })) })
        break
      case 'tools/call': {
        const p = callTool(String(params.name), (params.arguments ?? {}) as Json).then((r) => {
          reply({ content: [{ type: 'text', text: r.text }], isError: r.isError })
        })
        pending.push(p)
        break
      }
      default:
        send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } })
    }
  }
  await Promise.all(pending)
}

export function registerMcp(program: Command) {
  program
    .command('mcp')
    .description('Run as an MCP server on stdio (for Claude Code, Claude Desktop, other agents)')
    .addHelpText('after', '\nExample (Claude Code):\n  $ claude mcp add ecamp -- ecamp mcp\n  $ claude mcp add ecamp -e ECAMP_URL=https://camp.pfadimh.ch -- npx -y https://github.com/PfadiMH/ecamp-cli/tarball/main mcp')
    .action(action(async () => serveMcp()))
}
