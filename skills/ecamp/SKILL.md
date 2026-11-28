---
name: ecamp
description: Plan and edit scout camps in eCamp v3 (ecamp3.ch, camp.pfadimh.ch, any eCamp instance) with the `ecamp` CLI. Use when asked to look at, plan, fill or change a camp programme (Lager, Lagerprogramm, Blöcke, Tagesprogramm, Picasso), add activities or materials, assign responsibles, import a programme from a document, or export a camp (PDF, CSV, iCal, plan file).
---

# eCamp with the `ecamp` CLI

`ecamp` talks to the eCamp v3 API. Always pass `--json` when you read output yourself; errors then come as
one JSON line on stderr: `{"error":{"code","message","hint","candidates"}}`. Exit codes: 0 ok, 2 usage,
3 auth, 4 not found, 5 validation, 6 forbidden, 7 ambiguous, 8 network, 10 needs `--yes`.

## Setup and auth

```bash
ecamp whoami --json                      # check first; exit 3 = not logged in
```

Not logged in? Agents never type passwords into prompts. Use one of:

- `ECAMP_URL=https://www.ecamp3.ch ECAMP_EMAIL=... ECAMP_PASSWORD=... ecamp whoami` (password instances)
- `ECAMP_TOKEN=<jwt>` (a token the user gives you: `ecamp auth token` prints one on their machine)
- SSO instances (camp.pfadimh.ch): the user runs `ecamp login --sso -i pfadimh` once in their terminal.

Pick the camp once: `ecamp camp list --json`, then `ecamp camp use <id>` (or pass `-c <id>` every time, or
set `ECAMP_CAMP`). Names work too (title, short title), but ids never become ambiguous.

## Read before you write

```bash
ecamp camp describe --json               # whole camp: team, categories, every day with its programme
ecamp camp describe --content            # + activity texts (Roter Faden, Programm, Sicherheit, Material)
ecamp schedule list --day 2 --json       # one day
ecamp activity show 2.3 --json           # one activity (id, number like 2.3, or title)
```

`describe` is compact on purpose: read it once instead of many small calls.

## Vocabulary (German UI terms)

Lager = camp · Lagerabschnitt = period · Tag = day · Block/Aktivität = activity · Blockkategorie = category
(LS Lagersport, LA Lageraktivität, LP Lagerprogramm, ES Essen, ...) · Programm = schedule entries ·
Roter Faden = `Storycontext` · Programm-Tabelle = `Storyboard` · Sicherheitsüberlegungen = `SafetyConsiderations` ·
Notizen = `Notes` · Material = `Material` · Tagesverantwortliche = day responsibles · Lagerleitung = manager role,
Leiter*in = member, Gast = guest · Bearbeitungsstand = progress label.

Times are camp-local: `"2026-07-12 14:00"` or `"2 14:00"` (day 2 of the period). Durations: `90m`, `1h30`.

## Recipes

### Plan a camp from scratch

```bash
ecamp camp list --prototypes --json                         # templates (Vorlagen), e.g. "J+S Lager"
ecamp camp create "Sommerlager 2026" --short-title "SoLa 26" \
  -p 2026-07-11..2026-07-18=Hauptlager --template "J+S Lager" --organizer "Pfadi Meilen-Herrliberg" --json
ecamp camp use <id>
ecamp camp team invite leiterin@example.com --role member   # sends the eCamp invitation mail: ask the user first
```

### Fill a day (or a whole programme) in one go: use a plan

First check which categories the camp has: `ecamp category list --json` (templates differ: the
J+S template has ES/JS/LP, others LS/LA/LP/ES). Use those shorts, or add new ones under `categories:`.

For more than ~3 activities write a plan file and import it. It is idempotent, validated before the first
write, and `--dry-run` shows everything first. Format: `docs/plan-format.md` in the repo; minimal:

