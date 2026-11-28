# ROADMAP — Red Diamond Pay Merchant Dashboard

Status: draft v1.0  
Date: 2026-10-29  
Related documents: `PRD.md` — why and what, `TECH_SPEC.md` — how, `DESIGN.md` — visual rules

Status legend: **Not started** · **Partially** · **In progress** · **Done**

---

## 1. Foundation (before P0)

Without this, P0 features will have to be rewired for permissions and membership.

| ID | What | Why | Done criteria | Dependencies | Size | Status |
|---|---|---|---|---|---|---|
| F-1 | `project_members` and `audit_log` schema + migrations | Roles, membership, action history | Tables created; existing projects got an Owner; audit log is written | — | S | Not started |
| F-2 | Wallet-signature session | Currently `AuthGuard` only checks for a wallet | Nonce → `signData` → verify → HttpOnly cookie; `GET /api/auth/me` returns address and roles | TonConnect | M | Partially |
| F-3 | Project list by membership + permission middleware | A project must be visible to an accountant and support | `GET /api/projects` filters by `project_members`; every request checks permission; permission matrix covered by tests | F-1, F-2 | M | Not started |
| F-4 | Contract fields: `link_uid`, `order_id`, `created_at`, `paid_at`, `confirmations`, `required_confirmations`, `webhook_status`, `webhook_attempts` | Details, search and CSV are incomplete without these fields | Backend returns the fields in list and details; mock updated | Backend | S–M | Not started |

**Rule:** F-1 and F-3 are merged before or together with the first P0 feature. Otherwise export, link cancellation and details will be available without permission checks.

## 2. P0 — daily work

| ID | What | Why | Done criteria | Dependencies | Size | Status |
|---|---|---|---|---|---|---|
| P0-1 | **Transaction details 2.0** | Support and accounting verify a payment without jumping across five tabs | Sheet shows confirmations, ID/hash, explorer, order ID and webhook status; on failed — reason and code; copy and external link work | F-4 | M | Partially |
| P0-2 | **Global search** | Find a payment by any fragment — a daily operation | Searches by ID/hash, from, to, amount, currency, title, order ID; `137.000043 ETH` is parsed as amount + token; amount is compared in atomic units; empty result is explained | F-4 | S–M | Partially |
| P0-3 | **CSV export** | Month-end closing without manual transfer | Server-side export by current filters and period; UTF-8 BOM; full amounts; all columns from `TECH_SPEC.md`; limit and formula escaping | F-3, F-4 | M | Not started |

### P0 order

1. F-1 → F-2 → F-3 → F-4.
2. P0-1 "Details" — the first user-facing result.
3. P0-2 "Search" — if the backend does not yet return confirmations, search goes first because it is not blocked.
4. P0-3 "CSV" — after the fields stabilize.

### P0 release criteria

- [ ] F-1…F-4 are in production, not in mock.
- [ ] Details, search and CSV work on real data.
- [ ] Explorer links are valid for supported networks; in mock the link does not lead to "not found".
- [ ] CSV is not truncated by the 500-row limit.
- [ ] Permission matrix is covered by integration tests.
- [ ] Both themes, 768px, console without errors, `npm.cmd run lint` passes.
- [ ] Metrics telemetry from `PRD.md` is enabled.
- [ ] Documentation reflects actual behavior.

## 3. P1 — operational maturity

| ID | What | Why | Done criteria | Dependencies | Size | Status |
|---|---|---|---|---|---|---|
| P1-1 | **Notifications + settings** | The merchant learns about a problem before the client | Events `payment.failed`, `webhook.dead`, `payment.stuck`; a separate settings section; in-app delivery; no duplicates | F-3, P1-3 | M | Not started |
| P1-2 | **Roles and members + audit log** | An accountant and support must not get the owner's wallet | Owner adds an address and role, changes and removes; a member sees the project after connecting; the last Owner cannot be removed; actions in audit log | F-1, F-3 | L | Not started |
| P1-3 | **Integrations: project webhook** | A merchant with an integration should not enter a callback in every payment | URL, secret, events, retries, test event, success/failed redirect; override in payment; delivery status in details | F-4 | M–L | Partially |
| P1-4 | **Project analytics** | Understand conversion and average check, not just a list | Conversion, success rate, average check by currencies, period comparison, top projects within membership | F-3 | M | Partially |
| P1-5 | **Link actions** | Unpaid links should not hang around | Copy, cancel for `created` / `pending`, details; after cancellation the link cannot be paid; the record remains with `canceled` status | F-3, F-4 | S–M | Partially |

### P1 release criteria

- [ ] Roles and permission checks work on all pages, not only in payments.
- [ ] A member sees the project after connecting a wallet.
- [ ] Webhook is configured at the project level; a test event arrives.
- [ ] Notifications arrive for the three events and are not duplicated.
- [ ] Analytics does not add different currencies into one number.
- [ ] A canceled link cannot be paid.
- [ ] Audit log contains actions with member list, roles and payout wallet.

## 4. P2 — later

| ID | What | Return condition | Status |
|---|---|---|---|
| P2-1 | **Refunds**: full and partial, status, link to the original payment | After stable P0–P1 and understanding who performs the refund: Owner/Admin | Not started |
| P2-2 | **Recurring invoices**: a new invoice on a schedule, the client pays manually | When demand appears; this is not auto-debit | Not started |
| P2-3 | **Accounting integrations**: QuickBooks / Xero | When manual CSV becomes insufficient | Not started |

## 5. Out of scope

- Auto-swap and conversion from reserve. When it returns — the fee is called "Conversion fee", not "spread".
- Auto-debit and subscriptions: a non-custodial wallet has no mandate.
- Customer catalog / CRM.
- Viewer.
- A separate invoice list: link = transaction.
- API keys and webhook logs in the UI — documentation only.
- Compliance reports — not planned.
- Mobile version of the dashboard.

## 6. Cross-team dependencies

| Dependency | Who is needed | Blocks |
|---|---|---|
| `confirmations`, `required_confirmations` fields | Backend / indexer | P0-1, P0-2 |
| `webhook_status`, `webhook_attempts` | Backend / webhook service | P0-1, P1-3 |
| `link_uid` for unpaid links | Backend | P0-1, P1-5, P0-3 |
| Network → explorer URL mapping | Backend / frontend | P0-1 |
| Server-side export | Backend | P0-3 |
| Wallet-signature session | Backend | F-2, F-3, all P1 |
| Webhook infrastructure and retries | Backend | P1-3, P1-1 |
| Notification channel | Backend + product | P1-1 |

## 7. Changelog

- 2026-10-29 — document created. P0: details, search, CSV. P1: notifications, roles, integrations, analytics, link actions. P2: refunds, recurring invoices, accounting. The roles foundation is moved before P0.
