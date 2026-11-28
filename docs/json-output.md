# JSON output, errors and exit codes

Every command accepts `--json` (or set `ECAMP_OUTPUT=json`). JSON goes to **stdout**; progress lines go to
stderr. The shapes below are stable within a major version: fields may be added, not renamed or removed.
They are flat views, not raw HAL. `ecamp api get <path>` gives raw HAL when you need it.

All ids are eCamp's 12-character hex ids. Date/times are eCamp's floating camp time
(`2026-07-12T14:00:00+00:00` means 14:00 at the camp).

## Resources

| Shape | Fields |
|---|---|
| Camp | `id, title, shortTitle, motto, isPrototype, isShared, kind, organizer, addressName, addressStreet, addressZipcode, addressCity, coachName, courseNumber, courseKind, trainingAdvisorName, printYSLogoOnPicasso, creatorId` |
| Period | `id, campId, description, start, end` (dates) |
| Day | `id, periodId, number, dayOffset, date, responsibles[]` (collaborator ids) |
| Category | `id, campId, short, name, color, numberingStyle, preferredContentTypes[]` |
| Activity | `id, campId, title, location, categoryId, progressLabelId, progressLabel, rootContentNodeId, scheduleEntries[], responsibles[]` |
| ScheduleEntry | `id, activityId, periodId, dayId, number, dayNumber, start, end, left, width` |
| Collaborator | `id, campId, userId, name, inviteEmail, role (manager/member/guest), status (invited/established/inactive), abbreviation, color` |
| ContentNode | `id, type (Storyboard, Storycontext, ...), kind (single_texts, storyboards, ...), parentId, slot, position, instanceName, data, iri` |
| MaterialList | `id, campId, name, itemCount, personalForCollaboratorId` |
| MaterialItem | `id, materialListId, article, quantity, unit, periodId, materialNodeId` |
| Checklist / ChecklistItem | `id, campId, name, isPrototype` / `id, checklistId, parentId, text, position` |
| Comment | `id, campId, activityId, parentId, author, textHtml, createTime` |

Command-specific outputs:

- `schedule list`: rows `id, activityId, number, dayNumber, date, weekday, start, end, category, title, location, responsibles[], progressLabel`.
- `camp describe --json`: `{camp, team[], categories[], progressLabels[], periods[{days[{entries[]}]}], unscheduledActivities[]}`.
- `activity show --json`: Activity + `category, responsibleNames[], content[{id, type, kind, instanceName, slot, position, text, data}]`.
- Writes return the created/updated resource. Deletes return `{"ok": true, "deleted": "<id>"}`.
- `--dry-run` writes return `{"dryRun": true, "requests": [{"method", "path", "body"}]}`.
- `import`: see [plan-format.md](plan-format.md#report).

## Errors

Errors are one JSON line on **stderr** (with `--json`):

```json
{"error":{"code":"ambiguous","message":"\"sola\" matches 2 camps","hint":"Use the id instead",
  "candidates":[{"id":"476c899ef613","label":"SoLa 25"},{"id":"a5601786eedc","label":"SoLa 26"}]}}
```

`violations` (`[{propertyPath, message}]`) is set for validation errors, `status` for HTTP errors,
`candidates` when a name did not resolve to exactly one thing.

## Exit codes

| Code | `error.code` | Meaning |
|---|---|---|
| 0 | | success |
| 1 | `error` | unexpected error |
| 2 | `usage` | bad arguments or options |
| 3 | `auth_required`, `auth_failed` | not logged in, session expired, login failed |
| 4 | `not_found` | resource or name not found |
| 5 | `validation` | the API (or plan check) rejected the input |
| 6 | `forbidden` | logged in but not allowed (e.g. guest role) |
| 7 | `ambiguous`, `conflict` | name matches several things / state conflict |
| 8 | `network`, `server` | instance unreachable, timeout, 5xx, no print service |
| 10 | `confirmation_required`, `aborted` | destructive action without `--yes` and no TTY, or answered no |
