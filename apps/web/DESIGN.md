---

version: "alpha"
name: Red Diamond
description: Design system contract for the admin panel. One semantics, values per brand and channel.
colors:
  # Seed (primitives): raw values live only here. Neutral = cool gray, Linear-like blue cast.
  white: "oklch(1 0 0)"
  neutral-50: "oklch(0.9851 0.0025 286)"
  neutral-100: "oklch(0.9612 0.0025 286)"
  neutral-200: "oklch(0.9158 0.0025 286)"
  neutral-300: "oklch(0.8421 0.0025 286)"
  neutral-400: "oklch(0.6606 0.0029 286.32)"
  neutral-500: "oklch(0.5278 0.0027 286)"
  neutral-600: "oklch(0.4091 0.0026 286)"
  neutral-700: "oklch(0.325 0.0025 286)"
  neutral-800: "oklch(0.2686 0.0024 286)"
  neutral-900: "oklch(0.2264 0.0023 286)"
  neutral-925: "oklch(0.173 0.0023 286)"
  neutral-950: "oklch(0.1403 0.0022 286.11)"
  black-10: "oklch(0 0 0 / 10%)"
  white-10: "oklch(1 0 0 / 10%)"
  white-15: "oklch(1 0 0 / 15%)"
  red-300: "oklch(0.8 0.14 22)"
  red-500: "oklch(0.6538 0.2325 22.93)"
  red-600: "oklch(0.55 0.2 25)"
  green-300: "oklch(0.88 0.14 162)"
  green-400: "oklch(0.78 0.16 162)"
  green-500: "oklch(0.7 0.16 162.48)"
  green-600: "oklch(0.5 0.12 163)"
  amber-300: "oklch(0.9 0.13 82)"
  amber-400: "oklch(0.82 0.16 82)"
  amber-500: "oklch(0.78 0.16 72)"
  amber-600: "oklch(0.53 0.13 68)"
  blue-300: "oklch(0.82 0.1 256)"
  blue-400: "oklch(0.72 0.14 256)"
  blue-500: "oklch(0.62 0.18 258)"
  blue-600: "oklch(0.5 0.16 258)"
  blue-700: "oklch(0.488 0.243 264.376)"
  chart-amber: "oklch(0.769 0.188 70.08)"
  chart-coral: "oklch(0.645 0.246 16.439)"
  chart-cyan: "oklch(0.6 0.118 184.704)"
  chart-magenta: "oklch(0.627 0.265 303.9)"
  chart-orange: "oklch(0.646 0.222 41.116)"
  chart-steel: "oklch(0.398 0.07 227.392)"
  chart-teal: "oklch(0.696 0.17 162.48)"
  chart-yellow: "oklch(0.828 0.189 84.429)"

  # Semantic: un-suffixed = dark theme (base), *-light = light theme.
  background: "{colors.neutral-950}"
  background-light: "{colors.neutral-100}"
  foreground: "{colors.neutral-50}"
  foreground-light: "{colors.neutral-950}"
  card: "{colors.neutral-900}"
  card-light: "{colors.white}"
  card-foreground: "{colors.neutral-50}"
  card-foreground-light: "{colors.neutral-950}"
  popover: "{colors.neutral-900}"
  popover-light: "{colors.white}"
  popover-foreground: "{colors.neutral-50}"
  popover-foreground-light: "{colors.neutral-950}"
  primary: "{colors.neutral-200}"
  primary-light: "{colors.neutral-900}"
  primary-foreground: "{colors.neutral-900}"
  primary-foreground-light: "{colors.neutral-50}"
  secondary: "{colors.neutral-800}"
  secondary-light: "{colors.neutral-200}"
  secondary-foreground: "{colors.neutral-50}"
  secondary-foreground-light: "{colors.neutral-900}"
  muted: "{colors.neutral-800}"
  muted-light: "{colors.neutral-200}"
  muted-foreground: "{colors.neutral-400}"
  muted-foreground-light: "{colors.neutral-500}"
  accent: "{colors.neutral-800}"
  accent-light: "{colors.neutral-200}"
  accent-foreground: "{colors.neutral-50}"
  accent-foreground-light: "{colors.neutral-900}"
  destructive: "{colors.red-300}"
  destructive-light: "{colors.red-600}"
  success: "{colors.green-400}"
  success-light: "{colors.green-500}"
  success-foreground: "{colors.green-300}"
  success-foreground-light: "{colors.green-600}"
  warning: "{colors.amber-400}"
  warning-light: "{colors.amber-500}"
  warning-foreground: "{colors.amber-300}"
  warning-foreground-light: "{colors.amber-600}"
  info: "{colors.blue-400}"
  info-light: "{colors.blue-500}"
  info-foreground: "{colors.blue-300}"
  info-foreground-light: "{colors.blue-600}"
  border: "{colors.neutral-800}"
  border-light: "{colors.neutral-200}"
  input: "{colors.white-15}"
  input-light: "{colors.neutral-200}"
  ring: "{colors.neutral-500}"
  ring-light: "{colors.neutral-400}"
  overlay: "{colors.black-10}"
  chart-1: "{colors.blue-700}"
  chart-1-light: "{colors.chart-orange}"
  chart-2: "{colors.chart-teal}"
  chart-2-light: "{colors.chart-cyan}"
  chart-3: "{colors.chart-amber}"
  chart-3-light: "{colors.chart-steel}"
  chart-4: "{colors.chart-magenta}"
  chart-4-light: "{colors.chart-yellow}"
  chart-5: "{colors.chart-coral}"
  chart-5-light: "{colors.chart-amber}"
  surface-inverted: "{colors.neutral-50}"
  surface-inverted-light: "{colors.neutral-900}"
  surface-inverted-foreground: "{colors.neutral-950}"
  surface-inverted-foreground-light: "{colors.neutral-50}"
  surface-inverted-header-hover: "{colors.neutral-700}"
  surface-inverted-header-hover-light: "{colors.neutral-700}"
  surface-header-hover: "{colors.neutral-700}"
  surface-header-hover-light: "{colors.neutral-200}"
  sidebar: "{colors.neutral-900}"
  sidebar-light: "{colors.neutral-100}"
  sidebar-foreground: "{colors.neutral-50}"
  sidebar-foreground-light: "{colors.neutral-950}"
  sidebar-primary: "{colors.blue-700}"
  sidebar-primary-light: "{colors.neutral-900}"
  sidebar-primary-foreground: "{colors.neutral-50}"
  sidebar-primary-foreground-light: "{colors.neutral-50}"
  sidebar-accent: "{colors.neutral-800}"
  sidebar-accent-light: "{colors.neutral-200}"
  sidebar-accent-foreground: "{colors.neutral-50}"
  sidebar-accent-foreground-light: "{colors.neutral-900}"
  sidebar-border: "{colors.white-10}"
  sidebar-border-light: "{colors.neutral-200}"
  sidebar-ring: "{colors.neutral-500}"
  sidebar-ring-light: "{colors.neutral-400}"
  wallet-avatar: "{colors.red-500}"
  wallet-avatar-foreground: "{colors.white}"
typography:
  page-title:
    fontFamily: Geist Sans
    fontSize: 0.875rem
    fontWeight: 500
    lineHeight: 1.25rem
  body:
    fontFamily: Geist Sans
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.25rem
  body-strong:
    fontFamily: Geist Sans
    fontSize: 0.875rem
    fontWeight: 500
    lineHeight: 1.25rem
  card-title:
    fontFamily: Geist Sans
    fontSize: 1rem
    fontWeight: 500
    lineHeight: 1.375rem
  card-description:
    fontFamily: Geist Sans
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.25rem
  dialog-title:
    fontFamily: Geist Sans
    fontSize: 1rem
    fontWeight: 500
    lineHeight: 1rem
  label:
    fontFamily: Geist Sans
    fontSize: 0.75rem
    fontWeight: 500
    lineHeight: 1rem
  meta:
    fontFamily: Geist Sans
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1rem
  table-head:
    fontFamily: Geist Sans
    fontSize: 0.875rem
    fontWeight: 500
    lineHeight: 1.25rem
  table-cell:
    fontFamily: Geist Sans
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.25rem
  data-mono:
    fontFamily: Geist Mono
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.25rem
    fontFeature: "tnum"
  data-mono-sm:
    fontFamily: Geist Mono
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1rem
    fontFeature: "tnum"
  micro:
    fontFamily: Geist Sans
    fontSize: 0.625rem
    fontWeight: 400
    lineHeight: 0.875rem
  badge:
    fontFamily: Geist Sans
    fontSize: 0.75rem
    fontWeight: 500
    lineHeight: 1rem
  tooltip:
    fontFamily: Geist Sans
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1rem
rounded:
  xxs: 0.125rem
  xs: 0.25rem
  sm: 0.375rem
  md: 0.5rem
  lg: 0.625rem
  xl: 0.75rem
  2xl: 0.875rem
  3xl: 1rem
  4xl: 1.25rem
  5xl: 1.5rem
  # full — "pill" sentinel, not a geometric size: CSS does not know the full keyword.
  full: 9999px
spacing:
  hairline: 0.125rem
  xs: 0.25rem
  sm: 0.375rem
  md: 0.5rem
  lg: 0.75rem
  xl: 1rem
  2xl: 1.5rem
  3xl: 2rem
  table-row: 2.8125rem
  table-row-compact: 2.3125rem
components:
  shell-header:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.3xl}"
    padding: 0.5rem
  shell-content:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.3xl}"
    padding: 0.5rem
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.2xl}"
    padding: 1rem
  project-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.xl}"
    padding: 0.125rem
  table-card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.3xl}"
  table-head-cell:
    textColor: "{colors.muted-foreground}"
    typography: "{typography.table-head}"
    height: 2.5rem
    padding: 0.25rem
  table-cell:
    textColor: "{colors.foreground}"
    typography: "{typography.table-cell}"
    padding: 0.75rem
  button-default:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.lg}"
    height: 2rem
    padding: 0.625rem
  button-outline:
    backgroundColor: "{colors.input}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.lg}"
    height: 2rem
    padding: 0.625rem
  button-ghost:
    textColor: "{colors.foreground}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.lg}"
    height: 2rem
    padding: 0.625rem
  input:
    backgroundColor: "{colors.input}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    height: 2rem
    padding: 0.625rem
  badge:
    textColor: "{colors.foreground}"
    typography: "{typography.badge}"
    rounded: "{rounded.sm}"
    height: 1.25rem
    padding: 0.4375rem
  badge-success:
    textColor: "{colors.success-foreground}"
    rounded: "{rounded.sm}"
  badge-warning:
    textColor: "{colors.warning-foreground}"
    rounded: "{rounded.sm}"
  badge-info:
    textColor: "{colors.info-foreground}"
    rounded: "{rounded.sm}"
  badge-destructive:
    textColor: "{colors.destructive}"
    rounded: "{rounded.sm}"
  tabs-list:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.lg}"
    height: 2rem
    padding: 0.125rem
  tab-active:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 1.75rem
    padding: 0.625rem
  overlay:
    backgroundColor: "{colors.overlay}"
  dialog:
    backgroundColor: "{colors.popover}"
    textColor: "{colors.popover-foreground}"
    rounded: "{rounded.2xl}"
    padding: 1rem
  dropdown:
    backgroundColor: "{colors.popover}"
    textColor: "{colors.popover-foreground}"
    rounded: "{rounded.lg}"
    padding: 0.25rem
  dropdown-item:
    textColor: "{colors.popover-foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 0.375rem
  account-dropdown:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.2xl}"
    padding: 0.25rem
    width: 15rem
  sidebar-item:
    textColor: "{colors.sidebar-foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: 2rem
    padding: 0.5rem
  sidebar-item-active:
    backgroundColor: "{colors.sidebar-accent}"
    textColor: "{colors.sidebar-accent-foreground}"
  wallet-avatar:
    backgroundColor: "{colors.wallet-avatar}"
    textColor: "{colors.wallet-avatar-foreground}"
    rounded: "{rounded.md}"
    size: 2rem
  tooltip:
    backgroundColor: "{colors.foreground}"
    textColor: "{colors.background}"
    typography: "{typography.tooltip}"
    rounded: "{rounded.md}"
    padding: 0.375rem
