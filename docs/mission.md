# Mission & Core Goals

## Mission statement

Help job seekers apply across multiple companies and platforms without repeatedly entering the same information — by turning their saved profile and documents into completed applications they can review and approve before submission.

## Who it's for

Job seekers who apply regularly to positions across multiple employers and application platforms, often re-entering the same personal, educational, and professional details.

## Core goals

Each goal has a stable code (`G1`, `G2`, `G3`, `G4`) used to tag stories in `docs/stories/`, so a story stays tied to its goal even if the wording or its title changes.

- **G1 — Apply to jobs with minimal user intervention.** Automate as much of the application flow as possible: reuse saved profile information and documents, fill standard fields deterministically, and bring AI into the loop for custom questions, cover-letter tailoring, and any step where deterministic logic falls short.
- **G2 — Maintain a clear record of applications.** Track submitted applications, their statuses, and their details and history.
- **G3 — Aggregate jobs in one platform.** Far-future aspiration, not planned work; the code is reserved so future decisions can refer to it.
- **G4 — Privacy-preserving local operation.** Support a local-first path that reduces data exposure: local AI models for faster, zero-retention assistance, and OS-backed protection for stored secrets and local data through an optional desktop companion — including future credential/password handling. A desktop app paired with the browser extension is a possible future addition, not current scope.

## Principles

Product behavior that applies regardless of which goal a story serves:

- **Fine-grained user control.** Automate only as much as the user permits, at each step — e.g., automatic vs. manual account creation, per-field confirmation, and automatic vs. explicitly approved submission. Default to user agency over maximum automation.
- **No fabricated information.** Never invent facts about the applicant's experience, skills, or history. For preference or open-ended fields with no stored answer, propose the most advantageous answer and flag it for review.

## Non-goals (for now)

Deliberate boundaries, not permanent exclusions:

- **Finding or scraping job postings** — no discovery, scraping, or matching; parsing a posting the user supplies is fine. *(G2 is a distant horizon, not current scope.)*
- **Commercial use or paid distribution** — AutoApply is licensed under the [PolyForm Noncommercial License 1.0.0](../LICENSE) for noncommercial purposes only, and comes with no warranty or liability. Commercial licensing would require a separate agreement.
