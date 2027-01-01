# Agent Guide

Short operational guide for picking up work in this repository. Detailed product and engineering knowledge lives in `docs/`.

## Start here — read in order

1. **`docs/roadmap.md`** — find the `Now` item(s). Work only on what's listed there; `Now` holds at most 1–2 items.
2. **The current story** (`docs/stories/G1-NNN-*.md`) — status, acceptance criteria, notes/out-of-scope. If it's `Draft`, clarify/spec first before implementing; if `Ready` or `In Progress`, implement against it.
3. **`docs/engineering/architecture.md`** — components, ports, tech baseline, code layout.
4. **The relevant component doc** under `docs/engineering/components/`:
   - schema/validation/storage/encryption → `data-access.md`
   - UI/view → `view.md`
   - future components added as designed
5. **`docs/workflow.md`** — statuses, tracking, rationale placement, commit prefixes.
6. If still unclear: `docs/goals/G1.md` (journey step) and `docs/mission.md` (principles/non-goals), plus linked research notes in `docs/engineering/research/`.

## Working loop

1. Take the smallest useful slice of the current story.
2. Check existing code/tests; run baseline checks if needed.
3. Write tests first for core/data logic, then implement.
4. Keep changes scoped and consistent with surrounding patterns.
5. Update the story (status, checkboxes, notes) and `docs/roadmap.md` if `Now`/`Done` changed.
6. Update component/architecture docs when a design decision changes; put rationale where `docs/workflow.md` specifies.
7. Verify before finishing:

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run format` / `format:check` cover `app/` plus root config files. Note `app/view/styles/tokens.css` currently triggers a pre-existing Prettier warning.

## Hard rules

- **No fabricated applicant facts.** Never invent experience, skills, history, or identity answers.
- **Sensitive data never goes in logs or error reports.** Never log profile values, answers, filenames, API keys, ciphertext, or key handles; only sanitized field labels, run state, adapter names, and error types.
- **Local-first/noncommercial.** No hosted backend/storage, no publishing/deploy steps; license is PolyForm Noncommercial 1.0.0.
- **Data model:** `null` = unanswered (distinct from `"No"`/`false`/`0`), empty repeated arrays = none, full skeleton comes from `createEmptyUserProfile()` / schema defaults. Required fields can be saved blank; completeness gates run start.
- **No `PROFILE_GROUPS` metadata in data-access.** UI labels/order live in components; ATS label aliases and sensitivity guard metadata belong to Orchestrator stories (`G1-005`/`G1-006`).
- **Structure grows with real content.** No empty scaffold folders/files; avoid `index.*` outside real entrypoints (WXT auto-discovers `app/entrypoints/`).
- **Tests/tooling:** Vitest + `fake-indexeddb`; agent package policy blocks `npm install <pkg>`/`npx`/`npm exec`. To add a package, declare it in `package.json`, then run bare `npm install` (or `npm ci` if lock is up to date). `wxt.config.ts` builds Edge by default (`.output/edge-mv3`).

## Code layout

| Path                                  | Role                                                                    |
| ------------------------------------- | ----------------------------------------------------------------------- |
| `app/entrypoints/`                    | WXT browser contexts; thin wiring only                                  |
| `app/view/`                           | `Application View` UI, styles, screens/components                       |
| `app/data-access/`                    | Profile Zod schema, validation, completeness, future storage/encryption |
| `app/shared/`                         | `Result<T,E>`, shared data (`countries.ts`), future ports/wire types    |
| `app/core/`, `app/page-manipulation/` | Orchestrator and Job View adapters in later stories                     |

## Change tracking

- Commit prefixes: `G1-001: ...` for story work; `docs: ...`, `ci: ...`, `chore: ...` otherwise.
- Story statuses: `Draft → Ready → In Progress → Done` (plus `Deferred`/`Dropped`).
- Keep one logical change per commit.
