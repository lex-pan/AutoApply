# G1-001 — Profile management and input assets

Goal: G1
Status: Ready
Phase: Now

## User story

As a job seeker, I want to enter my personal, professional, and preference information and attach my resume versions, supporting documents, and base cover letter once in AutoApply, so that every future application can be filled from a single source of truth I control — without re-entering the same details on each employer site.

## User journey (setup)

1. The user clicks the extension toolbar icon, which shows a **small launcher popup** with a "Set up profile" button (later: "Open AutoApply"). Clicking it opens AutoApply as a **separate full-screen extension tab** (`app.html`) — the popup is only a launcher, never the app UI. (Opening the tab on first install is optional.)
2. On a fresh install the IndexedDB is empty: the user sees a guided setup screen with no error about a missing key.
3. The user fills the profile groups in any order, skipping sections to return later. Each section has an explicit **Save**, an "Unsaved changes" indicator, and per-field clear.
4. In the Documents section the user clicks **Add**, selects a document type, names the item, and uploads a PDF file. **Delete** removes the stored record; resume versions can be marked as default.
5. Everything is encrypted on device by default — no passphrase, no prompt, no account.
6. In later stories (`G1-004`+), the user picks which assets to use for a specific run; the Orchestrator reads this profile as its source of truth and never writes run-derived values back into it.

## System requirements

### 1. Source-of-truth contract (for the Orchestrator)

One Zod `UserProfile` schema is the single definition shared by the UI, the store, and the Orchestrator. UI form configuration derives from it, so adding a field later is one schema + config change plus a small migration — not three edits.

- **Canonical keys + aliases:** stable keys (e.g. `name.first`, `address.postalCode`, `work[].startDate`, `authorization.requiresSponsorshipInFuture`) with label aliases for deterministic matching ("Zip", "Postal code"; "Position", "Role", "Job title"). Most new ATS labels turn out to be aliases of existing fields, not new fields.
- **Typed values & explicit unset:** `string`, `enum`, structured date `{ day, month, year }`, or arrays of typed records. `undefined` means _not answered_ and is distinct from `"No"` — the Orchestrator must never answer "No" to a question the user left blank.
- **Provenance-ready:** every entry or repeated record has a stable `key` / record `id`, `source: 'user'`, and `updatedAt`, so `ProposedValue.source` in `G1-003` / `G1-005` can point to an exact stored entry.
- **Sensitivity metadata:** each field carries `sensitivity: 'ordinary' | 'sensitive'`, enabling the no-auto-fill guard in the Orchestrator and AI rules later.
- **Plain data, not domain classes:** profile values are plain objects so they survive JSON messaging and IndexedDB structured clone. Classes are used only for behavior (e.g. `DexieInformationStore implements IInformationStore`).
- **No custom key/value escape hatch.** If a new canonical field is needed, it is added to the schema in a later release; one-off ATS questions are answered per-run during `G1-007` review/corrections and are not persisted as profile keys.

### 2. Profile groups and fields

| Group                                      | Fields                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Personal Info**                          | First name, preferred name, middle name, last name; email, phone; address line 1, address line 2, city, state/province, postal code, country; LinkedIn, GitHub, personal site                                                                                                                                                                                                                                                                                                                                                       |
| **Work experience** _(repeated)_           | Company, title _(aliases: position, role, job title)_, location, start `{ day, month, year }`, end `{ day, month, year }` + "I currently work here", description/highlights                                                                                                                                                                                                                                                                                                                                                         |
| **Authorization**                          | See sub-model below; all fields user-selected, never inferred                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Education** _(repeated)_                 | Institution, degree, field of study, start `{ day, month, year }`, end `{ day, month, year }` + "I currently study here", GPA                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Skills**                                 | Single comma-separated text field (AI parsing from pasted text/resume is deferred)                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Languages** _(repeated)_                 | Language, proficiency level                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Projects** _(repeated)_                  | Name, description, links / work samples / portfolio URLs                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Certifications & licenses** _(repeated)_ | Name, issuer, issue date, expiry date, credential ID                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Preferences**                            | Desired salary range + currency, preferred locations, remote/hybrid/onsite _(multi-select)_, willing to relocate, notice period, earliest start date, desired job types/titles, travel %                                                                                                                                                                                                                                                                                                                                            |
| **Sensitive / voluntary**                  | Race/ethnicity, minority status, gender, sex, pronouns, disability, veteran status, sexual orientation, date of birth; relations/ties _(repeated)_: relation type (parent, sibling, cousin, spouse/partner, friend, government/public official, employer personnel, other), name, organization, capacity/role; non-compete / non-solicit / confidentiality obligations _(repeated)_; criminal history (convicted of a criminal offence for which a pardon has not been granted, plus details); affirmative-action voluntary self-ID |
| **Documents**                              | See section 4 below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Explicitly **excluded**: marital status, dependents, credentials/passwords, payment data, government IDs.

**Authorization sub-model** — covers the distinct phrasings employers use without inventing a relationship between them:

- Country of residence (single field for the group)
- Repeated authorization entries (added like documents, each with its own delete):
  - Country
  - Status in that country: `citizen | permanent_resident | temporary_resident | other | prefer_not_to_say | unset`
  - When status is not citizen or permanent resident (not immediately authorized), show three per-entry questions: legally authorized to work without sponsorship, requires sponsorship now, requires sponsorship in the future: `yes | no | unset`
- Security clearances _(repeated)_: country, active level `none | public_trust | confidential | secret | top_secret | other | unset`

A permanent resident can be authorized without sponsorship; a citizen of one country can be authorized in another. Showing or hiding the sponsorship questions never sets a value. The Orchestrator may only select a stored value or flag the gap for review — never derive citizenship or authorization from another field.

**Sensitive / voluntary group rules:** default unset; never auto-filled without explicit per-field user opt-in; never inferred by AI; never included in logs or `IErrorReporter` payloads. Affirmative-action self-ID is the US EEO voluntary disclosure of race/ethnicity, gender, disability, and veteran status for federal-contractor compliance reporting — legally optional and separate from hiring decisions.

### 3. UI structure

- Toolbar icon opens a minimal launcher popup with a "Set up profile" button; clicking it opens the full-screen `app.html` tab and closes the popup. The MV3 service worker only routes messages; it does not host the app.
- **G1-001 renders the Profile screen only**, with internal section navigation (tabs or accordion) across the groups above. No left sidebar yet — the root is a thin shell designed to later host the **Profile / Settings / Applications** left nav without rewriting the Profile screen.
- No run/review UI in this story.
- The Profile screen is a single scrolling page with one sticky **Save** action at the bottom; validation feedback and clear "Saved" / "Unsaved changes" state. Each section/card has **Clear section**; repeated records sit in their own panels with an attached **Delete record** and an **+ Add** button. Dates use a single `DD/MM/YYYY` input.

### 4. Documents (input assets)

Explicit **Add** and **Delete** buttons with a document-type selector and file upload. Types: `resume` (with a default marker), `base_cover_letter`, `transcript`, `certificate_license`, `portfolio`, `writing_sample`, `visa_work_auth`, `recommendation_letter`, `degree_verification`, `other`.

v1 scopes uploaded files to PDF with a size cap (10 MB); invalid type or oversized files are rejected with a clear sanitized message. Document bytes are encrypted before storage and loaded lazily.

### 5. Storage (IndexedDB, encrypted by default)

Dexie.js over extension IndexedDB, with the **encryption layer inside the Information store module** — the UI and Orchestrator never see keys or ciphertext.

- `keys` — `{ id, key: CryptoKey, createdAt }`: AES-GCM 256 non-extractable key (`extractable: false`, `encrypt` + `decrypt`), generated on first write and persisted as an opaque `CryptoKey` via structured clone.
- `profile_entries` — `{ id: UUID, ciphertext, iv, schemaVersion, updatedAt }`: the **entire `{ group, key, value }` payload is encrypted**, so even key names are not visible in stored data. Fresh 12-byte IV per record; `additionalData` binds ciphertext to its record id to prevent record swapping. Decrypted into an in-memory map on store open.
- `documents` — `{ id, type, name, mime, size, ciphertext, iv, isDefault, schemaVersion, createdAt, updatedAt }`.
- `secrets` — `{ id: 'llm_api_key', ciphertext, iv, schemaVersion, updatedAt }`: the user's future AI key lives here, never in plaintext `chrome.storage.local`. UI for entering it arrives with `G1-006`.
- `settings` — `{ id, ciphertext, iv, schemaVersion, updatedAt }`: the **entire versioned `UserSettings` object is encrypted too** (see section 8); defaults are used when no record exists.
- `schemaVersion` on every encrypted record plus a migration entry point. Only opaque record ids, IVs, timestamps, `schemaVersion`, and the non-extractable `CryptoKey` handle are ever in plaintext; **all user-derived info — profile values and key names, document names/types/metadata, settings, secrets, and later application records — is encrypted.** `clearAll()` deletes the `CryptoKey` and all tables together.

### 6. Retrieval (empty install → run)

- **Bootstrap:** empty IndexedDB → no `keys` record → no key generated until the first write → `getProfileSnapshot()` returns empty groups and empty document metadata.
- **Startup read:** `IInformationStore.getProfileSnapshot()` decrypts profile entries and document metadata; `getDocumentBytes(id)` decrypts a PDF only on demand, so startup never decrypts megabytes.
- **Run read (later stories):** the Orchestrator reads `UserProfile` via the port, resolves values, and sends fill instructions to `IFieldFiller`. The store never fills fields itself, and **only explicitly supplied or corrected values are persisted** — no run-derived value is written to the profile.

### 7. Saving (write path)

UI edit → Zod validation → `IInformationStore.saveProfileSection(section, patch)` → Dexie transaction → per-entry JSON-encode, fresh IV, AES-GCM encrypt, upsert → return updated snapshot or a typed `Result<T, E>` error. Section saves are atomic so a failure never leaves half a section. Errors are sanitized (quota exceeded, encryption unavailable) and never include values. If decryption fails, surface a clear error; **never silently regenerate the key** and orphan existing data.

### 8. Settings extensibility seam

Established now so later options are additive rather than a rewrite:

