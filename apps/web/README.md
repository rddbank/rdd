# Red Diamond Pay Admin

Merchant dashboard for Red Diamond Pay. A merchant connects a TON wallet, selects
a project and manages payments, products, services and donation campaigns.

## Stack

- Next.js 16 (App Router), React 19, JavaScript/JSX
- Tailwind CSS v4, shadcn/ui (radix-nova, neutral), lucide-react
- TonConnect, Recharts

## Getting started

```bash
npm install
npm run dev        # choose a data source interactively
```

Other scripts:

```bash
npm run dev:local  # local backend on :4000
npm run dev:prod   # production backend
npm run dev:mock   # in-memory mock data, no backend
npm run build
npm run lint       # biome check
npm run format     # biome format --write
```

On Windows/PowerShell use `npm.cmd` and `npx.cmd`; do not chain commands with
`&&`. The dev server runs at http://localhost:3000.

## Environment

The data-source selector sets these values for the dev server:

| Variable | Purpose | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | API origin used by the browser | `http://localhost:4000` |
| `BACKEND_URL` | Server-side rewrite target | `http://localhost:4000/api` |
| `NEXT_PUBLIC_WS_URL` | Phoenix socket URL | `ws://localhost:4000/socket/websocket?vsn=2.0.0` |
| `NEXT_PUBLIC_PAY_URL` | Public payment page base | `https://my.rddbank.com/pay` |
| `NEXT_PUBLIC_USE_MOCKS` | `1` enables mock data, `0` disables it | `1` |

Mock mode is enabled automatically in development unless
`NEXT_PUBLIC_USE_MOCKS=0`.

Mock mode includes a simulated live feed: new transactions appear in the
payments table every second. A dev FPS counter is shown bottom-right, next to
the dev measurer.

For a production build, `NEXT_PUBLIC_*` values must be present at build time;
`BACKEND_URL` is read at runtime.

## Documentation

- `PRD.md` — product requirements: problem, users, goals, user stories, requirements, risks
- `TECH_SPEC.md` — data model, wallet auth, permissions, API, search, CSV, webhooks
- `DESIGN.md` — visual source of truth: tokens, components, patterns
- `ROADMAP.md` — priorities, statuses and release criteria
- `AGENTS.md` — contributor and AI agent conventions

## Structure

- `src/app/layout.js` — providers, auth guard, sidebar shell
- `src/app/<route>/page.js` — pages
- `components/ui/` — shadcn/Radix primitives
- `src/hooks/` — data hooks per resource
- `src/lib/mock/` — development-only mock API
- `src/locales/` — translations
- `PRD.md`, `TECH_SPEC.md`, `ROADMAP.md`, `DESIGN.md`, `AGENTS.md` — project documentation
