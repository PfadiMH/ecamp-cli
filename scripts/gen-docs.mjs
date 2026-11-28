// Generates docs/commands.md from the built CLI's help (run: npm run build && npm run docs).
import { writeFileSync, mkdirSync } from 'node:fs'
process.env.ECAMP_NO_MAIN = '1'
const { buildProgram } = await import('../dist/ecamp.mjs')

const program = buildProgram()
const out = [
  '# Command reference',
  '',
  'Generated from the CLI help (`npm run docs`). Global options work with every command: `-i/--instance`, `--json`, `-q/--quiet`, `-y/--yes`, `-n/--dry-run`, `-v/--verbose`, `--no-color`.',
  '',
]
const toc = []
function walk(cmd, path) {
  for (const c of cmd.commands) {
    if (c.name() === 'help') continue
    const p = [...path, c.name()]
    const title = `ecamp ${p.join(' ')}`
    if (c.commands.length) {
      out.push(`## ${title}`, '', c.description(), '')
      toc.push(`- [${title}](#${title.replace(/\s+/g, '-')})`)
    } else {
      const help = c.helpInformation({ error: false }).replace(/\nGlobal Options:[\s\S]*$/, '').replace(/\n*$/, '')
      out.push(`### ${title}`, '', '```text', help, ...(c._ecampExamples ? ['', c._ecampExamples] : []), '```', '')
    }
    walk(c, p)
  }
}
walk(program, [])
mkdirSync('docs', { recursive: true })
writeFileSync('docs/commands.md', out.join('\n'))
console.log(`docs/commands.md: ${out.length} lines`)
