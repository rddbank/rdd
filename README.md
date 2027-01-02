# Red Diamond

Red Diamond monorepo: payment backend, admin dashboard and payer-facing pay app.

## Structure

```
apps/
  backend/    # Elixir/Phoenix API + PostgreSQL (payments, wallets, ton_proof auth)
  web/        # Next.js 16 admin dashboard (React 19, Tailwind v4, shadcn/ui)
  pay/        # Vite + React 19 payment dapp (Telegram Mini App, TON)
```

## Quick start

```bash
npm install          # web dependencies (npm workspaces)

npm run dev          # dashboard: backend selection (local / prod / mock)
npm run dev:local    # dashboard + local backend :4000
npm run dev:mock     # dashboard on mock data
npm run pay:dev      # payment dapp (:3000)
npm run pay:build    # dapp build

npm run backend:setup   # mix deps.get && mix ecto.setup (once)
npm run backend:dev     # Phoenix server :4000

npm run lint         # biome check (apps/web)
npm run build        # production dashboard build

# Backend tests (requires a test database, see apps/backend/README.md)
cd apps/backend && mix test
```

Working in `apps/backend` is a regular Mix project: `cd apps/backend && mix phx.server`.

## Environment

See `.env.example` (Docker/production) and `apps/backend/.env.example` (local
backend). Security-relevant variables:

- `TON_PROOF_ENABLED` — wallet signature verification. **Must stay `true` in
  production**; the backend refuses to boot with `false` there.
- `TON_PROOF_DOMAIN` — expected ton_proof domain; defaults to the host of
  `DOMAIN`. Also editable at runtime in the admin dashboard
  (Settings → Platform), together with `DOMAIN`-derived links and `PAY_URL`.
- `PAY_URL` — payer-facing pay app origin (defaults to `<DOMAIN>/pay`).
- `CORS_ORIGINS` — comma-separated allowed origins for credentialed CORS;
  empty reflects the request `Origin` (session cookie is `SameSite=Lax`).
- `SESSION_COOKIE_SAMESITE` — `Lax` (default) or `None` for cross-site
  dashboard/API deployments (requires HTTPS).

## Production (Docker Compose)

### One-command install (macOS / Linux)

```bash
curl -fsSL https://raw.githubusercontent.com/rddbank/rdd/main/install.sh | sh
```

The script installs Docker if missing, clones the repo to `~/red-diamond`,
generates `.env` (secrets are created automatically; you will be asked for
`DOMAIN` and `TON_API_KEY`), and runs `docker compose up -d --build`.

Non-interactive overrides:

```bash
DOMAIN=pay.example.com TON_API_KEY=... \
  INSTALL_DIR=/opt/red-diamond sh install.sh
```

Requirements: ports 80/443 open and DNS for `DOMAIN` pointing at the machine —
Caddy obtains a TLS certificate automatically. On Linux the script uses sudo
when needed; afterwards `sudo usermod -aG docker $USER` avoids sudo for compose.

### Manual

The whole app + PostgreSQL is started from the repository root:

```bash
cp .env.example .env   # fill in DOMAIN, POSTGRES_PASSWORD, SECRET_KEY_BASE, TON_API_KEY
docker compose up -d --build
```

- `Caddy` terminates TLS on 80/443 (`DOMAIN` — hostname without scheme, automatic Let's Encrypt certificate).
- `postgres` — database; `postgres-backup` — daily `pg_dump` into the `backups` volume (schedule and retention configured via `BACKUP_*`).
- `backend-migrate` — one-shot container: `ecto.migrate` + seeds, then starts `backend`.
- `web` — admin dashboard, `pay` — payment dapp (`/pay`).

The backend must only be reachable inside the network — Caddy faces outward. `NEXT_PUBLIC_*` frontend variables are baked in at build time, so changing `DOMAIN` requires `docker compose up -d --build`.

Manual dump: `docker compose exec postgres-backup /backup.sh` or `docker compose exec postgres pg_dump -U postgres blockchain > dump.sql`.

## Versioning

Releases follow Semantic Versioning and are tracked in `VERSION.json` (shown in
the dashboard under **Admin → Version**). See
[CONTRIBUTING.md](CONTRIBUTING.md#versioning-and-releases) for how to cut a
release with `npm run release`.

## Documentation

- `apps/web/AGENTS.md` — dashboard rules and conventions
- `apps/web/DESIGN.md` — design system (source of truth for UI)
- `apps/backend/README.md` — backend
- [CONTRIBUTING.md](CONTRIBUTING.md) — how to contribute

## Code style

- Elixir (`apps/backend`): [community Elixir Style Guide](https://github.com/christopheradams/elixir_style_guide), enforced with `mix format`.
- JavaScript/JSX: Biome (`npm run lint`, `npm run format`).

## License

Apache-2.0 — see [LICENSE](LICENSE).
