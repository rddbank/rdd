# PRD — Red Diamond Pay Merchant Dashboard

Status: draft v1.0  
Date: 2026-10-29  
Product: Red Diamond Pay merchant dashboard  
Related documents: `TECH_SPEC.md` — implementation, `DESIGN.md` — visual rules, `ROADMAP.md` — work order and statuses, `AGENTS.md` — development conventions

---

## 1. Problem

The merchant already accepts cryptocurrency but cannot quickly answer three daily questions:

1. **Did the money arrive?** Need to find a specific payment and confirm it is confirmed.
2. **How to prove the payment?** A client writes "I paid", and an independent-from-the-dashboard trail is needed — hash, address, confirmations.
3. **How to hand data to the accountant?** An export for a period is needed, not manual row transfer.

The current dashboard shows a payment list but does not close these tasks: search only looks up by ID, details lack confirmations and an explorer link, there is no export, no team access. As a result, payment reconciliation moves to correspondence and manual verification.

### Evidence

External market (research conducted in October 2026):

- 19% of US SMBs accept cryptocurrency, 37% view it positively, another 33% are ready to enable acceptance (JD Power / ABA, January 2026).
- 42% of stablecoin holders want to pay with them, actually 28% do (PYMNTS, 2026).
- $401B in stablecoin payments in the first 8 months of 2026, +42% year over year; 58–64% of recipients are businesses (A&M / Allium).

Internal observations on the current product:

- Search in `src/hooks/payments.js` compares only `tx.id`.
- Transaction details show status, amount, network, date, from/to and error. No confirmations, explorer link or webhook status.
- Export is missing.
- Project members and roles are missing: access can only be transferred together with the owner's wallet.

## 2. Users

A role is a set of permissions inside a project, not a separate account. One wallet can be the owner of one project and the accountant of another. There is no registration: a wallet connects and becomes a session.

| Persona | Context | What they do in the dashboard | Success criterion |
|---|---|---|---|
| **Owner** | Founder or solo merchant. Accepts payments in TON and Red Diamond | Connects wallet, creates project and links, views payments, configures webhook, adds team | Confident the money arrived and can send a link to a client in a minute |
| **Accountant** | External or in-house accountant. Does not create payments | Views payments and analytics, exports CSV for a period | Closes the month without manual row transfer |
| **Support** | Answers clients in Telegram or email | Searches a payment by any fragment, opens details, checks explorer, resends webhook | Answers the client without switching across five tabs |
| **Admin** | Operational partner or employee | Creates links, cancels unpaid ones, manages settings and webhooks, manages members | Keeps integration and processes running |

## 3. Goals and metrics

**Product goal:** make the dashboard the place where a payment can be found, verified, exported and handed to the team in under a minute.

| Metric | Baseline | Target | How we measure |
|---|---|---|---|
| Time to find a payment | Not measured | < 10 seconds | Search instrumentation + usability test |
| Share of payments verified via details | Not measured | ≥ 80% | Details sheet opens on project payments |
| Projects with CSV export | 0 | ≥ 30% of active projects per month | Export counter |
| Webhooks delivered on first attempt | Not measured | ≥ 99% | Delivery logs |
| Time to first payment after wallet connect | Not measured | < 24 hours | Project and link creation funnel |
| "Where is my payment" inquiries | Not measured | −50% | Support tags |

Target values are refined after telemetry is enabled. Metrics do not promise GMV growth: the product is responsible for reconciliation and trust, not demand.

## 4. User stories

| ID | Story | Priority |
|---|---|---|
| US-1 | As an owner, I connect a TON wallet and immediately see my projects — no registration or password | P0 |
| US-2 | As an owner, I create a payment link and copy it to the client | P0 |
| US-3 | As support, I search a payment by hash, address, amount, token or title, including a query like `137.000043 ETH` | P0 |
| US-4 | As support, I open details and see confirmations, hash, explorer link and webhook status | P0 |
| US-5 | As an accountant, I export CSV with current filters and period to close the month | P0 |
| US-6 | As an owner, I cancel an unpaid link so it does not hang in the list | P1 |
| US-7 | As an admin, I configure the project webhook: URL, secret, events, retries, test event | P1 |
| US-8 | As an owner, I add an accountant's wallet with the Accountant role, and they see the project after connecting | P1 |
| US-9 | As support, I get notified about a failed payment or undelivered webhook before the client | P1 |
| US-10 | As an owner, I see conversion, average check and period comparison per project | P1 |

