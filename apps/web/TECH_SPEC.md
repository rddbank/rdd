# TECH_SPEC — Red Diamond Pay Merchant Dashboard

Status: draft v1.0  
Date: 2026-10-29  
Scope: authorization, data, permissions, API, search, export, webhooks, notifications  
Related documents: `PRD.md` — product requirements, `DESIGN.md` — visual rules, `ROADMAP.md` — work order

---

## 1. Architecture and boundaries

- The dashboard — Next.js 16 (App Router), React 19, JavaScript/JSX. Lives separately from the payment page.
- Backend — REST API; live updates — Phoenix WebSocket (`NEXT_PUBLIC_WS_URL`).
- **Non-custodial:** the dashboard does not hold funds, private keys or a payout balance. Money goes directly to the merchant's wallet.
- Source of truth for a payment — the blockchain. The backend indexes the chain and serves a read model; the dashboard does not determine status itself.
- Mock mode (`src/lib/mock/`) — development only. It is not a contract and must not define the shape of real data.

### What changes compared to the current code

| Now | Target state |
|---|---|
| `AuthGuard` only checks for a wallet in TonConnect | Backend session issued after signing a challenge |
| `GET /api/projects/wallet/:wallet` returns projects by wallet | `GET /api/projects` returns projects by membership |
| Search only by `tx.id` on the client | Server-side search across all fields + fast client path |
| No roles or members | `project_members`, permission checks on every request |
| No export | Server-side CSV by filters |
| Callback URL is set in every payment | Webhook at project level + override in payment |
| No webhook delivery status | `webhook_status`, `webhook_attempts` on the transaction |

## 2. Identity and session

### Model

- Identity — the TON wallet address. There is no separate `users` table.
- There is no registration. Connecting a wallet is the only sign-in.
- One wallet can be a member of several projects with different roles.
- The payout wallet (`projects.wallet_address`) and the member wallet are different entities. An accountant's login does not change where the money goes.

### Authorization flow

1. The client connects TonConnect and gets an address.
2. `POST /api/auth/nonce` with the address → backend creates a one-time `nonce` (TTL 5 minutes).
3. The client calls `tonConnectUI.signData({ type: "text", payload: nonce })`.
4. `POST /api/auth/verify` with address, public key, signature and `ton_proof`.
5. Backend verifies domain, payload, `timestamp` and signature, creates a session.
6. Session — HttpOnly cookie `rd_session`, `Secure`, `SameSite=Lax`, 7-day lifetime with sliding renewal.
7. `POST /api/auth/logout` or disconnecting the wallet ends the session.
8. `GET /api/auth/me` returns the address and memberships with roles.

### Address normalization

- The database stores the canonical raw TON address (`0:...`).
- The UI shows the friendly form (`EQ...` / `UQ...`).
- Address comparison uses the canonical form; bounceable/non-bounceable does not create a duplicate.
- When adding a member, the UI shows the full address for confirmation, not a truncated one.

### Current state

`src/app/layout.js` and `src/hooks/useAppWallet.js` only know the TonConnect address. There is no server session. This is the first piece of tech debt closed before P0 features.

## 3. Data model

### `projects`

Existing fields are preserved: `id`, `project_uid`, `project_name`, `description`, `wallet_address`, `network_id`, `currency_symbol`, `min_amount`, `max_amount`, `goal`, `merchant_url`, `created_at`.

Added:

| Field | Type | Purpose |
|---|---|---|
| `required_confirmations` | int, nullable | Confirmation threshold override |
| `webhook_enabled` | boolean | Integration kill switch |
| `deleted_at` | timestamptz, nullable | Soft delete, 30 days for restore |

### `project_members`

```sql
create table project_members (
  project_uid    text not null references projects(project_uid) on delete cascade,
  wallet_address text not null,
  role           text not null check (role in ('owner', 'admin', 'accountant', 'support')),
  added_by       text,
  created_at     timestamptz not null default now(),
  last_seen_at   timestamptz,
  primary key (project_uid, wallet_address)
);

create index project_members_wallet_idx on project_members (wallet_address);
```

- `added_by` — the wallet of whoever added the member. For the first Owner — `null` (created together with the project).
- `last_seen_at` is updated on `GET /api/auth/me` or entering the project. `Connected` / `Never connected` is computed from it.
- `invites` is not needed: membership is created immediately. Invitation = adding an address.
- Member removal is `delete`, not soft delete. History stays in `audit_log`.

### `audit_log`

