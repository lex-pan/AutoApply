# Application View — UI & styling guidelines

Status: **Decided — plain CSS + CSS Modules + design tokens; desktop-first responsive layout.** Describes the `view` layer under `app/view/` and its browser entry points in `app/entrypoints/`; derives from [architecture.md](../architecture.md) and [G1-001](../../stories/G1-001-profile-management.md).

## Scope

`Application View` is AutoApply's own UI and the only channel between the user and the Orchestrator. It has two surfaces:

- **Toolbar launcher popup** (`app/entrypoints/popup.html`) — minimal launcher with a "Set up profile" / "Open AutoApply" button; never hosts the app UI.
- **Full-screen extension tab** (`app/entrypoints/app.html`) — profile setup, input selection, live per-page fill status, values/sources/flags, corrections, and approval.

Desktop only; mobile layouts are out of scope. The layer exposes `IApplicationView` from `app/view/interface/`, with presentation components under `app/view/ui/` and state/message mapping under `app/view/state/`. Entrypoint files stay thin and mount or wire these modules.

## Styling stack

| Concern        | Choice                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| Styling        | Plain CSS, no CSS framework or UI component library                                                      |
| Scoping        | CSS Modules (`*.module.css`) co-located with each component                                              |
| Shared styles  | `app/view/styles/tokens.css` (design tokens) and `base.css` (reset, base typography, focus styles)       |
| Optional later | Unstyled accessible primitives (e.g. Radix) for dialogs/tabs/selects if hand-rolling them becomes costly |

Rationale: the extension's UI is form-heavy but small in surface area, so plain CSS avoids extra dependencies, plugin configuration, and bundle weight while keeping full control over responsive behavior and theming. No library lock-in; tokens make visual changes and dark mode additive.

### Typography baseline (revert reference)

Inputs, labels, and buttons stay on `system-ui, -apple-system, "Segoe UI", sans-serif` in every direction. The original heading font stacks from the style exploration — kept so we can revert to them at any time — are:

- **Default headings** (clean neutral, soft rounded, dense dashboard, dark-first): `system-ui, -apple-system, "Segoe UI", sans-serif`
- **Editorial headings** (warm editorial): `Georgia, "Iowan Old Style", "Times New Roman", serif`
- **Metadata / field keys**: `ui-monospace, SFMono-Regular, Menlo, monospace`

**Decision:** **Plus Jakarta Sans** for bold headings, with `system-ui` kept for inputs, labels, and buttons (evaluated against Inter, Figtree, Fraunces, Newsreader, Space Grotesk, and IBM Plex Sans in `.dev/style-explorations.html`). Its WOFF2 is self-hosted at `app/public/fonts/plus-jakarta-sans.woff2` (served at `/fonts/...` via `publicDir: 'app/public'` in `wxt.config.ts`) and declared in `app/view/styles/tokens.css` — no CDN (extension CSP and local-first posture). The baseline stacks above remain the revert option.

### Style & font switching

All five style directions are kept in `tokens.css` as `body[data-theme='...']` token blocks (`neutral` default, `editorial`, `friendly`, `dashboard`, `dark`). All seven candidate heading fonts plus the two baselines are kept as `body[data-heading-font='...']` overrides. `ThemeSwitcher` lives in the **Settings** screen (top-nav page) so the top bar stays focused on navigation; it lets the user swap both at runtime (no persistence yet). Once a single direction is chosen it becomes the default with the others removed. All candidate WOFF2 files are self-hosted under `app/public/fonts/`.

### Shell skeleton (pre-logic)