```yaml
activities:
  - title: Morgensport
    category: LS
    schedule: [{ day: 2, at: "07:30", duration: 30m }, { day: 3, at: "07:30", duration: 30m }]
  - title: Postenlauf
    category: LS
    location: Wald
    responsibles: [me]
    schedule: [{ start: "2026-07-12 14:00", end: "17:00" }]
    content:
      Storycontext: Die Ritter suchen den verlorenen Schatz.
      Storyboard:
        - { time: "0'", text: "Einstieg mit Brief vom König", responsible: AB }
        - { time: "15'", text: "Postenlauf in 4 Gruppen" }
      SafetyConsiderations: |
        - Gruppen nie allein lassen
        - Erste-Hilfe-Set beim Leiterposten
      Material:
        - { article: Seil, quantity: 4, unit: Stk, list: Baumarkt }
```

```bash
ecamp import plan.yaml --dry-run --json      # check the report: created/updated/warnings
ecamp import plan.yaml --json
```

Unknown category? Add it under `categories:` in the plan (`short`, `name`, `contentTypes`). Re-running after
an edit only applies the difference. The full format is in `ecamp import --help` (and docs/plan-format.md).

Keep the plan file the source of truth: schedule entries are matched by start time, so if you (or someone
in the web app) moved an entry, update the plan or re-import with `--prune-schedule`, else the old time is
added again. `import` warns when a planned activity has entries that are not in the plan.

### Single changes

```bash
ecamp activity create "Geländespiel" --category LA --at "3 14:00" --duration 2h -l Wald -r me --json
ecamp schedule move 3.1 --at "3 15:00"       # keeps the duration; numbers like 3.1 can shift after moves, ids don't
ecamp schedule add Morgensport --at "4 07:30" # schedule an activity again
ecamp activity assign 3.1 AB "Bruce Wayne"   # people: Kürzel, display name, invite e-mail or "me"
ecamp day assign 3 AB                         # Tagesverantwortliche
ecamp content set 3.1 Storycontext --text "..."
ecamp content set 3.1 Storyboard --json-value '[{"time":"0'"'"'","text":"Start"}]'
ecamp activity update 3.1 --progress "Geplant"
```

### Materials

```bash
ecamp material lists --json
ecamp material add Blache --quantity 6 --unit Stk -l Baumarkt -a 3.1   # on an activity
ecamp material items --list Baumarkt --json                           # shopping list
```

### Reuse last year's camp

```bash
ecamp camp copy "SoLa 25" "Sommerlager 2026" --start 2026-07-11 --short-title "SoLa 26"
# or, to edit in between:
ecamp export plan -c "SoLa 25" -o sola.yaml
ecamp import sola.yaml --create --title "Sommerlager 2026" --shift-to 2026-07-11
```

### Export

```bash
ecamp export pdf -o lager.pdf                 # Deckblatt, Picasso, Roter Faden, Programm, Inhaltsverzeichnis
ecamp export pdf --contents picasso -o picasso.pdf
ecamp export pdf --activity 3.1 -o block.pdf
ecamp export csv -o programm.csv
ecamp export ical -o lager.ics
```

PDF uses the instance's print service; instances without one (exit 8, "no server-side print service")
only print in the browser: tell the user, offer CSV/iCal.

## Rules for agents

- Read (`describe`) before writing; use ids from the output for follow-up calls.
- Use `--dry-run` before any bulk change and before `--prune-*`.
- Deletes need `--yes` without a TTY (exit 10 otherwise). Only delete what the user asked for.
- Inviting collaborators sends e-mails to real people: only when the user asked.
- On exit 7 (`ambiguous`) pick from `error.candidates` or ask; never guess between two camps.
- Anything not covered: `ecamp schema <resource>` shows the fields, `ecamp api get|post|patch|delete <path>`
  sends raw requests.
- MCP alternative: `ecamp mcp` exposes the same commands as tools (`ecamp_describe`, `ecamp_import_plan`, ...).
