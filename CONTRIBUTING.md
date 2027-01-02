# Contributing

Thanks for your interest in Red Diamond Pay. This document covers how to set up
the project, the conventions we enforce, and the checks a change must pass
before it is merged.

## Repository layout

```
apps/
  backend/    # Elixir/Phoenix API + PostgreSQL (payments, wallets, ton_proof auth)
  web/        # Next.js 16 admin dashboard (React 19, Tailwind v4, shadcn/ui)
  pay/        # Vite + React 19 payment dapp (Telegram Mini App, TON)
docs/         # Docusaurus documentation site
e2e/          # Playwright end-to-end tests
```

## Prerequisites

- Node.js + npm (workspaces: `apps/web`, `apps/pay`)
- Elixir ~> 1.14 and OTP 26 for `apps/backend`
- PostgreSQL 16 for the backend (or Docker Compose, see the root README)
- Docker + Docker Compose for the full production-like stack

## Getting started

```bash
npm install                  # JS dependencies (npm workspaces)
npm run backend:setup        # mix deps.get && mix ecto.setup (once)
npm run dev:local            # dashboard + local backend on :4000
npm run pay:dev              # payment dapp on :3000
```

Copy `apps/backend/.env.example` to `apps/backend/.env` and adjust local
settings. See the root README "Environment" section for the security-relevant
variables — `TON_PROOF_ENABLED` must stay `true` in production.

## Code style

### Elixir (`apps/backend`)

All Elixir code follows the
[community Elixir Style Guide](https://github.com/christopheradams/elixir_style_guide).
Key rules we enforce:

- `mix format` is the source of truth for formatting — run it on every change.
- Every module has `@moduledoc` (a heredoc, or `@moduledoc false` when the
  module is intentionally undocumented), placed immediately after `defmodule`
  and followed by a blank line.
- Public functions get `@doc`/`@spec`; directives are ordered
  `@moduledoc` → `@behaviour` → `use` → `import` → `require` → `alias` →
  attributes → `defstruct` → types → `def`/`defp`, each group alphabetically
  sorted and separated by a blank line.
- Boolean-returning functions end in `?`; guard-safe checks use the `is_`
  prefix; avoid the `def name` / `defp do_name` pattern.
- No `unless`/`else` — rewrite with the positive `if` branch first.
- Exception messages are lowercase without trailing punctuation.

### JavaScript / JSX (`apps/web`, `apps/pay`)

- Biome is the formatter and linter: `npm run lint`, `npm run format`.
- `apps/web`: see `apps/web/AGENTS.md` and `apps/web/DESIGN.md` — they are the
  source of truth for dashboard conventions and the design system.

## Checks before submitting

Run the checks for every app you touched:

```bash
# Backend (apps/backend)
cd apps/backend
mix format --check-formatted
mix compile --warnings-as-errors
mix test

# Dashboard (apps/web)
npm run lint
npm run build

# Pay app (apps/pay)
npm run lint --workspace=pay
npm run pay:build
```

Backend tests need a reachable test database; `mix test` creates and migrates
it automatically (`ecto.create --quiet`, `ecto.migrate --quiet`).

E2E tests live in `e2e/` (Playwright) and require the stack running — see
`.env.e2e` and the CI workflow `.github/workflows/ci.yml`.

## Versioning and releases

The repository is versioned with [Semantic Versioning](https://semver.org/).
`VERSION.json` at the root is the single source of truth: it holds `current`
and the release history shown in the dashboard (**Admin → Version**). The same
version is compiled into the Phoenix backend (`apps/backend/mix.exs`) and
mirrored into every `package.json`, `package-lock.json`, `CHANGELOG.md` (which
is generated from `VERSION.json`) and the git tag `v<version>`.

To publish a release:

```bash
npm run release -- patch --notes "Fixed login redirect\nAdded export button"
# or: node scripts/release.mjs minor --notes-file notes.md --no-tag --dry-run
```

The script refuses a dirty working tree, so commit your changes first. It
updates the files above, commits `release: <version>` and creates the
annotated tag. Each release also records a `url` pointing at its GitHub
Release page (derived from the `origin` remote). Pushing the tag triggers the
`Release` workflow, which publishes the GitHub Release with notes taken from
the matching `CHANGELOG.md` section:

```bash
git push && git push --tags
```

Changelog bullets are grouped under `Added`, `Changed`, `Fixed`, `Removed` and
`Security` in `CHANGELOG.md`; prefix a bullet with `fixed:`, `changed:`,
`removed:` or `security:` to file it under that group, otherwise it is `Added`.

Runtime endpoints: `GET /api/health` returns `version`, and
`GET /api/admin/settings/versions` (requires the `settings:read` permission)
returns the current version plus the release history.

## Pull requests

- Keep changes focused; one logical change per PR.
- Describe what changed and why, and list the checks you ran.
- Do not commit secrets, `.env` files, or credentials — see `.env.example`
  for the required variables.
- Never weaken payment security: amounts and currencies are validated
  server-side, and TON `ton_proof` signature verification must remain enabled
  in production.
- Mock/demo data (`apps/web/src/lib/mock/`, `MOCKS_ENABLED`) is development-only
  and must never gate production behavior.

## Reporting issues

Open an issue with steps to reproduce, expected vs. actual behavior, and the
environment (OS, Elixir/OTP or Node versions, browser for UI bugs).
