# Command reference

Generated from the CLI help (`npm run docs`). Global options work with every command: `-i/--instance`, `--json`, `-q/--quiet`, `-y/--yes`, `-n/--dry-run`, `-v/--verbose`, `--no-color`.

### ecamp login

```text
Usage: ecamp login [options]

Log in to an eCamp instance (password, single sign-on, or an existing token)

Options:
  --sso [provider]              log in with single sign-on in the browser (oidc,
                                pbsmidata, google, ...)
  -e, --email <email>           e-mail for password login (or ECAMP_EMAIL)
  --password-stdin              read the password from stdin (or set
                                ECAMP_PASSWORD)
  --token <jwt>                 store an existing JWT (e.g. copied from another
                                session)
  --refresh-token <token>       refresh token to store together with --token
  --callback-url <url>          SSO: the URL the browser landed on (skips the
                                prompt)
  --no-browser                  SSO: print the login URL instead of opening a
                                browser
  -h, --help                    display help for command

Examples:
  $ ecamp login --instance https://www.ecamp3.ch --email me@example.com
  $ ecamp login --instance https://camp.pfadimh.ch --sso
  $ ECAMP_PASSWORD=... ecamp login -i dev -e test@example.com   # non-interactive
  $ ecamp login -i pfadimh --token "$JWT"
```

### ecamp logout

```text
Usage: ecamp logout [options]

Forget the stored token for the instance

Options:
  --all                         log out of every profile
  -h, --help                    display help for command
```

### ecamp whoami

```text
Usage: ecamp whoami [options]

Show the logged-in user and instance

Options:
  -h, --help                    display help for command
```

## ecamp auth

Token helpers for scripts and agents

### ecamp auth token

```text
Usage: ecamp auth token [options]

Print the current JWT (refreshed if needed), e.g. for curl or ECAMP_TOKEN

Options:
  -h, --help                    display help for command
```

### ecamp auth status

```text
Usage: ecamp auth status [options]

Show login state of all profiles (no network)

Options:
  -h, --help                    display help for command
```

## ecamp instance

Manage instance profiles (camp.pfadimh.ch, ecamp3.ch, ...)

### ecamp instance list

```text
Usage: ecamp instance list|ls [options]

List profiles

Options:
  -h, --help                    display help for command
```

### ecamp instance add

```text
Usage: ecamp instance add [options] <url>

Add a profile (discovers API root, cookie prefix and print URL)

Options:
  -n, --name <name>             profile name (default: host name)
  -h, --help                    display help for command
```

### ecamp instance use

```text
Usage: ecamp instance use [options] <name>

Make a profile the default

Options:
  -h, --help                    display help for command
```

### ecamp instance remove

```text
Usage: ecamp instance remove|rm [options] <name>

Remove a profile and its stored token

Options:
  -h, --help                    display help for command
```

### ecamp instance path

```text
Usage: ecamp instance path [options]

Print the config directory

Options:
  -h, --help                    display help for command
```

## ecamp camp

Lager: list, show, create, copy, update, delete, collaborators

### ecamp camp list

```text
Usage: ecamp camp list|ls [options]

List your camps (or templates with --prototypes)

Options:
  --prototypes                  list camp templates (Vorlagen) instead
  --with-periods                include periods (one extra request per camp)
  -h, --help                    display help for command

Examples:
  $ ecamp camp list
  $ ecamp camp list --json | jq -r ".[].title"
  $ ecamp camp list --prototypes
```

### ecamp camp show

```text
Usage: ecamp camp show [options] [camp]

Show camp details (Lagerdaten)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp camp describe

```text
Usage: ecamp camp describe [options] [camp]

Compact overview of a whole camp (periods, people, categories, programme per
day); fits an LLM context

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --content                     include activity content (Programm,
                                Sicherheitsüberlegungen, ...), as plain text
  --max-chars <n>               truncate each content text to n characters
                                (default: "400")
  -h, --help                    display help for command

Examples:
  $ ecamp camp describe "SoLa 26"
  $ ecamp camp describe --content --json > camp.json
```

### ecamp camp use

```text
Usage: ecamp camp use [options] [camp]

