/**
 * Small HAL/JSON client for the eCamp v3 API (API Platform).
 *
 * Auth: eCamp issues a JWT split across two cookies (<prefix>jwt_hp + <prefix>jwt_s) plus a single-use
 * refresh token cookie. We store the joined JWT and send it both as `Authorization: Bearer` and as the two
 * cookies (the print service only understands cookies). On 401 we refresh once and retry.
 */
import { httpFetch } from './http.js'
import type { Credentials, InstanceInfo } from './config.js'
import { saveCredentials } from './config.js'
import { EcampError, type Violation } from './errors.js'

export interface HalLink {
  href: string
  templated?: boolean
}
export interface HalResource {
  _links?: Record<string, HalLink | HalLink[] | null>
  _embedded?: Record<string, HalResource | HalResource[]>
  id?: string
  [key: string]: unknown
}

export interface RequestOptions {
  query?: Record<string, string | string[] | number | boolean | undefined>
  body?: unknown
  auth?: boolean
  /** Return the raw Response instead of parsing JSON. */
  raw?: boolean
  accept?: string
  headers?: Record<string, string>
  timeoutMs?: number
}

export interface PlannedWrite {
  method: string
  path: string
  body?: unknown
}

type Logger = (msg: string) => void

export function decodeJwt(token: string): Record<string, unknown> {
  const part = token.split('.')[1]
  if (!part) throw new EcampError('auth_failed', 'Token is not a JWT')
  try {
    return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'))
  } catch {
    throw new EcampError('auth_failed', 'Token is not a valid JWT')
  }
}

/** Parse Set-Cookie headers into name -> value. */
export function parseSetCookies(headers: Headers): Record<string, string> {
  const out: Record<string, string> = {}
  const list = typeof headers.getSetCookie === 'function' ? headers.getSetCookie() : []
  for (const c of list) {
    const first = c.split(';')[0]
    const eq = first.indexOf('=')
    if (eq > 0) out[first.slice(0, eq).trim()] = first.slice(eq + 1).trim()
  }
  return out
}

/** Build credentials from the cookies a login / refresh / SSO callback response set. */
export function credentialsFromCookies(
  cookies: Record<string, string>,
  prefix: string,
  method: Credentials['method'],
  previousRefresh?: string,
): Credentials | undefined {
  const hp = cookies[`${prefix}jwt_hp`]
  const s = cookies[`${prefix}jwt_s`]
  if (!hp || !s) return undefined
  const token = `${hp}.${s}`
  const claims = decodeJwt(token)
  return {
    token,
    refreshToken: cookies[`${prefix}refresh_token`] ?? previousRefresh,
    expiresAt: typeof claims.exp === 'number' ? claims.exp : undefined,
    user: typeof claims.user === 'string' ? claims.user : undefined,
    username: typeof claims.username === 'string' ? claims.username : undefined,
    method,
  }
}

const RETRY_STATUS = new Set([502, 503, 504])

export class Client {
  readonly profileName: string
  readonly info: InstanceInfo
  cred?: Credentials
  dryRun = false
  planned: PlannedWrite[] = []
  private dryCounter = 0
  private persistCredentials: boolean
  private log: Logger
  private fetchImpl: typeof fetch

  constructor(opts: {
    profileName: string
    info: InstanceInfo
    cred?: Credentials
    persistCredentials?: boolean
    log?: Logger
    fetchImpl?: typeof fetch
  }) {
    this.profileName = opts.profileName
    this.info = opts.info
    this.cred = opts.cred
    this.persistCredentials = opts.persistCredentials ?? true
    this.log = opts.log ?? (() => {})
    this.fetchImpl = opts.fetchImpl ?? httpFetch
  }

