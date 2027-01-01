# G1-005 — Orchestrator state machine

Goal: G1
Status: Draft
Phase: Next

## User story

## Acceptance criteria

## Notes / out of scope

- Field-set change event driven resolution; conditional and repeated fields; values, sources, and flags for every proposed value; idempotent fill instructions.
- Run start requires a complete profile (G1-001 required fields); incomplete profiles show "Please complete your profile" instead.
- Fill-time assumptions from blank profile fields: blank optional repeated groups (work, education, projects, certifications, security clearances, relations/ties, obligations) are treated as none with `No` where applicable and flagged for review (yellow); blank preferred locations/arrangement assumes open to any location/arrangement and is flagged (yellow); unset voluntary self-ID fills as "Prefer not to say" without a flag; pronouns are not defaulted.
- Field label/alias metadata for deterministic ATS matching and field sensitivity metadata for auto-fill guards live in the Orchestrator when built; data-access owns schema, validation, and completeness only. Specific self-described race/ethnicity values (e.g. `Chinese`) are mapped to employer option lists here.
- Run state is hosted in the extension tab document; closing/reloading that tab ends the active run (checkpointing deferred to Later).
