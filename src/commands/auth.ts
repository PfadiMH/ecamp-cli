import { Command } from 'commander'
import { Client } from '../client.js'
import {
  loadConfig,
  loadCredentials,
  removeProfile,
  saveCredentials,
  setCurrentProfile,
  upsertProfile,
  configDir,
} from '../config.js'
import { getClient, resolveInstance } from '../context.js'
import { EcampError } from '../errors.js'
import { out, printJson, printList, printObject, printResult, log, bold } from '../output.js'
import { ask, askHidden, isInteractive, openBrowser } from '../prompt.js'
import { credentialsFromToken, listSsoProviders, passwordLogin, ssoFinish, ssoStart } from '../auth.js'
import { action, examples } from '../cmd.js'
import { KNOWN_INSTANCES } from '../instance.js'

export function registerAuth(program: Command) {
  const login = program
    .command('login')
    .description('Log in to an eCamp instance (password, single sign-on, or an existing token)')
    .option('--sso [provider]', 'log in with single sign-on in the browser (oidc, pbsmidata, google, ...)')
    .option('-e, --email <email>', 'e-mail for password login (or ECAMP_EMAIL)')
    .option('--password-stdin', 'read the password from stdin (or set ECAMP_PASSWORD)')
    .option('--token <jwt>', 'store an existing JWT (e.g. copied from another session)')
    .option('--refresh-token <token>', 'refresh token to store together with --token')
    .option('--callback-url <url>', 'SSO: the URL the browser landed on (skips the prompt)')
    .option('--no-browser', 'SSO: print the login URL instead of opening a browser')
    .action(
      action(async (_a, o, g) => {
        const inst = await resolveInstance(g, { save: false })
        const client = new Client({ profileName: inst.name, info: inst.info, log })
        let cred
        if (o.token) {
          cred = credentialsFromToken(o.token as string, o.refreshToken as string | undefined)
        } else if (o.sso !== undefined) {
          const providers = await listSsoProviders(client)
          if (!providers.length) throw new EcampError('auth_failed', `${inst.info.url} offers no single sign-on`)
          const want = typeof o.sso === 'string' ? (o.sso as string).toLowerCase() : undefined
          const provider = want ? providers.find((p) => p.key === want) : providers[0]
          if (!provider) {
            throw new EcampError('usage', `Unknown SSO provider "${want}"`, {
              candidates: providers.map((p) => ({ id: p.key, label: p.label })),
            })
          }
          const start = await ssoStart(client, provider)
          let pasted = o.callbackUrl as string | undefined
          if (!pasted) {
            const opened = o.browser !== false && openBrowser(start.authorizeUrl)
            process.stderr.write(
              `\n${bold('Sign in with ' + provider.label)}${opened ? ' (browser opened)' : ''}:\n\n  ${start.authorizeUrl}\n\n` +
                `After signing in, the browser shows an error page or JSON. That is expected.\n` +
                `Copy the full address from the address bar (it starts with ${start.callbackPrefix}?code=...)\n` +
                `and paste it here. The link is valid for 15 minutes.\n\n`,
            )
            if (out.json) process.stdout.write(JSON.stringify({ step: 'sso_authorize', authorizeUrl: start.authorizeUrl, callbackPrefix: start.callbackPrefix }) + '\n')
            pasted = await ask('Callback URL: ')
          }
          cred = await ssoFinish(client, start, pasted)
        } else {
          const email = (o.email as string) ?? process.env.ECAMP_EMAIL ?? (isInteractive() ? await ask('E-mail: ') : undefined)
          if (!email) throw new EcampError('usage', 'Pass --email (or ECAMP_EMAIL), or use --sso / --token')
          let password = process.env.ECAMP_PASSWORD
          if (o.passwordStdin) password = (await ask('')).replace(/\r?\n$/, '')
          if (!password) {
            if (!isInteractive()) throw new EcampError('usage', 'No password: use --password-stdin or ECAMP_PASSWORD')
            password = await askHidden('Password: ')
          }
          cred = await passwordLogin(client, email.trim(), password)
        }
        client.cred = cred
        // verify the token actually works before storing it
        const me = await client.get(cred.user ?? 'users')
        upsertProfile(inst.name, inst.info, true)
        saveCredentials(inst.name, cred)
        const user = { id: me.id, displayName: me.displayName }
        printResult(`Logged in to ${inst.info.url} as ${me.displayName ?? cred.username} (profile ${inst.name})`, {
          ok: true,
          profile: inst.name,
          instance: inst.info.url,
          user,
          username: cred.username ?? null,
          method: cred.method,
          expiresAt: cred.expiresAt ? new Date(cred.expiresAt * 1000).toISOString() : null,
          refreshable: !!cred.refreshToken,
        })
      }),
    )
  examples(login, [
    'ecamp login --instance https://www.ecamp3.ch --email me@example.com',
    'ecamp login --instance https://camp.pfadimh.ch --sso',
    'ECAMP_PASSWORD=... ecamp login -i dev -e test@example.com   # non-interactive',
    'ecamp login -i pfadimh --token "$JWT"',
  ])

  program
    .command('logout')
    .description('Forget the stored token for the instance')
    .option('--all', 'log out of every profile')
    .action(
      action(async (_a, o, g) => {
        const names = o.all ? Object.keys(loadCredentials()) : [(await resolveInstance(g)).name]
        for (const n of names) saveCredentials(n, undefined)
        printResult(`Logged out (${names.join(', ') || 'nothing stored'})`, { ok: true, profiles: names })
      }),
    )

  program
    .command('whoami')
    .description('Show the logged-in user and instance')
    .action(
      action(async (_a, _o, g) => {
        const client = await getClient(g)
        const me = await client.get(client.cred!.user!)
        const profileIri = (me._links?.profile as { href: string } | undefined)?.href
        const profile = profileIri ? await client.get(profileIri) : undefined
        printObject({
          instance: client.info.url,
          profile: client.profileName,
          userId: me.id,
          displayName: me.displayName,
          email: profile?.email ?? client.cred?.username ?? null,
          firstname: profile?.firstname ?? null,
          surname: profile?.surname ?? null,
          nickname: profile?.nickname ?? null,
          language: profile?.language ?? null,
          tokenExpires: client.cred?.expiresAt ? new Date(client.cred.expiresAt * 1000).toISOString() : null,
          defaultCamp: client.info.defaultCamp ?? null,
        })
      }),
    )

  const auth = program.command('auth').description('Token helpers for scripts and agents')
  auth
    .command('token')
    .description('Print the current JWT (refreshed if needed), e.g. for curl or ECAMP_TOKEN')
    .action(
      action(async (_a, _o, g) => {
        const client = await getClient(g)
        if (client.cred?.expiresAt && client.cred.expiresAt * 1000 < Date.now() + 10 * 60_000 && client.cred.refreshToken) {
          await client.refresh()
        }
        if (out.json) printJson({ token: client.cred!.token, expiresAt: client.cred!.expiresAt ?? null })
        else process.stdout.write(client.cred!.token + '\n')
      }),
    )
  auth
    .command('status')
    .description('Show login state of all profiles (no network)')
    .action(
      action(async () => {
        const cfg = loadConfig()
        const creds = loadCredentials()
        const rows = Object.entries(cfg.profiles).map(([name, p]) => {
          const c = creds[name]
          const exp = c?.expiresAt ? c.expiresAt * 1000 : undefined
          return {
            profile: name,
            current: cfg.current === name,
            instance: p.url,
            user: c?.username ?? null,
            method: c?.method ?? null,
            state: !c ? 'logged out' : exp && exp < Date.now() ? (c.refreshToken ? 'expired (refreshable)' : 'expired') : 'logged in',
            expiresAt: exp ? new Date(exp).toISOString() : null,
          }
        })
        printList(rows, [
          { key: 'current', header: '', get: (r) => (r.current ? '*' : '') },
          { key: 'profile', header: 'PROFILE' },
          { key: 'instance', header: 'INSTANCE' },
          { key: 'user', header: 'USER' },
          { key: 'state', header: 'STATE' },
        ], { idKey: 'profile', empty: 'No profiles. Run: ecamp login --instance <url>' })
      }),
    )

  const inst = program.command('instance').alias('profile').description('Manage instance profiles (camp.pfadimh.ch, ecamp3.ch, ...)')
  inst
    .command('list')
    .alias('ls')
    .description('List profiles')
    .action(
      action(async () => {
        const cfg = loadConfig()
        const rows = Object.entries(cfg.profiles).map(([name, p]) => ({
          name,
          current: cfg.current === name,
          url: p.url,
          apiRoot: p.apiRoot,
          printUrl: p.printUrl,
          cookiePrefix: p.cookiePrefix,
          defaultCamp: p.defaultCamp ?? null,
        }))
        printList(rows, [
          { key: 'current', header: '', get: (r) => (r.current ? '*' : '') },
          { key: 'name', header: 'NAME' },
          { key: 'url', header: 'URL' },
          { key: 'defaultCamp', header: 'DEFAULT CAMP' },
        ], { idKey: 'name', empty: 'No profiles yet. Known instances: ' + Object.entries(KNOWN_INSTANCES).map(([k, v]) => `${k}=${v}`).join(', ') })
      }),
    )
  inst
    .command('add <url>')
    .description('Add a profile (discovers API root, cookie prefix and print URL)')
    .option('-n, --name <name>', 'profile name (default: host name)')
    .action(
      action(async ([url], o, g) => {
        const r = await resolveInstance({ ...g, instance: url as string }, { save: false })
        const name = (o.name as string) ?? r.name
        upsertProfile(name, r.info, !loadConfig().current)
        printResult(`Added profile ${name} -> ${r.info.url}`, { ok: true, name, ...r.info })
      }),
    )
  inst
    .command('use <name>')
    .description('Make a profile the default')
    .action(
      action(async ([name]) => {
        if (!loadConfig().profiles[name as string]) throw new EcampError('not_found', `No profile ${name}`)
        setCurrentProfile(name as string)
        printResult(`Default profile: ${name}`, { ok: true, current: name })
      }),
    )
  inst
    .command('remove <name>')
    .alias('rm')
    .description('Remove a profile and its stored token')
    .action(
      action(async ([name]) => {
        removeProfile(name as string)
        printResult(`Removed profile ${name}`, { ok: true, removed: name })
      }),
    )
  inst
    .command('path')
    .description('Print the config directory')
    .action(action(async () => void process.stdout.write(configDir() + '\n')))
}