```sql
create table audit_log (
  id           bigserial primary key,
  project_uid  text not null,
  actor_wallet text not null,
  action       text not null,
  target_type  text,
  target_id    text,
  meta         jsonb not null default '{}',
  created_at   timestamptz not null default now()
);

create index audit_log_project_idx on audit_log (project_uid, created_at desc);
```

Minimum actions:

- `member.added`, `member.role_changed`, `member.removed`
- `project.wallet_changed`, `project.deleted`, `project.restored`, `project.ownership_transferred`
- `link.canceled`
- `webhook.updated`, `webhook.secret_rotated`, `webhook.resent`, `webhook.test_sent`
- `export.created`
- `notification.settings_updated`

Append-only: update and delete are forbidden at the API and database permission level.

### `transactions`

Existing fields: `id`, `project_uid`, `amount`, `currency_symbol`, `status`, `event_timestamp`, `from_address`, `wallet_address`, `network`, `country`, `title`, `error_code`, `error_message`, `failure_stage`, `error_details`.

Added:

| Field | Type | Purpose |
|---|---|---|
| `link_uid` | text, unique | Public link ID before payment |
| `created_at` | timestamptz | Link creation time |
| `paid_at` | timestamptz, nullable | Confirmation time |
| `order_id` | text, nullable | Merchant's external order ID |
| `expires_at` | timestamptz, nullable | Link payment deadline |
| `canceled_at` | timestamptz, nullable | Cancellation time |
| `confirmations` | int, default 0 | Current confirmation count |
| `required_confirmations` | int, nullable | Threshold at payment time |
| `webhook_status` | text, nullable | `pending`, `sent`, `failed`, `dead` |
| `webhook_attempts` | int, default 0 | Attempt count |
| `webhook_last_at` | timestamptz, nullable | Last attempt time |

`event_timestamp` — event time on the network, `created_at` — link creation, `paid_at` — confirmation. These are three different points, and CSV/analytics use them separately.

**ID = hash.** There is no separate `tx_hash`. `transactions.id` is the on-chain hash for a paid payment.

**Unpaid link.** A link before payment has no hash yet. Therefore:

- `link_uid` exists from creation and is used in the URL, API and search;
- `id` is filled when the payment appears on the network;
- the UI shows `id ?? link_uid` in the ID column, the hash in details if present;
- after payment `link_uid` is preserved so old links and redirects keep working.

This is not a separate `tx_hash` field: the hash remains `id`, and `link_uid` is the link identifier, not the transaction's.

**Primary key.** The current table uses `id` as the primary key, but an unpaid link has no hash yet. Therefore:

- primary key — `link_uid` (or surrogate `uid`);
- `id` — nullable, unique;
- API `/api/transactions/:id` accepts both `id` and `link_uid`;
- foreign keys and webhook deliveries reference `link_uid`, not the nullable `id`.

Uniqueness: `transactions.id` — globally unique; `link_uid` — globally unique. Hashes from different networks do not collide in practice; if a collision appears, the key becomes composite `(network, id)`.

### `webhook_endpoints`

```sql
create table webhook_endpoints (
  project_uid         text primary key references projects(project_uid) on delete cascade,
  url                 text not null,
  secret_encrypted    text not null,
  events              text[] not null default '{payment.confirmed,payment.failed}',
  enabled             boolean not null default true,
  success_redirect_url text,
  failed_redirect_url  text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
```

- The secret is encrypted on the backend (KMS or AES-GCM with a key outside the database). The API returns only a mask and creation time.
- The secret is shown once on creation/rotation.
- URL is `https://` only. HTTP is rejected.

### `webhook_deliveries`

```sql
create table webhook_deliveries (
  id              text primary key,
  project_uid     text not null,
  link_uid        text not null,
  event           text not null,
  status          text not null check (status in ('pending', 'sent', 'failed', 'dead')),
  attempts        int not null default 0,
  last_status_code int,
  last_error      text,
  next_retry_at   timestamptz,
  created_at      timestamptz not null default now(),
  delivered_at    timestamptz
);
```

Delivery logs are not shown in the dashboard. They are available in documentation and via API. In the UI — only the `webhook_status` / `webhook_attempts` aggregate in payment details.

### `notifications` and `notification_settings`

