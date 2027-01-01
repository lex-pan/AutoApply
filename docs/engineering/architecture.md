# Architecture

Product-level system view: the core components AutoApply is made of and how data moves between them. This deliberately does not specify how each component is built — implementation details go in `docs/engineering/components/<name>.md` as each component is designed.

Derived from the user journey and requirements in [docs/goals/G1.md](../goals/G1.md).

## System overview

![System overview](AutoApply.drawio.svg)

The editable source is [AutoApply.drawio.html](AutoApply.drawio.html) — open it in draw.io to make changes and re-export both the HTML and SVG.

`Job View` is the employer's job posting and application form; `Application View` is AutoApply's review surface and the only channel between the User and the Orchestrator. The Orchestrator sends application status, populated values, sources, flags, and warnings there (including posting requirements and any posting/form conflicts), plus live status for each page as it is being filled so the user gets immediate feedback, and the User reviews, corrects, and approves there. Login (Step 4), document combining, and submission (Step 8) are handled along the Orchestrator → Field filler → Job View path rather than as separate component docs for now. When approval is enabled, the Orchestrator instructs the Field filler to act only after approval arrives through the Application View; application records and submission receipts (G2) are kept in the Information store.

Errors and receipts have explicit paths: the Input extractor reports parse/view errors and forwards the submission receipt from the Job View to the Orchestrator; the Job View returns field fill responses to the Field filler, which reports fill errors/status back to the Orchestrator.

## Core components

### Field filler

Receives instructions from the Orchestrator and fills out the Job View: inserts values, uploads and combines required documents, handles common field/upload errors, and reports fill errors/status back to the Orchestrator.

- **Inputs:** instructions ← Orchestrator; field fill responses ← Job View
- **Outputs:** filled fields, documents, and tailored responses → Job View; fill errors/status → Orchestrator
- **Journey / stories:** Steps 4, 5, 8; G1-003

### Input extractor

Reads the Job View (job posting and application form), and produces structured job details, upload slots, constraints, and posting requirements (e.g. resume and cover letter as one document); reports parse/view errors and forwards submission receipts to the Orchestrator.

- **Inputs:** job fields, job posting, view errors, submission receipt ← Job View
- **Outputs:** structured job details, parse errors, submission receipts → Orchestrator
- **Journey / stories:** Steps 3, 5, 8; G1-003 (informs G1-005, G1-006)

### Information store

Holds the user's source-of-truth data (profile, resumes, supporting documents, base cover letter), supplies startup selections, accepts lasting corrections, and records submitted applications with their details, status, history, and confirmation/receipt (G2). Standard values are re-derived each run; only explicitly supplied or corrected values are persisted.

- **Inputs:** resume & document selection, user info and lasting corrections ← User; structured job details, status, submission receipts ← Orchestrator
- **Outputs:** stored user info → Orchestrator
- **Journey / stories:** Steps 2, 5, 7, 8; G1-001 (plus G2 stories)
- **Design details:** [components/data-access.md](components/data-access.md)

### AI assistance

Handles any flow where the Information store has no exact answer: drafts custom question answers, tailors the base cover letter, and proposes the best interview-oriented answer for gaps — grounded in information from the store, never inventing facts about the applicant.

- **Inputs:** info from the store for questions the Orchestrator can't directly answer ← Orchestrator
- **Outputs:** drafted answers / verdict → Orchestrator
- **Journey / stories:** Step 5; G1-006

### Orchestrator

Coordinates the flow and decides what goes into each field: gathers structured job details from the Input extractor, user info from the Information store, answers from AI assistance, and user corrections and approval via the Application View; chooses values and best-answer fallbacks (flagged for review); sends application status, values, sources, flags, and warnings to the Application View; controls the Field filler, including approval-gated submission; and records structured job details, status, and submission receipts in the Information store.

- **Inputs:** structured job details, parse errors and submission receipts ← Input extractor; user info ← Information store; answers/verdicts ← AI assistance; user corrections and approvals ← Application View
- **Outputs:** application status, values, sources, flags & warnings → Application View; instructions → Field filler; structured job details, status & submission receipts → Information store; questions with store context → AI assistance
- **Journey / stories:** Steps 2, 4, 5, 6, 7, 8; ties together G1-001–G1-007

