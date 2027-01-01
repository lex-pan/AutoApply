# Stories

One user story per file, named `G<n>-NNN-descriptive-slug.md` — for example `G1-001-profile-management.md`:

- `G<n>` is the stable core goal code from [mission.md](../mission.md) (`G1`, `G2`, `G3`, `G4`).
- `NNN` is a zero-padded sequence within that goal (`001`, `002`, …).
- The slug describes the slice and can be refined as the story evolves; the ID stays fixed.

## Statuses

`Draft` → `Ready` → `In Progress` → `Done`

Also: `Deferred`, `Dropped`. Status and phase live in the story file.

## Story template

````markdown
# G1-001 — Short title

Goal: G1
Status: Draft
Phase: Now | Next | Later

## User story
As a …, I want …, so that …

## Acceptance criteria
- [ ] …

## Notes / out of scope
- …
````

See [workflow.md](../workflow.md) for how stories fit into the overall change-tracking process.
