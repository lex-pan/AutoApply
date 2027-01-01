# Workflow & Conventions

How this project is organized and how changes are tracked. Keep it lightweight: plain Markdown in the repo, one small slice at a time, no external tracker or heavy process.

## Principles

- **Incremental by default.** Define and build one small, useful thing before committing to the next.
- **Docs live with the project.** Everything needed to understand what we're building is in `docs/`.
- **Structure grows with real content.** Create a file when there's something to put in it, not to fill out a template.

## Repository layout

```
AGENTS.md                       # operational start-here guide for agents
README.md                       # project overview, status, links to docs
LICENSE                         # PolyForm Noncommercial 1.0.0 — noncommercial use, no warranty
docs/
  mission.md                    # mission statement, core goals, principles, non-goals
  roadmap.md                    # coarse Now / Next / Later ordering
  workflow.md                   # this file: layout + change-tracking conventions
  goals/
    G1.md                       # one goal's user journey, requirements, story catalog
  stories/
    README.md                   # naming convention, statuses, story template
    G1-001-profile-management.md # one story per file, goal-coded stable ID
  engineering/
    architecture.md             # system overview + component map
    AutoApply.drawio.svg        # embedded system overview diagram
    AutoApply.drawio.html       # editable draw.io export of the diagram
    components/                 # one deep dive per component, created as designed
    research/
      form-factor.md            # form-factor and technology decision
      encryption.md             # local encryption design and threat model
```

| Path                               | Role                                                                              |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| `AGENTS.md`                        | Short operational guide for agents: read order, working loop, hard rules, tools   |
| `README.md`                        | Entry point: what this is, current status, license notice, where the docs are     |
| `LICENSE`                          | Noncommercial license and warranty/liability disclaimer                           |
| `docs/mission.md`                  | The stable "why" and "what", including principles and explicit non-goals          |
| `docs/roadmap.md`                  | The shifting "what's next"; references story IDs rather than repeating their text |
| `docs/goals/G1.md`                 | The user journey, per-step requirements, and the stories derived from them        |
| `docs/stories/`                    | One file per user story, plus naming rules and the template in `README.md`        |
| `docs/engineering/architecture.md` | Overall system view (draw.io SVG) and component responsibilities                  |
| `docs/engineering/components/`     | In-depth design of each component, matching the boxes in `architecture.md`        |
| `docs/engineering/research/`       | Short, dated research notes explaining architectural choices                      |
| `docs/workflow.md`                 | How we work and track changes                                                     |

Engineering docs live under `docs/engineering/` so product docs stay focused. `architecture.md` is the map and doubles as the index for `components/`. Create component docs lazily — only when a component's design is actually worked out — and don't create empty folders ahead of time. Keep research notes when they remain useful for understanding why a choice was made.

## Tracking changes

**Version control.** Git, currently on `starting-point` (branched from the initial docs commit). Use small, focused commits — one logical change each. Prefix commits for story work with the story ID (`G1-001: ...`); use `docs: ...` for documentation-only changes. While working solo, a simple linear history is fine; branches per story can be added if collaboration starts.

**Story status.** Each story moves through:

`Draft` → `Ready` → `In Progress` → `Done`

with `Deferred` and `Dropped` available when plans change. Status and phase live in the story file.

**Roadmap discipline.** `Now` holds at most one or two items, so it stays an honest statement of current focus. Move an item to `Now` only when we actually start it, and to `Done` only when it's finished. No dates until there's a concrete reason for them.

**Rationale.** There is no separate ADR or decisions log. Put the reasoning where it will be looked for:

- Product boundaries → Non-goals in `docs/mission.md`
- Why a story exists → its journey step in `docs/goals/G<n>.md`
- Story-level decisions → that story's `Notes / out of scope` section
- Architecture and component decisions → `docs/engineering/architecture.md` or the relevant `docs/engineering/components/<name>.md`, backed by notes in `docs/engineering/research/` when the reasoning is worth keeping
- Implementation choices once code exists → the commit message

**Changelog.** Add `CHANGELOG.md` when there's a first user-facing release. Until then, git history plus story statuses are the record of what changed.

## Adding a story

1. Pick the core goal this story serves (`G1`, `G2`, `G3`, `G4` in `docs/mission.md`), the journey step in `docs/goals/G<n>.md` that derives it, and the next unused zero-padded number within that goal (`G1-001`, `G1-002`, …).
2. Create `docs/stories/<goal>-<NNN>-descriptive-slug.md` using the template in `docs/stories/README.md`.
3. Add a row for it to the story catalog in `docs/goals/G<n>.md`, linking it to the journey step.
4. If it's part of the current focus, reference its ID from `Now` in `docs/roadmap.md`.
