/**
 * Profiles (instances) and credentials.
 *
 * ~/.config/ecamp/config.json       profiles: name -> instance URL (+ discovered API root / cookie prefix / print URL)
 * ~/.config/ecamp/credentials.json  tokens per profile, file mode 0600, directory 0700
 *
 * Environment overrides (handy for CI and agents):
 *   ECAMP_CONFIG_DIR   config directory
 *   ECAMP_PROFILE      profile name
 *   ECAMP_URL          instance URL (overrides the profile's URL; also works without any profile)
 *   ECAMP_TOKEN        JWT to use (skips stored credentials)
 *   ECAMP_EMAIL / ECAMP_PASSWORD  non-interactive password login when no valid token is stored
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync, chmodSync, renameSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export interface InstanceInfo {
  /** Frontend base URL, e.g. https://dev.ecamp3.ch */
  url: string
  /** API root, e.g. https://dev.ecamp3.ch/api */
  apiRoot: string
  /** Cookie prefix of this deployment, e.g. dev_ecamp3_ch_ */
  cookiePrefix: string
  /** Print service base URL, e.g. https://dev.ecamp3.ch/print */
  printUrl: string
  discoveredAt?: string
  /** camp used when a command needs one and none is given (ecamp camp use <camp>) */
  defaultCamp?: string
}

export interface Profile extends InstanceInfo {
  name: string
}

export interface Credentials {
  /** Full JWT (header.payload.signature). */
  token: string
  /** Refresh token cookie value (single use, rotated on each refresh). */
  refreshToken?: string
  /** JWT exp (unix seconds). */
  expiresAt?: number
  user?: string
  username?: string
  method?: 'password' | 'sso' | 'token'
}

interface ConfigFile {
  current?: string
  profiles: Record<string, InstanceInfo>
}

type CredentialsFile = Record<string, Credentials>

export function configDir(): string {
  if (process.env.ECAMP_CONFIG_DIR) return process.env.ECAMP_CONFIG_DIR
  const base = process.env.XDG_CONFIG_HOME || join(homedir(), '.config')
  return join(base, 'ecamp')
}

function ensureDir() {
  const dir = configDir()
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true, mode: 0o700 })
  return dir
}

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as T
  } catch {
    return fallback
  }
}

function writeJsonAtomic(file: string, data: unknown, mode: number) {
  ensureDir()
  const tmp = `${file}.${process.pid}.tmp`
  writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', { mode })
  chmodSync(tmp, mode)
  renameSync(tmp, file)
}

const configFile = () => join(configDir(), 'config.json')
const credentialsFile = () => join(configDir(), 'credentials.json')

export function loadConfig(): ConfigFile {
  const c = readJson<ConfigFile>(configFile(), { profiles: {} })
  c.profiles ??= {}
  return c
}

export function saveConfig(c: ConfigFile) {
  writeJsonAtomic(configFile(), c, 0o644)
}

export function loadCredentials(): CredentialsFile {
  return readJson<CredentialsFile>(credentialsFile(), {})
}

export function saveCredentials(name: string, cred: Credentials | undefined) {
  const all = loadCredentials()
  if (cred) all[name] = cred
  else delete all[name]
  writeJsonAtomic(credentialsFile(), all, 0o600)
}

/** Normalize a user-entered instance URL: add https://, drop trailing slash and a trailing /api. */
export function normalizeUrl(input: string): string {
  let u = input.trim()
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`
  u = u.replace(/\/+$/, '')
  u = u.replace(/\/api$/, '')
  return u
}

/** Default profile name for a URL: its hostname. */
export function profileNameFor(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

export function upsertProfile(name: string, info: InstanceInfo, makeCurrent = true) {
  const c = loadConfig()
  c.profiles[name] = info
  if (makeCurrent || !c.current) c.current = name
  saveConfig(c)
}

export function removeProfile(name: string) {
  const c = loadConfig()
  delete c.profiles[name]
  if (c.current === name) c.current = Object.keys(c.profiles)[0]
  saveConfig(c)
  saveCredentials(name, undefined)
}

export function setDefaultCamp(name: string, campId: string | undefined) {
  const c = loadConfig()
  if (!c.profiles[name]) return
  if (campId) c.profiles[name].defaultCamp = campId
  else delete c.profiles[name].defaultCamp
  saveConfig(c)
}

export function setCurrentProfile(name: string) {
  const c = loadConfig()
  c.current = name
  saveConfig(c)
}