---

# Red Diamond — Design System

Design system contract for agents and humans. The tokens above are normative. The prose below explains how to apply them and what is forbidden.

The runtime source of values is `src/app/globals.css` (`:root`, `.dark`, `@theme inline`). If values here and there diverge, `globals.css` is right; this file is updated in the same change. New user design directives are recorded in the log at the end of the file.

Validation: `npx.cmd -y -p "@google/design.md" designmd lint DESIGN.md`. Expected `0 errors`. The `orphaned-tokens` warnings (seed and `*-light` are not bound to a component directly) and `contrast-ratio` on translucent fills (`--input`) and the `wallet-avatar` icon (3.57:1 — normal for non-text UI, minimum 3:1) are known false positives — do not "fix" them by adjusting values.

## Overview

Admin panel of a crypto payment service. Dark theme is the primary one, light is its inversion with the same surface relationships. Character: near-black surfaces, 1px borders, compact 2rem controls, dense tables, Geist Sans / Geist Mono.

Principles:

1. **Neutral interface, color only for meaning.** The shell is monochrome. Color encodes state (`success` / `warning` / `info` / `destructive`) and brand marks. Red is not the admin accent.
2. **Dense but calm.** 0.5rem grid, table row height 2.8125rem (compact — 2.3125rem), controls 1.5/1.75/2/2.25rem.
3. **One system, different surfaces.** Semantic token names are shared. Values are set by the brand or channel theme.
4. **Motion only to explain a change.** Highlight of a changed row for 700ms, hover/focus — instant. No decorative animations.
5. **Accessibility and money formatting are not negotiable.** Contrast, keyboard, `tabular-nums`, address masking — part of the contract.

Boundaries: this file describes the **desktop-web admin panel** (`md` and wider). Below `md` the app shows `MobileUnavailable` — this product has no mobile channel.

### Architecture: seed → semantics → theme

| Layer | Contents | Who changes it |
|---|---|---|
| **Seed** | primitives: `white`, `neutral-50…950` (cool gray with a blue tint, Linear-like), `white-10/15`, `black-10`, `red-*`, `green-*`, `amber-*`, `blue-*`, `chart-*`; raw values live only here | design system |
| **Semantics** | `background`, `card`, `primary`, `border`, `ring`, `success`, `sidebar-*`, `chart-*`; only references to seed | design system |
| **Brand / channel theme** | only values for these same names | brand / platform |
| **Components** | shadcn primitives and patterns; use semantics and component tokens (`wallet-avatar`) | design system |
| **Product** | composition, layout, business patterns | product team |

Rules:

- Product and components use **only semantic and component tokens**. Seed primitives never escape: no `bg-neutral-900`, no `text-red-500` in markup.
- Layers match in YAML and CSS: seed — the `:root` block before the `Semantic` comment; semantics — `:root` (light) and `.dark` (dark), only `var(--seed)`; component tokens — after semantics.
- A brand **does not copy semantics and does not invent its own names**. It overrides values: `[data-brand="payments"] { --primary: … }`.
- A new brand = a theme package with values, not a forked button and not `bg-payments-blue` in components.
- A new channel (mobile web, native app) = a separate theme + its own patterns. What stays shared: token names, accessibility, state meaning, money format, tone of text.
- For a native channel, shadcn code is not reused: tokens, specifications and icons are shared. DOM/Radix markup stays in web.

### DTCG: reference standard, not a required pipeline

DTCG (W3C Design Tokens Community Group, 2025.10 format) is a token exchange standard. It is built into the system as a **compatibility reference**: names, layers and references can be mapped one-to-one into DTCG when a consumer outside this repository appears. There is no JSON pipeline now: the runtime source is `globals.css`, the contract is this file.

| DTCG | Red Diamond |
|---|---|
| `$value` / `$type` | token value and type |
| `{colors.red-500}` | `var(--red-500)` |
| group | seed / semantic / component layer |
| set / mode | theme (`:root` / `.dark`), brand, channel |

When to move to DTCG JSON:

- a second product or brand with its own component styles;
- tokens are needed in Figma / Token Studio, a native app or another repository;
- token export, versioning or CI checks are needed.

Then DTCG JSON becomes the authoring source, CSS is generated, and `DESIGN.md` remains the human contract. Rules: do not maintain JSON and CSS manually in parallel; do not introduce a second naming scheme; aliases only downward through layers; identical names in all themes; `$type` is required.

While there are no triggers, DTCG is a shape check: if a token cannot be described in DTCG without losing meaning, it probably has no agreed-upon role.

### Multi-brand and multi-channel

One design system + platform implementations, not separate design systems for mobile and desktop.

| Changes between channels | Never changes |
|---|---|
| layout and navigation (sidebar → bottom tabs) | semantic token names |
| patterns (table → list, dialog → sheet) | meaning of `primary` / `destructive` / `success` / `failed` |
| density, control heights, radii | accessibility and keyboard |
| type scale, sometimes palette | money, date, address formats |
| platform icons, safe area | tone of text and error texts |

Prohibitions:

- Do not build a "second design system" for mobile. Build a channel theme and mobile patterns.
- Do not drag the desktop table into the mobile channel via `hidden md:table-cell`. For mobile, build a list or cards.

## Colors

The palette is a neutral ramp plus four semantic states. Brand red is not used as an accent in the admin: `primary` here is neutral (light gray in the dark theme, near-black in the light one).

The YAML has two levels. Seed tokens (`white`, `neutral-50…950`, `white-10/15`, `black-10`, `red-*`, `green-*`, `amber-*`, `blue-*`, `chart-*`) contain raw values — the only place where they are allowed. Semantic tokens (`background`, `card`, `border`, …) are only `{colors.<seed>}` references. The `-light` suffix is forced: the DESIGN.md format does not know themes, so the light theme is separate keys. In code the theme is switched by the `.dark` class, not by the token name.

The neutral ramp is cool gray: hue 286, chroma 0.0022–0.0029, i.e. the same barely noticeable blue tint as Linear. Steps are tied to the reference: `950` = `#09090A`, `925` = `#101010`, `900` = `#1C1C1C`, `800` = `#262626`, `700` = `#343434`, `600` = `#4A4A4A`, `500` = `#6B6B6B`, `400` = `#929294` (muted text), `300` = `#CBCBCB`, `200` = `#E3E3E3`, `100` = `#F2F2F2`, `50` = `#FAFAFA`. Plus `white` for light cards. No `-25`, `-150`, `-250`, `-750`.

### Surfaces (dark theme)

| Surface | Utility | Value |
|---|---|---|
| `<body>`, shell, sidebar | `bg-background` | `neutral-950` |
| Header and content card | `bg-card` | `neutral-900` |
| Popover / dropdown default | `bg-popover` | `neutral-900` |
| Borders | `border-border` | `neutral-800` |
| Secondary text | `text-muted-foreground` | `neutral-400` |
| Primary text | `text-foreground` | `neutral-50` |
| Selected sidebar tab, hover | `bg-sidebar-accent` | `neutral-800` |

The light theme is an inversion with the same relationships: `bg-background` = `neutral-100`, `bg-card` / `bg-popover` = `white`, `--muted` / `--secondary` / `--accent` / `--sidebar-accent` = `neutral-200`, borders = `neutral-200`.

Translucent fills are not duplicated per theme: `bg-input/30` gives a black underlay in light and white in dark. This applies to Input, Textarea, SelectTrigger, the outline button and the "Create project" tile.

### State semantics

| State | Token | Where |
|---|---|---|
| `success`, `confirmed`, `completed` | `--success` / `--success-foreground` | status badge, row tint |
| `pending` | `--warning` / `--warning-foreground` | status badge, row tint |
| `processing` | `--info` / `--info-foreground` | status badge, row tint |
| `failed`, `error` | `--destructive` | status badge, row tint |
| `created`, `canceled`, `refunded`, `new` | `--muted` / `--muted-foreground` | status badge |

Rules:

- A status is never encoded by color alone: icon + text + color. Icons are static (no looping animation).
- `success` is not used for "just looks nice"; `destructive` — only for irreversible actions and errors.
- In the mobile/payment channel red may be `primary`. Then `destructive` must differ not only by hue: icon, text, confirmation.

### Allowed raw values

Raw values are allowed only in the seed layer of `globals.css` and in the seed tokens of the YAML. Semantics and components reference them by name.

- `red-500` (`oklch(0.6538 0.2325 22.93)`, ≈ `#ff3747`) — brand red; it reaches the UI as the `wallet-avatar` component token.
- `neutral-50…950` — cool gray (hue 286, chroma 0.0022–0.0029), all values in OKLCH.
- `white` — pure white for light cards and popovers.

All seed values are written in OKLCH; hex is not used in code.

Forbidden in markup: `bg-[#…]`, `text-[#…]`, `bg-white`, `bg-black`, the Tailwind palette (`bg-red-500`), `bg-neutral-*` (seed directly), gradients, colored shadows, arbitrary `color-mix`.

### Contrast

- Text — no lower than 4.5:1, large text and UI borders — 3:1 (WCAG 2.2 AA).
- Both themes are checked. `disabled` text is an exception, but it must remain readable.
- State tokens are darker in the light theme and lighter in the dark one. Do not substitute dark `--success` in the dark theme.
- Translucent fills (`/10`, `/30`, `/50`) are computed against the actual background, not white.

## Typography

**Fonts:** Geist Sans (`--font-geist-sans`) and Geist Mono (`--font-geist-mono`) from self-hosted `geist`; fallback — the system stack. `<body>` — `font-sans antialiased`.

| Role | Token | Classes | Size / weight / line-height |
|---|---|---|---|
| Page title | `page-title` | `text-sm font-medium` | 0.875rem / 500 / 1.25rem |
| Body text | `body` | `text-sm` | 0.875rem / 400 / 1.25rem |
| Emphasized text | `body-strong` | `text-sm font-medium` | 0.875rem / 500 / 1.25rem |
| Card title | `card-title` | `text-base leading-snug font-medium` | 1rem / 500 / 1.375rem |
| Card description | `card-description` | `text-sm text-muted-foreground` | 0.875rem / 400 / 1.25rem |
| Dialog title | `dialog-title` | `text-base leading-none font-medium` | 1rem / 500 / 1rem |
| Caption, label | `label` | `text-xs font-medium` | 0.75rem / 500 / 1rem |
| Metadata | `meta` | `text-xs text-muted-foreground` | 0.75rem / 400 / 1rem |
| Table header | `table-head` | `text-sm font-medium` | 0.875rem / 500 / 1.25rem |
| Table cell | `table-cell` | `text-sm` | 0.875rem / 400 / 1.25rem |
| Numbers, addresses, IDs | `data-mono` | `font-mono tabular-nums` | 0.875rem / 400 / 1.25rem |
| Small numbers, IDs | `data-mono-sm` | `font-mono tabular-nums text-xs` | 0.75rem / 400 / 1rem |
| Micro caption | `micro` | `text-2xs` | 0.625rem / 400 / 0.875rem |
| Badge | `badge` | `text-xs font-medium` | 0.75rem / 500 / 1rem |
| Tooltip | `tooltip` | `text-xs` | 0.75rem / 400 / 1rem |

Rules:

- Only `text-xs` / `text-sm` / `text-base` / `text-lg`. Arbitrary `text-[0.8125rem]` is forbidden. Exceptions — `text-2xs` (0.625rem: chart micro captions, active filter counter, currency fallback) and the existing `text-[0.8rem]` (Button `sm`); do not proliferate.
- Numbers, amounts, addresses, IDs, dates — `font-mono tabular-nums`. This is not cosmetic: digits must not "jump" when live data updates.
- Amounts: abbreviated form in the cell, exact value in a tooltip on hover.
- Money and dates are formatted centrally (`cryptoPretty`, `formatDate`), not in markup.
- `text-base md:text-sm` on Input/Textarea is protection against zoom on mobile browsers; do not change it to a fixed `text-sm`.
- Long text — `truncate` or wrap; fixed widths for English are not set (locales en / ru / others).
- Titles are not centered and not stretched: left-aligned, except numbers and amounts — right-aligned.

## Layout

### Grid and scale