## 5. Functional requirements

Priorities and implementation order — in `ROADMAP.md`. This describes product behavior, not the data schema or pixels.

### 5.1 Payments and search

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-1 | Payment list with filters by status, currency, network and date, sorting by amount and totals | The list shows payments of the selected project; filters combine; the total is computed over the visible selection; an empty result is explained |
| FR-2 | Global search | Searches by ID/hash, from, to, amount, currency, title and order ID. Query `137.000043 ETH` is treated as amount + token. Case-insensitive. Amount is compared by full value, not by the abbreviated one in the table |
| FR-3 | Live list updates | New payments and status changes appear without reload; under `prefers-reduced-motion` animations are disabled |

### 5.2 Transaction details

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-4 | Payment details | Show status, amount, network, date, from, to, confirmations, ID/hash, explorer link, order ID and webhook status. On failed — reason, code, stage and technical details. Copying works |
| FR-5 | Webhook resend | Available from details if delivery already happened. Shows result and attempt count. Permission: Owner, Admin, Support |

### 5.3 Payment links

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-6 | Link creation | Owner or admin creates a link with amount, currency, purpose and optional callback/redirect overrides |
| FR-7 | Link management | A link is the same transaction, there is no separate invoice list. The row offers copy and cancel for `created` / `pending`, plus details. After cancellation the link cannot be paid, the record remains with `canceled` status |

### 5.4 Export

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-8 | CSV export | Exports the current selection honoring filters and period, not only the loaded 500 rows. UTF-8, full amounts without rounding, all significant fields. File name contains project and period. Permission: Owner, Admin, Accountant |

### 5.5 Integrations

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-9 | Project-level webhook | Configurable: URL, secret, events (`payment.created`, `payment.confirmed`, `payment.failed`, `payment.canceled`), retry policy and success/failed redirect. There is a test event. In the payment form settings can be overridden for a one-off case |
| FR-10 | Delivery status | Payment details show whether the webhook was delivered and how many attempts there were. Logs and API keys live in documentation, not in the dashboard |

### 5.6 Notifications

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-11 | Problem notifications | Events: failed, webhook not delivered, payment stuck longer than N minutes. There is a separate settings section with event and channel selection. A notification is not duplicated for the same event |

### 5.7 Team and access

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-12 | Project members | Owner or Admin adds a wallet address and role, changes role and removes a member. A member sees the project after connecting their wallet. The last Owner cannot be removed; ownership transfer is a separate action |
| FR-13 | Permission checks | Backend verifies membership and permission on every request. UI only hides unavailable actions. All changes to membership, roles and payout wallet are written to audit log |

### 5.8 Analytics

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-14 | Project analytics | Conversion, average check, period comparison, top projects. Extends the existing Statistic page, does not create a new section |

## 6. Non-functional requirements

| Category | Requirement |
|---|---|
| **Security** | Session is bound to a wallet signature; backend verifies membership and permission on every request. Private keys and webhook secrets never reach the client. The signing secret is shown once. All access and payout-wallet actions — in audit log |
| **Performance** | Search over loaded selection — up to 100 ms; server-side search — p95 up to 300 ms. Opening details — up to 200 ms. First dashboard load — up to 2.5 s on broadband. The table holds 500 rows with virtualization |
| **Continuity** | Dashboard downtime does not stop payment acceptance: the payment page and blockchain work independently. The non-custodial model requires no payout service |
| **Data integrity** | Amounts are stored and compared in atomic units, no float. Time is stored in UTC, displayed in local zone. Payment ID — on-chain hash; an unpaid link uses a separate `link_uid` |
| **UI accessibility** | WCAG 2.1 AA: keyboard navigation, visible focus, contrast, `prefers-reduced-motion`. All new keys are translated into 37 languages |
| **Browsers** | Last two versions of Chrome, Edge, Firefox, Safari. Dashboard — desktop-first, from 768px; mobile version is currently unavailable |
| **Privacy** | We store only wallet addresses and payment data. No customer catalog, email or phones |