Set the default camp for this profile (used when --camp is omitted); --clear to
unset

Options:
  --clear                       unset the default camp
  -h, --help                    display help for command
```

### ecamp camp create

```text
Usage: ecamp camp create [options] <title>

Create a camp (Lager erstellen) with one or more periods (Lagerabschnitte)

Options:
  -p, --period <start..end[=description]>  period, repeatable
  -t, --template <camp>                    copy categories, progress labels, material lists and checklists from a template (Vorlage) or another camp
  --short-title <s>                        Kurztitel, e.g. "SoLa 26"
  --motto <s>                              Motto / Lagerthema
  --address-name <s>                       Lagerplatz / Lagerhaus
  --address-street <s>                     street
  --address-zipcode <s>                    PLZ
  --address-city <s>                       Ort
  --organizer <s>                          Veranstalter (e.g. Pfadi Meilen-Herrliberg)
  --kind <s>                               Lagerart (e.g. Sommerlager)
  --coach-name <s>                         J+S Coach
  --course-number <s>                      J+S Kursnummer
  --course-kind <s>                        Kursart
  --training-advisor-name <s>              LKB / Kursbetreuer
  --print-ys-logo <bool>                   J+S logo on the Picasso (true/false)
  --shared <bool>                          make the programme publicly readable (true/false)
  -h, --help                               display help for command

Examples:
  $ ecamp camp create "Sommerlager 2026" --short-title "SoLa 26" -p 2026-07-11..2026-07-18=Hauptlager
  $ ecamp camp create "HeLa 27" -p 9.10.2027..16.10.2027 --template "J+S Lager ab 2027"   # Vorlage, see camp list --prototypes
  $ ecamp camp create "Test" -p 2026-08-01..2026-08-02 --dry-run --json
```

### ecamp camp copy

```text
Usage: ecamp camp copy [options] <source> <title>

Copy a whole camp incl. all activities, content and schedule, shifted to a new
start date

Options:
  -s, --start <date>            start date of the new camp (periods keep their
                                relative offsets)
  --short-title <s>             short title of the new camp
  --no-schedule                 copy activities but do not schedule them
  -h, --help                    display help for command

Examples:
  $ ecamp camp copy "SoLa 25" "Sommerlager 2026" --start 2026-07-11 --short-title "SoLa 26"
```

### ecamp camp update

```text
Usage: ecamp camp update [options] [camp]

Update camp details

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --title <s>                   Titel
  --short-title <s>             Kurztitel, e.g. "SoLa 26"
  --motto <s>                   Motto / Lagerthema
  --address-name <s>            Lagerplatz / Lagerhaus
  --address-street <s>          street
  --address-zipcode <s>         PLZ
  --address-city <s>            Ort
  --organizer <s>               Veranstalter (e.g. Pfadi Meilen-Herrliberg)
  --kind <s>                    Lagerart (e.g. Sommerlager)
  --coach-name <s>              J+S Coach
  --course-number <s>           J+S Kursnummer
  --course-kind <s>             Kursart
  --training-advisor-name <s>   LKB / Kursbetreuer
  --print-ys-logo <bool>        J+S logo on the Picasso (true/false)
  --shared <bool>               make the programme publicly readable
                                (true/false)
  -h, --help                    display help for command

Examples:
  $ ecamp camp update "SoLa 26" --motto "Zeitreise" --address-city Gstaad
  $ ecamp camp update --address-city ""   # clear a field
```

### ecamp camp delete

```text
Usage: ecamp camp delete|rm [options] <camp>

Delete a camp with everything in it (asks for confirmation; --yes for scripts)

Options:
  -h, --help                    display help for command
```

## ecamp camp collaborator

Lagerteam: list, invite, change role, remove

### ecamp camp collaborator list

```text
Usage: ecamp camp collaborator list|ls [options]

List collaborators with role and status

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --all                         include inactive collaborators
  -h, --help                    display help for command
```

### ecamp camp collaborator invite

```text
Usage: ecamp camp collaborator invite [options] <email>