  /** Absolute URL for an API path, IRI (/api/...) or absolute URL. */
  url(pathOrIri: string): string {
    if (/^https?:\/\//.test(pathOrIri)) return pathOrIri
    const root = new URL(this.info.apiRoot)
    const rootPath = root.pathname.replace(/\/+$/, '')
    if (pathOrIri.startsWith(rootPath + '/') || pathOrIri === rootPath) return root.origin + pathOrIri
    return this.info.apiRoot.replace(/\/+$/, '') + '/' + pathOrIri.replace(/^\/+/, '')
  }

  /** Turn an absolute URL or path into the IRI form the API uses (/api/...). */
  iri(pathOrUrl: string): string {
    if (/^https?:\/\//.test(pathOrUrl)) return new URL(pathOrUrl).pathname
    const rootPath = new URL(this.info.apiRoot).pathname.replace(/\/+$/, '')
    if (pathOrUrl.startsWith(rootPath + '/')) return pathOrUrl
    return rootPath + '/' + pathOrUrl.replace(/^\/+/, '')
  }

  authCookieHeader(): string | undefined {
    if (!this.cred) return undefined
    const [h, p, s] = this.cred.token.split('.')
    const prefix = this.info.cookiePrefix
    return `${prefix}jwt_hp=${h}.${p}; ${prefix}jwt_s=${s}`
  }

  private buildUrl(pathOrIri: string, query?: RequestOptions['query']): string {
    const u = new URL(this.url(pathOrIri))
    for (const [k, v] of Object.entries(query ?? {})) {
      if (v === undefined) continue
      if (Array.isArray(v)) v.forEach((x) => u.searchParams.append(k, String(x)))
      else u.searchParams.set(k, String(v))
    }
    return u.toString()
  }

  async request<T = HalResource>(method: string, pathOrIri: string, opts: RequestOptions = {}): Promise<T> {
    const m = method.toUpperCase()
    const isWrite = m !== 'GET' && m !== 'HEAD'
    if (isWrite && this.dryRun) {
      const path = this.iri(pathOrIri)
      this.planned.push({ method: m, path, ...(opts.body !== undefined && { body: opts.body }) })
      this.log(`[dry-run] ${m} ${path}`)
      if (m === 'POST') {
        const id = `dryrun-${++this.dryCounter}`
        const collection = path.replace(/\/+$/, '')
        return { id, _links: { self: { href: `${collection}/${id}` } }, ...(opts.body as object) } as T
      }
      return { dryRun: true, ...(opts.body as object) } as T
    }

    const auth = opts.auth ?? true
    if (auth && !this.cred) {
      throw new EcampError('auth_required', `Not logged in to ${this.info.url}`, {
        hint: `Run: ecamp login --instance ${this.info.url}   (or set ECAMP_TOKEN)`,
      })
    }
    if (auth && this.cred?.expiresAt && this.cred.expiresAt * 1000 < Date.now() + 30_000) {
      await this.refresh()
    }

    let attempt = 0
    let refreshed = false
    for (;;) {
      attempt++
      const headers: Record<string, string> = {
        Accept: opts.accept ?? 'application/hal+json',
        ...opts.headers,
      }
      if (opts.body !== undefined) {
        headers['Content-Type'] = m === 'PATCH' ? 'application/merge-patch+json' : 'application/json'
      }
      if (auth && this.cred) {
        headers.Authorization = `Bearer ${this.cred.token}`
        headers.Cookie = this.authCookieHeader()!
      }
      const url = this.buildUrl(pathOrIri, opts.query)
      this.log(`${m} ${url}`)
      let res: Response
      try {
        res = await this.fetchImpl(url, {
          method: m,
          headers,
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
          redirect: 'manual',
          signal: AbortSignal.timeout(opts.timeoutMs ?? 90_000),
        })
      } catch (e) {
        if (!isWrite && attempt < 3) {
          await sleep(1000 * attempt)
          continue
        }
        throw new EcampError('network', `Request failed: ${m} ${url}: ${(e as Error).message}`)
      }
      this.log(`<- ${res.status}`)

      if (res.status === 401 && auth && !refreshed && this.cred?.refreshToken) {
        refreshed = true
        await this.refresh()
        continue
      }
      if (RETRY_STATUS.has(res.status) && !isWrite && attempt < 3) {
        await sleep(1500 * attempt)
        continue
      }
      if (opts.raw) {
        if (!res.ok && !(res.status >= 300 && res.status < 400)) throw await toError(res, m, url)
        return res as unknown as T
      }
      if (!res.ok) throw await toError(res, m, url)
      if (res.status === 204) return undefined as T
      const text = await res.text()
      if (!text) return undefined as T
      try {
        return JSON.parse(text) as T
      } catch {
        throw new EcampError('server', `Unexpected non-JSON response from ${url}`, { status: res.status })
      }
    }
  }

  get<T = HalResource>(p: string, query?: RequestOptions['query']) {
    return this.request<T>('GET', p, { query })
  }
  post<T = HalResource>(p: string, body: unknown) {
    return this.request<T>('POST', p, { body })
  }
  patch<T = HalResource>(p: string, body: unknown) {
    return this.request<T>('PATCH', p, { body })
  }
  delete(p: string) {
    return this.request<void>('DELETE', p)
  }

  /** GET a collection and return its items, following `next` links. */
  async list(p: string, query?: RequestOptions['query']): Promise<HalResource[]> {
    const out: HalResource[] = []
    let page: HalResource | undefined = await this.get(p, query)
    let guard = 0
    while (page) {
      out.push(...embeddedItems(page))
      const next = page._links?.next as HalLink | undefined
      if (!next?.href || ++guard > 200) break
      page = await this.get(next.href)
    }
    return out
  }

  /** Exchange the refresh token for a new JWT (refresh tokens are single use). */
  async refresh(): Promise<void> {
    if (!this.cred?.refreshToken) {
      throw new EcampError('auth_required', 'Session expired', {
        hint: `Run: ecamp login --instance ${this.info.url}`,
      })
    }
    const prefix = this.info.cookiePrefix
    const res = await this.fetchImpl(this.url('token/refresh'), {
      method: 'POST',
      headers: { Cookie: `${prefix}refresh_token=${this.cred.refreshToken}`, Accept: 'application/json' },
      redirect: 'manual',
      signal: AbortSignal.timeout(60_000),
    }).catch((e) => {
      throw new EcampError('network', `Token refresh failed: ${(e as Error).message}`)
    })
    const next = credentialsFromCookies(parseSetCookies(res.headers), prefix, this.cred.method)
    if (!res.ok || !next) {
      throw new EcampError('auth_required', 'Session expired and could not be refreshed', {
        status: res.status,
        hint: `Run: ecamp login --instance ${this.info.url}`,
      })
    }
    this.cred = next
    this.log('refreshed access token')
    if (this.persistCredentials) saveCredentials(this.profileName, next)
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

async function toError(res: Response, method: string, url: string): Promise<EcampError> {
  let body: Record<string, unknown> = {}
  try {
    body = (await res.json()) as Record<string, unknown>
  } catch {
    /* not json */
  }
  const detail = (body.detail as string) || (body.message as string) || (body['hydra:description'] as string) || res.statusText
  const violations = Array.isArray(body.violations)
    ? (body.violations as Violation[]).map((v) => ({ propertyPath: v.propertyPath, message: v.message }))
    : undefined
  const path = new URL(url).pathname
  switch (res.status) {
    case 400:
    case 422:
      return new EcampError('validation', `${detail || 'Invalid request'} (${method} ${path})`, {
        status: res.status,
        violations,
      })
    case 401:
      return new EcampError('auth_required', `Not authenticated (${method} ${path})`, {
        status: 401,
        hint: 'Run: ecamp login',
      })
    case 403:
      return new EcampError('forbidden', `${detail || 'Access denied'} (${method} ${path})`, { status: 403 })
    case 404:
      return new EcampError('not_found', `Not found: ${path}`, { status: 404 })
    case 409:
      return new EcampError('conflict', `${detail} (${method} ${path})`, { status: 409 })
    default:
      return new EcampError(res.status >= 500 ? 'server' : 'error', `HTTP ${res.status}: ${detail} (${method} ${path})`, {
        status: res.status,
      })
  }
}

/** Items of a HAL collection (API Platform puts them in _embedded.items). */
export function embeddedItems(res: HalResource | undefined): HalResource[] {
  const e = res?._embedded?.items
  if (Array.isArray(e)) return e
  return []
}

export function link(res: HalResource | undefined, rel: string): string | undefined {
  const l = res?._links?.[rel]
  if (!l) return undefined
  return Array.isArray(l) ? l[0]?.href : l.href
}

export function selfIri(res: HalResource): string {
  const s = link(res, 'self')
  if (!s) throw new EcampError('error', 'Resource has no self link')
  return s
}

export function idFromIri(iri: string | undefined | null): string | undefined {
  if (!iri) return undefined
  return iri.split('/').filter(Boolean).pop()
}
