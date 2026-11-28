/**
 * Builds a ready-to-use Client from global options + environment.
 *
 * Instance resolution order: --instance flag, ECAMP_URL, ECAMP_PROFILE, current profile.
 * --instance accepts a profile name, a known alias (dev, ecamp3, pfadimh) or a URL.
 */
import { Client } from './client.js'
import {
  loadConfig,
  loadCredentials,
  normalizeUrl,
  profileNameFor,
  upsertProfile,
  type Credentials,
  type InstanceInfo,
} from './config.js'
import { EcampError } from './errors.js'
import { discoverInstance, KNOWN_INSTANCES } from './instance.js'
import { log } from './output.js'
import { passwordLogin, credentialsFromToken } from './auth.js'

export interface GlobalOptions {
  instance?: string
  json?: boolean
  quiet?: boolean
  verbose?: boolean
  yes?: boolean
  dryRun?: boolean
  color?: boolean
}

export interface ResolvedInstance {
  name: string
  info: InstanceInfo
  /** true when the profile is not stored yet (first use of a URL) */
  isNew: boolean
}

export async function resolveInstance(g: GlobalOptions, opts: { save?: boolean } = {}): Promise<ResolvedInstance> {
  const cfg = loadConfig()
  const sel = g.instance ?? process.env.ECAMP_URL ?? process.env.ECAMP_PROFILE ?? cfg.current
  if (!sel) {
    throw new EcampError('usage', 'No eCamp instance selected', {
      hint: 'Use --instance <url> (e.g. https://dev.ecamp3.ch) or run: ecamp login --instance <url>',
    })
  }
  if (cfg.profiles[sel]) return { name: sel, info: cfg.profiles[sel], isNew: false }
  const url = normalizeUrl(KNOWN_INSTANCES[sel] ?? sel)
  // existing profile with the same URL?
  for (const [name, info] of Object.entries(cfg.profiles)) {
    if (info.url === url) return { name, info, isNew: false }
  }
  const info = await discoverInstance(url)
  for (const [name, p] of Object.entries(cfg.profiles)) {
    if (p.url === info.url) return { name, info: p, isNew: false }
  }
  const name = profileNameFor(info.url)
  if (opts.save) upsertProfile(name, info, !cfg.current)
  return { name, info, isNew: true }
}

export async function getClient(g: GlobalOptions, opts: { requireAuth?: boolean } = {}): Promise<Client> {
  const inst = await resolveInstance(g, { save: false })
  let cred: Credentials | undefined
  let persist = true
  if (process.env.ECAMP_TOKEN) {
    cred = credentialsFromToken(process.env.ECAMP_TOKEN, process.env.ECAMP_REFRESH_TOKEN)
    persist = false
  } else {
    cred = loadCredentials()[inst.name]
  }
  const client = new Client({ profileName: inst.name, info: inst.info, cred, persistCredentials: persist, log })
  client.dryRun = !!g.dryRun

  const expired = !cred || (cred.expiresAt && cred.expiresAt * 1000 < Date.now() + 30_000 && !cred.refreshToken)
  if (expired && process.env.ECAMP_EMAIL && process.env.ECAMP_PASSWORD) {
    log('logging in non-interactively with ECAMP_EMAIL / ECAMP_PASSWORD')
    client.cred = await passwordLogin(client, process.env.ECAMP_EMAIL, process.env.ECAMP_PASSWORD)
    if (inst.isNew) upsertProfile(inst.name, inst.info, !loadConfig().current)
  }
  if (opts.requireAuth !== false && !client.cred) {
    throw new EcampError('auth_required', `Not logged in to ${inst.info.url}`, {
      hint: `Run: ecamp login --instance ${inst.info.url}   (agents: set ECAMP_TOKEN, or ECAMP_EMAIL + ECAMP_PASSWORD)`,
    })
  }
  return client
}
