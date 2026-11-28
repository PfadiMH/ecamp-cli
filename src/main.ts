import { Command, CommanderError, Option } from 'commander'
import { configureOutput, printError } from './output.js'
import { EXIT } from './errors.js'
import { registerAuth } from './commands/auth.js'
import { registerCamp } from './commands/camp.js'
import { registerProgram } from './commands/program.js'
import { registerExport } from './commands/export.js'
import { registerMisc } from './commands/misc.js'
import { registerContent } from './commands/content.js'
import { registerCompletion } from './commands/completion.js'
import { registerMcp } from './mcp.js'

declare const __VERSION__: string
export const VERSION = typeof __VERSION__ !== 'undefined' ? __VERSION__ : '0.0.0-dev'

export function buildProgram(): Command {
  const program = new Command()
  program
    .name('ecamp')
    .description(
      'Command-line client for eCamp v3 (camp planning for scouts). Works with ecamp3.ch, camp.pfadimh.ch and any ' +
        'other eCamp v3 instance. Made for people and AI agents: tables on a terminal, stable JSON with --json, ' +
        'no prompts without a TTY, --dry-run for every write.',
    )
    .version(VERSION, '-V, --version')
    .addOption(new Option('-i, --instance <url|profile>', 'eCamp instance: URL, profile name or alias (dev, ecamp3, pfadimh); env ECAMP_URL'))
    .option('--json', 'machine-readable JSON output (errors as JSON on stderr)')
    .option('-q, --quiet', 'print only ids (lists) or nothing (writes)')
    .option('-y, --yes', 'do not ask before destructive actions (required without a TTY)')
    .option('-n, --dry-run', 'show the write requests that would be sent, send nothing')
    .option('-v, --verbose', 'log HTTP requests to stderr')
    .option('--no-color', 'no ANSI colours')
    .showSuggestionAfterError(true)
    .configureHelp({ sortSubcommands: false, showGlobalOptions: true })
    .hook('preAction', (_this, actionCmd) => {
      const g = actionCmd.optsWithGlobals()
      configureOutput({
        json: !!g.json || process.env.ECAMP_OUTPUT === 'json',
        quiet: !!g.quiet,
        verbose: !!g.verbose || !!process.env.ECAMP_DEBUG,
        color: g.color !== false && !!process.stdout.isTTY && !process.env.NO_COLOR,
      })
    })

  program.addHelpText(
    'after',
    `
Getting started:
  $ ecamp login --instance https://www.ecamp3.ch --email you@example.com
  $ ecamp login --instance https://camp.pfadimh.ch --sso
  $ ecamp camp list
  $ ecamp camp use "SoLa 26"
  $ ecamp camp describe
  $ ecamp schedule list --day 2
  $ ecamp activity create "Postenlauf" --category LS --at "2 14:00" --duration 2h
  $ ecamp export pdf

Environment: ECAMP_URL, ECAMP_PROFILE, ECAMP_CAMP, ECAMP_TOKEN, ECAMP_EMAIL + ECAMP_PASSWORD, ECAMP_OUTPUT=json,
             ECAMP_CONFIG_DIR, NO_COLOR.
Exit codes:  0 ok, 1 error, 2 usage, 3 auth, 4 not found, 5 validation, 6 forbidden, 7 ambiguous/conflict,
             8 network/server, 10 confirmation required.
Docs:        https://github.com/PfadiMH/ecamp-cli`,
  )

  registerAuth(program)
  registerCamp(program)
  registerProgram(program)
  registerContent(program)
  registerExport(program)
  registerMisc(program)
  registerCompletion(program)
  registerMcp(program)
  return program
}

export async function main(argv: string[]): Promise<number> {
  const program = buildProgram()
  program.exitOverride()
  program.configureOutput({
    writeErr: (s) => process.stderr.write(s),
  })
  try {
    // early output config so errors before preAction (e.g. parse errors) honour --json
    configureOutput({ json: argv.includes('--json') || process.env.ECAMP_OUTPUT === 'json', color: !!process.stderr.isTTY && !process.env.NO_COLOR && !argv.includes('--no-color') })
    await program.parseAsync(argv)
    return EXIT.OK
  } catch (e) {
    if (e instanceof CommanderError) {
      if (e.code === 'commander.helpDisplayed' || e.code === 'commander.version' || e.code === 'commander.help') return EXIT.OK
      if (argv.includes('--json')) process.stderr.write(JSON.stringify({ error: { code: 'usage', message: e.message.replace(/^error: /, '') } }) + '\n')
      return EXIT.USAGE
    }
    return printError(e)
  }
}

const isEntry = (() => {
  try {
    return import.meta.url === `file://${process.argv[1]}` || /ecamp(\.mjs)?$/.test(process.argv[1] ?? '') || process.argv[1]?.endsWith('main.ts')
  } catch {
    return false
  }
})()

if (isEntry && !process.env.ECAMP_NO_MAIN) {
  // `ecamp ... | head` closes the pipe early: exit quietly
  process.stdout.on('error', (e: NodeJS.ErrnoException) => {
    if (e.code === 'EPIPE') process.exit(0)
    throw e
  })
  main(process.argv).then((code) => {
    process.exitCode = code
  })
}