## 7. Project boundaries

### In scope

- TON and the Red Diamond ecosystem.
- Payment list, search, filters, details.
- Payment links and actions on them.
- CSV export.
- Webhooks and notifications.
- Roles, members, audit log.
- Project analytics.

### Out of scope for the current release

- Auto-swap and conversion from reserve.
- Auto-debit and subscriptions: a non-custodial wallet has no debit mandate.
- Customer catalog / CRM.
- Viewer.
- A separate invoice list.
- API keys and webhook logs in the interface — documentation only.
- QuickBooks / Xero and other accounting integrations.
- Compliance reports.
- Refunds — P2, not in the current release.

## 8. Assumptions and dependencies

| Assumption | What happens if wrong |
|---|---|
| `transactions.id` is the on-chain hash | The explorer link leads nowhere. A separate hash is needed or the link is dropped |
| Backend returns `confirmations` and `required_confirmations` | The confirmations block is not rendered; details stay incomplete |
| Backend returns webhook status and attempt count | Delivery and resend cannot be shown |
| There is a network → explorer URL mapping | The link cannot be built; hash copying remains |
| Backend can build a project list by membership | Roles do not work: a project is visible only to the wallet owner |
| There is server-side export with filters | CSV gets truncated to the 500 loaded rows and becomes unusable for accounting |
| Webhook infrastructure already exists on the backend | The dashboard can only store settings but not deliver events |
| Wallet is the only identity | A member cannot be added before their first connection and roles cannot be distinguished |

## 9. Risks

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Backend ID is not a hash | Medium | High | Verify the contract before implementing details; if needed hide explorer and add hash |
| Mock data diverges from the real API | High | Medium | Contract tests on detail, search and webhook fields |
| Amount search loses precision due to float | Medium | High | Comparison in atomic units and decimal strings |
| CSV is truncated by the table limit | High | High | Server-side export by filters, not by loaded rows |
| Roles are introduced after ready queries | Medium | High | Build `project_members` and permission checks before P0 features |
| Webhook without UI logs is hard to debug | Medium | Medium | Delivery status in details + notifications; logs in documentation |
| Non-custodial refunds cannot be automated | High | Medium | Refunds only manually and later; do not promise auto-refund |
| Scope creep into CRM, subscriptions and compliance | Medium | Medium | Explicit out of scope and priorities in `ROADMAP.md` |

## 10. P0 release criteria

P0 is considered released when:

- [ ] `project_members` and `audit_log` schema is applied, the project list is built by membership.
- [ ] Backend verifies permission on every request; the permission matrix is covered by tests.
- [ ] Global search works on real data, including `137.000043 ETH`.
- [ ] Details show confirmations, hash, explorer and webhook status.
- [ ] CSV exports the full selection for the period, not 500 rows.
- [ ] Payment link creation and copying work; link cancellation is in P1.
- [ ] Both themes, 768px, console without errors, `npm.cmd run lint` passes are verified.
- [ ] Telemetry events for metrics from section 3 are enabled.
- [ ] `DESIGN.md`, `TECH_SPEC.md` and `ROADMAP.md` reflect actual behavior.

## 11. Open questions

| # | Question | Default answer if unresolved | Who decides |
|---|---|---|---|
| 1 | First notification channel: in-app, Telegram or email | In-app, the rest later | Product |
| 2 | CSV column set and period presets | Columns from `TECH_SPEC.md`; period — current filters | Product |
| 3 | Can Support make refunds | No, only Owner and Admin | Product |
| 4 | Can Admin change the payout wallet | No, only Owner | Product |
| 5 | Project deletion and archiving policy | Soft delete, 30 days for restore | Product |
| 6 | When we return to auto-swap | After P0; the fee is called "Conversion fee", not "spread" | Product |

## 12. Change history

- 2026-10-29 — document rewritten as a strict PRD: problem and evidence, personas, goals and metrics, user stories, functional and non-functional requirements, assumptions, risks, release criteria and open questions. Data schema, API and UX moved to `TECH_SPEC.md` and `DESIGN.md`, priorities — to `ROADMAP.md`.
