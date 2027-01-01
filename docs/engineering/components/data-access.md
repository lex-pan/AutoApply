# Data access — profile schema, validation & completeness

Status: **Initial layer implemented (Agenda 1–3 of `G1-001`).** Describes the `app/data-access/` module and its shared `Result<T,E>` dependency in `app/shared/`. Storage tables, encryption, and the `IInformationStore` adapter are still to come under `G1-001`; port contracts remain in [architecture.md](../architecture.md).

## Scope

`app/data-access/` owns the profile's plain-data contract and validation:

- `schema/profile.ts` — Zod schemas, enums, normalization, and derived TypeScript types.
- `profile-completeness.ts` — required-field rules and the `getProfileCompleteness(profile, documents)` check.
- Shared country list: `app/shared/countries.ts` (`COUNTRIES`, `Country`), used by both schema validation and UI pickers.

It does **not** own UI labels/order, ATS label aliases, sensitivity metadata for auto-fill guards, UI components, encryption, or storage tables. Those live with their consumers: labels/layout in `app/view/ui/`, matching/alias and sensitivity metadata in the Orchestrator stories (`G1-005`/`G1-006`), and encryption/Dexie in the Information store adapter.

## Profile model conventions

### Explicit `null` unanswered skeleton

- Every scalar field is `null` when unanswered (`nullable().default(null)`).
- Repeated groups and lists default to `[]`.
- Nested group objects always exist (`.prefault({})`), so `userProfileSchema.parse({})` and `createEmptyUserProfile()` return a complete skeleton with every key present.
- Empty/whitespace text normalizes to `null`; empty strings are never stored.
- `null` is distinct from `"No"`, `false`, `0`, and `""`. The UI renders `null` as an empty input (`value ?? ''`).
- Required fields may still be `null` in a saved draft; completeness is checked separately.

### Structure

- `name`, `contact` (email/phone), `address`, `links` — flat single-value groups.
- `work[]`, `education[]`, `languages[]`, `projects[]`, `certifications[]`, `authorization.entries[]`, `authorization.securityClearances[]`, `sensitive.relations[]`, `sensitive.obligations[]` — repeated records with stable `id`s (no `source`/`updatedAt` stored; provenance is linked by key + optional `recordId`).
- `authorization.citizenships: Country[]` — valid country names from the shared `app/shared/countries.ts` list; multiple allowed; mandatory (`length > 0`); never inferred.
- `preferences` — single desired salary (USD implied), optional preferred locations text, relocation/travel/notice/start date/job titles.
- `sensitive` — voluntary self-ID, pronouns, relations, obligations, criminal history. No date of birth.

### Dates

- Structured dates are `{ day, month, year }` (1-based month) validated as real calendar dates via `Date.UTC` round-trip. `null` = unanswered.
- Work and education entries: `startDate` is required; `endDate` is required unless `current === true`. The entry groups themselves are optional.

### Race/ethnicity

- `sensitive.voluntarySelfId.raceEthnicity` uses the fixed specific option list from Workday's Canada configuration with the `(Canada)` suffix removed, `West Asian` merged into `South West Asia and North Africa`, the mixed categories collapsed to `Mixed`, `Other Race/Ethnicity` shortened to `Other`, and the US Workday `Native Hawaiian or Other Pacific Islander` option added: `Black`, `Chinese`, `Filipino`, `Indigenous`, `Japanese`, `Korean`, `Latin American`, `Mixed`, `Native Hawaiian or Other Pacific Islander`, `Other`, `Prefer not to say`, `South Asian ...` with examples, `Southeast Asian ...` with examples, `South West Asia and North Africa ...` with examples, `White`. It is not self-described.
- Workday-style employer option lists are country/tenant-specific; mapping these profile values to other employer option lists happens later in the Orchestrator, with exact/alias matches and review flags for ambiguous cases.
- Unanswered (`null`) fills as `"Prefer not to say"` later, without a review flag.

### Validation vs completeness

- Zod validates present values (formats, enums, dates, record ids) and normalizes inputs; it does not gate drafts on required fields.
- `getProfileCompleteness(profile, documents)` returns `{ complete, missing }` with missing keys/labels/record ids for:
  - required personal/address fields, phone, email;
  - ≥1 citizenship (`authorization.citizenships`) from the shared country list;
  - authorization entry (≥1) with country + status, and all three sponsorship follow-ups when status is not citizen/permanent resident;
  - ≥1 language with both language and proficiency;
  - required preferences (desired salary, relocation, travel %, notice period, earliest start date, job titles);
  - work/education start dates, and end dates unless `current` is true;
  - explicit criminal-history yes/no;
  - ≥1 resume document (`documents.resume`).
- Error messages and `Result` return contracts are added with the store/UI wiring; completeness currently returns a typed list of missing requirements for the UI to turn into clear messages.

## Shared `Result<T,E>`

`app/shared/result.ts` provides `Result<T,E> = { ok: true; value: T } | { ok: false; error: E }` with `ok()`/`err()` constructors. Store operations will return Results with typed `StoreError` values; callers branch on `result.ok`. See `app/shared/result.test.ts`.

## Deferred / next

- `IInformationStore` port + shared typed errors
- Dexie tables + encryption layer (AES-GCM, non-extractable key, per-record IV/AAD, `schemaVersion` migration)
- `UserSettings` / `RunSelections` schemas (later stories)
- Store implementation + tests with `fake-indexeddb`
- UI form wiring + completeness gate
- Orchestrator alias/sensitivity metadata and fill-time assumptions

## Tests

- `app/data-access/schema/profile.test.ts` — skeleton, normalization, null vs no/false/0, dates, record ids, race/ethnicity enum, citizenships list, conditional authorization.
- `app/data-access/profile-completeness.test.ts` — required fields, citizenship, documents, authorization follow-ups, languages, criminal history, work/education start/end rules.
- `app/shared/result.test.ts` — Result helpers/narrowing.