- Versioned `UserSettings` schema with defaults and `getSettings()` / `updateSettings(patch)` on `IInformationStore`. Define the approval/automation default keys in the schema now even though no UI uses them yet.
- `RunSelections` (which resume/docs/base letter to use for one run) is a **separate per-run type** passed to `startRun(selections)` later — never a global mutation of settings or profile.
- Profile groups are driven by a `PROFILE_GROUPS` config so new groups/fields and their aliases are additive.
- Full user settings UI/options are a **Later** roadmap item.

### 9. Port contracts

Define `IInformationStore` (snapshot, section save, document CRUD/bytes, secrets, settings, clearAll, export) and stub signatures for the other six ports (`IOrchestrator`, `IInputExtractor`, `IFieldFiller`, `IApplicationView`, `IAIAssistant`, `IErrorReporter`) in a shared `ports/` module with shared wire types. The canonical field/value/provenance schema (`FieldDescriptor`, `ProposedValue`, `Source`, `ReviewFlag`, `AttachmentPayload`) is defined in `G1-003`, once the profile store exists.

## Acceptance criteria

- [ ] Toolbar icon shows the launcher popup with a "Set up profile" button; clicking it opens the full-screen `app.html` tab and closes the popup.
- [ ] Fresh install with empty IndexedDB opens the Profile setup screen without errors; no `CryptoKey` exists until the first write.
- [ ] First save generates a non-extractable AES-GCM 256 `CryptoKey` in `keys` and persists it via structured clone; no passphrase or prompt is shown.
- [ ] All profile groups and fields in section 2 are present, validated by Zod, and editable/savable; repeated groups support add, edit, and delete; title is a single field with position/role aliases.
- [ ] Education and work dates store structured `{ day, month, year }` plus a "currently here" flag; "unset" is distinct from `"No"` and no unset boolean is defaulted to false.
- [ ] Authorization selects a country and status plus the three sponsorship/authorization questions, with conditional visa follow-ups; no field is inferred from another.
- [ ] Sensitive / voluntary fields default to unset, carry sensitivity metadata, and are excluded from logs and error reports.
- [ ] Documents section supports Add (type selector + PDF upload, 10 MB cap) and Delete; base cover letter is uploaded as a PDF; resume versions can be marked default; invalid files are rejected with a sanitized error.
- [ ] All user info is encrypted in IndexedDB — profile values and key names, document bytes and names/types/metadata, settings, and the LLM API key; reading raw IndexedDB shows no plaintext user info (only opaque ids, IVs, timestamps, `schemaVersion`, and the non-extractable `CryptoKey` object); each write uses a fresh 12-byte IV and record-bound AAD.
- [ ] `getProfileSnapshot()` returns a typed `UserProfile` ready for Orchestrator consumption; `getDocumentBytes(id)` decrypts bytes on demand; no run-derived values are persisted by the store.
- [ ] Section saves are atomic; failed validation or encryption leaves the previous stored values intact and reports a typed error.
- [ ] `getSettings()` returns versioned defaults and `updateSettings(patch)` merges partial updates; `RunSelections` is a separate type from `UserSettings`.
- [ ] `clearAll()` removes the `CryptoKey` and all tables; a `UserProfile` export produces the user's plain data locally.
- [ ] `IInformationStore` and stub signatures for the other six ports compile under strict TypeScript; canonical field/provenance types are not yet defined in this story.
- [ ] Vitest + `fake-indexeddb` tests cover empty bootstrap, key creation on first write, encrypt/decrypt round-trip, no plaintext in raw IDB, fresh IV per write, AAD mismatch rejection, document/secret round-trip, atomic failure, settings defaults/patch, `clearAll()`, and `schemaVersion` migration.
- [ ] `@testing-library/react` tests cover grouped sections, validation/unsaved state, and document add/delete with type selection.

## Notes / out of scope

- **Form factor:** full-screen extension tab replaces the previously considered side panel; `docs/engineering/research/form-factor.md` and `docs/engineering/architecture.md` are updated to match. The diagram's `Application View` component is unchanged. `G1-001` wires the minimal launcher popup and `app.html` tab so the slice is installable and demoable locally; `G1-004` adds the content script, background message routing, and live fill status.
- **Deferred:** canonical field/value/provenance schema (`G1-003`), form templates/fixtures (`G1-002`), DOM adapters (`G1-003`), extension host and live status (`G1-004`), Orchestrator (`G1-005`), AI skills parsing and AI key UI (`G1-006`), full review/corrections (`G1-007`), full user settings UI and all settings options (Later), resume import/parser (Later), lasting profile update offers (Later), Firefox validation and centralized `IErrorReporter` wiring (Later).
- **Not stored:** marital status, dependents, references, credentials, payment data, government IDs, custom user-defined keys. Reference requests are handled per-run in `G1-007` or via a supporting document; one-off ATS questions are answered per-run, not persisted as profile keys.
- **Security boundary:** as documented in [research/encryption.md](../engineering/research/encryption.md), extension origin isolation is the primary protection; AES-GCM with a non-extractable key is a limited additional safeguard, not protection against OS or browser-profile access.