Base — 0.5rem, step — 0.25rem. Named steps — `spacing` (0.125, 0.25, 0.375, 0.5, 0.75, 1, 1.5, 2rem). For component dimensions, numeric steps of the same scale are allowed (`h-29` = 7.25rem, `w-70` = 17.5rem): they are computed from `--spacing` 0.25rem. Arbitrary `p-[0.4375rem]`, `gap-[1.125rem]`, `h-[7.25rem]` — forbidden.

**`rem` — everything that must scale with the user's font size:**

- typography: `font-size`, `line-height`, `letter-spacing`;
- spacing: `padding`, `margin`, `gap`;
- sizes of components, icons, controls and the sidebar;
- radii;
- breakpoints: `48rem` = 768px at root 16px, but the threshold grows with zoom and font settings;
- layout widths and `max-width`.

**`px` — only optical thickness that must not grow:**

- hairline borders `1px` / `2px`;
- focus ring (`ring-3` = 3px) and offset;
- shadows: blur / spread;
- `full: 9999px` — "pill" sentinel, not a size: CSS does not know the `full` keyword.

**`em` — locally, inside a component:** an icon tied to text size, or `letter-spacing` in `em`. The system prefers `rem`; `em` does not replace the scale.

Forbidden: `px` for typography, spacing, radii, heights and breakpoints; `rem` for hairline borders; mixing `px` and `rem` in one scale. Tailwind and shadcn already follow this rule: `h-8` = 2rem, `border` = 1px, `ring-3` = 3px.

### Shell

Provider order in `src/app/layout.js`:

`ThemeProvider` → `TonConnectUIProvider` → `MockProvider` → `TranslationProvider` → `AuthGuard` → `TooltipProvider` → `SidebarProvider`.

```jsx
<SidebarProvider>
  <ResizableSidebarLayout sidebar={<AppSidebar />}>
    <SidebarInset className="bg-background min-w-0">
      <div className="flex h-screen flex-col bg-background pt-2 pr-2 overflow-x-hidden">
        <div className="flex items-center gap-2 p-2 border rounded-t-3xl bg-background">
          <ResizableSidebarTrigger />
          <PageTitle pathname={pathname} />
          <PageActionsSlot />
        </div>

        <div className="flex-1 min-h-0 min-w-0 overflow-y-auto p-2 bg-background border-x border-b rounded-b-3xl">
          <div className="flex h-full min-h-0 w-full flex-col">{children}</div>
        </div>

        <Footer />
      </div>
    </SidebarInset>
  </ResizableSidebarLayout>
</SidebarProvider>
```

- `<body>`: `bg-background overflow-x-hidden`; `overscroll-behavior: none` on `html, body`.
- Shell: `pt-2 pr-2` — 0 on the left and bottom.
- Header: `bg-background`, `border`, `rounded-t-3xl` (1rem), `p-2`. On the right — `PageActionsSlot` (`components/page-actions.jsx`): a page portals its actions there via `PageActions`. A header button is `size="sm"` (1.75rem): with `h-8` the header would grow from 2.8125rem to 3.0625rem and jump when switching pages.
- Content: `bg-background`, `border-x border-b`, `rounded-b-3xl` (1rem), `p-2` (0.5rem), full width, no `max-w-6xl`.
- The plate (header + content) — `bg-background`: the darkest layer of the interface; cards inside (`bg-card`) are lighter and read as separate objects. We keep the plate border: it separates the working area from the window edge and holds the rounded corner shape.
- Header and content are one shell: 1rem top and bottom. Header: 1rem = `icon-sm` button 0.5rem + `p-2` 0.5rem. Content — 1rem.
- Only the content area scrolls (`h-full`, `overscroll-behavior: none`); the page does not "rubber-band".
- Footer: `no-scrollbar flex items-center gap-1 overflow-x-auto px-2 py-2 text-xs whitespace-nowrap text-muted-foreground`; 8px above and below to elements; status — `bg-success` (live), `bg-destructive` (down), `bg-info` (mock/dev), dot `size-2`.
- No inner `<main>` — only `<div>` (nested `<main>` causes hydration errors).
- Mobile width: below `md` `MobileUnavailable` is rendered. A mobile admin layout is not designed.

### Sidebar

| Variable | Value |
|---|---|
| `--sidebar-width` | `16rem` |
| `--sidebar-width-mobile` | `18rem` |
| `--sidebar-width-icon` | `3rem` |

- Resize: `react-resizable-panels` (shadcn `Resizable`) between the sidebar and the main block. Default 16rem, min 4rem, collapsed 3rem, max 16rem. Handle — `z-20`, 1rem hit-area, pill appears on hover/focus/active.
- Width is remembered: `--sidebar-width` always equals the rendered panel width; collapse/expand returns the last width the sidebar was stretched to. Dragging below 4rem collapses the sidebar; expand returns the width before that drag.
- Collapse/expand animation: `transition: flex-grow 240ms cubic-bezier(0.22, 1, 0.36, 1)` on `[data-panel]` — panel width drives layout, content and sidebar move together. During drag (`[data-separator="active"]`) and under `prefers-reduced-motion` the transition is disabled.
- Background — `bg-background` (forced: `[&_[data-sidebar=sidebar]]:!bg-background`), no right border (`border-r-0!`).
- Content: only the logo header, navigation tabs (icon + name), wallet footer. Nothing else.
- Header: `p-2 pb-0`; logo `mt-1.5 h-8 gap-2 pl-2 pr-0`; collapsed — `justify-center px-0`.
- Logo: 1.75rem logomark in both states; 1rem wordmark in a 1.5rem container (0.25rem top and bottom), `max-w-full object-contain dark:invert`, hidden when collapsed.
- Navigation: `SidebarMenuButton` with `isActive={pathname === href}`, `size-4` icons, 0.125rem between tabs (`gap-0.5`).
- Selected tab and hover — `bg-sidebar-accent` (`neutral-800` in dark).
- Footer: `size="lg"` button (`h-12`), `rounded-2xl`; avatar `size-8 rounded-md` — logo of the connected wallet (`wallet.imageUrl`), fallback `bg-wallet-avatar text-wallet-avatar-foreground` + `Wallet size-4`; address `font-mono tabular-nums`, truncated; `ChevronsUpDown` on the right.

### Heights and density

| Element | Value |
|---|---|
| `xs` control | 1.5rem (`h-6`) |
| `sm` control | 1.75rem (`h-7`) |
| default control | 2rem (`h-8`) |
| `lg` control | 2.25rem (`h-9`) |
| Table row | 2.8125rem (compact — 2.3125rem) |
| Table header row | 2.5rem (`h-10`), sort pill 2rem |
| Icon button | `size-7` (1.75rem) in tables, `size-8` by default |

Density is set by the variant (`size`, compact table), not by arbitrary paddings at the usage site.

### Tables

- Wrapper — `.table-scroll`: `overflow: auto`, `border: 1px solid var(--border)`, radius `calc(var(--radius) + 0.375rem)` = 1rem, background `var(--card)`, `overscroll-behavior: none`.
- `thead` — sticky, background `color-mix(in oklab, var(--card), var(--muted) 18%)` — slightly lighter than the table body.
- The header row does not change background on hover: hover stays only on body rows (`[data-slot="table-header"] tr:hover { background-color: inherit }`).
- Nested `overflow-x-auto` inside `.table-scroll` is disabled: it breaks the sticky header.
- `TableHead` — `h-10 px-3`; `TableCell` — `px-3 py-2`. Horizontal insets of header and cells match, so cell text is always aligned with the header label (left or right).
- Numbers and amounts — right-aligned in header and cells. For right-aligned sortable headers the sort icon stands before the label (`iconSide="start"`), so the label, not the icon, aligns with the number on the right edge. IDs — `font-mono tabular-nums`. Addresses — `MiddleEllipsis`: fill the available width, show the maximum number of whole characters from the start and end, `…` between them. Truncation is computed by font width, so a glyph is never cut in half; the same rule applies to the wallet address in the sidebar footer.
- Statuses — only `StatusBadge`, not raw color classes.
- Live tables: virtualization (visible rows + 6 buffer), `MAX_TRANSACTIONS = 500`, batched updates once per 150 ms, `memo` on the row. A changed visible row gets `tx-row-live` (fading background 700ms, color by status, `prefers-reduced-motion` — no animation).
- Empty filter result — a "nothing found" row inside the table body, not a blank screen.

### Filters and sorting

**A filter lives in the header cell of its own column. There is no separate filter row.**

- Multi-select (Status / Currency / Network) — a pill button in `TableHead` (`ghost`, `rounded-lg`, `px-2`, `hover:bg-muted/60`, `focus-visible:ring-2`), inside a `DropdownMenu` with `DropdownMenuCheckboxItem`; an active filter shows the `Filter` icon in `text-foreground` and a `h-4 min-w-4 rounded-full bg-foreground text-2xs tabular-nums text-background` counter; at the bottom — "Reset".
- **A column filter list appears only when the column has more than one unique value.** With a single value the column shows a plain label without icon, menu or hover. The rule is generic for any lookup column (status, currency, network, …), not for a specific field: nothing to filter — no filter.
- Date — the same pill with `CalendarDays`, inside presets (1 day ago … 1 year ago), an `input[type=date]` field and a `CalendarDays` icon button on the left. Clicking the icon opens the shadcn `Calendar` (`react-day-picker`) in a separate popover to the left of the submenu (`side="left"`, `sideOffset={8}`), not below. The native calendar icon of the input is hidden. The calendar uses tokens: transparent background (inherits `bg-popover`), selected day — `bg-accent text-accent-foreground`, today — `bg-muted text-foreground`. In the date submenu all insets and gaps are 4px: `p-1` on the container, `space-y-1` between items, `px-1 py-1` on the item.
- Sorting — `TableColumnHeader`: the same `h-8 px-0 rounded-lg` pill, `ChevronsUpDown` / `ArrowUp` / `ArrowDown` icon, cycle ascending → descending → reset. Only columns where order is meaningful sort (Amount); ID / From / To — plain label without icon and click.
- Text filters (ID / From / To) — a "Filter" popover panel in the toolbar, right after search; this is search, not a column filter.
- Trigger — a `Button variant="outline"` with a `Filter` icon and an active count. Panel `w-80`: "Filters" header + "Reset", three fields in one column, "Show N" footer; filters apply immediately.
- In the toolbar: search + "Filter", Total / Success / Failed / Pending counters, on the right — density, callback and add.
- Search and counter are one block: `Search` icon on the left, number on the right inside the input (`pl-10 pr-14`). "Add …" buttons on Products / Services pages live in the header via `PageActions`, not in the toolbar.
- The header pill does not overflow the cell bounds, no negative insets.

### Breakpoints

- `md` (48rem) — the desktop shell boundary. Below — `MobileUnavailable`.
- Tables do not collapse into mobile cards via `hidden`/`md:table-cell` in this product.
- Widths are not fixed for a specific locale: check en and ru.

## Elevation & Depth

Depth is built from surface color and border, not shadow.

- Cards, panels, tables: no shadow. Separation — `bg-card` / `bg-background` / `bg-popover` + `border` + `ring-1 ring-foreground/10`.
- Floating menus (`DropdownMenuContent`, submenu): outline — `ring-1 ring-border`, not `ring-foreground/10`; in the dark theme the latter gives a white outline.
- Shadows only on floating layers: `DropdownMenuContent` / `SelectContent` — `shadow-md`, submenu and `Sheet` — `shadow-lg`.
- Overlay: `bg-black/10 backdrop-blur-xs`, fade.
- Focus: `ring-3 ring-ring/50` (buttons, inputs), `ring-2 ring-ring/50` (table pills). Only `:focus-visible`.
- `z-index`: sidebar 10, sticky `thead` and handle 20, overlay and floating layers 50.
- Forbidden: gradients, glow, glass panels, colored shadows, "volumetric" buttons.

## Shapes