Invite someone by e-mail (eCamp sends the invitation mail)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -r, --role <role>             manager (Lagerleitung), member (Leiter*in) or
                                guest (Gast) (default: "member")
  --abbreviation <s>            Kürzel shown in the schedule
  --color <hex>                 colour, e.g. #4caf50
  -h, --help                    display help for command

Examples:
  $ ecamp camp team invite leiter@example.com --role member -c "SoLa 26"
```

### ecamp camp collaborator update

```text
Usage: ecamp camp collaborator update [options] <collaborator>

Change role, Kürzel or colour (collaborator = id, name, e-mail, Kürzel or "me")

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -r, --role <role>             manager, member or guest
  --abbreviation <s>            Kürzel
  --color <hex>                 colour
  -h, --help                    display help for command
```

### ecamp camp collaborator remove

```text
Usage: ecamp camp collaborator remove|rm [options] <collaborator>

Remove from the camp: pending invitations are deleted, members are deactivated

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp camp collaborator resend

```text
Usage: ecamp camp collaborator resend [options] <collaborator>

Re-send the invitation mail

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

## ecamp period

Lagerabschnitte (periods) and their days

### ecamp period list

```text
Usage: ecamp period list|ls [options]

List periods

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp period add

```text
Usage: ecamp period add [options] <start..end>

Add a period, e.g. a Vorweekend

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -d, --description <s>         Beschreibung (default: "Lager")
  -h, --help                    display help for command

Examples:
  $ ecamp period add 2026-05-30..2026-05-31 -d Vorweekend
```

### ecamp period update

```text
Usage: ecamp period update [options] <period>

Change description or dates. Moving the start moves the programme along (unless
--keep-schedule)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -d, --description <s>         Beschreibung
  --start <date>                new start date
  --end <date>                  new end date
  --keep-schedule               keep schedule entries at their dates instead of
                                moving them with the start
  -h, --help                    display help for command

Examples:
  $ ecamp period update 1 --start 2026-07-12 --end 2026-07-19   # shift the whole camp by a day
```

### ecamp period delete

```text
Usage: ecamp period delete|rm [options] <period>

Delete a period and its schedule entries

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

## ecamp day

Lagertage and Tagesverantwortliche (day responsibles)

### ecamp day list

```text
Usage: ecamp day list|ls [options]

List days of all periods (or --period)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -p, --period <period>         only this period
  -h, --help                    display help for command
```

### ecamp day assign

```text
Usage: ecamp day assign [options] <day> <collaborator...>

Add Tagesverantwortliche (day = number, date or id; collaborator = name, e-mail,
Kürzel or "me")

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -p, --period <period>         period for day numbers
  -h, --help                    display help for command

Examples:
  $ ecamp day assign 2 me "Bruce Wayne"
  $ ecamp day assign 2026-07-12 AB
```

### ecamp day unassign

```text
Usage: ecamp day unassign [options] <day> <collaborator...>

Remove Tagesverantwortliche

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -p, --period <period>         period for day numbers
  -h, --help                    display help for command
```

## ecamp category

Blockkategorien (LS, LA, LP, ES, ...)

### ecamp category list

```text
Usage: ecamp category list|ls [options]

List categories

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp category create

```text
Usage: ecamp category create [options] <short> <name>

Create a category

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --color <hex>                 colour (default: "#4DBB52")
  --numbering <style>           numbering style: 1, a, A, i, I (default: "1")
  --copy-from <category>        copy content template from a category (id) of
                                any camp
  --content-type <name>         preferred content type (repeatable): Storyboard,
                                Storycontext, SafetyConsiderations, Material,
                                Notes, LAThematicArea, ...
  -h, --help                    display help for command

Examples:
  $ ecamp category create LP Lagerprogramm --color "#4DBB52" --content-type Storyboard --content-type SafetyConsiderations
```

### ecamp category update

```text
Usage: ecamp category update [options] <category>

Update a category

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --short <s>                   Kürzel
  --name <s>                    Name
  --color <hex>                 colour
  --numbering <style>           numbering style
  --content-type <name>         preferred content type (repeatable): Storyboard,
                                Storycontext, SafetyConsiderations, Material,
                                Notes, LAThematicArea, ...
  -h, --help                    display help for command
```

### ecamp category delete

