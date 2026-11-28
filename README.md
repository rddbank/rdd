# pay-platform

Red Diamond Pay monorepo: admin dashboard and backend.

## Structure

```
apps/
  web/        # Next.js 16 admin dashboard (React 19, Tailwind v4, shadcn/ui)
  pay/        # Next.js 14 payment dapp (Telegram Mini App, TON)
  backend/    # Elixir/Phoenix API (Pay backend)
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
```

Working in `apps/backend` is a regular Mix project: `cd apps/backend && mix phx.server`.

## Production (Docker Compose)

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

## Documentation

- `apps/web/AGENTS.md` — dashboard rules and conventions
- `apps/web/DESIGN.md` — design system (source of truth for UI)
- `apps/backend/README.md` — backend