| Token | Value | Tailwind | Where |
|---|---|---|---|
| `xxs` | 0.125rem | `rounded-xxs` | tooltip arrow, chart legend marker |
| `xs` | 0.25rem | `rounded-xs` | scale step |
| `sm` | 0.375rem | `rounded-sm` | Badge |
| `md` | 0.5rem | `rounded-md` | menu items, tab, icon buttons |
| `lg` | 0.625rem | `rounded-lg` | buttons, inputs, pills, dropdown |
| `xl` | 0.75rem | `rounded-xl` | project tiles and "Create project" |
| `2xl` | 0.875rem | `rounded-2xl` | cards, dialogs, account dropdown, sidebar inset |
| `3xl` | 1rem | `rounded-3xl` | shell header/content, `.table-scroll`, sheet |
| `4xl` | 1.25rem | `rounded-4xl` | scale step, reserve |
| `5xl` | 1.5rem | `rounded-5xl` | reserve, unused |
| `full` | 9999px | `rounded-full` | filter counter, scrollbar, round icons; sentinel, not a size |

The scale is sequential, step 0.125rem: `xxs 0.125rem → xs 0.25rem → sm 0.375rem → md 0.5rem → lg 0.625rem → xl 0.75rem → 2xl 0.875rem → 3xl 1rem → 4xl 1.25rem → 5xl 1.5rem`. Values `sm…3xl` are computed from `--radius: 0.625rem`: `sm = -0.25rem`, `md = -0.125rem`, `lg = base`, `xl = +0.125rem`, `2xl = +0.25rem`, `3xl = +0.375rem`. `xxs`, `xs`, `4xl`, `5xl` are fixed. Keys `xxs…5xl` are passed through in `@theme inline` (`--radius-xxs` … `--radius-5xl`) and used as `rounded-xxs` … `rounded-5xl`; `full` is the built-in `rounded-full`. Steps `4xl` and `5xl` are currently unoccupied: take them when a new surface appears, and do not substitute them for existing radii.

### Radius rule

**Outer radius = inner radius + inset to the outer radius edge.**

If an element with radius `R_inner` and inset `d` to its edge lies inside a shell, the shell radius is `R_inner + d`. Otherwise "steps" appear at the corners.

Canonical examples:

- Account dropdown: content `rounded-2xl` (0.875rem), `p-1` (0.25rem), items `rounded-lg` (0.625rem). `0.875 = 0.625 + 0.25`.
- Shell: top and bottom `rounded-3xl` (1rem). Header: 1 = `icon-sm` button 0.5rem + `p-2` 0.5rem; content — 1rem.
- Table wrapper: `rounded-3xl` (1rem) — previous value.
- Tabs: `TabsList` 0.625rem = `TabsTrigger` 0.5rem + 0.125rem (`p-0.5`).
- Button `size="xs"` — `rounded-[min(var(--radius-md),0.625rem)]`, so it does not exceed the height.

Rules:

- Badge — `rounded-sm` (0.375rem), not pill. A pill at 1.25rem height reads as a "tag", not a "status".
- Round shapes — only avatar, filter counter, scrollbar, currency icons.
- Icon tab — `size-7` square with `px-0` (0.375rem around a 1rem icon).
- Borders — always 1px. Thick outlines only for focus.
- Numeric radius keys are forbidden: only `xxs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl`, `5xl`.

## Components

Below are the actual classes and variants of `components/ui/`. `radix-nova` style: compact controls (mostly `h-8`), `ring-1` instead of shadows on surfaces, 3px focus ring.

Styling happens at the usage site via `className`. A primitive in `components/ui/` is changed only when the whole system changes. `data-slot` is always preserved.

### Button (`components/ui/button.jsx`)

Base: `inline-flex items-center justify-center gap-1.5 rounded-lg border border-transparent text-sm font-medium whitespace-nowrap transition-all`, focus `ring-3 ring-ring/50`, active `translate-y-px`, disabled `opacity-50`.

| Variant | Classes |
|---|---|
| `default` | `bg-primary text-primary-foreground hover:bg-primary/80` |
| `outline` | `bg-input/30 hover:bg-input/50` |
| `secondary` | `bg-secondary text-secondary-foreground`, hover via `color-mix` with `foreground` 5% |
| `ghost` | `hover:bg-muted/50 hover:text-foreground` |
| `destructive` | `bg-destructive/10 text-destructive hover:bg-destructive/20`; dark: `bg-destructive/20 hover:bg-destructive/30` |
| `link` | `text-primary underline-offset-4 hover:underline` |

| Size | Classes |
|---|---|
| `default` | `h-8 gap-1.5 px-2.5` |
| `xs` | `h-6 gap-1 rounded-[min(var(--radius-md),0.625rem)] px-2 text-xs` |
| `sm` | `h-7 gap-1 rounded-[min(var(--radius-md),0.75rem)] px-2.5 text-[0.8rem]` |
| `lg` | `h-9 gap-1.5 px-2.5` |
| `icon` | `size-8` |
| `icon-xs` | `size-6 rounded-[min(var(--radius-md),0.625rem)]` |
| `icon-sm` | `size-7 rounded-[min(var(--radius-md),0.75rem)]` |
| `icon-lg` | `size-9` |

### Badge (`components/ui/badge.jsx`)

Base: `inline-flex w-fit items-center gap-1 rounded-sm border border-transparent px-[calc(var(--spacing)*1.75)] py-1 text-xs font-medium`; icons `size-3.5`. Radius — `rounded-sm` (0.375rem), not pill. Horizontal inset is computed from `--spacing` (1.75 steps = 0.4375rem), not in px.

Variants: `default`, `secondary`, `destructive`, `outline`, `ghost`, `link`.

### StatusBadge (`components/ui/status-badge.jsx`)

`Badge variant="outline"` + `border-0` + status classes from `getStatusClass`. Static lucide icons:

| Status | Icon | Classes |
|---|---|---|
| `created` | `CircleDashed` | `bg-muted text-muted-foreground` |
| `pending` | `Hourglass` | `bg-warning/10 text-warning-foreground` |
| `processing` | `LoaderCircle` | `bg-info/10 text-info-foreground` |
| `success` / `confirmed` / `completed` | `CheckCircle2` | `bg-success/10 text-success-foreground` |
| `failed` | `XCircle` | `bg-destructive/10 text-destructive dark:bg-destructive/20` |
| `refunded` / `new` | — | `bg-muted text-muted-foreground` |

The status badge has no outline (`border-0`). Text color is a `*-foreground` token, not the base `--success` / `--warning`: base values are too light for text on a light background.

### Card (`components/ui/card.jsx`)

- `Card`: `flex flex-col gap-4 overflow-hidden rounded-2xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10`; `size="sm"` → `py-3`.
- `CardHeader`: grid, `px-4`, `rounded-t-xl`, supports `CardAction` and `CardDescription`.
- `CardTitle`: `text-base leading-snug font-medium` (in `sm` — `text-sm`).
- `CardDescription`: `text-sm text-muted-foreground`.
- `CardContent`: `px-4`.
- `CardFooter`: `flex items-center rounded-b-xl border-t bg-muted/50 p-4`.

### Project card (`components/ui/projects.jsx`)

- Layout per the Paper reference: outer layer `rounded-[12px] p-[2px]` (`flex flex-col gap-0.5`), inside — 24px header and `rounded-[10px] p-1.5` body. Inner radius = outer minus inset (12px − 2px = 10px).
- Background layers: outer wrapper — `bg-secondary`, body — `bg-plate` (same color as the main plate under project cards on the payments tab). The outer layer is lighter than the body, a 2px rim is visible around the card body. On selection the outer wrapper becomes `surface-inverted`, the body stays `bg-plate`.
- Selected card — `surface-inverted` / `surface-inverted-foreground`; the body stays `bg-card`. Settings button hover — `surface-inverted-header-hover` / `surface-header-hover`. In the dark theme `surface-inverted-header-hover` = `neutral-200`, so hover on a white card stays light and the icon does not disappear.
- Header: `h-6`, `gap-0.5`; name — `text-sm/4 font-medium`, cut with `truncate`, insets `py-1 pl-1.5 pr-1.5`. Settings button — three-dot `MoreHorizontal` 14px in a 24px square (`size-6 rounded-md`) on `bg-secondary`. Hidden by default (`opacity-0`), appears only on card hover (`group-hover:opacity-100`) — including the selected card.
- Body: `items-center gap-1.5` row, 46px height (34px avatar + 12px insets).
- Coin avatar `CurrencyIcon` 32px (`size-8`); network badge — `NetworkIcon` 16px (`size-4`) in a 16px circle with `ring-2 ring-plate`, pinned to the bottom-right corner. The network icon fills the badge completely (`size-4`). The badge outline matches the card body background color (`bg-plate`).
- Amount and USD — one 34px-high column with `justify-between`: top the number `text-sm/4.5 font-medium font-mono tabular-nums` and currency `text-sm/4.5 font-medium text-muted-foreground`, bottom USD `text-xs/4 text-muted-foreground` and change percent `text-xs/4 font-medium` (`text-success` for positive, `text-destructive` for negative). Both rows start at the column's left edge, so USD is aligned with the amount.
- Card without a goal — 76px. A card with a `goal` adds a `h-1.5 mt-1.5` progress bar and `/ goal` text below the row, growing to 88px.
- "Create project" tile — `bg-input/30`, height not fixed: in the strip it stretches to card height (76px), in page empty states — 7.25rem.
- The card has no fixed height: content sets it. The "Create project" tile shrinks with the strip.
- The skeleton mirrors the card structure (`ProjectsSkeleton`), not a "gray block".

### Input / Textarea / Select

- Input: `h-8 w-full rounded-lg border border-input bg-input/30 px-2.5 py-1 text-base md:text-sm`, placeholder `text-muted-foreground`, focus `border-ring ring-3 ring-ring/50`, invalid `border-destructive ring-destructive/20`.
- Textarea: `field-sizing-content min-h-16 w-full rounded-lg border border-input bg-input/30 px-2.5 py-2 text-base md:text-sm`; states same as Input.
- `SelectTrigger`: `h-8` (`size="sm"` — `h-7`), `rounded-lg border border-input bg-input/30 py-2 pr-2 pl-2.5 text-sm`, hover `bg-input/50`; chevron `size-4 text-muted-foreground`.
- `SelectContent`: `rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10`, `min-w-36`, fade/zoom/slide.
- `SelectItem`: `rounded-md py-1 pr-8 pl-1.5 text-sm`, focus `bg-accent`. `SelectLabel`: `px-1.5 py-1 text-xs text-muted-foreground`. `SelectSeparator`: `h-px bg-border`.
- Native `input[type=number]` steppers are hidden.

### ProductForm / ServiceForm (`src/app/forms/ProductForm.jsx`, `ServiceForm.jsx`)

- Currency and Network — a horizontal row (`flex flex-row gap-4 w-full`), Currency first, Network second.
- Each `FormField` — `flex-1 min-w-0`, `SelectTrigger` — `w-full` (they share the sheet width equally).
- The `Selected network: {name}` block under the selects was removed.

### Tabs (`components/ui/tabs.jsx`)

- `Tabs`: `flex gap-2`, vertical — `flex-col`.
- `TabsList`: `inline-flex w-fit items-center justify-center gap-0 rounded-lg p-0.5 text-muted-foreground`, `h-8`; `variant="default"` → `bg-muted/40`; `variant="line"` → `bg-transparent gap-1 rounded-none`.
- `TabsTrigger`: `h-7 rounded-md border border-transparent px-2.5 text-xs font-medium text-foreground/60`, hover `text-foreground`; active `bg-card text-foreground ring-1 ring-foreground/10`; line variant — 2px underline without background.
- Icon tab — `size-7` + `px-0`.
- All tabs use these classes as-is; page-level overrides (`bg-muted`, paddings, `text-xs`, active color) are forbidden.
- `TabsContent`: `flex-1 text-sm`.

### DropdownMenu (`components/ui/dropdown-menu.jsx`)

- `DropdownMenuContent`: `rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10`, width follows the trigger, `min-w-32`, fade/zoom/slide.
- `DropdownMenuItem`: `rounded-md px-1.5 py-1 text-sm`, focus `bg-accent text-accent-foreground`; `variant="destructive"` → `text-destructive`, focus `bg-destructive/10`.
- `DropdownMenuLabel`: `px-1.5 py-1 text-xs font-medium text-muted-foreground`.
- `DropdownMenuSeparator`: `-mx-1 my-1 h-px bg-border`.
- `DropdownMenuShortcut`: `ml-auto text-xs tracking-widest text-muted-foreground`.
- `DropdownMenuSubContent`: `rounded-lg bg-popover p-1 shadow-lg ring-1 ring-foreground/10`.