```sql
create table notifications (
  id           text primary key,
  project_uid  text not null,
  wallet_address text not null,
  type         text not null,
  payload      jsonb not null default '{}',
  read_at      timestamptz,
  created_at   timestamptz not null default now()
);

create table notification_settings (
  project_uid    text not null,
  wallet_address text not null,
  events         jsonb not null default '{"payment.failed": true, "webhook.dead": true, "payment.stuck": true}',
  channels       jsonb not null default '{"in_app": true, "telegram": false, "email": false}',
  stuck_after_minutes int not null default 30,
  primary key (project_uid, wallet_address)
);
```

## 4. Transaction statuses

| Status | Meaning | Terminal |
|---|---|---|
| `created` | Link created, no payment | No |
| `pending` | Payment detected, confirmations below threshold | No |
| `processing` | Confirmations accumulating (compatibility with current UI) | No |
| `confirmed` | Confirmation threshold reached | Yes |
| `failed` | Error, insufficient amount, wrong network, expiration | Yes |
| `canceled` | Link canceled before payment | Yes |
| `refunded` | Refund (P2) | Yes |

Transitions:

```
created ──> pending ──> processing ──> confirmed
   │            │            │
   │            └────────────┴──> failed
   └──> canceled
confirmed ──> refunded (P2)
```

Rules:

- `success` — legacy alias of `confirmed`. Normalized to `confirmed` on read, not used in new records.
- `completed` — legacy alias of `confirmed` for product transactions.
- `canceled` does not delete the record. A canceled link stays in the table and CSV.
- Cancellation is allowed only from `created` and `pending`.
- `failed` does not go back to `pending`; a second payment is a new link.

## 5. Explorer URL

The mapping is stored on the backend or in frontend config and is not hardcoded in components.

| Network | Explorer | Link format |
|---|---|---|
| TON | Tonviewer | `https://tonviewer.com/transaction/{hash}` |
| Ethereum | Etherscan | `https://etherscan.io/tx/{hash}` |
| TRON | Tronscan | `https://tronscan.org/#/transaction/{hash}` |

Rules:

- The link is built only if network and hash are known.
- Unknown network — the link is hidden, copying remains.
- In mock mode an ID like `tx_...` is not a hash: the external link is hidden or the mock generates a realistic hash for the network. A link to "not found" is not allowed in a demo.
- `target="_blank"` + `rel="noreferrer"`.

## 6. Permissions and access

### Permission matrix

Permissions are checked by keys, not by role hierarchy: Support can resend webhooks but cannot export CSV.

| Permission | Owner | Admin | Accountant | Support |
|---|---|---|---|---|
| `transactions.view` | ✓ | ✓ | ✓ | ✓ |
| `transactions.export` | ✓ | ✓ | ✓ | — |
| `links.create` | ✓ | ✓ | — | — |
| `links.cancel` | ✓ | ✓ | — | — |
| `webhooks.resend` | ✓ | ✓ | — | ✓ |
| `webhooks.manage` | ✓ | ✓ | — | — |
| `refunds.create` | ✓ | ✓ | — | — |
| `analytics.view` | ✓ | ✓ | ✓ | ✓ |
| `project.settings` | ✓ | ✓ | — | — |
| `project.wallet` | ✓ | — | — | — |
| `members.manage` | ✓ | ✓ | — | — |
| `project.delete` | ✓ | — | — | — |
| `project.transfer` | ✓ | — | — | — |

### Enforcement