```text
Usage: ecamp category delete|rm [options] <category>

Delete a category (only possible without activities)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

## ecamp activity

Blöcke / Aktivitäten

### ecamp activity list

```text
Usage: ecamp activity list|ls [options]

List activities with their schedule

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --category <category>         only this category
  -h, --help                    display help for command

Examples:
  $ ecamp activity list --category LS
  $ ecamp activity list --json | jq ".[] | {title, n: .scheduleEntries | length}"
```

### ecamp activity show

```text
Usage: ecamp activity show [options] <activity>

Show an activity with schedule, responsibles and content (activity = id, number
like 2.3, or title)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --raw                         include raw content node data
  -h, --help                    display help for command

Examples:
  $ ecamp activity show 2.3
  $ ecamp activity show "Geländespiel" --json
```

### ecamp activity create

```text
Usage: ecamp activity create [options] <title>

Create an activity and schedule it (eCamp needs at least one schedule entry)

Options:
  -c, --camp <camp>                 camp id, title or short title (default:
                                    ecamp camp use / ECAMP_CAMP)
  --category <category>             Blockkategorie (short or name, e.g. LS)
  --at <when>                       start: "2026-07-12 14:00", "2 14:00" (day
                                    2), or "14:00" with --day
  --day <day>                       day number or date (with --at HH:MM)
  -p, --period <period>             period (for day numbers)
  --duration <d>                    duration, e.g. 90m, 1h30 (default 1h)
  --end <time>                      end time (HH:MM or full date/time) instead
                                    of --duration
  -l, --location <s>                Ort
  -r, --responsible <collaborator>  responsible (repeatable)
  --progress <label>                progress label (e.g. "In Planung")
  --copy-from <activity>            copy content from another activity (id, any
                                    camp you can read)
  -h, --help                        display help for command

Examples:
  $ ecamp activity create "Morgensport" --category ES --at "2 07:30" --duration 30m
  $ ecamp activity create "Postenlauf" --category LS --at "2026-07-13 14:00" --end 17:00 -l Wald -r me -r AB
```

### ecamp activity update

```text
Usage: ecamp activity update [options] <activity>

Change title, location, category or progress label

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --title <s>                   Titel
  -l, --location <s>            Ort
  --category <category>         Blockkategorie
  --progress <label>            progress label ("" to clear)
  -h, --help                    display help for command
```

### ecamp activity delete

```text
Usage: ecamp activity delete|rm [options] <activity>

Delete an activity with all its schedule entries and content

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp activity assign

```text
Usage: ecamp activity assign [options] <activity> <collaborator...>

Add responsibles (Verantwortliche) to an activity

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp activity unassign

```text
Usage: ecamp activity unassign [options] <activity> <collaborator...>

Remove responsibles from an activity

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

## ecamp activity progress-label

Bearbeitungsstand labels

### ecamp activity progress-label list

```text
Usage: ecamp activity progress-label list|ls [options]

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp activity progress-label create

```text
Usage: ecamp activity progress-label create [options] <title>

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --position <n>                position (default: "99")
  -h, --help                    display help for command
```

### ecamp activity progress-label delete

```text
Usage: ecamp activity progress-label delete|rm [options] <label>

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

## ecamp schedule

Programm / schedule entries (Tagesprogramm)

### ecamp schedule list

```text
Usage: ecamp schedule list|ls [options]

List the programme, per day or for the whole camp

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -d, --day <day>               day number or date
  -p, --period <period>         period
  -h, --help                    display help for command

Examples:
  $ ecamp schedule list --day 2
  $ ecamp schedule list --day 2026-07-13 --json
```

### ecamp schedule add

```text
Usage: ecamp schedule add [options] <activity>

Schedule an existing activity (again), e.g. a second Morgensport

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --at <when>                   start: "2026-07-12 14:00", "2 14:00", or "14:00"
                                with --day
  --day <day>                   day number or date
  -p, --period <period>         period
  --duration <d>                duration (default: same as the first entry, else
                                1h)
  --end <time>                  end time
  -h, --help                    display help for command

Examples:
  $ ecamp schedule add Morgensport --at "3 07:30"
```

### ecamp schedule move

