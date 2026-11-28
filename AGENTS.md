# AGENTS.md

Guide for AI agents working **on** this repository. (To **use** eCamp through the CLI, read
[skills/ecamp/SKILL.md](skills/ecamp/SKILL.md).)

## Layout

```
src/main.ts           program setup, global options, exit-code handling
src/client.ts         HAL client: auth headers + cookies, refresh on 401, retries, dry-run recording, error mapping
src/auth.ts           password / SSO (paste-the-callback-URL flow) / token login
src/config.ts         profiles + credentials (~/.config/ecamp, 0600)
src/instance.ts       discovery from <instance>/environment.js
src/model.ts          flat JSON views of resources: the --json contract (docs/json-output.md)
src/resolve.ts        names -> resources (ids, titles, numbers like 2.3, dates, "me"); ambiguity errors
src/plan.ts           plan export/import (idempotent), content writers per content-node kind
src/describe.ts       compact whole-camp view
src/mcp.ts            MCP stdio server; each tool spawns the CLI with --json
src/commands/*.ts     one file per command area
test/unit             fast tests, no network
test/integration      runs dist/ecamp.mjs against dev.ecamp3.ch (public demo account)
```

## Commands

```bash
npm ci
npm run typecheck
npm test                    # unit
npm run build               # dist/ecamp.mjs (single file, no runtime deps)
npm run test:integration    # needs network; only touches camps named ecamp-cli-it-*
npm run docs                # regenerate docs/commands.md after changing commands/options
```

## Rules

- `--json` output shapes are a contract: add fields, never rename/remove them without a major version.
  Update docs/json-output.md when you add shapes.
- Every write goes through `Client.request`, so `--dry-run` works automatically. Never call `fetch` for
  API writes directly.
- Every destructive command calls `confirm(...)` (refuses without TTY unless `--yes`).
- New error situations: throw `EcampError` with a fitting `code`; never `process.exit` inside commands.
- Errors that involve a name lookup should carry `candidates`.
- Write tests against dev.ecamp3.ch only with camps you create (prefix `ecamp-cli-it-`), and delete them.
  Never run write tests against production instances (camp.pfadimh.ch, ecamp3.ch).
- Never commit tokens, cookies, `credentials.json` or `.env` files.
- After changing commands: `npm run docs`, and update README / SKILL.md if user-visible.
- `dist/ecamp.mjs` is committed (so `npm install -g https://github.com/PfadiMH/ecamp-cli/tarball/main` needs no build step and has
  no dependencies). Run `npm run build` and commit it with every source change; CI fails if it is stale.