### Popover (`components/ui/popover.jsx`)

- `PopoverContent`: `rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10`, `w-72`, fade/zoom/slide.
- For forms in an overlay (e.g. filters), where `DropdownMenu` is semantically inappropriate.

### Dialog / Sheet

- Dialog overlay: `fixed inset-0 z-50 bg-black/10 backdrop-blur-xs`, fade.
- Dialog content: `fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-2xl bg-popover p-4 text-sm ring-1 ring-foreground/10 sm:max-w-sm`.
- Dialog title `text-base leading-none font-medium`, description `text-sm text-muted-foreground`, footer `-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end`, close `ghost icon-sm absolute top-2 right-2`.
- Sheet: content `fixed z-50 flex flex-col gap-4 rounded-3xl border bg-card text-sm text-card-foreground shadow-lg`, 8px inset from screen edges (`inset-y-2`, `right-2` / `left-2` / `top-2` / `bottom-2`); right/left — `w-3/4 sm:max-w-sm`, bottom/top — `h-auto`; header/footer `p-4`; close `ghost icon-sm absolute top-3 right-3`.

### Transaction details (`components/transaction-details-sheet.jsx`)

- Sheet: `sm:max-w-md`, 8px inset from edges (`inset-*-2`), `rounded-3xl`, header/footer `p-4`; body — `min-h-0 flex-1 overflow-y-auto p-4`, `gap-4` between blocks.
- Header: `SheetTitle` + close, `border-b`; the header does not scroll with the body.
- Top row: `StatusBadge` on the left, date on the right (`text-xs text-muted-foreground tabular-nums`).
- Hero: `rounded-xl border bg-muted/30 p-3`; label `text-xs text-muted-foreground`, amount `text-xl font-medium tabular-nums`, currency `text-sm text-muted-foreground`. One amount, no arrow.
- Payment: label/value pairs, label `text-xs text-muted-foreground`, value `text-sm tabular-nums`. Long values span the full width under the label.
  - Network — `NetworkIcon` + name.
  - Date — `formatDate`.
  - From / To — `CopyableValue` + `MiddleEllipsis`.
  - ID / hash — `CopyableValue` + `ExternalLink size-3.5`, only if a hash exists and the explorer is known.
  - Confirmations — `12 / 12`; if below threshold — `text-warning-foreground`.
  - Order ID — if present.
  - Webhook — `Sent` / `Failed · 3 attempts` / `Not configured`; failed — `text-destructive`.
- Error: `rounded-lg border border-destructive/25 bg-destructive/5 p-3`, after Payment; reason, code, stage, technical details. On `failed` the block is mandatory, even if fields are empty — with dashes.
- Footer: `SheetFooter border-t p-4`, `size="sm"` buttons:
  - Open in explorer — `outline`, `ExternalLink`, only if a hash exists.
  - Resend webhook — `outline`, `RotateCcw`, only if delivery happened.
  - Maximum two buttons. Refund is not shown.
- Conversion and Payout are not rendered: non-custodial model, money goes straight to the merchant's wallet. When auto-swap returns, a Conversion block appears with "Conversion fee"; the word "spread" is not used in the UI.

States:

| Status | What we show |
|---|---|
| `created` | Hero, Payment without confirmations and hash, payment link, Cancel button |
| `pending` | Hero, Payment, confirmations, webhook — if any |
| `processing` | Same + confirmation progress |
| `confirmed` / `success` | Full Payment + webhook status |
| `failed` | Hero + Error; confirmations may be absent |
| `canceled` | Hero, Payment, "Link canceled" plate, actions hidden |
| `refunded` | Later, together with P2 |

Rules: numbers `tabular-nums`; hashes and addresses `font-mono text-xs break-all`; icons `size-3.5` / `size-4`; no shadows, gradients or animations; `prefers-reduced-motion` changes nothing.

Local keys: `transactions.detailsTitle`, `status`, `payment`, `confirmations`, `txHash`, `orderId`, `webhook`, `webhookSent`, `webhookFailed`, `webhookAttempts`, `webhookNotConfigured`, `openExplorer`, `resendWebhook`, `linkCanceled`, `cancel`, `canceled`.

### Link actions

- Link = transaction. There is no separate invoice section.
- Actions — in a `DropdownMenu` at the end of the row, 14px icons:
  - Copy link — `Link`, only for `created` / `pending`;
  - Cancel — `XCircle`, `text-destructive`, only for `created` / `pending` and only Owner/Admin;
  - Details — `PanelRight` or row click.
- Copy: `navigator.clipboard.writeText`, toast `transactions.linkCopied`; on error — fallback with a selected field.
- Cancel: confirm-dialog with amount and title; after confirmation the status is `canceled`, the record remains, the link can no longer be paid.
- After cancellation: Copy link hidden, Cancel hidden, Details shows `canceled`.
- Cancellation does not delete the row and does not change history; deleting a project is a separate action.
- Permissions: Owner/Admin. Accountant and Support do not see the actions menu.

### Table (`components/ui/table.jsx`)

- Wrapper: `relative w-full overflow-x-auto`; inside `.table-scroll` — `overflow-visible`, so nested scroll does not break sticky `thead`.
- `Table`: `w-full caption-bottom text-sm`.
- `TableHeader`: `[&_tr]:border-b`.
- `TableHead`: `h-10 px-1 text-left align-middle font-medium whitespace-nowrap`.
- `TableRow`: `border-b transition-colors hover:bg-muted/50`, selected `bg-muted`.
- `TableCell`: `px-3 py-2 align-middle whitespace-nowrap`.
- `TableFooter`: `border-t bg-muted/50 font-medium`. `TableCaption`: `mt-4 text-sm text-muted-foreground`.

#### Full-screen payments table

- No card: the toolbar sits above the table, the table is pressed to the edges of the main plate (`-mx-2 -mb-2`), without border and rounding; table header and footer are on `bg-plate`. The bottom `-mb-2` removes the plate inset: `tfoot` is pinned to the bottom edge of the table and the plate.
- The footer is pinned to the bottom always: if there are few rows, an empty filler row (`fillerHeight`) is added to `tbody` to stretch the table height to the viewport height. `fillerHeight = scroller.clientHeight − thead − tfoot − total × rowHeight`; with many rows it is 0. Without it `tfoot` would sit right after the last row and leave a void below.
- Grid: `.table-grid` — `border-collapse: separate; border-spacing: 0`; only horizontal lines — `border-bottom` on `th`/`td`, plus `border-top` on header and footer; `vertical-align: middle`. No vertical separators, the row's `border-b` is off. `separate` is needed so that with sticky header and footer their lines do not disappear. Rules are outside `@layer`, otherwise the `border-*` utility wins.
- Only rows scroll: `thead` — `sticky top-0`, `tfoot` — `sticky bottom-0`, both `z-10` and `background: var(--plate)`. Horizontal scroll — on the page ScrollArea; `Table` has `containerClassName`, and for payments the inner `overflow-x-auto` is disabled (`overflow-visible`), otherwise it becomes the sticky container and the header scrolls away with the table.
- Toolbar: search on the left, Export, filter and density on the right. Export sits left of the filter: it exports exactly the filtered selection (`visibleTransactions`), so it lives next to the filters, not in the header.
- Page actions ("Send Callback", "Add Transaction") — in the header via `PageActions`, `size="sm"`.
- Columns: ID, Status, Date, Amount, Currency, Network, From, To, arrow, actions menu. Currency and Network are pinned to Amount and to each other with the same gap. No row numbers.
- Column headers have no icons and no own filters; sorting is `TableColumnHeader`, the icon appears only on hover/active sort. All filters live in the global `Filter` panel ("Add filter…" + `F`, categories with submenus).
- Totals row: `sticky bottom-0 bg-plate`; cell height equals a normal row height (`rowHeight`), font 14px; "Total N" on the left, `CalculateCell` under Amount, the rest — empty cells.
- `CalculateCell` — a button with the current aggregation (`Sum`, `Avg`, `Count`, `Min`, `Max`) and value: `DropdownMenu` on the right, `Button size="xs"` in `text-muted-foreground hover:text-foreground`, value — `font-mono tabular-nums text-foreground`. Aggregation is computed over visible rows in the current display currency.
- Animations: new row — `tx-row-enter` (240ms), status change — `status-change-enter` (220ms scale/fade) via a keyed wrapper at the usage site. Both are disabled under `prefers-reduced-motion`.

### Header sorting (`components/ui/table-column-header.jsx`)

- Button in `TableHead`: `w-fit h-8 px-0 rounded-lg` (0.625rem), label + 0.875rem (14px) sort icon. No horizontal padding — the label aligns with cell text.
- For right-aligned sortable columns the icon stands before the label (`iconSide="start"`), so the label aligns with the number in the cell on the right edge.
- Before the label — a 14px thematic column icon (`icon` prop), `text-muted-foreground`.
- States: unsorted — `ChevronsUpDown` in `text-muted-foreground/70`; `asc` — `ArrowUp`, `desc` — `ArrowDown` in `text-foreground`; a sorted column keeps no background; hover — only text color `muted-foreground → foreground`, transparent background; focus — `ring-2 ring-ring/50`.
- Click cycles: ascending → descending → reset. Numbers and dates compare as numbers, everything else — `localeCompare`.
- Sortable columns — only those where order is meaningful (numbers, dates). Identifiers and addresses get no sorting.

### Export (`components/export-menu.jsx`, `src/lib/export.js`)

- One `Export` button in the page header via `PageActions`: `variant="outline" size="sm"`, `Download` icon, `Loader2 animate-spin` while working. With no data the button is `disabled`.
- Formats: `CSV`, `JSON`, `XLSX`, `JPG`, `PNG` (`DropdownMenu`, `align="end"`). Labels — `export.*` in locales.
- CSV — `,` separator, quotes only when needed, CRLF, BOM for Excel. JSON — array of objects keyed by column keys. XLSX — minimal zip (stored, no dependencies) with `inlineStr` cells and a bold header. JPG/PNG — drawn on canvas (2x, light background, zebra, grid), so the file contains all rows, not only those rendered by virtualization; limit — 500 rows with a `+N` note.
- Exported sets: payments (ID, status, date, amount, currency, from/to, network), analytics (buckets: date, amount, successful, unsuccessful, created), balance (project, amount, currency, network).
- File name: `<page>-YYYY-MM-DD.<ext>`.

### Tooltip / Separator / Skeleton / Collapsible

- Tooltip content: `z-50 w-fit max-w-xs rounded-md bg-foreground px-3 py-1.5 text-xs text-background`; arrow `size-2.5 bg-foreground`; fade/zoom/slide; `TooltipProvider` `delayDuration={0}`.
- Separator: `shrink-0 bg-border`; horizontal `h-px w-full`, vertical `w-px self-stretch`.
- Skeleton: `animate-pulse rounded-md bg-muted`. The skeleton mirrors the real structure: cards, table (header + rows 2.8125rem / 2.3125rem compact), KPI, charts.
- Collapsible: only Radix primitives with `data-slot`, no own styles.

### Sidebar (`components/ui/sidebar.jsx`)

