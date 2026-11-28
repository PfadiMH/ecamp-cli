import { createInterface } from 'node:readline'
import { spawn } from 'node:child_process'
import { EcampError } from './errors.js'

export const isInteractive = () => !!process.stdin.isTTY && !!process.stderr.isTTY && !process.env.CI

export async function ask(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    // allow piping a single answer (e.g. the SSO callback URL) through stdin
    return readStdinLine(question)
  }
  const rl = createInterface({ input: process.stdin, output: process.stderr })
  try {
    return await new Promise<string>((resolve) => rl.question(question, (a) => resolve(a)))
  } finally {
    rl.close()
  }
}

async function readStdinLine(question: string): Promise<string> {
  process.stderr.write(question)
  const rl = createInterface({ input: process.stdin })
  for await (const line of rl) {
    rl.close()
    process.stderr.write('\n')
    return line
  }
  throw new EcampError('usage', 'No input on stdin')
}

export async function askHidden(question: string): Promise<string> {
  if (!process.stdin.isTTY) return readStdinLine(question)
  process.stderr.write(question)
  const stdin = process.stdin
  stdin.setRawMode(true)
  stdin.resume()
  stdin.setEncoding('utf8')
  return new Promise((resolve, reject) => {
    let buf = ''
    const onData = (ch: string) => {
      for (const c of ch) {
        if (c === '\r' || c === '\n') {
          done()
          resolve(buf)
          return
        }
        if (c === '\u0003') {
          done()
          reject(new EcampError('aborted', 'Aborted'))
          return
        }
        if (c === '\u007f' || c === '\b') buf = buf.slice(0, -1)
        else buf += c
      }
    }
    const done = () => {
      stdin.setRawMode(false)
      stdin.pause()
      stdin.off('data', onData)
      process.stderr.write('\n')
    }
    stdin.on('data', onData)
  })
}

/**
 * Ask before a destructive action. --yes skips the question. Without a TTY and without --yes the
 * action is refused with exit code 10 (agents must opt in explicitly).
 */
export async function confirm(question: string, yes: boolean | undefined): Promise<void> {
  if (yes) return
  if (!isInteractive()) {
    throw new EcampError('confirmation_required', `${question} Refusing without --yes (non-interactive).`, {
      hint: 'Re-run with --yes, or with --dry-run to see what would happen.',
    })
  }
  const a = (await ask(`${question} [y/N] `)).trim().toLowerCase()
  if (a !== 'y' && a !== 'yes' && a !== 'j' && a !== 'ja') throw new EcampError('aborted', 'Aborted')
}

export function openBrowser(url: string): boolean {
  if (process.env.ECAMP_NO_BROWSER || !isInteractive()) return false
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open'
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url]
  try {
    const p = spawn(cmd, args, { stdio: 'ignore', detached: true })
    p.on('error', () => {})
    p.unref()
    return true
  } catch {
    return false
  }
}
