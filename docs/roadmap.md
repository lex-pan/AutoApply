# Roadmap

Coarse ordering only — no dates. `Now` is deliberately small (at most 1–2 items, per [workflow.md](workflow.md)); we add and move items one at a time. Story IDs come from [docs/goals/G1.md](goals/G1.md) and each corresponds to one delivery slice in `docs/stories/`.

## Now

- [ ] Set up tooling & CI — ESLint/Prettier, strict TS, Zod, sanitized `Logger`, Vitest, and GitHub Actions running `typecheck`, `lint`, `test`, `build`
- [ ] `G1-001` Profile management and input assets — write to `Ready`, then implement

## Next — G1 core, in order

2. `G1-002` **Capture form templates** from Workday and similar platforms → anonymized static form fixtures (field labels, types, constraints, document rules; no personal data)
3. `G1-003` **Build input extractors and field fillers** against those fixtures — core domain schema, `IInputExtractor` / `IFieldFiller`, native setter + `input`/`change`, base64 attachment transfer, common field and upload error handling
4. `G1-004` **Create the extension skeleton** — WXT MV3, toolbar launcher popup, content script, React full-screen extension tab, thin background message router, thin live per-page status view
5. `G1-005` **Set up the Orchestrator** — run state machine and deterministic field-resolution pipeline driven by field-set change events, including conditional and repeated fields; attach a source and review flag to every proposed value
6. `G1-006` **Set up AI** — `IAIAssistant` with a user-supplied local key; best-answer policy for gaps grounded in profile/posting, never invent applicant facts, flag values without a stored source; tailored cover letter and custom question answers
7. `G1-007` **Set up full review and corrections** — view all populated fields, answers, letter, and attachments with sources and flags; flag errors, apply corrections, re-check against form requirements

## Later

- Full user settings and preferences UI (per-field confirmation, approval defaults, AI provider/model, error-reporting opt-in, per-platform behavior) — versioned settings seam is established in `G1-001`
- Step 3 structured posting-requirements parsing, posting/form conflict surfacing, and selection refinement after reading the posting
- Lasting profile/document update offers during Step 7 corrections (user decides per correction)
- Resume import/parser — local text extraction + grounded `IAIAssistant` profile suggestions
- Step 4 login and auth-wall/CAPTCHA handback; Step 8 approval-gated submission and application recording (G2)
- Persisted run-state checkpoints so a closed/reloaded extension tab can resume a run
- Firefox validation, additional employer platforms, centralized `IErrorReporter` wiring
- Official extension packaging and store publishing (Chrome Web Store, Firefox Add-ons) — local unpacked loading only for now; requires a license review for the distribution channel

## Done

- [x] Agree on the documentation structure and change-tracking conventions
- [x] Finalize the mission statement and core goals in `docs/mission.md`
- [x] Define the G1 user journey and requirements in `docs/goals/G1.md`
- [x] Set up the engineering doc structure and system overview in `docs/engineering/architecture.md`
- [x] Decide the form factor and technology baseline in `docs/engineering/research/form-factor.md`
- [x] Decide the local encryption design and threat model in `docs/engineering/research/encryption.md`
- [x] Decide the linting, runtime validation, logging, testing, and CI baseline in `docs/engineering/architecture.md`
- [x] Adopt PolyForm Noncommercial 1.0.0 and record the local-only, no-publishing development posture
