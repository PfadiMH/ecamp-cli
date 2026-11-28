/** Shell completion scripts generated from the command tree (bash, zsh, fish). */
import { Command } from 'commander'
import { action, examples } from '../cmd.js'
import { EcampError } from '../errors.js'

interface Node {
  path: string[]
  subs: string[]
  options: string[]
}

function walk(cmd: Command, path: string[] = [], acc: Node[] = []): Node[] {
  const subs = cmd.commands.filter((c) => !(c as unknown as { _hidden?: boolean })._hidden)
  acc.push({
    path,
    subs: subs.flatMap((c) => [c.name(), ...c.aliases()]),
    options: cmd.options.flatMap((o) => [o.long, o.short].filter((x): x is string => !!x)),
  })
  for (const c of subs) {
    for (const n of [c.name(), ...c.aliases()]) walk(c, [...path, n], acc)
  }
  return acc
}

export function bashScript(program: Command): string {
  const nodes = walk(program)
  const globals = nodes[0].options.join(' ')
  const known = nodes.filter((n) => n.path.length).map((n) => `"${n.path.join(' ')}"`).join('|')
  const cases = nodes.map((n) => `    "${n.path.join(' ')}") words_="${[...n.subs, ...n.options].join(' ')} ${globals}" ;;`).join('\n')
  return `# bash completion for ecamp. Install: ecamp completion bash > ~/.local/share/bash-completion/completions/ecamp
_ecamp() {
  local cur="\${COMP_WORDS[COMP_CWORD]}" path_="" w try words_=""
  for ((w = 1; w < COMP_CWORD; w++)); do
    [[ "\${COMP_WORDS[w]}" == -* ]] && continue
    try="\${path_:+$path_ }\${COMP_WORDS[w]}"
    case "$try" in
      ${known}) path_="$try" ;;
    esac
  done
  case "$path_" in
${cases}
  esac
  COMPREPLY=( $(compgen -W "$words_" -- "$cur") )
}
complete -o default -F _ecamp ecamp
`
}

export function zshScript(program: Command): string {
  return `#compdef ecamp
# zsh completion for ecamp. Install: ecamp completion zsh > "\${fpath[1]}/_ecamp"
autoload -U bashcompinit && bashcompinit
${bashScript(program)}`
}

export function fishScript(program: Command): string {
  const nodes = walk(program)
  const L = ['# fish completion for ecamp. Install: ecamp completion fish > ~/.config/fish/completions/ecamp.fish', 'complete -c ecamp -f']
  for (const n of nodes) {
    const cond = n.path.length
      ? `__fish_seen_subcommand_from ${n.path[n.path.length - 1]}`
      : '__fish_use_subcommand'
    for (const s of n.subs) L.push(`complete -c ecamp -n '${cond}' -a '${s}'`)
    for (const o of n.options) {
      if (o.startsWith('--')) L.push(`complete -c ecamp -n '${cond}' -l '${o.slice(2)}'`)
    }
  }
  return L.join('\n') + '\n'
}

export function registerCompletion(program: Command) {
  examples(
    program
      .command('completion <shell>')
      .description('Print a shell completion script (bash, zsh, fish)')
      .action(
        action(async ([shell]) => {
          const s = String(shell)
          const script = s === 'bash' ? bashScript(program) : s === 'zsh' ? zshScript(program) : s === 'fish' ? fishScript(program) : undefined
          if (!script) throw new EcampError('usage', `Unknown shell "${s}" (bash, zsh, fish)`)
          process.stdout.write(script)
        }),
      ),
    [
      'ecamp completion bash > ~/.local/share/bash-completion/completions/ecamp',
      'ecamp completion zsh > "${fpath[1]}/_ecamp"',
      'ecamp completion fish > ~/.config/fish/completions/ecamp.fish',
    ],
  )
}