```text
Usage: ecamp schedule move [options] <entry>

Move a schedule entry (entry = id or number like 2.3); keeps the duration unless
--duration/--end

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --at <when>                   new start
  --day <day>                   day (with --at HH:MM, or alone to keep the time)
  -p, --period <period>         period
  --duration <d>                new duration
  --end <time>                  new end
  -h, --help                    display help for command

Examples:
  $ ecamp schedule move 2.3 --at "3 15:00"
  $ ecamp schedule move 2.3 --day 4   # same time, other day
  $ ecamp schedule move 2.3 --duration 2h
```

### ecamp schedule delete

```text
Usage: ecamp schedule delete|rm [options] <entry>

Remove a schedule entry (the activity stays if it has other entries)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

## ecamp content

Activity content: Roter Faden, Programm (Storyboard), Sicherheit, Notizen, Material, J+S fields

### ecamp content list

```text
Usage: ecamp content list|ls [options] <activity>

List the content blocks of an activity

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command

Examples:
  $ ecamp content list 2.3
```

### ecamp content show

```text
Usage: ecamp content show [options] <activity> <block>

Show one content block (block = type like Storyboard, instance name, or id)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp content set

```text
Usage: ecamp content set [options] <activity> <block>

Replace the content of a block. Text blocks take text/markdown/HTML; Storyboard
takes rows; multi-selects take option keys; Material takes items

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -t, --text <text>             text (light markdown: "- " lists, **bold**,
                                blank line = paragraph)
  -f, --file <file>             read text from a file (- = stdin)
  --json-value <json|@file>     structured value: Storyboard
                                [{time,text,responsible}], Material
                                [{article,quantity,unit,list}], multi-select
                                ["key",...]
  --no-create                   fail instead of adding the block when the
                                activity does not have it
  -h, --help                    display help for command

Examples:
  $ ecamp content set 2.3 Storycontext --text "Die Ritter suchen den verlorenen Schatz."
  $ ecamp content set 2.3 SafetyConsiderations -f sicherheit.md
  $ ecamp content set 2.3 Storyboard --json-value '[{"time":"0\'","text":"Einstieg","responsible":"AB"},{"time":"15\'","text":"Posten"}]'
  $ ecamp content set 2.3 Material --json-value '[{"article":"Seil","quantity":2,"unit":"Stk","list":"Baumarkt"}]'
  $ ecamp content set 2.3 LAThematicArea --json-value '["natureAndEnvironment"]'
```

### ecamp content add

```text
Usage: ecamp content add [options] <activity> <type>

Add a content block of a type (e.g. Notes, SafetyConsiderations, Storyboard)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --name <s>                    instance name (shown as the block title)
  -h, --help                    display help for command
```

### ecamp content remove

```text
Usage: ecamp content remove|rm [options] <activity> <block>

Delete a content block

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

## ecamp material

Materiallisten and material items

### ecamp material lists

```text
Usage: ecamp material lists [options]

List material lists

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp material list-create

```text
Usage: ecamp material list-create [options] <name>

Create a material list (e.g. Baumarkt, Lebensmittel)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp material list-rename

```text
Usage: ecamp material list-rename [options] <list> <name>

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp material list-delete

```text
Usage: ecamp material list-delete [options] <list>

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp material items

```text
Usage: ecamp material items|ls [options]

List material items (whole camp, one list, one activity or one period)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -l, --list <list>             only this material list
  -a, --activity <activity>     only this activity
  -p, --period <period>         only items attached to this period
  -h, --help                    display help for command

Examples:
  $ ecamp material items --list Baumarkt
  $ ecamp material items --activity 2.3 --json
```

### ecamp material add

```text
Usage: ecamp material add [options] <article>

Add a material item to a list, attached to an activity (its Material block) or
to a period

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -l, --list <list>             material list
  --quantity <n>                Menge
  --unit <s>                    Einheit
  -a, --activity <activity>     attach to this activity's Material block
  -p, --period <period>         attach to a period (Lagermaterial) instead
  -h, --help                    display help for command

Examples:
  $ ecamp material add Seil --quantity 4 --unit Stk -l Baumarkt -a 2.3
  $ ecamp material add Blache -l Lagermaterial --quantity 6