- `SidebarProvider`: `flex min-h-svh w-full`, sets `--sidebar-width` and `--sidebar-width-icon`.
- Desktop gap: `w-(--sidebar-width)`, 200ms transition; collapsed offcanvas — `w-0`, icon — `w-(--sidebar-width-icon)`. In resizable mode the gap/container transition is disabled: they follow the panel width via `--sidebar-width`.
- Container: `fixed inset-y-0 z-10 h-svh w-(--sidebar-width)`.
- Inner: `flex size-full flex-col bg-sidebar`.
- Header/Footer: `flex flex-col gap-2 p-2`; in `app-sidebar.js` header — `p-2 pb-0`.
- Group `p-2`; GroupLabel `h-8 rounded-md px-2 text-xs font-medium text-sidebar-foreground/70`.
- Menu `flex w-full min-w-0 flex-col gap-0`; navigation — `gap-0.5`.
- MenuButton: `flex w-full items-center gap-2 rounded-md p-2 text-sm`, hover/active `bg-sidebar-accent text-sidebar-accent-foreground`, icons `size-4`; `default h-8`, `sm h-7 text-xs`, `lg h-12`; collapsed — `size-8 p-2`.
- MenuAction `absolute right-1 aspect-square w-5 rounded-md`; MenuBadge `h-5 min-w-5 rounded-md px-1 text-xs tabular-nums`.
- Rail `absolute inset-y-0 w-4`, hover line 2px `bg-sidebar-border`.
- Inset: `relative flex w-full flex-1 flex-col bg-background`.
- Inactive sections (`Fundraising`, `Donations`): `SidebarMenuButton type="button"` instead of `Link`, `text-muted-foreground hover:text-foreground`. Click does not navigate but opens a centered `Dialog` "Section is under development" (`components/coming-soon-dialog.jsx`): title, description and two secondary Telegram / X buttons with icon only (`size="icon-lg"`, `SocialLinks variant="buttons"`). Popup height — content-driven (`hug`), no stretching.

### Account dropdown (wallet footer)

- Trigger: `SidebarMenuButton size="lg"` (`h-12`, `p-2`, `gap-2`), `rounded-2xl`; collapsed — `size-8`, `rounded-md`.
- Trigger states: hover — `bg-sidebar-accent` from the primitive; open — `data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground`. No separate open outline.
- Content: `w-60` (15rem), `rounded-2xl`, `border border-border`, `bg-card`, `p-1`, `shadow-sm`, `ring-0!`; `align="start"`, `side="top"`, `sideOffset={8}`.
- Item: `flex items-center gap-1.5 rounded-lg p-1.5 text-sm`, icon `size-3.5`.
- "Settings" — `Settings`, opens `SettingsDialog`.
- No separator between items.
- "Log out" — `variant="destructive"`, `LogOut`; shortcut `Alt ⌃ Q` — `ml-auto text-xs text-muted-foreground`.
- Label, theme tabs and language item are absent from the dropdown. Themes (Light / Dark / System) and language live in `SettingsDialog` (`General` / `Appearance`). All texts — via i18n (`sidebar.*`).

### Auth (`src/app/auth/page.js`)

- Separate surface without shell and sidebar: `min-h-screen bg-background p-4`.
- `Card`: `max-w-md gap-6 px-6 py-8 sm:px-8`; no shadow or gradient, depth comes from the card ring.
- Title `text-lg font-medium text-foreground`, subtitle `text-sm text-muted-foreground`, terms `text-xs text-muted-foreground`.
- Logo: `size-16 rounded-full bg-primary text-primary-foreground`, icon `size-8`.
- Button: `size="lg"`, `w-full`; Tailwind palette, `text-white`, `h-12` and `shadow-xl` are forbidden.
- Below `md` this is the only route outside `MobileUnavailable`; on a narrow screen the card inset is 1.5rem (`px-6`), from `sm` — 2rem.

### Form and LanguageSelector (project wrappers)

- `Form`: Sheet with `SheetContent w-full flex flex-col border`; header `p-5 border-b`; body `flex flex-col gap-3 p-5 overflow-y-auto`.
- `FormSection`: `flex flex-col gap-2 border p-4 rounded-md`.
- `FormField`: `flex flex-col gap-2`; label `text-sm text-muted-foreground`; description `text-xs text-muted-foreground`; error `text-sm text-destructive`.
- `FormCollapsible`: `space-y-2`; title `text-sm font-semibold`.
- `LanguageSelector`: Dialog `h-150 max-h-[80vh] max-w-md gap-0 overflow-hidden p-0`; header `border-b p-4`, title `text-lg font-semibold`; search `pl-10` with icon `left-3`; item `rounded-2xl p-3`, active/hover `bg-muted`; name `text-base font-medium`, subtitle `text-sm text-muted-foreground`.

### Data, icons, localization

- `CurrencyIcon` and `NetworkIcon` — 1.25rem (`size-5`), fallback for an unknown currency — two letters on `bg-muted`.
- A network (TON / TRON / Ethereum) shows its own logo via `NetworkIcon`, not the currency icon.
- Icons — lucide, `size-4` by default, inherit size inside buttons and menus.
- If text is right-aligned, the icon stands to the right of the text.
- All user-facing strings — via i18n; new keys are added to `en` and `ru`, other locales fall back to `en`.
- IDs, addresses and amounts copy on click; confirmation — a "Copied" tooltip above the element (1.5 s), no toast. Toasts remain for actions like "Copy link", where the copied element is not tied to a cell.

## Rules and skills

A rule lives in `DESIGN.md` only if it has a source in a skill and a validation executor. The "area → skill source → skill validation" matrix is in `AGENTS.md`. Validation runs by change type, not "in general": tokens — `design-system`, color and contrast — `oklch-skill`, UI and accessibility — `web-design-guidelines`, motion — `review-animations`, code — `ponytail-review`.

## Do's and Don'ts

### Do

- Read this file and the relevant skill before changing UI: `design-system`, `interface-design`, `make-interfaces-feel-better`, `emil-design-eng`.
- Look at current classes and computed styles before editing.
- Make the minimal change that fully solves the task (ponytail).
- Use semantic tokens; raw hex — only from the allowed list.
- Preserve `data-slot`, structure and behavior of shadcn primitives.
- Keep filters in table header cells.
- Check dark and light themes, collapsed sidebar, 48rem width, console.
- Check en and ru: long strings must not break the layout.
- Run `npm.cmd run lint` before finishing.
- Update the log below when a new rule or decision appears.

### Don't

- Do not change sidebar background, card backgrounds and borders without an explicit request.
- Do not override tab, button and badge styles at the usage site — change the variant or the primitive.
- Do not add a separate filter row above the table.
- Do not use `bg-white` / `bg-black` / `bg-red-500` / `text-[#…]` / arbitrary sizes and insets.
- Do not make a pill out of a badge and do not create "round" buttons.
- Do not add shadows, gradients and glow to surfaces.
- Do not animate status icons and do not add decorative animations.
- Do not build a separate design system for mobile: only a channel theme and mobile patterns.
- Do not copy semantic tokens into brand/product — only override values.
- Do not drag the desktop table into the mobile channel via `hidden` / `md:*`.
- Do not fix widths and heights for one language or one font size.
- Do not encode state by color alone.
- Do not reference tokens that do not exist simultaneously in `:root` / `.dark` and `@theme inline`.
- Do not commit or push unless asked.

### UI change checklist

1. Read `DESIGN.md` and the relevant skill; for a UI task start with `ui-skills-root`.
2. Check the current implementation and computed styles.
3. Make the minimal change.
4. Run the skill validation by change type (matrix in `AGENTS.md`).
5. Check tokens, themes, collapsed sidebar, 48rem, console.
6. Run `npm.cmd run lint`.
7. Update the log below.

## Appendix — decision log

Decision log. Append only; do not edit old entries.

### 2026-10-24

- Shell / body / sidebar background: `bg-background` = `#090909` (clarification: was `#0A0A0A`). Do not change the sidebar without an explicit request.
- `bg-card` background: `#121212` (dark theme). Used for header and content card.
- Header and content — `bg-card`; shell — `bg-background`.
- The content card has borders on all sides: header — `border`, content — `border-x border-b`.
- The sidebar's right border was removed.
- The sidebar contains only: logo, tab names/icons, wallet footer.
- Long logo: 1rem wordmark at 1.5rem container height (0.25rem top/bottom); collapsed logo 1.75rem.
- Account dropdown: no separators, tokens as in section 5.2.
- Themes: only Light / Dark / System. The `orng` theme was removed.
- Mock data and Mesurer — development only.
- A Resizable between the sidebar and the main block is needed (see section 6).
- Selected sidebar tab background (`--sidebar-accent`): `#181818`.
- Outline (`--border`): `#1b1b1b`.
- All subsequent user design directives are added to this log.

### 2026-10-24 — fonts and logo

- Geist / Geist Mono are connected self-hosted via the `geist` package (`geist/font/sans`, `geist/font/mono`); Google Fonts is no longer used, fallback — system stack.
- Page title: `text-sm font-medium` (14px, 500).
- Default sidebar width: 16rem (256px); resizable from 16rem to collapsed 3rem (48px).
- Logo: 28px logomark in both states; 16px wordmark visible in a 24px container (4px top/bottom); link `mt-1.5`, `gap-2`, `pl-2 pr-0`.
- Between navigation tabs: 2px (`gap-0.5`).
- Wallet address: `font-mono tabular-nums`.

### 2026-10-24 — resizable sidebar and 8px grid

- Resizable sidebar: default 16rem (256px), min 4rem (64px), collapsed 3rem (48px); handle appears on hover/focus.
- Sidebar header: `pb-0`; logo: 16px wordmark in a 24px container (4px top/bottom).
- Statistic page: removed extra `px-4 py-4`; content uses the 8px content card.
- Project card: inner padding 8px (was 10px); create-card 116px and 8px padding.
- Dev tabs (`products`, `services`, `fundraising`, `donations`) moved through i18n; en/ru keys, other locales fall back to en.

### 2026-10-24 — account dropdown, compact header, shell without left/bottom padding

- Account dropdown: standard shadcn style (`w-72`, `p-1`, `bg-card`, theme tabs, icons, destructive logout); texts via i18n.
- Page title: `text-sm` (14px), `font-medium`.
- Logomark: 28px in full and collapsed sidebar.
- Shell: `pt-2 pr-2` — 0 on the left and bottom; content card: `p-2` (8px).

### 2026-10-25 — GRAM and network icons

- Currency `TON` → `GRAM` (TON token rebrand; the network stays TON). The GRAM icon is the official round badge: white diamond and star on blue `#30A1F5`.
- Added `NetworkIcon` (TON / TRON / Ethereum) to tables, project cards and forms; the TON network uses its own logo, not the currency icon.
- `CurrencyIcon` gained GRAM and TRX; fallback for an unknown symbol — two letters on `bg-muted`.

### 2026-10-25 — payments page audit

- Table brought to section 4: `TableHead` `px-1`, `TableCell` `px-3`, header pill without negative inset; header and cell text aligned at 12px.
- IDs and addresses — `font-mono tabular-nums`; sort headers `text-sm`, icon `size-4`.
- Toolbar: `Plus` icon in the add button, standard tabs, column filter button.
- Empty state: `text-base font-medium`; fixed `failedUrl` passing in `TransactionForm`.

### 2026-10-25 — standard shadcn tabs

- All tabs moved to the standard `radix-nova` shadcn Tabs: `TabsList` without `bg-muted/40`, `p-0.5`, `gap-0`; `TabsTrigger` without `text-xs`, `h-7` and custom dark colors.
- Page-level tab overrides on `balance`, `statistic`, `transactions` pages were removed.
- Active tab in light theme — `bg-card` (white background), in dark — `bg-card` with `ring-foreground/10` outline.

### 2026-10-25 — table scrolling, tabs, metric cards

