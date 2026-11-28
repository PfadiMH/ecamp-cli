# Plan format (`ecamp import` / `ecamp export plan`)

A plan is a whole camp programme in one YAML or JSON file. `ecamp export plan` writes one from a camp,
`ecamp import` applies one to a camp. Import is **idempotent**: run it twice and the second run changes
nothing. Use `--dry-run` to see what would happen.

```yaml
version: 1

camp:                      # used with `import --create` (new camp); ignored otherwise
  title: Sommerlager 2026
  shortTitle: SoLa 26
  motto: Zeitreise
  addressName: Lagerhaus Sonnenberg
  addressCity: Gstaad
  organizer: Pfadi Meilen-Herrliberg
  kind: Sommerlager

periods:                   # with --create: the camp's periods. Also the reference for --shift-to.
  - description: Hauptlager
    start: 2026-07-11
    end: 2026-07-18

categories:                # created if missing (matched by short); existing ones are left alone
  - short: LS
    name: Lagersport
    color: "#4DBB52"
    numberingStyle: "1"    # 1, a, A, i, I
    contentTypes: [Storyboard, SafetyConsiderations, Material, Notes]

progressLabels: [In Planung, Geplant, Coach OK]   # created if missing
materialLists: [Baumarkt, Lebensmittel]           # created if missing

activities:                # matched by title (+ category); created if missing, updated if different
  - title: Postenlauf
    category: LS           # category short or name
    location: Wald
    progress: In Planung
    responsibles: [me, AB, leiter@example.com]    # name, Kürzel, e-mail or "me"
    schedule:              # each entry matched by its start time
      - start: "2026-07-12 14:00"
        end: "17:00"       # time on the same day, or a full date/time
      - day: 4             # day number in the period (period: 2 for the 2nd period)
        at: "09:00"
        duration: 1h30
    content:               # keys = content type name (or the block's instance name)
      Storycontext: Die Ritter suchen den verlorenen Schatz.
      SafetyConsiderations: |
        Gruppen **nie** allein lassen.

        - Erste-Hilfe-Set dabei
        - Handy geladen
      Storyboard:          # rows of the "Programm" table
        - time: "0'"
          text: Einstieg mit Brief vom König
          responsible: AB
        - time: "15'"
          text: |
            - Posten 1: Seilbrücke
            - Posten 2: Feuer machen
      Material:            # replaces the activity's material items
        - article: Seil
          quantity: 4
          unit: Stk
          list: Baumarkt   # material list (created if missing)
      LAThematicArea: [natureAndEnvironment, security]   # multi-select: keys to tick

dayResponsibles:
  - day: 2                 # or date: 2026-07-12
    who: [AB]
```

## Rules

- **Times** are camp-local. eCamp stores them without time zone; `14:00` is 14:00 at the camp.
- **Text** fields take light markdown: blank line = new paragraph, `- ` bullet lists, `1. ` numbered lists,
  `**bold**`, `*italic*`. Text starting with `<` is passed through as HTML.
- **Content blocks** that the activity does not have yet are added to its layout.
- **Matching:** activities by title (+ category), schedule entries by start time, categories by short name,
  lists and labels by name (case-insensitive). Renaming an activity in the plan creates a new one.
- **Safety:** every schedule entry is checked against the camp's periods before the first write. A plan
  that does not fit changes nothing (exit code 5, every problem listed).
- `--shift-to 2027-07-10` moves all dates so the plan's first period starts on that day (reuse last year's
  programme). `--create` makes a new camp from `camp` + `periods`.
- `--prune-schedule` deletes schedule entries of planned activities that are not in the plan.
  `--prune-activities` deletes activities that are not in the plan at all (asks; `--yes`).
- Not part of plans: comments, checklists and personal material lists. Use the commands or `ecamp api`.

## Report

`ecamp import --json` prints:

```json
{
  "camp": { "id": "a5601786eedc", "title": "SoLa 26", "created": false },
  "created": { "activities": 3, "scheduleEntries": 4, "contentNodes": 1 },
  "updated": { "content": 2 },
  "deleted": {},
  "unchanged": { "categories": 3 },
  "warnings": ["Postenlauf: unknown progress label \"Fertig\""],
  "activities": [{ "title": "Postenlauf", "id": "c8c06e494cc6", "action": "created" }]
}
```

With `--dry-run` it also has `"dryRun": true` and `"requests"`: the list of write requests that would be sent.