```

### ecamp material update

```text
Usage: ecamp material update [options] <item>

Update a material item (by id)

Options:
  --article <s>                 Artikel
  --quantity <n>                Menge
  --unit <s>                    Einheit
  -l, --list <list>             move to list
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp material delete

```text
Usage: ecamp material delete|rm [options] <item>

Delete a material item (by id)

Options:
  -h, --help                    display help for command
```

## ecamp checklist

Checklisten (e.g. J+S Ausbildungsziele)

### ecamp checklist list

```text
Usage: ecamp checklist list|ls [options]

List checklists of the camp

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --prototypes                  list checklist templates instead
  -h, --help                    display help for command
```

### ecamp checklist show

```text
Usage: ecamp checklist show [options] <checklist>

Show a checklist as a tree

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp checklist create

```text
Usage: ecamp checklist create [options] <name>

Create a checklist (optionally copied from a template)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --copy-from <checklist>       checklist id to copy (e.g. a template from
                                --prototypes)
  -h, --help                    display help for command
```

### ecamp checklist delete

```text
Usage: ecamp checklist delete|rm [options] <checklist>

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp checklist add-item

```text
Usage: ecamp checklist add-item [options] <checklist> <text>

Add an item (optionally below a parent item)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --parent <item>               parent item id
  --position <n>                position (default: "0")
  -h, --help                    display help for command
```

### ecamp checklist delete-item

```text
Usage: ecamp checklist delete-item [options] <item>

Delete a checklist item (by id)

Options:
  -h, --help                    display help for command
```

### ecamp checklist check

```text
Usage: ecamp checklist check [options] <activity> <item...>

Tick checklist items for an activity (needs a Checklist block in the activity)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --uncheck                     untick instead
  -h, --help                    display help for command

Examples:
  $ ecamp checklist check 2.3 1a2b3c4d5e6f
```

## ecamp comment

Kommentare on activities

### ecamp comment list

```text
Usage: ecamp comment list|ls [options] <activity>

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp comment add

```text
Usage: ecamp comment add [options] <activity> <text>

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -h, --help                    display help for command
```

### ecamp comment delete

```text
Usage: ecamp comment delete|rm [options] <comment>

Options:
  -h, --help                    display help for command
```

## ecamp export

Export: PDF (print service), CSV, iCal, JSON/YAML plan

### ecamp export pdf

```text
Usage: ecamp export pdf [options]

Render a PDF with the instance print service (same as "Drucken" in the web app)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -o, --output <file>           output file (default: <camp>.pdf)
  --contents <list>             comma list:
                                cover,picasso,story,program,safety,activitylist,toc
                                (default: "cover,picasso,story,program,toc")
  -p, --period <period>         only this period
  -a, --activity <activity>     print a single activity (Block) instead
  --lang <lang>                 language: de, fr, it, en, rm, de-CH-scout
                                (default: "de")
  --page-size <size>            A4, A5 or A3 (default: "A4")
  --page-numbers                add page numbers
  --config <json>               raw print config JSON (overrides everything
                                else)
  -h, --help                    display help for command

Examples:
  $ ecamp export pdf -c "SoLa 26"                      # Deckblatt, Picasso, Roter Faden, Programm, Inhaltsverzeichnis
  $ ecamp export pdf --contents picasso -o picasso.pdf
  $ ecamp export pdf --activity 2.3 -o block.pdf
```

### ecamp export csv

```text
Usage: ecamp export csv [options]

Programme as CSV (one row per schedule entry)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -o, --output <file>           output file (default stdout)
  --delimiter <c>               field delimiter (default: ",")
  -h, --help                    display help for command

Examples:
  $ ecamp export csv -o programm.csv
  $ ecamp export csv --delimiter ";" > excel.csv
```

### ecamp export ical

```text
Usage: ecamp export ical|ics [options]

Programme as an iCalendar file (import into Google/Apple/Outlook calendars)

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -o, --output <file>           output file (default stdout)
  --tz <zone>                   time zone for the events (default:
                                "Europe/Zurich")
  --floating                    floating local times (no time zone)
  -h, --help                    display help for command

