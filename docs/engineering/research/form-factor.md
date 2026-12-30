# Form factor — how the software attaches to a job site

Status: **Decided — WebExtensions (Manifest V3) browser extension.** Affects Steps 2, 4, and 5 of [docs/goals/G1.md](../../goals/G1.md), and determines the adapters behind `IInputExtractor` and `IFieldFiller` under Orchestrator control in [architecture.md](../architecture.md).

## Question

How does AutoApply reach and interact with employer application forms, given that employers use many different application platforms?

## Decision

A **local-first WebExtensions (MV3) browser extension**, running in the user's own browser with no backend we host. The user opens the job posting themselves; AutoApply attaches to that page.

- **Content script** → the `Job View` adapter behind `IInputExtractor` / `IFieldFiller`: reads the posting and form, writes values, uploads documents.
- **Toolbar action popup** → minimal launcher with a "Set up profile" / "Open AutoApply" button that opens the app tab and closes itself; never hosts the app UI.
- **Full-screen extension tab** (opened by that button) → `Application View` + setup UI: grouped profile setup, input selection, live per-page fill status, values/sources/flags, corrections, approval. Chosen over a side panel because profile setup and application review need room to work comfortably.
- **Extension tab document** → Orchestrator, domain rules, and `IInformationStore`: the MV3 service worker only opens the tab and routes messages, since the worker is terminated after ~30s idle.
- **Extension IndexedDB** → `Information store`: local-only profile, documents, application records, receipts.
- **Direct HTTPS to an LLM API** with a user-supplied local key → `IAIAssistant`.
- **Centralized error logs** → an opt-in, redacted `IErrorReporter` using an external free-tier error tracker (no server of our own, no hosting cost).

## Rationale

The decisive advantage is that **the user is already authenticated on the page where they found the posting**. AutoApply inherits that session without ever storing credentials. Step 4 in `docs/goals/G1.md` is optional (`Later`), and with this form factor its hardest parts — credential custody, automated login, 2FA and CAPTCHA solving — disappear entirely; what remains is detecting an auth wall/CAPTCHA and handing control back to the user. In-page account creation, when a form requires it, stays approval-gated.

This also fits the constraints directly: nothing requires a server (parsing, field resolution, PDF combining, AI calls, and storage all work client-side), hosting costs nothing, and applicant data never sits on infrastructure we run. Loading an unpacked extension gives a zero-install demo.

## Trade-offs we accept

- **Browser coverage:** WebExtensions are supported in Chromium (Chrome/Edge/Brave/Opera) and Firefox; develop against the `browser.*` API with `webextension-polyfill`, test on Chromium + Firefox, and defer Safari packaging/review. A full-screen extension tab works in both browsers; `Application View` stays behind `IApplicationView` so presentation can change independently.
- **MV3 service worker lifecycle:** keep the Orchestrator's run state machine in the long-lived extension tab document, with the background worker as a thin router; the Information store reads the `CryptoKey` from IndexedDB as needed. Closing or reloading the extension tab ends the active run (durable checkpoints are deferred to Later).
- **Content script isolation:** a content script shares the page's DOM but runs in a separate JavaScript world — it cannot read page variables, and it interacts through DOM + events. Setting `input.value` programmatically does **not** fire `input`, so modern frameworks (React/Vue) won't update their state; the DOM adapter must use the native property setter and dispatch `input`/`change` (plus `.click()` for checkboxes/radios). This is a few lines inside `IFieldFiller`, not an architectural constraint.
- **DOM fragility:** selectors, dynamic fields, iframes, and custom widgets vary across employer platforms and change over time. This is unavoidable for *any* approach (extension, Playwright, userscript); the ports confine it to per-platform adapters. Start with a static form fixture behind `IInputExtractor` / `IFieldFiller` so the core is testable and demoable without a live site.
- **File handling:** combine PDFs client-side with `pdf-lib` and attach via `DataTransfer` on the file input; scope v1 to PDF documents.
- **Centralized logs:** the one intentional network egress path. Redact strictly (never log field values, applicant data, filenames, or API keys — only error type, stack, run state, adapter name, and sanitized field labels), disclose clearly, and keep a local fallback.

## Technology baseline

| Concern | Choice |
| --- | --- |
| Language / build | TypeScript + WXT for multi-browser builds |
| UI | React in the extension tab only; core and content script are plain TypeScript |
| Core | Modular monolith, ports & adapters; Orchestrator state machine + field-resolution strategy pipeline |
| Store | Dexie.js over IndexedDB (`profile_entries`, documents, secrets, settings, applications, fields, status history, receipts); all user info encrypted |
| Encryption | On by default: AES-GCM 256 via WebCrypto with a non-extractable `CryptoKey` in IndexedDB — see [encryption.md](encryption.md) |
| Documents | `pdf-lib` client-side |
| AI | Direct LLM API with a user-supplied local key, behind `IAIAssistant` |
| Error logs | `IErrorReporter` → free-tier centralized tracker (redacted, opt-in) + local fallback |
| Tests | Vitest for core/adapters (`fake-indexeddb`, `FixtureJobViewAdapter`, `FakeAIAssistant`), Playwright for Chromium extension E2E |

## Alternatives rejected

| Option | Why not |
| --- | --- |
| **Desktop app + embedded browser** (Electron/Tauri driving Playwright/WebView) | No access to the user's logged-in session → we must own Step 4 (credentials, 2FA, CAPTCHAs), plus automation fingerprints trigger bot detection more easily and installers/signing add distribution cost. |
| **Hosted web app** | Same-origin policy blocks it from reading or writing an employer's page; the only bridges are an extension (back to this choice), a server-driven browser (bot detection + credential custody + hosting cost), or manual copy/paste. |
| **Userscript / bookmarklet** | Shares the user's session, but has no first-class review panel, awkward file handling and storage, and depends on a userscript manager or CSP-permissive pages. |
| **AI computer-use agent** (vision-driven browser) | Slow, expensive, non-deterministic in exactly the place where provenance and "never invent applicant facts" demand predictability. |

## Development & testing (local only)

For now we build, test, and demo **locally only** — no Chrome Web Store or Firefox Add-ons submission, signing, or release automation. Iterate with WXT dev mode (HMR) and load unpacked builds directly: `.output/chrome-mv3` via `chrome://extensions` → *Load unpacked*, and the Firefox build via `about:debugging` → *Load Temporary Add-on*. CI runs `typecheck`, `lint`, `test`, and `build` only — there is no deploy or publishing step. Store packaging and publishing are deferred to `Later` in [docs/roadmap.md](../../roadmap.md).

## Encryption note

Local data encryption is on by default, documented in [encryption.md](encryption.md): a non-extractable WebCrypto `CryptoKey` stored in our extension's IndexedDB with AES-GCM and a fresh IV per record, implemented as a layer inside the Information store module. Extension origin isolation is the primary protection; encryption is a limited additional safeguard, not protection against OS or browser-profile access. Passphrase-based and OS-backed alternatives are documented there as not chosen.
