/** Helpers shared by all command modules. */
import { Command, Option } from 'commander'
import type { Client } from './client.js'
import { getClient, type GlobalOptions } from './context.js'
import { EcampError } from './errors.js'
import { printJson, out } from './output.js'
import { resolveCamp } from './resolve.js'
import type { Camp } from './model.js'

export type ActionFn = (args: unknown[], opts: Record<string, unknown>, g: GlobalOptions, cmd: Command) => Promise<void>

/** Wraps an action: collects global options; errors propagate to main() which prints them and exits. */
export function action(fn: ActionFn) {
  return async (...a: unknown[]) => {
    const cmd = a[a.length - 1] as Command
    const opts = cmd.opts()
    const g = cmd.optsWithGlobals() as GlobalOptions
    const positional = a.slice(0, a.length - 2)
    await fn(positional, opts, g, cmd)
  }
}

export async function client(g: GlobalOptions): Promise<Client> {
  return getClient(g)
}

export async function campCtx(g: GlobalOptions, opts: Record<string, unknown>): Promise<{ client: Client; camp: Camp }> {
  const c = await getClient(g)
  const camp = await resolveCamp(c, (opts.camp as string | undefined) ?? (g as { camp?: string }).camp)
  return { client: c, camp }
}

/** Standard --camp option (every camp-scoped command takes it). */
export const campOption = () =>
  new Option('-c, --camp <camp>', 'camp id, title or short title (default: ecamp camp use / ECAMP_CAMP)')

/** After a dry run, print the planned writes instead of a result. Returns true if it was a dry run. */
export function reportDryRun(client: Client): boolean {
  if (!client.dryRun) return false
  if (out.json) printJson({ dryRun: true, requests: client.planned })
  else {
    process.stdout.write(`dry run: ${client.planned.length} write request(s) would be sent\n`)
    for (const p of client.planned) {
      process.stdout.write(`  ${p.method} ${p.path}${p.body !== undefined ? ' ' + JSON.stringify(p.body) : ''}\n`)
    }
  }
  return true
}

export function parseJsonArg(s: string, what = 'JSON'): unknown {
  try {
    return JSON.parse(s)
  } catch (e) {
    throw new EcampError('usage', `Invalid ${what}: ${(e as Error).message}`)
  }
}

/** Collect repeatable options: --x a --x b */
export const collect = (v: string, prev: string[] = []) => [...prev, v]

/** Add an "Examples:" section to a command's help. */
export function examples(cmd: Command, lines: string[]): Command {
  const text = 'Examples:\n' + lines.map((l) => `  $ ${l}`).join('\n')
  cmd.addHelpText('after', '\n' + text)
  ;(cmd as unknown as { _ecampExamples: string })._ecampExamples = text // for docs/commands.md
  return cmd
}
