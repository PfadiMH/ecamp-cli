/**
 * Login flows.
 *
 * password  POST <api>/authentication_token {identifier, password}; the JWT comes back in cookies.
 * sso       eCamp's OAuth/OIDC login is browser-only and binds the flow to a short-lived state cookie.
 *           The CLI starts the flow itself (so it holds the state cookie), the user signs in in the browser
 *           and lands on <api>/auth/<provider>/callback?code=...&state=... which shows an error page in the
 *           browser (the browser lacks the state cookie). The user pastes that URL back; the CLI replays it
 *           with the state cookie and receives the JWT + refresh token. The code is not consumed by the
 *           browser's failed attempt, so this is safe and works on every eCamp instance without server changes.
 * token     A JWT from somewhere else (ECAMP_TOKEN, or `ecamp login --token`).
 */
import { httpFetch } from './http.js'
import type { Client, HalResource } from './client.js'
import { credentialsFromCookies, decodeJwt, parseSetCookies } from './client.js'
import type { Credentials } from './config.js'
import { EcampError } from './errors.js'

export function credentialsFromToken(token: string, refreshToken?: string): Credentials {
  const t = token.trim().replace(/^Bearer\s+/i, '')
  const claims = decodeJwt(t)
  return {
    token: t,
    refreshToken: refreshToken || undefined,
    expiresAt: typeof claims.exp === 'number' ? claims.exp : undefined,
    user: typeof claims.user === 'string' ? claims.user : undefined,
    username: typeof claims.username === 'string' ? claims.username : undefined,
    method: 'token',
  }
}

export async function passwordLogin(client: Client, identifier: string, password: string): Promise<Credentials> {
  const res = await httpFetch(client.url('authentication_token'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ identifier, password }),
    redirect: 'manual',
    signal: AbortSignal.timeout(60_000),
  }).catch((e) => {
    throw new EcampError('network', `Login request failed: ${(e as Error).message}`)
  })
  if (res.status === 401 || res.status === 400) {
    throw new EcampError('auth_failed', 'Login failed: wrong e-mail or password (or the account is not activated)', {
      status: res.status,
    })
  }
  if (res.status === 403 || res.status === 404 || res.status === 405) {
    throw new EcampError('auth_failed', `Password login is not available on ${client.info.url}`, {
      status: res.status,
      hint: 'This instance probably uses single sign-on only. Run: ecamp login --sso',
    })
  }
  if (!res.ok) throw new EcampError('auth_failed', `Login failed (HTTP ${res.status})`, { status: res.status })
  const cred = credentialsFromCookies(parseSetCookies(res.headers), client.info.cookiePrefix, 'password')
  if (!cred) throw new EcampError('auth_failed', 'Login succeeded but the instance returned no token cookies')
  return cred
}

export interface SsoProvider {
  key: string // e.g. oidc, pbsmidata, google
  label: string
  href: string // templated, e.g. /api/auth/oidc{?callback}
}

const PROVIDER_LABELS: Record<string, string> = {
  oidc: 'Single sign-on (OIDC)',
  pbsmidata: 'MiData (PBS)',
  cevidb: 'CeviDB',
  jubladb: 'Jubla-DB',
  google: 'Google',
}

export async function listSsoProviders(client: Client): Promise<SsoProvider[]> {
  const root = await client.request<HalResource>('GET', '', { auth: false })
  const out: SsoProvider[] = []
  for (const [rel, l] of Object.entries(root._links ?? {})) {
    if (!rel.startsWith('oauth') || !l || Array.isArray(l)) continue
    const key = rel.slice('oauth'.length).toLowerCase()
    out.push({ key, label: PROVIDER_LABELS[key] ?? key, href: l.href })
  }
  // a dedicated OIDC provider (e.g. PfadiMH SSO) goes first
  return out.sort((a, b) => (a.key === 'oidc' ? -1 : b.key === 'oidc' ? 1 : 0))
}

export interface SsoStart {
  provider: string
  /** URL to open in the browser */
  authorizeUrl: string
  /** state cookie name=value to send when finishing */
  stateCookie: string
  /** where the browser will land (prefix of the URL to paste back) */
  callbackPrefix: string
}

export async function ssoStart(client: Client, provider: SsoProvider): Promise<SsoStart> {
  const base = provider.href.replace(/\{[^}]*\}/g, '')
  const startUrl = new URL(client.url(base))
  // After a successful login, eCamp redirects the browser to `callback`; we point it at the frontend.
  startUrl.searchParams.set('callback', client.info.url + '/')
  const res = await httpFetch(startUrl, { redirect: 'manual', signal: AbortSignal.timeout(60_000) }).catch((e) => {
    throw new EcampError('network', `Could not start SSO login: ${(e as Error).message}`)
  })
  const location = res.headers.get('location')
  const cookies = parseSetCookies(res.headers)
  const name = `${client.info.cookiePrefix}oauth_state_jwt`
  const state = cookies[name] ?? Object.entries(cookies).find(([k]) => k.endsWith('oauth_state_jwt'))?.[1]
  const cookieName = cookies[name] ? name : Object.keys(cookies).find((k) => k.endsWith('oauth_state_jwt'))
  if (res.status < 300 || res.status >= 400 || !location || !state || !cookieName) {
    throw new EcampError('auth_failed', `SSO provider "${provider.key}" did not start a login (HTTP ${res.status})`, {
      status: res.status,
    })
  }
  return {
    provider: provider.key,
    authorizeUrl: location,
    stateCookie: `${cookieName}=${state}`,
    callbackPrefix: client.url(`auth/${provider.key}/callback`),
  }
}

export async function ssoFinish(client: Client, start: SsoStart, pastedUrl: string): Promise<Credentials> {
  let u: URL
  try {
    u = new URL(pastedUrl.trim())
  } catch {
    throw new EcampError('usage', 'That is not a URL. Paste the full address from the browser address bar.')
  }
  const expected = new URL(start.callbackPrefix)
  if (u.origin !== expected.origin || !u.pathname.startsWith(expected.pathname)) {
    throw new EcampError('usage', `Expected a URL starting with ${start.callbackPrefix}`, {
      hint: 'Copy the address of the page you land on after signing in (it contains ?code=...&state=...)',
    })
  }
  if (!u.searchParams.get('code') || !u.searchParams.get('state')) {
    throw new EcampError('usage', 'The URL has no code/state parameters')
  }
  const res = await httpFetch(u, {
    headers: { Cookie: start.stateCookie, Accept: 'application/json' },
    redirect: 'manual',
    signal: AbortSignal.timeout(60_000),
  }).catch((e) => {
    throw new EcampError('network', `SSO callback failed: ${(e as Error).message}`)
  })
  const cred = credentialsFromCookies(parseSetCookies(res.headers), client.info.cookiePrefix, 'sso')
  if (!cred) {
    let detail = ''
    try {
      detail = ((await res.json()) as { message?: string }).message ?? ''
    } catch {
      /* ignore */
    }
    throw new EcampError('auth_failed', `SSO login failed (HTTP ${res.status})${detail ? ': ' + detail : ''}`, {
      status: res.status,
      hint: 'The login link is valid for 15 minutes and only once. Run ecamp login --sso again.',
    })
  }
  return cred
}
