# ecamp-cli

A command-line client for [eCamp v3](https://github.com/ecamp/ecamp3), the camp planning tool of the Swiss
scouts. Plan camps, fill the programme, edit activity content and material lists, and export PDF, CSV,
iCal or a re-importable plan file, from a terminal, a script or an AI agent.

Works with [ecamp3.ch](https://www.ecamp3.ch), [camp.pfadimh.ch](https://camp.pfadimh.ch) and any other eCamp v3
instance. Not an official eCamp project.

- **For people:** readable tables, German eCamp terms in the help, names instead of ids
  (`ecamp activity show 2.3`, `-c "SoLa 26"`).
- **For agents and scripts:** stable `--json` everywhere, JSON errors with exit codes, no prompts without a
  TTY, `--dry-run` on every write, idempotent bulk import, a one-call camp overview, an MCP server mode and a
  ready-made [Claude Code skill](skills/ecamp/SKILL.md).

```text
$ ecamp schedule list --day 2
ID            NR   DAY            TIME         CAT  TITLE        LOCATION  RESPONSIBLE
08b0f4623178  2.1  So 2037-07-12  07:30-08:00  LP   Morgensport  Wiese     BP
4491d81295c4  2.2  So 2037-07-12  12:30-13:30  ES   Zmittag
b884bc8b5deb  2.A  So 2037-07-12  14:00-17:00  JS   Postenlauf   Wald
```

## Install

Needs Node.js 20 or newer.

```bash
npm install -g https://github.com/PfadiMH/ecamp-cli/tarball/main    # installs the `ecamp` command
```

(`/tarball/v0.2.0` pins a release. Avoid `npm install -g github:PfadiMH/ecamp-cli`: npm 11 links global git
installs to a temporary clone that it deletes.)

Or the single-file build from the latest release (no npm needed):

```bash
curl -fsSL https://github.com/PfadiMH/ecamp-cli/releases/latest/download/ecamp.mjs -o ~/.local/bin/ecamp
chmod +x ~/.local/bin/ecamp
```

Run without installing: `npx -y https://github.com/PfadiMH/ecamp-cli/tarball/main --help`.

## Quickstart

```bash
# log in (password instances like ecamp3.ch)
ecamp login --instance https://www.ecamp3.ch --email you@example.com

# or single sign-on (camp.pfadimh.ch): opens the browser, you paste the final URL back
ecamp login --instance https://camp.pfadimh.ch --sso

ecamp camp list
ecamp camp use "SoLa 26"                 # default camp for the following commands
ecamp camp describe                      # the whole camp on one screen
ecamp activity create "Postenlauf" --category LS --at "2 14:00" --duration 2h -l Wald -r me
ecamp content set Postenlauf Storycontext --text "Die Ritter suchen den verlorenen Schatz."
ecamp schedule move 2.3 --at "2 15:00"
ecamp export pdf -o sola.pdf
```

## Logging in

| Method | Command | Notes |
|---|---|---|
| Password | `ecamp login -i <url> -e <email>` | asks for the password; `--password-stdin` or `ECAMP_PASSWORD` for scripts |
| Single sign-on | `ecamp login -i <url> --sso [provider]` | `oidc` (e.g. PfadiMH SSO), `pbsmidata`, `google`, ... whatever the instance offers |
| Token | `ecamp login -i <url> --token <jwt>` or `ECAMP_TOKEN=<jwt>` | e.g. from `ecamp auth token` on another machine |

**How SSO works:** eCamp's OAuth login is made for browsers and binds the flow to a short-lived cookie. The
CLI starts the flow itself (so it holds that cookie) and opens the sign-in page. After you sign in, the
browser lands on an eCamp error page; that is expected. Copy the address (it contains `?code=...&state=...`)
and paste it into the terminal. The CLI finishes the login with it. Works on every eCamp instance, no server
changes needed. `--callback-url <url>` skips the prompt.

Tokens are stored per instance in `~/.config/ecamp/credentials.json` (mode 600, directory 700) and refreshed
automatically (eCamp refresh tokens last 30 days). `ecamp logout` forgets them. eCamp has no personal API
tokens; for CI, use `ECAMP_EMAIL` + `ECAMP_PASSWORD` (password instances) or a token.

**Instances / profiles:** every instance you log in to becomes a profile (named after its host).
`--instance` takes a URL, a profile name or an alias (`ecamp3`, `dev`, `pfadimh`). `ecamp instance list`,
`ecamp instance use <name>`. The CLI reads the instance's API root, cookie prefix and print URL from its
`environment.js`.

## Commands

Full reference with every option: [docs/commands.md](docs/commands.md). `ecamp <command> --help` shows
examples.

| Area | Commands |
|---|---|
| Auth | `login`, `logout`, `whoami`, `auth token`, `auth status`, `instance list/add/use/remove/path` |
| Camps (Lager) | `camp list [--prototypes]`, `show`, `describe [--content]`, `use`, `create [--template]`, `copy`, `update`, `delete` |
| Team (Lagerteam) | `camp team list`, `invite <email> --role manager/member/guest`, `update`, `remove`, `resend` |
| Periods, days | `period list/add/update/delete`, `day list`, `day assign/unassign` (Tagesverantwortliche) |
| Categories | `category list/create/update/delete` (Blockkategorien, preferred content types) |
| Activities (Blöcke) | `activity list/show/create/update/delete`, `activity assign/unassign` (Verantwortliche), `activity progress-label list/create/delete` |
| Programme | `schedule list [--day]`, `schedule add/move/delete` |
| Content | `content list/show/set/add/remove`: Roter Faden, Programm (Storyboard), Sicherheitsüberlegungen, Notizen, Material, J+S multi-selects |
| Material | `material lists`, `list-create/rename/delete`, `items`, `add`, `update`, `delete` |
| Checklists | `checklist list/show/create/delete`, `add-item/delete-item`, `check <activity> <item...>` |
| Comments | `comment list/add/delete` |
| Export | `export pdf` (print service), `export csv`, `export ical`, `export plan` (JSON/YAML) |
| Bulk | `import <plan.yaml>` ([plan format](docs/plan-format.md)) |
| Anything else | `api get/post/patch/delete <path>`, `schema [resource]` (fields from the live OpenAPI spec) |
| Shell | `completion bash/zsh/fish` |
| Agents | `mcp` (Model Context Protocol server on stdio) |

References accept ids, titles and short titles; activities also accept their number (`2.3`), days their
number or date, collaborators their name, e-mail, Kürzel or `me`. Ambiguous names fail with a list of
candidates (exit 7) instead of guessing.

Times are camp-local: `"2026-07-12 14:00"`, `"2 14:00"` (day 2) or `"14:00"` with `--day`. Durations:
`90m`, `1h30`, `1:30`.

## Bulk planning with plan files

Write (or let an agent write) the whole programme as YAML and apply it:

```bash
ecamp import examples/sommerlager.yaml --create --shift-to 2026-07-11 --dry-run
ecamp import examples/sommerlager.yaml --create --shift-to 2026-07-11
```

Re-running changes nothing; editing the file and running again applies only the difference. Every schedule
entry is checked before the first write. `ecamp export plan -o lager.yaml` writes the same format from an
existing camp, so you can reuse last year's programme. See [docs/plan-format.md](docs/plan-format.md).

## Scripting and agents

- `--json` on any command; schemas, errors and exit codes: [docs/json-output.md](docs/json-output.md).
- `--quiet` prints ids only: `for c in $(ecamp camp list -q); do ...; done`.
- `--dry-run` prints the write requests instead of sending them.
- Destructive commands ask on a TTY and refuse without one unless `--yes` (exit 10).
- Environment: `ECAMP_URL`, `ECAMP_PROFILE`, `ECAMP_CAMP`, `ECAMP_TOKEN`, `ECAMP_EMAIL`/`ECAMP_PASSWORD`,
  `ECAMP_OUTPUT=json`, `ECAMP_CONFIG_DIR`, `NO_COLOR`.

**Claude Code skill:** copy [skills/ecamp](skills/ecamp) to `~/.claude/skills/ecamp` (or your project's
`.claude/skills/`). It teaches the agent the recipes (plan a camp, fill a day, add materials, export).

**MCP server:** `ecamp mcp` speaks MCP on stdio and exposes `ecamp_describe`, `ecamp_schedule`,
`ecamp_activity_create`, `ecamp_content_set`, `ecamp_import_plan`, `ecamp_export_pdf`, `ecamp_run` (any
command) and more. Each tool runs the same CLI command, so auth and behaviour are identical.

```bash
claude mcp add ecamp -- ecamp mcp
```

## Exports

| Command | Output |
|---|---|
| `ecamp export pdf` | PDF from the instance's print service: Deckblatt, Picasso, Roter Faden, Programm, Inhaltsverzeichnis (`--contents` to choose, `--activity 2.3` for one Block, `--lang`, `--page-size`) |
| `ecamp export csv` | one row per schedule entry (`--delimiter ";"` for Excel) |
| `ecamp export ical` | iCalendar file for Google/Apple/Outlook (`--tz`, `--floating`) |
| `ecamp export plan` | the camp as a plan file (JSON, or YAML with `-o x.yaml`) |

Some instances (e.g. dev.ecamp3.ch) only render PDFs in the browser and have no print service; `export pdf`
then says so (exit 8).

## Not covered

- Creating user accounts, password reset and e-mail changes: do these in the web app.
- Client-side (browser) PDF rendering; `export pdf` needs the server print service.
- Live updates / watching for changes.
- Personal invitations you received (`ecamp api get personal_invitations` and `ecamp api patch personal_invitations/<id>/accept` work).

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).

## Licence

MIT. eCamp itself is AGPL-3.0; this client contains no eCamp code and only talks to its public API.
