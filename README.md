# AutoApply

An application that fills in the user's information on job applications, so applying takes less repetitive typing.

**Status:** Implementation in progress with `G1-001` (profile management). Local unpacked development only — no official release.

## First-time setup (Docker sandbox)

The dev environment runs [OpenCode](https://opencode.ai/) in Docker with only this repository mounted at `/workspace`, so commands the agent runs can't reach anything else on your machine.

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) (with Compose v2) and get an OpenCode API key.
2. Save the key as a Windows user environment variable (outside this repo, so it's never committed or mounted into the container):

   ```powershell
   [Environment]::SetEnvironmentVariable('OPENCODE_API_KEY', 'oc_sk_...', 'User')
   ```

   Open a **new** terminal window — or restart Windows Terminal / your IDE once, since already-running processes don't inherit the change. Check with `[bool]$env:OPENCODE_API_KEY` (`True`); remove it later by passing `$null` instead of the key. For a single session only, `$env:OPENCODE_API_KEY = "oc_sk_..."` works too (or put that line in `$PROFILE`).

   Without a key, OpenCode's free models still work; you can also sign in ad hoc with `/connect` inside the container (that login disappears when the container exits).

3. Build and start the sandbox:

   ```powershell
   docker compose run --rm --build dev
   ```

   This installs Node 22, `git`, and the OpenCode CLI in the image, then opens the OpenCode TUI in `/workspace`. The first build downloads the image and CLI; after that, drop `--build` (`docker compose run --rm dev`). No local Node install is needed. `run` gives the TUI an interactive terminal and removes the container cleanly on exit (`up` is for background services and may not render the TUI).

Optional — run OpenCode as a server instead of a TUI:

```powershell
docker compose run --rm -p 4096:4096 dev serve --hostname 0.0.0.0 --port 4096
# then in another shell:
opencode --server http://127.0.0.1:4096
```

Notes:

- `opencode.jsonc` hard-denies installing undeclared packages (`npm install <pkg>`, `npx`, `npm exec`); `npm ci`, bare `npm install`, and `npm run *` work.
- Only AutoApply is mounted. Anything written outside it disappears when the container is removed, so local logs and fixtures meant for the agent belong inside this directory (e.g. gitignored `.dev/`).
- `node_modules` lives in a Docker named volume (on the container's Linux filesystem, avoiding slow Windows bind-mount I/O). On the first run with this volume, run `npm ci` once in `/workspace` to populate it; `run --rm` keeps the volume, while `docker compose down -v` deletes it.

## Local development (without Docker)

If you'd rather work directly on your machine, Docker is optional:

1. Install [Node.js 22+](https://nodejs.org/) (npm is included) and `git`.
2. In this repo's root, install the locked dependencies and start WXT:

   ```powershell
   npm ci
   npm run dev
   ```

   Use `npm install` instead of `npm ci` after changing `package.json`, so `package-lock.json` stays in sync for both Docker and local setups.

3. Load the unpacked extension in Microsoft Edge (or Chromium): open `edge://extensions` (or `chrome://extensions`), enable **Developer mode**, click **Load unpacked**, and select `.output/edge-mv3` by default (or `.output/chrome-mv3` when built with `-b chrome`). WXT rebuilds on save; click **Reload** on the extensions page to pick up changes.

Other scripts: `npm run build` produces a production MV3 build in `.output/edge-mv3` (Edge is the default target; pass `-b chrome` or `-b firefox` for another browser), `npm run typecheck` runs `wxt prepare && tsc --noEmit`, and `npm run lint` / `npm run format` cover the `app/` source directory and root config files. If you also want the OpenCode agent locally, install `@opencode/cli` separately with `npm install -g @opencode/cli@2.7.0`; the `opencode.jsonc` package policy applies to the agent, not to npm commands you run yourself. `node_modules/`, `.wxt/`, and `.output/` are gitignored.

## License & disclaimer

[PolyForm Noncommercial License 1.0.0](LICENSE) — personal and other noncommercial use only; commercial use is not permitted under the public license, but a separate commercial license can be granted by the author. The software is provided "as is", without any warranty or liability. You remain responsible for reviewing every application before submission.

## Documentation

- [Agent guide](AGENTS.md) — start-here read order, working loop, and hard rules for picking up work
- [Mission & core goals](docs/mission.md) — why this exists, what we're aiming for, and deliberate boundaries
- [Roadmap](docs/roadmap.md) — Now / Next / Later
- [G1 — Apply to jobs with minimal user intervention](docs/goals/G1.md) — user journey, requirements, and derived stories
- [Stories](docs/stories/README.md) — naming convention and story template
- [Architecture](docs/engineering/architecture.md) — system overview and component map
- [Workflow & conventions](docs/workflow.md) — repo layout, how we track changes, and how to add a story
