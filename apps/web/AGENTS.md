# AGENTS.md

Instructions for AI coding agents working in this repository.

> This app lives in a monorepo at `apps/web`. Run npm commands from the repo
> root (`npm run dev`, `npm run lint`, ...) or from this directory — both work.
> The backend is a sibling app at `apps/backend` (Elixir/Phoenix).

## Skills

- **ponytail** — lazy senior dev mode, use it on coding tasks in this repo: the smallest change that fully solves the task, one change per commit. Levels lite / full (default) / ultra, switch with `/ponytail lite|full|ultra`. Installed globally in `~/.agents/skills/ponytail`.
- **ui-skills-root** — routing layer for ui-skills.com: decide the category, then load only the skills that matter (`npx ui-skills list --category <topic>`, `npx ui-skills get <slug>`). Installed globally in `~/.agents/skills/ui-skills-root`. Start here for UI work.
- **design-system** — token layers, aliases, component specs, DTCG mapping. In `.agents/skills/design-system`.
- **interface-design** — dashboards and admin panels: hierarchy, density, states. In `.agents/skills/interface-design`.
- **make-interfaces-feel-better**, **oklch-skill** — Jakub Krehel: UI polish and OKLCH color/contrast. Global, `~/.agents/skills/…`.
- **emil-design-eng**, **apple-design**, **review-animations** — Emil Kowalski: motion, physical interaction, motion review. Global, `~/.agents/skills/…`.
- **impeccable** — Paul Bakaus: audit, critique, polish. Global, `~/.agents/skills/impeccable`.
- **web-design-guidelines** — Vercel: UI, UX and accessibility review. Global, `~/.agents/skills/web-design-guidelines`.
- **tailwind-design-system**, **shadcn**, **vercel-react-best-practices** — implementation references. Global, `~/.agents/skills/…`.
- **morphing-icons** — icon sets where any icon morphs into any other. Use it when icons should transform rather than swap (menu→close, play→pause).

## Rules come from skills

Every design rule must name its source skill and the skill that validates it. If a rule has no source, remove it or turn it into a skill. Validation is run by the named skill, not by a generic checklist.

| Area | Source skill | Validation |
|---|---|---|
| Tokens, layers, aliases, DTCG mapping | `design-system`, `tailwind-design-system` | `design-system`: `designmd lint DESIGN.md`, `validate-tokens.cjs --dir src/` |
| Color, OKLCH, contrast, themes | `oklch-skill` | `oklch-skill`: contrast and gamut in both themes |
| Layout, spacing, hierarchy, 48rem | `interface-design` | `interface-design` review at 48rem; `web-design-guidelines` |
| Typography, truncation, numbers | `make-interfaces-feel-better` | `make-interfaces-feel-better` / `web-design-guidelines` |
| Components, states, polish | `make-interfaces-feel-better`, `impeccable` | `impeccable` audit / critique |
| Accessibility, keyboard, focus, forms | `web-design-guidelines` | `web-design-guidelines` |
| Motion, easing, reduced motion | `emil-design-eng`, `apple-design` | `review-animations` |
| React / Next performance | `vercel-react-best-practices` | `vercel-react-best-practices` review |
| Code quality, regressions | `ponytail` | `ponytail-review` |

Before UI work: route with `ui-skills-root`. After the change: run the validation skill for the touched area and `npm.cmd run lint`.

## Project

Red Diamond Pay admin dashboard.

- Next.js 16 (App Router), React 19, JavaScript/JSX (no TypeScript).
- Tailwind CSS v4 (no `tailwind.config`; tokens live in CSS).
- shadcn/ui, style `radix-nova`, base color `neutral`, CSS variables enabled, lucide icons.
- Radix UI (`radix-ui` package), `next-themes`, `@tonconnect/ui-react`, Recharts, Phoenix.
- Package manager: npm (`package-lock.json`).
- Path alias: `@/*` → repository root (`jsconfig.json`).
- Design source of truth: `DESIGN.md`. Read it before any UI change.

## Commands

