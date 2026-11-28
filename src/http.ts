/** fetch with a proper User-Agent (Cloudflare in front of some instances blocks the default "node" agent). */
declare const __VERSION__: string
export const USER_AGENT = `ecamp-cli/${typeof __VERSION__ !== 'undefined' ? __VERSION__ : 'dev'} (+https://github.com/PfadiMH/ecamp-cli)`

export const httpFetch: typeof fetch = (input, init = {}) => {
  const headers = new Headers(init.headers)
  if (!headers.has('User-Agent')) headers.set('User-Agent', USER_AGENT)
  return fetch(input, { ...init, headers })
}