- Middleware: `requireProjectRole(projectUid, permission)`.
- Order: session → project membership → permission → handler.
- 401 — no session. 403 — no membership or permission. 404 — project not found or inaccessible (we do not reveal the existence of someone else's project).
- The UI hides buttons, but the backend remains the source of truth.
- All requests are filtered by `project_uid` from membership, not by a client-supplied value without verification.

### Owner invariants

- A project always has at least one Owner.
- The last Owner cannot be removed or demoted.
- Ownership transfer: the current Owner picks a member, confirms the action, the target wallet gets the Owner role, the current one becomes Admin. Both actions — in one transaction and in `audit_log`.
- Payout wallet change — Owner only, with a repeated challenge signature and an `audit_log` entry.

### Project list

- `GET /api/projects` returns projects where `project_members.wallet_address = session.wallet`.
- The project role is returned together with the project.
- `GET /api/projects/wallet/:wallet` remains temporarily for compatibility but is not used by the new client and is marked deprecated.
- Projects with `deleted_at` are not returned, except the restore scenario.

## 7. API

Response format is preserved: `{ "status": "ok", ... }`. Errors: `{ "error": "...", "code": "...", "details": ... }`.

### Auth

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/nonce` | One-time nonce for signing |
| POST | `/api/auth/verify` | Signature verification and session issue |
| POST | `/api/auth/logout` | Session termination |
| GET | `/api/auth/me` | Address, memberships, roles |

### Projects and members

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/projects` | Projects by membership |
| POST | `/api/projects` | Create project; creator becomes Owner |
| GET | `/api/projects/:uid` | Project + current user's role |
| PATCH | `/api/projects/:uid` | Settings; `project.settings` permission |
| DELETE | `/api/projects/:uid` | Soft delete; `project.delete` permission |
| GET | `/api/projects/:uid/members` | Members; `members.manage` permission |
| POST | `/api/projects/:uid/members` | Add address + role; `members.manage` permission |
| PATCH | `/api/projects/:uid/members/:wallet` | Change role |
| DELETE | `/api/projects/:uid/members/:wallet` | Remove member |
| POST | `/api/projects/:uid/transfer` | Ownership transfer |
| GET | `/api/projects/:uid/audit` | Audit log; `members.manage` permission |

### Transactions

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/transactions?project_uid=&q=&status=&currency=&network=&from=&to=&cursor=&limit=` | List and search |
| GET | `/api/transactions/:id` | Details: confirmations, webhook_status, order_id |
| POST | `/api/transactions` | Create link (alias of the current `/api/transaction/no_signature`) |
| POST | `/api/transactions/:id/cancel` | Cancel link |
| POST | `/api/transactions/:id/webhook/resend` | Redelivery |
| GET | `/api/projects/:uid/transactions/export?format=csv&...` | CSV by filters |

Current `/api/transaction/:id/status`, `/api/transactions/callbacks` and `/api/transaction/no_signature` are kept as compatibility aliases during migration.

Idempotency:

- `POST /api/transactions` accepts `Idempotency-Key`; a repeat with the same key returns the same link.
- `POST /api/transactions/:id/cancel` is idempotent: a repeated call returns `canceled`.
- `POST /api/transactions/:id/webhook/resend` creates a new delivery; a repeated click does not break state.

### Webhooks and notifications

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/projects/:uid/webhook` | Settings without secret |
| PUT | `/api/projects/:uid/webhook` | URL, events, redirect, enabled |
| POST | `/api/projects/:uid/webhook/secret` | Secret rotation, shown once |
| POST | `/api/projects/:uid/webhook/test` | Test event |
| GET | `/api/notifications?project_uid=` | Notification list |
| POST | `/api/notifications/:id/read` | Mark as read |
| GET | `/api/projects/:uid/notifications/settings` | Current member's settings |
| PUT | `/api/projects/:uid/notifications/settings` | Events, channels, stuck threshold |

### Analytics

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/projects/:uid/analytics?period=30d&compare=previous` | Project metrics |

## 8. Global search

### Query parsing

1. Trim, collapse whitespace. For text fields — case-insensitive.
2. Split into terms by spaces. All terms are combined with **AND**; each term may match any field.
3. Number term: `^[0-9]+([.,][0-9]+)?$` → amount.
4. Token term: `^[A-Za-z][A-Za-z0-9]{1,9}$` — currency candidate.
5. If the query has a numeric term and a token, the token is treated as currency (`137.000043 ETH`). If there is no number, the token is searched both as currency and as text: `title`, `order_id`, addresses.
6. Hash term: length ≥ 16 and valid characters → exact match against `transactions.id` or `link_uid`.
7. The rest — `from_address`, `wallet_address`, `title`, `order_id`.

### Amount comparison

- The query amount is converted to atomic units by the currency's decimals: `137.000043` → `137000043` at decimals = 6.
- Comparison is by number, not by the formatted string in the table.
- If no currency is given, all currencies with a matching value are compared.
- Decimal separator — `.` or `,`.

### Execution

- Empty query — the current live list.
- Non-empty query — server-side `GET /api/transactions?q=...` with 200 ms debounce and cancellation of the previous request.
- Minimum query length — 2 characters; a single-character query is not sent.
- For the already-loaded 500 rows an instant client-side filter is allowed as a first step, but the server response remains the source of truth.
- Empty result — a "nothing found" state inside the table, not a blank screen.

## 9. CSV export

### Contract

- Format: UTF-8 with BOM, comma separator, RFC 4180, all fields quoted.
- Amounts — decimal string with full precision, no thousand separators and no rounding.
- Dates — ISO 8601 UTC.
- File name: `transactions_<project_uid>_<from>_<to>.csv`.
- Export is built on the server by the same filters as the table: `status`, `currency`, `network`, `from`, `to`, `q`.
- Limit — 100,000 rows per file; on exceed the API returns `413` asking to narrow the period. Async jobs — later.
- Streaming: the file is not assembled fully in memory.

### Columns

| Column | Value |
|---|---|
| `link_uid` | Link ID |
| `id` | On-chain hash; empty for an unpaid link |
| `created_at` | Link creation |
| `paid_at` | Confirmation time |
| `title` | Title / purpose |
| `amount` | Full amount |
| `currency` | Currency symbol |
| `network` | Network |
| `status` | Status |
| `confirmations` | Current confirmations |
| `required_confirmations` | Threshold |
| `from_address` | Sender |
| `to_address` | Payout wallet |
| `order_id` | External order ID |
| `webhook_status` | Delivery status |
| `webhook_attempts` | Attempt count |
| `error_code` | Error code, if failed |

### Protection

- Values starting with `=`, `+`, `-`, `@` are escaped with a `'` prefix so Excel does not execute a formula.
- Permission `transactions.export`: Owner, Admin, Accountant.
- The export fact is written to `audit_log` (`export.created`) with filters and row count.

## 10. Webhooks

### Events

| Event | When sent |
|---|---|
| `payment.created` | Link created |
| `payment.confirmed` | Confirmation threshold reached |
| `payment.failed` | Payment ended with an error |
| `payment.canceled` | Link canceled before payment |

`payment.pending` and intermediate confirmations are not sent: they create noise and are not a business event.

### Payload

```json
{
  "id": "evt_01J8Z3K4M5N6P7Q8R9S0T1U2V3",
  "event": "payment.confirmed",
  "created_at": "2026-10-29T14:31:00Z",
  "project_uid": "prj_rd_store",
  "data": {
    "id": "0x7d3e...",
    "link_uid": "link_9f3a21c7d84b",
    "status": "confirmed",
    "amount": "137.000043",
    "currency": "ETH",
    "network": "Ethereum",
    "from_address": "0x...",
    "to_address": "0x...",
    "confirmations": 12,
    "required_confirmations": 12,
    "order_id": "ORDER-1042",
    "created_at": "2026-10-29T14:29:12Z",
    "paid_at": "2026-10-29T14:31:00Z"
  }
}
```

### Signature

Header:

```
X-RD-Signature: t=1793284260,v1=<hex hmac sha256>
```

The signed string is `"{t}.{raw_body}"` with the project secret. Verification:

1. Parse `t` and `v1`.
2. Reject if `|now - t| > 300` seconds.
3. Compute HMAC SHA256 of `"{t}.{raw_body}"`.
4. Compare in constant time.
5. Process the event idempotently by `id`.

### Delivery and retries

- Request timeout — 10 seconds.
- Success — any `2xx`.
- `4xx`, except `408` and `429` — final error, no retries.
- `5xx`, timeout, `408`, `429` — retry.
- Default schedule: 1 min, 5 min, 30 min, 2 h, 6 h. 5 attempts total.
- After the last attempt — `dead`, `webhook.dead` notification.
- Delivery is at-least-once. Order is not guaranteed; the merchant deduplicates by `id`.
- Manual resend creates a new delivery with a new `id` and the same event.
- SSRF protection: HTTPS only, blocking of private/loopback/link-local addresses, DNS check on every attempt, no redirects.

### Dashboard settings

- URL, events, success/failed redirect, test event.
- The secret is shown once, stored masked.
- Secret rotation: the old one works for 24 hours so the merchant has time to update config.
- API keys and full delivery logs — in documentation, not in the dashboard.

## 11. Notifications

### Events

| Type | Trigger | Recipients |
|---|---|---|
| `payment.failed` | Payment moved to `failed` | Owner, Admin, Support |
| `webhook.dead` | Delivery exhausted attempts | Owner, Admin, Support |
| `payment.stuck` | `pending` / `processing` longer than `stuck_after_minutes` | Owner, Admin, Support |

### Channels

- **In-app** — first channel. Stored in `notifications`, delivered via WebSocket, fallback — polling.
- **Telegram** — later; requires chat linking.
- **Email** — later; requires an address not currently in the model.

### Rules

- One notification per event and transaction.
- `payment.stuck` is sent once per transaction, not repeated.
- Settings — per project + wallet. By default all three events are on, in-app channel.
- A notification does not replace a webhook: the webhook is for the merchant's system, the notification is for a human.

## 12. Analytics

`GET /api/projects/:uid/analytics?period=30d&compare=previous`

Metrics:

| Metric | Formula |
|---|---|
| `created_links` | All links created in the period |
| `paid_count` | `confirmed` in the period |
| `success_rate` | `confirmed / (confirmed + failed)` |
| `conversion` | `confirmed / created_links` |
| `average_check` | Sum of confirmed / `paid_count`, separately per currency |
| `volume_by_currency` | Sum of confirmed by currency |
| `previous_period` | Same metrics for the previous period |

Rules:

- Amounts of different currencies are not added into one number.
- The period is computed by link `created_at`; `paid_at` — for paid ones.
- Timezone — UTC in API, local in UI.
- "Top projects" is available only within the user's membership.

## 13. Errors and idempotency

Format:

```json
{
  "error": "Project not found",
  "code": "project_not_found",
  "details": null
}
```

Minimum codes:

- `unauthorized`, `forbidden`, `not_found`, `validation_error`
- `link_already_paid`, `link_canceled`, `link_expired`
- `webhook_not_configured`, `webhook_delivery_failed`
- `export_too_large`
- `rate_limited`

Rules:

- An error does not reveal the existence of someone else's project.
- `POST /api/transactions` is idempotent by `Idempotency-Key`.
- Repeated cancel and repeated resend do not create duplicates.
- Webhook errors do not affect the payment status.

## 14. Security

- TLS is required.
- Session — HttpOnly cookie; CSRF protection for unsafe methods (`SameSite=Lax` + token if needed).
- Nonce is one-time, TTL 5 minutes, bound to address and domain.
- Webhook secrets are encrypted, not logged, not returned after creation.
- Private keys never leave the user's wallet.
- Rate limits: auth nonce — 10/min per IP, search — 60/min per session, export — 5/hour per project.
- Audit log is append-only.
- CSP and inline-script ban — where possible after stabilization.
- No API keys or secrets in the client bundle.

## 15. Performance

| Scenario | Target |
|---|---|
| First dashboard load | < 2.5 s |
| Search over loaded selection | < 100 ms |
| Server-side search | p95 < 300 ms |
| Opening details | < 200 ms |
| Export of 10,000 rows | < 10 s |
| Live update | batch 150 ms, as now |

- Table: 500 rows, virtualization, `MAX_TRANSACTIONS = 500`.
- Server-side list: cursor pagination by 50, but the current UI may keep loading the whole project up to 500.
- Indexes: `transactions (project_uid, event_timestamp desc)`, `transactions (project_uid, status)`, `transactions (network, id)`, `transactions (link_uid)`.
- `title` search — trigram index as data grows.

## 16. Migrations and compatibility

1. Create `project_members`, `audit_log`, `webhook_endpoints`, `webhook_deliveries`, `notifications`, `notification_settings`.
2. Fill `project_members` from `projects.wallet_address` with the `owner` role.
3. Add transaction fields; for existing records `link_uid = id`; after backfill make `link_uid` the primary key, `id` — nullable unique.
4. Add the `canceled` status; read `success` and `completed` as `confirmed`.
5. Switch the project list to membership; keep the old endpoint deprecated.
6. Update mock data: `link_uid`, confirmations, webhook status, realistic TON hashes.
7. Update locales: `status.canceled`, detail, search, export, members, notifications keys — for 37 languages.

Migrations are additive. Removing old fields — after the new client has run one release cycle.

## 17. Testing

- **Unit:** search parser, amount-to-atomic-units conversion, webhook signature, CSV escaping.
- **Integration:** permission matrix (role × action), Owner invariants, link cancellation, redelivery.
- **Contract:** detail fields, search, webhook payload.
- **E2E (mock):** search `137.000043 ETH`, opening details, export, link cancellation, adding a member.
- **Load:** 10,000 transactions — search and export.
- **Security:** attempt to access someone else's project, SSRF via webhook URL, signature forgery.

## 18. Open technical questions

1. Session: HttpOnly cookie or bearer token for a future mobile client?
2. Nonce TTL and re-signing policy on payout wallet change.
3. Default confirmation threshold for TON and EVM — fixed or project setting only?
4. Exact webhook retry schedule and behavior on `429`.
5. Export limit: 100,000 rows or fewer.
6. Telegram channel: linking via bot or via Telegram Mini App?
7. Is `payment.pending` needed for merchants with instant fulfillment?
8. `link_uid` retention after payment: indefinite or with TTL.