```bash
npm run dev        # choose backend interactively
npm run dev:local  # local backend on :4000
npm run dev:prod   # production backend
npm run dev:mock   # mock data, no backend
npm run build
npm run lint       # biome check
npm run format     # biome format --write
```

Windows / PowerShell:

- Script execution is disabled for `npm.ps1` / `npx.ps1`; use `npm.cmd` and `npx.cmd` (for example `C:\Program Files\nodejs\npx.cmd`).
- Do not chain commands with `&&`; run them as separate commands.
- Dev server: `http://localhost:3000/`.

## Structure

- `src/app/layout.js` — providers, auth guard, sidebar shell, header/content/footer.
- `src/app/globals.css` — Tailwind v4 entry, shadcn tokens, base layer.
- `src/app/<route>/page.js` — pages: `balance`, `statistic`, `products`, `services`, `fundraising`, `donations`, `forms`, `auth`.
- `components/ui/` — shadcn/Radix primitives.
- `components/app-sidebar.js` — logo, nav, wallet footer, account dropdown.
- `components/ProjectsProvider.jsx`, `components/dev-mesurer.jsx`.
- `src/hooks/` — `payments`, `products`, `services`, `use-mobile`, `useAppWallet`, `useProjects`, `useTranslations`.
- `src/lib/mock/` — mock mode (`MOCKS_ENABLED`, `MockProvider`).
- `src/locales/` — translations.
- `public/` — logos and static assets.

## Code conventions

- Write `.jsx` / `.js`, never `.tsx` / `.ts`. Match the style of the file you touch.
- Biome: 2-space indent, double quotes, organized imports. Run `npm.cmd run lint` before finishing.
- Use `cn()` from `@/lib/utils` to merge classes.
- Use semantic and component tokens (`bg-background`, `bg-card`, `bg-popover`, `text-muted-foreground`, `border-border`, `bg-sidebar-accent`, `bg-wallet-avatar`) instead of raw colors. Raw values live only in the seed block of `src/app/globals.css`; `neutral-*`, `red-*` and other seed tokens never appear in JSX.
- Keep shadcn `data-slot` attributes intact; styling and tests rely on them.
- Prefer styling at the usage site (`className`) over editing `components/ui/*`. Edit a primitive only when the whole system should change.
- Icons: lucide-react, default `size-4` (16px); inherit size inside buttons/menu items.
- Add `"use client"` only when hooks or browser APIs are needed.
- Do not add dependencies without need. `react-resizable-panels` is the expected dependency for the shadcn Resizable component.
- Mock data and `DevMesurer` are development-only. Never make them required for production behavior.

## UI rules

- `DESIGN.md` is the source of truth for tokens, surfaces, typography, radii, components and table patterns. Read it before layout, typography or animation work. Keep visual values there, not here.
- The dashboard shell is settled: surfaces, sidebar layout and radii change only on an explicit request.
- Sidebar contains only the logo header, nav tabs, and the wallet footer; it is resizable via the shadcn Resizable between the sidebar and the main block.
- Themes: Light / Dark / System only.
- Verify both themes, the collapsed sidebar, and the 768px breakpoint.

## Verification

1. Inspect the current component and computed styles before changing.
2. Make the smallest change that fully solves the task (ponytail).
3. Run `npm.cmd run lint` (Biome).
4. Check the browser at `http://localhost:3000/`: console errors, dark/light theme, collapsed sidebar, mobile.
5. Update `DESIGN.md` whenever the user states a design rule or visual decision.

## Git and change discipline

- The working tree may contain unrelated uncommitted work. Do not revert or overwrite it.
- When asked to commit: one logical change per commit, clear message.
- Do not commit, push, or open a PR unless asked.
- No AI attribution or tool promotion anywhere in the repo or commits: no "Generated with …" lines, no co-author trailers, no branding in code, docs, comments or output.
- Never use destructive git commands without explicit confirmation.

## Known quirks

- `components.json` points `tailwind.css` to `src/styles/globals.css`, but the real file is `src/app/globals.css`. Do not create `src/styles`; edit the real file.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