- Only the table body scrolls. Content area — `h-full` + `overscroll-behavior: none`, the page does not "rubber-band".
- Table wrapper — `.table-scroll` class: `overflow: auto`, radius `calc(var(--radius) + 6px)` = 16px, outline `--border` (#1b1b1b), background `--card`. `thead` — sticky, background `color-mix(in oklab, var(--card), var(--muted) 18%)` (slightly lighter than the table background).
- Tabs: container `h-8 gap-0 rounded-lg bg-muted/40 p-0.5`, trigger `h-7 rounded-md px-2.5 text-xs`; active — `--card` background (white in light theme), outline `ring-1 ring-foreground/10`.
- Metric cards: gap 8px, background `--card`, outline `--border`, radius 14px.
- Light theme: `--background: oklch(0.968 0 0)`, `--sidebar: oklch(0.955 0 0)` — slightly gray.
- Wallet avatar in the sidebar — `#ff3747`, radius `--radius-md`; wallet card — `rounded-xl`.
- Native `input[type=number]` steppers hidden.

### 2026-10-25 — wallet logo and icon size

- The sidebar footer shows the logo of the wallet used for authorization (`wallet.imageUrl` from TonConnect) instead of the generic `Wallet` icon. Fallback — the previous red `#ff3747` with `Wallet size-4` icon.
- Currency and network icons (`CurrencyIcon`, `NetworkIcon`) are reduced by default from 24px (`size-6`) to 20px (`size-5`).

### 2026-10-25 — payments filter, icon tabs, tables

- Column filter button and `columnFilters` logic removed from the payments page (`src/app/page.js`); ID search remains.
- Icon-only tab — `w-7 px-0` (28×28 square), equal insets on all sides.
- Product, service and transaction tables brought to section 4: `tabular-nums` on numbers and dates, `truncateAddress` for addresses, statuses via `StatusBadge` instead of raw colors.
- Products and services moved to `.table-scroll` (16px radius, `--border`, sticky `thead`); nested `overflow-x-auto` inside it is disabled — the sticky header works again.
- Icon actions in product and service tables — `size="icon-sm"` (28×28), icons `size-4`; row height 45px, same as payments.
- Mock data: very large (`12.5B`, `987.65M`, `5B`, `2.5M`, `123.45K`) and very small (`0.0₆1`, `0.0₄1`) amounts added to the transactions table.

### 2026-10-25 — light theme as inversion of dark

- `--muted`, `--secondary`, `--accent`, `--sidebar-accent` in light theme: `oklch(0.97 0 0)` → `oklch(0.93 0 0)`; now hover, secondary surfaces and project card borders are visible the same way as in dark.
- Translucent fills unified: `bg-input/30` instead of the "`bg-background` + `dark:bg-input/30`" pair on Input, Textarea, SelectTrigger, outline button and "Create project" tile.
- Ghost hover: `bg-muted` in light and `bg-muted/50` in dark → `bg-muted/50` in both (Badge, Button).
- Active tab: outline `ring-sidebar` → `ring-foreground/10` (symmetric in both themes).
- Light tables, `.table-scroll` header and hover rows use the same relationships as dark; raw light/dark duplicates in components are not needed.

### 2026-10-25 — status animation and icon side

- Status icons — static lucide (`components/ui/status-badge.jsx`): `created` — `CircleDashed`, `pending` — `Hourglass`, `processing` — `LoaderCircle`, `success`/`confirmed`/`completed` — `CheckCircle2`, `failed` — `XCircle`. The looping icon animation was removed for FPS.
- If text is right-aligned, the icon stands to the right of the text (e.g. Network and Currency in `ProjectEditForm`).
- The Title column in product and service tables no longer stretches to fill all free space (`w-full` removed) — width distributes by content, other columns get air.

### 2026-10-25 — statistics and skeleton states

- Statistic: three KPI cards (`Count of transactions`, `Conversion`, `Created`), amount chart (`AreaChart`, 2 columns) and conversion donut; below — successful/unsuccessful columns and User Geography.
- Area chart: `type="monotone"` and `domain={[0, "auto"]}` — no sagging below zero; empty period buckets are filled with zeros so the time axis does not compress.
- Skeleton mirrors the real structure: project cards (`ProjectsSkeleton`), tables (`TableSkeleton` with header, row heights 45px / 37px compact), KPI and statistic charts.

### 2026-10-25 — toolbar counters and amount alignment

- Total / Success / Failed / Pending counters moved from under the table into the toolbar, right after search (`TransactionsTotals` in `src/app/transactions.js`); controls stay pinned right.
- The Amount column is right-aligned in header and cells — in payments, product transaction and service transaction.

### 2026-10-25 — live transactions and badge radius

- `Badge` across the app: `rounded-sm` (6px) instead of a fully rounded pill (`rounded-lg` at 20px height gave a pill).
- Live transactions go through the `created → pending → processing → confirmed | failed` cycle (for products and services the finale is `completed`). New rows are created with `created` status, not immediately `confirmed`.
- A status transition highlights the row with the same effect as a new row appearing.
- Highlight — only a fading background (`tx-row-flash`, 700ms), no slide or `translateY`. Applied to all changed rows (new and status changes), but only visible ones: `TransactionsTable` checks row intersection with the scroll container. Fade color depends on status: `created`/`refunded` — `--muted-foreground`, `pending` — `--warning`, `processing` — `--info`, `confirmed`/`success`/`completed` — `--success`, `failed` — `--destructive`. `prefers-reduced-motion` — no animation.
- Status is set on the row via `data-status`; the `tx-row-live` class is toggled imperatively after render, `onAnimationEnd` removes it.

### 2026-10-25 — settings, copying, toasts

- The wallet dropdown has a "Settings" item (General / Appearance) instead of theme and language submenus.
- General: interface language; Appearance: Light / Dark / System (three tile buttons with active outline and checkmark).
- IDs, wallet addresses and amounts in tables are clickable and copy; a shadcn/sonner toast "Copied" appears at bottom right.
- If an amount is shown abbreviated (`cryptoPretty().shortVariant()`), hovering shows a tooltip with the exact amount.

### 2026-10-26 — From → To arrow

- In the payments table between From and To columns — a narrow column (24px) with `ArrowRight` (`size-3.5`) in disabled style (`text-muted-foreground/50`) in each row; the header has an empty cell of the same width.

### 2026-10-26 — transaction stream: buffer, deltas, virtualization

- The simulator accumulates changes in a `ref` and publishes them in one `startTransition` flush every 150 ms. The producer can add 5–10 transactions/s, the UI gets ~6–7 updates/s.
- Unchanged rows keep their object reference, so `memo(TransactionRow)` skips them; only affected rows re-render.
- The table renders only visible rows + 6 buffer rows (`VIRTUAL_OVERSCAN`); top and bottom — spacer rows with scroll height. Row height is measured for real.
- The `tx-row-live` highlight is applied only to changed rows in the visible zone, `onAnimationEnd` removes the class.
- Verified: ~75 tx/s simulation, 13 rows in DOM, 87–112 FPS.

### 2026-10-26 — column filters and 500-transaction limit

- Status / Currency / Network — multi-select in the column header (`ColumnFilterHeader`, checkboxes in `DropdownMenu`), no sorting.
- Date — calendar in the header (`DateFilterHeader`, native `input[type=date]`); filters by local day of `event_timestamp`, date sorting removed.
- ID / From / To — text fields in the toolbar "Filter" dropdown; sorting by ID / Amount / From / To remains.
- Column filter icon — `Filter` (funnel), date — `CalendarDays` (was `ListFilter`).
- Mocks gradually fill the list up to 500 records; `useLiveTransactions` trims both the live buffer and the final list to `MAX_TRANSACTIONS = 500`. Virtualization keeps ~12–13 rows in the DOM.
- When 500 records are reached the simulator stops (no new transactions or status changes) and a subscription dialog opens once: "Transaction limit reached" with "Later" / "Subscribe" buttons.

### 2026-10-27 — badge contrast in light theme

- --destructive in :root: oklch(0.577 0.2 25) → oklch(0.55 0.2 25); --muted-foreground: oklch(0.556 0 0) → oklch(0.54 0 0). Dark theme unchanged.
- Reason: status badges in light theme gave 4.14 (failed) and 4.39 (created / total) against the AA 4.5:1 norm. Now 4.6 and 4.66; success 5.01, pending 5.05.
- Measurement — by actual pixels: tint /10–/20, composited with --card, both themes.

### 2026-10-27 — tokens, auth, footer, shell

- `src/app/auth/page.js` moved to semantics: `bg-background`, `Card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `text-primary-foreground`; gradient, `shadow-xl`, Tailwind palette and `text-3xl` removed.
- `src/app/footer.js`: status dots — `bg-success` / `bg-destructive`, mock — `bg-info`; size `size-2`; `opacity-70` removed.
- Active sidebar tab in both themes — `bg-sidebar-accent` (`bg-white` branches removed). Open account trigger — `data-open:bg-sidebar-accent`.
- `--destructive-foreground` removed from `@theme inline`; it was not in `:root` / `.dark` and unused in code.
- `components.json`: `tailwind.css` → `src/app/globals.css`.
- Shell radius 24 = `.table-scroll` 16 + `p-2` 8; header/content — `rounded-t-24` / `rounded-b-24`.
- Numeric radii passed through in `@theme inline` (`--radius-2/4/12/20/24`); `rounded-[Npx]` replaced with `rounded-N`.
- Added `text-2xs` (10/14) and the `micro` token; `text-[10px]` replaced with `text-2xs`.
- Arbitrary sizes converted to spacing steps: `h-29`, `w-70`, `w-35`, `h-65`, `h-55`, `h-150`, `w-80`, `min-w-140` etc. Skeleton row heights — `--table-row-height` / `--table-row-height-compact`.
- §5.2 rewritten for the actual account dropdown (`w-60`, "Settings" / "Log out", no theme tabs and language item). Added the Auth section.
- `DevMesurer` / `DevFps` wrapped in `NODE_ENV === "development"` in `layout.js`; not rendered in the production build.

### 2026-10-27 — addresses in tables: 4 + 4

- `truncateAddress` shows `XXXX...XXXX`: 4 characters from the start and 4 from the end, threshold — 11 characters.
- Applies to From / To in payments and wallet addresses in product and service tables.

### 2026-10-27 — header radius by nesting rule

- Shell header: `rounded-t-24` → `rounded-t-2xl` (16px). Inside — `icon-sm` button with 8 radius and `p-2` 8, so 16 = 8 + 8.
- Content stays `rounded-b-24`: `.table-scroll` 16 + `p-2` 8.
- Header and content are one shell: 16px top and bottom.
- Account dropdown: removed the `DropdownMenuSeparator` between "Settings" and "Log out".

### 2026-10-27 — table 8, pills 4

- Shell 16 = `.table-scroll` 8 + `p-2` 8.
- `.table-scroll`: `calc(var(--radius) + 6px)` (16) → `var(--radius-md)` (8).
- Pills in `TableHead` (sorting, filters, date): `rounded-lg` (10) → `rounded-4!` (4), so 8 = 4 + 4. `!` overrides the base `rounded-lg` on `Button`.

### 2026-10-27 — table radius back to 16

- `.table-scroll`: `var(--radius-md)` (8) → `calc(var(--radius) + 6px)` (16) — previous value.
- `TableHead` pills returned to `rounded-lg` (10).

### 2026-10-27 — ID / From / To filter: popover next to search

- The "Filter" trigger moved from the actions group on the right to the left part of the toolbar, right after search.
- `Popover` instead of `DropdownMenu`: "Filters" header + "Reset", ID / From / To fields in one column, "Show N" footer. Filters apply immediately.
- Trigger — outline button with `Filter` icon and active count.
- On the right remain density, callback and add; counters come after the filter.

### 2026-10-28 — wallet icon in sidebar footer

- Fallback avatar: `text-primary-foreground` → `text-wallet-avatar-foreground`; in the dark theme `--primary-foreground` is near-black and the `Wallet` icon was lost on red.
- `devIndicators: false` in `next.config.mjs`: the Next.js dev badge hung in the bottom-left corner over the wallet avatar.

### 2026-10-28 — seed in OKLCH

- Seed hex values (`#090909`, `#121212`, `#1b1b1b`, `#181818`, `#333333`, `#ff3747`) converted to OKLCH.
- The mixing was historical: when splitting layers, values were preserved byte-for-byte.
- sRGB round-trip matches: `#090909`, `#121212`, `#181818`, `#1b1b1b`, `#333333`, `#ff3747`.

### 2026-10-28 — seed → semantic → component

- A seed layer was added to `globals.css`: `gray-0…950`, `black-10`, `white-10/15`, `red-*`, `green-*`, `amber-*`, `blue-*`, `indigo-*`, `chart-*`. Raw values remained only there.
- Semantics in `:root` / `.dark` now consist only of `var(--seed)`; not a single hex/oklch in the semantic layer.
- In `DESIGN.md` seed tokens sit in a separate block, semantic ones are `{colors.<seed>}` references. `-light` keys preserved: the format has no themes.
- Component layer: `--wallet-avatar` / `--wallet-avatar-foreground` → `bg-wallet-avatar`, `text-wallet-avatar-foreground`; the `#ff3747` hex was removed from markup.
- Dialog / sheet / confirm overlays: `bg-black/10` → semantic `bg-overlay` (`black-10`).

### 2026-10-28 — neutral ramp = Tailwind neutral

- `gray-*` replaced with `neutral-*` 1:1 with the Tailwind palette: 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950. Half-steps (150, 250, 650, 750, 825, 850, 875, 925) removed.
- `gray-0` → `white` — pure white for card/popover and the wallet icon.
- Semantics rebound to standard steps. Exception — `--border` in the dark theme: `neutral-800`, not `neutral-900`, otherwise the border merges with the card.
- Light theme: background `neutral-100`, card/popover `white`, border `neutral-200`. Dark: background `neutral-950`, card/popover `neutral-900`, border `neutral-800`.
- Visual changes: dark card `#121212` → `#171717`, border `#1b1b1b` → `#262626`, background `#090909` → `#0a0a0a`; light surfaces almost unchanged.

### 2026-10-28 — indigo-500 → blue-700

- `indigo-500` was literally Tailwind `blue-700` (`oklch(0.488 0.243 264.376)`), not indigo. Renamed to `blue-700`.
- Affected `chart-1` and `sidebar-primary` in the dark theme; values unchanged.

### 2026-10-28 — radii: t-shirt scale and rem

- Numeric radius keys (`2`, `4`, `12`, `20`, `24`) replaced with `xxs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl`, `5xl`. Values preserved: 0.125rem, 0.25rem, 0.375rem, 0.5rem, 0.625rem, 0.75rem, 0.875rem, 1rem, 1.25rem, 1.5rem.
- Classes renamed with the keys: `rounded-2` → `rounded-xxs`, `rounded-12` → `rounded-xl`, `rounded-xl` → `rounded-2xl`, `rounded-2xl` → `rounded-3xl`; `sm` / `md` / `lg` unchanged.
- All geometric sizes in `globals.css`, `DESIGN.md` and classes converted to rem. Only hairline 1px/2px, focus-ring 3px and `full: 9999px` remain in px — a "pill" sentinel, not a size.
- Tailwind and shadcn use rem for spacing, radius and typography; the project follows the same scale. Visual radius and color values unchanged.

### 2026-10-29 — footer, table toolbar, totals and filters

- Footer — a single 32px-high row (`h-8`, `text-xs`, `overflow-x-auto no-scrollbar`, `whitespace-nowrap`): status, Documentation / Terms / Privacy, X / Telegram / LinkedIn socials (`rddbank`), Support, theme switcher (Light / Dark / System) and Crypto / USD. All footer labels — from `footer.*` in locales (37 languages); social icons — inline SVG with `sr-only` labels.
- Switchers — in a `bg-muted/60` pill 24px high (`h-6`, no inner padding): theme — `Button size="icon-xs"` (24px), currency — `Button size="xs"` (24px). The selected currency is stored in `localStorage` (`rd-display-currency`) via `DisplayCurrencyProvider`.
- USD conversion in tables — gray text to the left of the crypto amount, does not replace it.
- Table toolbar moved into the card header: `p-3` (equal 12px on all sides), no divider line under it; counters on the left, search, filter, density, callback and add on the right. The table inside — `.table-scroll.table-card-body` without its own border, radius and background.
- Under the table — a totals row like in Notion: sticky `<tfoot>` (`bottom-0`, `bg-card`), "Total N" and the sum under Amount (by currencies or `≈ $X` in USD mode).
- Icons in column headers reduced to 14px (`size-3.5`); header buttons have `bg-muted/60` hover; the header row does not change background on hover; row highlight stays only on body rows.
- Addresses in From/To and the sidebar footer — `MiddleEllipsis`: fill the available width, show the maximum number of whole characters from the start and end, without cutting glyphs in half.
- The chevron in the sidebar footer — `text-muted-foreground`, turns into regular text color on wallet button hover.
- Sorting remains only on Amount; ID / From / To — plain labels without icon and click.
- **Rule:** a column filter list is shown only when there is more than one unique value; with one value — a plain label. The rule is generic for any lookup columns, not only Currency / Network.
- Animations: row appearance — `tx-row-enter` (240ms), status change — `status-change-enter` (220ms scale/fade) via a keyed wrapper at the usage site; `StatusBadge` stays static. Both animations are disabled under `prefers-reduced-motion`.
- Floating sheet panels — 8px from screen edges (`inset-*-2`), not 16px.
- Project card: settings button — `MoreHorizontal` (three dots) 14px; hidden by default, appears on card hover (including the selected one); hovered header background — light underlay (`surface-inverted-header-hover` = `neutral-200` in the dark theme).
- The table header does not darken when a column menu opens: `:has([aria-expanded])` restores the `thead` background.
- Footer translated into all 37 languages: status (Dev / Live / Down), Documentation, Terms of Service, Privacy Policy, Support, Crypto and the currency switcher `aria-label` come from `footer.*`; `en.js` and other locales have the same key set.
- All footer controls are 24px high: theme and currency pills `h-6` without inner padding (24px buttons), socials `size-6`, Support `h-6`. The footer has `no-scrollbar` so horizontal scroll does not eat height from the 24px controls.
- The table totals row covers all 10 columns (`colSpan` 1 + 2 + 1 + 6), right edge aligns with the table's right edge.

### 2026-10-29 — transaction details and link actions

- Transaction details: hero with amount, Payment block (network, date, from/to, confirmations, ID/hash, order ID, webhook), Error block on failed, footer with "Open in explorer" and "Resend webhook". Width `sm:max-w-md`, insets 8px, `rounded-3xl`.
- Details have no Conversion and Payout: non-custodial model, money goes straight to the merchant's wallet. When auto-swap returns, the fee will be called "Conversion fee", not "spread".
- `canceled` added to muted statuses. A canceled link stays in the table but cannot be paid.
- Link actions — in the row: Copy link, Cancel (`created` / `pending`, Owner/Admin only), Details. No separate invoice list: link = transaction.
- New local keys for details and actions are listed above; when implementing, add them to all 37 locales, as was done with the footer.

### 2026-10-29 — footer insets

- Footer: `py-2` instead of fixed `h-8` height — 8px above and below to elements. Row height is composed of 24px controls and two insets (40px).

### 2026-11-01 — sidebar collapse animation

- Panel width `[data-panel]` animates `flex-grow 240ms cubic-bezier(0.22, 1, 0.36, 1)`; the curve matches `tx-row-enter` so shell motion is uniform.
- It is `flex-grow` that animates: it drives layout, so sidebar and content move together, without the "content already shrank, panel not yet" desync.
- `--sidebar-width` is not animated separately: `ResizeObserver` writes the panel's actual width into it every frame, so gap and fixed container stay in sync with the panel.
- Transition is disabled during drag (`:has([data-separator="active"])`) — the pointer controls width there — and under `prefers-reduced-motion`.
- Basis: motion skill `emil-design-eng` (no animation for frequent actions, this is occasional; 240ms < 300ms; strong ease-out; CSS transition instead of keyframes — interruptible mid-way). Validation — `review-animations`.

### 2026-11-01 — table inset and create button in header

- Gap between the project strip and the table card: 32px → 12px. Removed `mt-4` from the card; `pb-4` of the project strip remains (16px minus 4px from the scroller's `-my-1`). The same value now on all pages with `Projects`; payments stopped being an exception.
- "Add Transaction" moved from the toolbar into the page header: creation is a page action, not a list operation. Mechanism — `PageActionsSlot` in the shell header and `PageActions` (portal) on the page; the header knows nothing about pages, the page knows nothing about header markup.
- The header button is `size="sm"` so the header height stays 2.8125rem and does not jump between pages.
- The toolbar keeps only list operations: search, column filter, density, "Send Callback".

### 2026-11-04 — payments table: full-screen, grid, Calculate

- Toolbar moved above the table, card removed: the table is pressed to the plate edges (`-mx-2 -mb-2`), `.table-scroll.table-flat` without border, rounding and background; transparent `thead`. Basis — the Locally reference from the brief.
- Full cell grid (user's choice): `.table-grid` with `border-right`/`border-bottom` on every `th`/`td`, `border-collapse: separate`. Rules outside `@layer components`, otherwise the Tailwind `border-b` utility on the row wins and the line duplicates.
- Headers and icon buttons — muted, hover — foreground, no background; each column has its own 14px icon before the text.
- `#` column on the left (row number), the table became 11-column.
- "Add Transaction" returned to the toolbar right of "Send Callback"; "Export" is now in the header.
- Footer: `sticky` `tfoot` with `bg-background`, "Total N" on the left, `CalculateCell` under Amount (Sum / Avg / Count / Min / Max via `DropdownMenu`), the rest — empty cells.
- Validation: `web-design-guidelines` (hierarchy and states), `make-interfaces-feel-better` (numbers, muted/hover), `design-system` (tokens only).

### 2026-11-04 — data export

- `Export` in the headers of payments, analytics and balance: CSV, JSON, XLSX, JPG, PNG. No new dependencies: CSV/JSON by hand, XLSX — minimal zip, images — canvas. Details — the "Export" section.
- Export works on data, not DOM, so table virtualization does not get in its way.

### 2026-11-04 — inactive "Fundraising" and "Donations"

- Menu items became muted-colored buttons: click does not navigate but opens a right `Sheet` with the title "Section is under development", a "Follow the news" button (Telegram) and Telegram / X icons.
- `SocialLinks` gained `labels` to reuse existing icons without duplicating paths.

### 2026-11-04 — gap in statistics

- Between the project strip and day tabs there is now the same inset as on balance: `flex min-h-0 flex-1 flex-col gap-3`, `mt-2` removed. Previously `mt-2` added to the project strip's `pb-4`, and the page differed by 8px.

### 2026-11-04 — no vertical lines, plate background on all pages

- Vertical column separators removed: `.table-grid` keeps only `border-bottom` on `th`/`td`. The horizontal grid preserves row rhythm, but the table stopped looking like a lattice.
- The plate (header + content) moved to `bg-background` — the darkest layer, darker than `bg-card` cards, so the working surface reads as recessed and cards and column headers as raised. Cards inside keep `ring-1 ring-foreground/10`.

### 2026-11-05 — table footer always at bottom, copy tooltip

- The payments table footer is pinned to the viewport bottom even with few rows: `fillerHeight` stretches `tbody` with an empty row to `scroller.clientHeight − thead − tfoot − total × rowHeight`. Without it `tfoot` would sit right after the last row.
- Copying from `CopyableValue` is confirmed by a "Copied" tooltip above the element (1.5 s) and a hidden `output` for screen readers. The Sonner toast for these values was removed to avoid duplicate confirmation; `useCopyToClipboard` accepts `{ silent: true }`.
- Toast remains for "Copy link" and other actions where the copied element is not a stable table cell.

### 2026-11-05 — project card per Paper reference

- The card moved to the two-layer Paper layout: outer `bg-card p-0.5`, body `bg-secondary p-1.5`; 24px header with `text-sm/4` name and an always-visible 24px settings button.
- Network moved from a separate row into a badge on the coin avatar: `CurrencyIcon` 34px (`size-8.5`), `NetworkIcon` 14px (`size-3.5`), `ring-2 ring-secondary`. The icon fills the badge without inner padding — otherwise the outline reads as double.
- Amount and USD equivalent are now in one column right of the avatar: number and currency `text-sm/4.5 font-medium`, USD `text-xs/4 text-muted-foreground`; USD aligns to the amount's left edge. No separate network row and no separate USD block under the row anymore.
- Card without a goal — 76px, with a goal — 88px due to the progress bar. `font-semibold`, `leading-none` and fixed height removed.

### 2026-11-06 — "Fundraising" and "Donations" open a popup

- Clicking inactive sidebar sections opens not a right `Sheet` but a centered `Dialog` (`components/coming-soon-dialog.jsx`).
- Popup height — content-driven (`hug`), no full-screen stretch. Instead of the "Follow the news" button and small icons — two secondary Telegram / X buttons with text and icon (`SocialLinks variant="buttons"`).

### 2026-11-06 — cell alignment by header

- `TableHead` got the same horizontal insets as `TableCell` (`px-3`), and the sort button — `px-0`: header label and cell text start on the same vertical.
- For right-aligned sortable columns the sort icon stands before the label (`iconSide="start"`), so on the right edge it is the label and number that align, not the icon.
- The Actions column in products and services is right-aligned — like its buttons.