## Outside the core

- **Job View** — the employer's job posting and application form. The user selects a posting here; the Input extractor reads it, the Field filler writes to it, and it returns field fill responses, view errors, and submission receipts.
  - **Journey / stories:** Steps 1, 3, 4, 5, 8 (external; no stories yet)
- **Application View** — AutoApply's review surface. The Orchestrator sends application status and everything that needs review or flagging; the user reviews, corrects, and approves, and those corrections and approvals go back to the Orchestrator. UI and styling guidelines live in [components/view.md](components/view.md).
  - **Journey / stories:** Steps 2, 3, 5, 6, 7, 8; G1-004, G1-007 (surfaces all stories for review and approval)

## Journey → components

Each box in the diagram exists to serve a step in [G1's user journey](../goals/G1.md). Steps 1 and 8 provide context or are optional; the current use case is Steps 2 and 5–7.

| G1 step                                           | Components / views involved                                                                | Why it exists                                                                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| 1 — User finds a posting                          | Job View                                                                                   | Supplies the posting the software reads (no requirements yet)                                                            |
| 2 — Start & select inputs                         | Application View, Information store, Orchestrator                                          | G1-001, G1-004 — load source-of-truth user info and resume/document selections                                           |
| 3 — Read the job posting                          | Job View, Input extractor, Orchestrator, Application View                                  | G1-002, G1-006 — extract requirements and conflicts, surface them before preparing answers                               |
| 4 — Log in _(optional)_                           | Job View, Field filler, Orchestrator                                                       | Not defined yet; handled along the Orchestrator → Field filler → Job View path                                           |
| 5 — Upload docs & fill fields                     | Orchestrator, Information store, AI assistance, Field filler, Job View, Application View   | G1-003, G1-005, G1-006 — deterministic values, AI for gaps, document combining, live per-page status and flagged results |
| 6 — View the application                          | Application View, Orchestrator                                                             | G1-007 — values, sources, flags and warnings before anything is sent                                                     |
| 7 — Feedback & corrections                        | Application View, Orchestrator, Information store                                          | G1-005, G1-007 — apply corrections; lasting profile updates are deferred to Later                                        |
| 8 — Approval, submission & recording _(optional)_ | Application View, Orchestrator, Field filler, Job View, Input extractor, Information store | Not defined yet; approval-gated submission, with details and receipts recorded in the store                              |

## Technical structure

A single deployable **modular monolith**: the five core components are separate modules with clear responsibilities, and external concerns attach through **ports (interfaces) and adapters** rather than direct dependencies. The Orchestrator and the field-resolution, provenance, flagging, and approval rules are the core — they know nothing about browsers, AI providers, or storage formats.

| Port (interface)                                                                                                                                            | Implementation                                     | What it lets us swap                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `IOrchestrator` _(inbound)_ — start a run with selections, apply corrections, approve submission                                                            | Orchestrator (core)                                | Application View or setup UI without depending on core internals                                                                           |
| `IInputExtractor` — read/observe Job View → structured job details, field-set change events, parse/view errors, submission receipts                         | Input extractor, on top of a form-factor adapter   | Browser extension, desktop automation, or a static form fixture                                                                            |
| `IFieldFiller` — instructions → filled fields, documents, tailored responses; return fill status/errors                                                     | Field filler, sharing the same form-factor adapter | As above; extractor and filler move together                                                                                               |
| `IApplicationView` — stream per-page fill status and present application status, values, sources, flags & warnings; receive reviews, corrections, approvals | Application View UI                                | UI framework without touching Orchestrator rules                                                                                           |
| `IInformationStore` — read stored user info; persist selections, lasting changes, job details, status & receipts                                            | Information store                                  | Local vs. hosted storage, with encryption at rest by default, while enforcing "only explicitly supplied or corrected values are persisted" |
| `IAIAssistant` — answer questions with no stored answer, grounded in store info                                                                             | AI assistance                                      | AI provider or model; core stays testable without a live LLM                                                                               |
| `IErrorReporter` — report redacted exceptions with run state and adapter context                                                                            | Centralized error logging                          | Free-tier tracker vs. local log export; no applicant data or keys ever sent                                                                |

`IOrchestrator` is an **inbound port** — the core's use cases, called by the UI; the other six are **outbound ports** — the core's dependencies, implemented by adapters. Together `IOrchestrator` and `IApplicationView` make the review-surface channel interface-based in both directions.

Ports & adapters is the **top-level** shape — the diagram's arrows point inward to the Orchestrator, so there is no strict top-down layer order between components. **Inside each component**, we still separate code by technical responsibility (entry point → rules → data access/mapping) and split it into small modules with explicit boundaries. Modules depend on each other's ports, never their internals.

| Component (module)                 | Internal layered structure                                                                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Application View`                 | Toolbar launcher popup → extension-tab entry → presentation views (profile setup, live status, review, corrections) → message/state mapping            |
| `Orchestrator` (core)              | `IOrchestrator` inbound port → state machine and rule modules (value resolution, provenance & flags, approval gate, corrections) → outbound port calls |
| `Input extractor` + `Field filler` | Shared form-factor adapter (content script DOM I/O) → parsing/filling rules and document combining → error/status mapping                              |
| `AI assistance`                    | `IAIAssistant` implementation → grounding/drafting rules → LLM provider client                                                                         |
| `Information store`                | `IInformationStore` implementation → repository tables and mappings → **encryption layer** (`crypto.subtle`, key handling) → Dexie/IndexedDB           |

Encryption is therefore a layer _inside_ the Information store module, not a cross-cutting concern — the Orchestrator and UI never handle keys or ciphertext. The reverse flows in the diagram (`Field filler → Orchestrator` fill status/errors, `Application View → Orchestrator` corrections/approvals) are returned results or events, not hard dependencies from adapters back into the core.

The Orchestrator runs each application as an explicit state machine following the G1 journey: **Select inputs → Parse & validate → Resolve values (deterministic, then AI for gaps) → Review (values, sources, flags) → Corrections loop → Approval gate (when enabled) → Submit & record**. Value resolution is a strategy pipeline — deterministic label/profile matchers first, `IAIAssistant` only for fields with no exact stored answer — attaching a source and review flag to every proposed value.

Filling is **event-driven for dynamic forms**: the content script observes DOM changes (conditional fields appearing, repeated rows added or removed) and emits field-set change events through `IInputExtractor`; the Orchestrator resolves the newly visible or changed fields by stable `fieldId` and instructs `IFieldFiller` to fill them, iterating until no new fields appear. Fill instructions are idempotent per `runId` + `fieldId`, and programmatic fills are suppressed from echoing back as user edits. Page-level fill status/errors flow from the Field filler to the Orchestrator and are forwarded as live updates to the Application View during filling, not only at final review. Run state lives in the extension tab document; closing or reloading that tab ends the active run (durable checkpoints are deferred to `Later`). A static form fixture behind `IInputExtractor` / `IFieldFiller` makes the whole flow testable and demoable without a live employer site.

## Technology

Chosen baseline, recorded in [research/form-factor.md](research/form-factor.md):

- **Form factor:** local-first WebExtensions (MV3) browser extension — toolbar popup as a minimal launcher, React full-screen extension tab for `Application View` and the Orchestrator, content script for `Job View`, thin background message router. No backend we host; Chromium + Firefox via `webextension-polyfill`.
- **Language / build:** TypeScript (`strict`, `noUncheckedIndexedAccess`) with WXT; Zod for runtime validation of extension messages, LLM responses, and stored/fixture data. Cross-context messages stay JSON-safe (PDF bytes travel as base64 strings with a size cap), so they work identically in Chrome and Firefox.
- **Storage & documents:** Dexie.js over IndexedDB (`profile_entries` as key/value, separate tables for documents, secrets, settings, applications, fields, status history, receipts); `pdf-lib` for client-side PDF combining. All user info in these tables is encrypted (only opaque ids, IVs, timestamps, schema versions, and the `CryptoKey` handle remain plaintext).
- **Encryption (on by default):** a limited additional safeguard — AES-GCM 256 via WebCrypto with a non-extractable `CryptoKey` persisted in our extension's IndexedDB, a fresh IV per record, as the encryption layer inside the Information store module. Primary protection is extension origin isolation; encryption reduces ordinary application-level exposure and prevents straightforward key export, but does not protect against OS or browser-profile access. Full threat model in [research/encryption.md](research/encryption.md).
- **AI & errors:** direct LLM API with a user-supplied local key behind `IAIAssistant`; centralized, redacted, opt-in error reporting behind `IErrorReporter` via a free-tier tracker (Sentry free tier), with a local fallback.

### Code layout

All source lives under a single `app/` root (`srcDir: 'app'` in `wxt.config.ts`, so `@/` resolves there). `entrypoints/` holds only thin browser-context bootstraps discovered by WXT (`popup.html`, `popup/main.tsx`, `app.html`, `app/main.tsx`, and later `background.ts` and `content.ts`); they mount or wire the layers below. Each layer keeps its own `interface/` beside its implementation, and other layers depend only on those interfaces — never on another layer's internals.

| Directory                | Responsibility                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/entrypoints/`       | WXT-discovered browser contexts; thin composition/wiring only                                                                                     |
| `app/view/`              | `Application View`: `interface/` (`IApplicationView`), React UI, state mapping                                                                    |
| `app/page-manipulation/` | `Job View` I/O: `interface/` (`IInputExtractor`, `IFieldFiller`), DOM adapter, parsing/filling rules, static fixtures                             |
| `app/core/`              | `Orchestrator`: `interface/` (`IOrchestrator` inbound port + outbound port contracts), state machine, resolution/approval rules; browser-agnostic |
| `app/data-access/`       | `Information store`: `interface/` (`IInformationStore`), Zod schema/group config, encryption layer, Dexie/IndexedDB tables                        |
| `app/shared/`            | `Result<T,E>`, redacted `Logger`, shared wire types                                                                                               |
| `app/public/`            | Static assets (extension icons)                                                                                                                   |

Folders and files are created as code lands — no empty scaffold ahead of time. Entrypoint-specific UI may live beside its HTML under `entrypoints/<name>/`, while shared UI lives in `view/ui/`. Because WXT auto-discovers files directly in `entrypoints/`, helper modules stay inside named subfolders and avoid `index.*` filenames outside real entrypoints.

### Tooling & CI

- **Lint / format:** ESLint flat config with `typescript-eslint` and `eslint-plugin-react-hooks`; Prettier for formatting. Lint and format scripts target `app/` plus root config files. Type checking is done by `npm run typecheck` (`tsc --noEmit` with WXT's generated strict config); ESLint intentionally uses non-type-checked rules because the TypeScript project service is impractically slow over Docker's Windows bind mount. Simple npm scripts (`typecheck`, `lint`, `format`, `format:check`, `test`, `build`); no pre-commit hooks.
- **Logging:** a tiny `console`-based `Logger` with context prefixes (`[Orchestrator]`, `[FieldFiller]`, `[ContentScript]`) — each extension context has its own DevTools console. Strict redaction: never log profile values, answers, filenames, API keys, ciphertext, or key handles; only sanitized field labels, run state, adapter names, and error types. Local debug logging stays separate from `IErrorReporter` (opt-in, redacted `beforeSend`, source maps uploaded).
- **Testing:** Vitest for core and adapters (`fake-indexeddb`, `FixtureJobViewAdapter`, `FakeAIAssistant`), `@testing-library/react` for extension-tab UI, Playwright for Chromium extension E2E.
- **CI:** `.github/workflows/ci.yml` on push/PR runs `npm ci` → `typecheck`, `lint`, `test` (Vitest `--run`) → `build` (WXT). Early CI stays browser-free; a Playwright E2E job is added once the extension skeleton exists. This also keeps the core verifiable without a live employer site.

## Key decisions & research

Research notes live in [research/](research/) and are kept when they explain why an architectural choice was made.

- **Form factor & technology:** [research/form-factor.md](research/form-factor.md) _(decided)_ — WebExtensions (MV3), local-first, TypeScript stack; determines the adapters behind `IInputExtractor` and `IFieldFiller`.
- **Local data encryption:** [research/encryption.md](research/encryption.md) _(decided)_ — on by default, AES-GCM with a non-extractable WebCrypto key in IndexedDB as a limited additional safeguard, with an explicit threat model and rejected alternatives.
- **View & styling:** [components/view.md](components/view.md) _(decided)_ — plain CSS + CSS Modules + design tokens, desktop-first responsive layout via fluid layout and media queries.