Examples:
  $ ecamp export ical -o sola.ics
```

### ecamp export plan

```text
Usage: ecamp export plan|json [options]

Whole camp as a plan file (JSON or YAML) that `ecamp import` can apply to
another camp

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  -o, --output <file>           output file (default stdout); .yaml/.yml writes
                                YAML
  --format <f>                  json or yaml (default: from the file name, else
                                json)
  --no-content                  leave out activity content
  -h, --help                    display help for command

Examples:
  $ ecamp export plan -c "SoLa 25" -o sola25.yaml
  $ ecamp export json > camp.json
```

### ecamp import

```text
Usage: ecamp import [options] <file>

Apply a plan file (YAML/JSON) to a camp: categories, activities, schedule,
content, materials. Idempotent

Options:
  -c, --camp <camp>             camp id, title or short title (default: ecamp
                                camp use / ECAMP_CAMP)
  --create                      create a new camp from the plan's camp + periods
                                instead of using --camp
  --title <s>                   with --create: title of the new camp (default:
                                plan camp.title)
  --shift-to <date>             move all plan dates so the first plan period
                                starts on this date
  --prune-schedule              delete schedule entries of planned activities
                                that are not in the plan
  --prune-activities            delete activities of the camp that are not in
                                the plan (asks; --yes)
  --no-content                  ignore activity content
  -h, --help                    display help for command

Examples:
  $ ecamp import programm.yaml -c "SoLa 26" --dry-run
  $ ecamp import programm.yaml -c "SoLa 26"
  $ ecamp export plan -c "SoLa 25" -o sola25.yaml && ecamp import sola25.yaml --create --title "SoLa 26" --shift-to 2026-07-11
```

## ecamp api

Raw API access (HAL JSON) for everything the commands do not cover

### ecamp api get

```text
Usage: ecamp api get [options] <path>

GET a path or IRI

Options:
  -q, --query <key=value>       query parameter (repeatable)
  --anonymous                   send without token
  -h, --help                    display help for command

Examples:
  $ ecamp api get camps/1a2b3c4d5e6f
  $ ecamp api get schedule_entries -q period=/api/periods/1a2b3c4d5e6f
  $ ecamp api get / --anonymous   # entry point with all collections
```

### ecamp api post

```text
Usage: ecamp api post [options] <path>

POST (create)

Options:
  -q, --query <key=value>       query parameter (repeatable)
  --anonymous                   send without token
  -d, --data <json|@file>       request body (JSON, or @file.json / @file.yaml)
  -h, --help                    display help for command
```

### ecamp api patch

```text
Usage: ecamp api patch [options] <path>

PATCH (merge-patch update)

Options:
  -q, --query <key=value>       query parameter (repeatable)
  --anonymous                   send without token
  -d, --data <json|@file>       request body (JSON, or @file.json / @file.yaml)
  -h, --help                    display help for command
```

### ecamp api delete

```text
Usage: ecamp api delete [options] <path>

DELETE (asks; --yes)

Options:
  -q, --query <key=value>       query parameter (repeatable)
  --anonymous                   send without token
  -h, --help                    display help for command
```

### ecamp schema

```text
Usage: ecamp schema [options] [resource]

Show the fields the instance accepts for a resource (from its live OpenAPI spec)

Options:
  --raw                         print the matching OpenAPI schemas as JSON
  -h, --help                    display help for command

Examples:
  $ ecamp schema activity
  $ ecamp schema camp --json
  $ ecamp schema   # all collections
```

### ecamp completion

```text
Usage: ecamp completion [options] <shell>

Print a shell completion script (bash, zsh, fish)

Options:
  -h, --help                    display help for command

Examples:
  $ ecamp completion bash > ~/.local/share/bash-completion/completions/ecamp
  $ ecamp completion zsh > "${fpath[1]}/_ecamp"
  $ ecamp completion fish > ~/.config/fish/completions/ecamp.fish
```

### ecamp mcp

```text
Usage: ecamp mcp [options]

Run as an MCP server on stdio (for Claude Code, Claude Desktop, other agents)

Options:
  -h, --help                    display help for command
```
