/**
 * Instance discovery. eCamp deployments publish their frontend config at <url>/environment.js
 * (API_ROOT_URL, COOKIE_PREFIX, PRINT_URL). We read it once per profile so the user only has to type the
 * instance URL. Falls back to <url>/api and an empty cookie prefix.
 */
import { httpFetch } from './http.js'
import type { InstanceInfo } from './config.js'
import { EcampError } from './errors.js'

export const KNOWN_INSTANCES: Record<string, string> = {
  ecamp3: 'https://www.ecamp3.ch',
  dev: 'https://dev.ecamp3.ch',
  pfadimh: 'https://camp.pfadimh.ch',
}

function pick(src: string, key: string): string | undefined {
  // matches  KEY: 'value'  or  KEY: "value"
  const m = src.match(new RegExp(`${key}\\s*:\\s*(['"])(.*?)\\1`))
  return m ? m[2] : undefined
}

export function parseEnvironmentJs(src: string, baseUrl: string): Partial<InstanceInfo> {
  const abs = (v: string | undefined) => (v ? new URL(v, baseUrl + '/').toString().replace(/\/+$/, '') : undefined)
  return {
    apiRoot: abs(pick(src, 'API_ROOT_URL')),
    cookiePrefix: pick(src, 'COOKIE_PREFIX'),
    printUrl: abs(pick(src, 'PRINT_URL')),
  }
}

export async function discoverInstance(url: string, fetchImpl: typeof fetch = httpFetch): Promise<InstanceInfo> {
  let env: Partial<InstanceInfo> = {}
  try {
    const res = await fetchImpl(`${url}/environment.js`, { signal: AbortSignal.timeout(30_000), redirect: 'follow' })
    const text = await res.text()
    if (res.ok && text.includes('window.environment')) {
      // If the instance redirected (ecamp3.ch -> www.ecamp3.ch), resolve relative paths against the final URL.
      const finalBase = new URL(res.url || url).origin
      env = parseEnvironmentJs(text, finalBase)
      if (finalBase !== new URL(url).origin) url = finalBase
    }
  } catch (e) {
    throw new EcampError('network', `Could not reach ${url}: ${(e as Error).message}`, {
      hint: 'Check the instance URL, e.g. --instance https://dev.ecamp3.ch',
    })
  }
  const info: InstanceInfo = {
    url,
    apiRoot: env.apiRoot ?? `${url}/api`,
    cookiePrefix: env.cookiePrefix ?? '',
    printUrl: env.printUrl ?? `${url}/print`,
    discoveredAt: new Date().toISOString(),
  }
  // Sanity check: the API root must answer with HAL links.
  try {
    const res = await fetchImpl(`${info.apiRoot}/`, {
      headers: { Accept: 'application/hal+json' },
      signal: AbortSignal.timeout(30_000),
    })
    const body = (await res.json()) as { _links?: Record<string, unknown> }
    if (!body?._links?.camps) throw new Error('no camps link')
  } catch {
    throw new EcampError('network', `${url} does not look like an eCamp v3 instance (no API at ${info.apiRoot}/)`, {
      hint: 'Use the URL you open in the browser, e.g. https://camp.pfadimh.ch',
    })
  }
  return info
}