- Top nav: **Personal Info** (Profile screen) and **Settings**.
- The Profile screen is a single scrollable page containing all eleven G1-001 groups in order. A collapsible **Jump to** overlay panel pinned to the right edge of the screen anchors to each section without shifting the content column, toggled from a three-line menu button at the far right of the top nav; one sticky bottom bar holds the unsaved-status pill and the single **Save** button (no per-section save/discard).
- Each group/card has a **Clear section** action. Single-card groups show one merged heading with the action beside it; multi-card groups keep specific card titles. Repeated records (work, education, languages, projects, certifications, authorization entries, security clearance entries, relations, obligations) render via `RecordPanel`: a transparent, bordered per-record panel with roomy internal padding whose header carries the attached **Delete record**; the collection has a single **+ Add** button below the records. Dates use `DateField` (native `<input type="date">`).
- Each group is a component under `app/view/ui/sections/` built from shared primitives (`SectionCard`, `FormField`, `DateField`, `FormGrid`, `CheckboxField`, `MultiSelectChips`, `RecordPanel`, `Button`, `DocumentRow`, `AddDocumentDialog`). Cards carry no technical metadata labels; only meaningful notes remain. Textareas auto-grow (`field-sizing: content`) and are not manually resizable. Country fields use native `<datalist>` autocomplete from a local list.
- Documents are listed via `DocumentRow`, with an **Add document** dialog for type, PDF upload, name, and a default marker available only for resumes. Skills are a single comma-separated text field. Sensitive disclosures are separate cards (voluntary self-ID with dropdown choices; repeated relations with relation/name/organization/capacity; repeated non-compete/non-solicit/confidentiality obligations; criminal history). Security clearances live under Authorization as a repeated list of country + clearance level.
- Static skeleton only — no persistence or save behavior yet (the authorization status select toggles the sponsorship questions locally, and the document add/delete/default controls use local state as a UI demonstration). Per-field auto-fill opt-in checkboxes and the placeholder sensitive-data warnings are deferred.

## Layout & responsiveness

**Responsive design** here means the UI adapts cleanly as the desktop browser window is resized — fluid layout first, media queries for structural changes. Mobile breakpoints are deliberately not designed for.

- `base.css` sets `box-sizing: border-box` globally and uses `rem` for type/spacing so browser font-size preferences are respected.
- Prefer fluid `flex`/`grid` with `minmax()` and `clamp()` for gutters, column widths, and font sizes over fixed pixel widths.
- The full-screen tab uses a centered content column (`max-width: ~1100px`, fluid side gutters) and a sensible `min-width` (~900px); narrower windows scroll horizontally rather than collapsing into a mobile layout.
- Use a small number of width media queries for layout structure, e.g. `@media (max-width: 1100px)` to collapse a two-column profile form into one column and tighten padding. The toolbar popup is a fixed, small width (~350–400px) that the user cannot resize, so it uses its own compact single-column layout.
- Long sections and review tables scroll within their containers or the page; never rely on window-level fixed heights that clip content when resized.

## Tokens, theming & accessibility

- Define semantic custom properties in `:root` (`--color-surface`, `--color-text`, `--color-border`, `--color-accent`, `--space-*`, `--radius-*`, `--font-*`) and reference tokens in component styles rather than raw values.
- Dark mode via `@media (prefers-color-scheme: dark)` overriding tokens; no theme switcher UI in this scope. Respect `@media (prefers-reduced-motion: reduce)` and `@media (prefers-contrast: more)`.
- Semantic HTML, visible `:focus-visible` outlines, sufficient contrast, and labels/errors associated with their inputs (`aria-describedby`, `aria-invalid`). Every section's **Saved** / **Unsaved changes** state and per-field validation feedback must be communicated visually and to assistive tech.
- Sensitive values (profile data, answers, filenames, API keys) must never be placed in logs, error reports, or diagnostic attributes — consistent with the redaction rules in [architecture.md](../architecture.md#tooling--ci) and the sensitive-field rules in [G1-001](../../stories/G1-001-profile-management.md).

## Conventions

- One CSS Module per component (`ProfileSection.tsx` + `ProfileSection.module.css`); camelCase class names accessed as `styles.sectionHeader`.
- Keep global selectors in `base.css` only. Pass dynamic values (e.g. column count) via CSS custom properties on the element, not inline style objects for static styling.
- Components consume `IApplicationView` contracts and message/state mapping from `app/view/interface/` and `app/view/state/`; they never import store internals, encryption, or browser messaging directly.
- UI tests use `@testing-library/react`, covering grouped sections, validation/unsaved state, and document add/delete (see G1-001 acceptance criteria).

## Deferred

- Full user settings UI/options and a dark-mode toggle (Later).
- Any component-library adoption — revisit only if accessible primitive needs justify it.
