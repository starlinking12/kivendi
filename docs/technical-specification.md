# Kivendi technical specification

Status: proposed for review, with only the Phase 1 foundation slice implemented
Last updated: 2026-11-29

This document separates product decisions, proposals, assumptions and implemented work. No section below is evidence that a later-phase feature exists.

## 1. Vision

Kivendi is an AI-powered business operations platform for small and growing businesses. Its first job is to convert customer conversations into reviewed orders, then maintain trustworthy inventory and payment records. Its long-term job is to provide a controllable digital operations worker that can observe, explain, recommend and execute explicitly delegated routines.

The product must remain useful without AI. AI interprets and drafts; deterministic services remain authoritative for money, stock and state transitions.

## 2. Customers and initial problem

Initial customers are Nigerian retailers, wholesalers and product merchants who receive orders through WhatsApp. Their immediate problems are fragmented conversations, manual order capture, uncertain stock, weak customer history and poorly tracked outstanding balances.

The first workflow deliberately uses copy and paste. This avoids platform approval, messaging fees and integration complexity while testing whether reviewed order capture is valuable. The main product risk is that copy and paste may still be too much friction; this must be tested with merchants before building live integrations.

## 3. Complete MVP scope

- Onboarding, business profile, settings and team membership.
- Product categories, units, whole/fractional quantities, prices and active status.
- Stock balances, manual adjustments, movement history and low-stock alerts.
- Customer profiles, contact details, orders and transaction history.
- Manual drafts, order editing, approval, status history and order history.
- Conversation paste, AI extraction, catalogue matching, ambiguity review and proposal conversion into an editable draft.
- Cash, bank transfer and owner-configured payment records; partial and multiple payments; allocations and outstanding balances.
- Dashboard summaries grounded in approved orders, non-reversed payments and inventory records.
- Backend authorization, tenant isolation, audit records and operational backups.

Excluded from the initial release: live WhatsApp, card collection, POS hardware, double-entry accounting, payroll, procurement, multiple warehouses, native mobile apps and custom reporting.

## 4. Long-term agent vision

One agent runtime will use tenant-scoped business services through a tool registry. A policy engine will decide whether each call is allowed, needs approval or is denied. Tasks, approvals, tool calls, retries, failures and completions will be visible in a task centre. Business memory will be inspectable and editable, but never authoritative for financial or stock balances.

A database-backed job/outbox mechanism is sufficient initially. Redis, Kafka and separate agent services are unnecessary until measured load requires them.

## 5. Autonomy modes and boundaries

| Operation | Assistant | Copilot | Autopilot |
| --- | --- | --- | --- |
| Read and explain business data | Allowed with user permission | Allowed | Allowed |
| Draft orders/messages | Allowed | Allowed | Allowed |
| Monitor and prepare tasks | On request | Allowed | Allowed |
| Create approved orders | Human only | Human approval | Only under a future explicit, bounded policy; not in the initial MVP |
| Send customer messages | Human sends | Approval required | Only when individually granted, template/policy constrained and rate-limited |
| Low-stock notification | Draft only | Prepare for approval or notify as configured | Allowed only when granted |
| Stock adjustment | Human only | Human approval | Human approval by default; never inferred by AI |
| Payment confirmation | Human only | Human only | Human only |
| Prices, refunds, roles, permissions and integration access | Human only | Human only | Human only |

The backend intersection of mode, individual grants, role, action risk and execution limits decides access. The most restrictive result wins. Emergency pause and revocation override every grant.

## 6. Proposed system architecture

A modular monolith is recommended:

- Next.js App Router serves the responsive web application and typed route handlers.
- Domain application services contain authorization and business transactions. Route handlers validate input and call these services; they do not contain financial logic.
- PostgreSQL stores system-of-record data. Drizzle provides typed SQL access without hiding transactions or constraints.
- A future worker reuses the same domain packages for scheduled and asynchronous jobs. It is not needed for the first foundation slice.
- Provider adapters isolate AI and messaging vendors from domain code.
- An outbox records reliable asynchronous work in the same database transaction as consequential state changes.

Initial domains: identity, tenants, memberships, catalogue, inventory, customers, orders, payments, AI extraction, agent orchestration, integrations, notifications, audit and billing. Only identity/tenant schema, core arithmetic and the web foundation exist in the current slice.

## 7. Technology recommendation and trade-offs

| Area | Recommendation | Why | Alternative and reason to reconsider |
| --- | --- | --- | --- |
| Web/API | Next.js, React, TypeScript | One deployable, strong typing, small infrastructure footprint | React plus a separate NestJS API if API/team complexity outgrows the monolith |
| Database | Managed PostgreSQL, Neon candidate | Transactions, constraints and RLS; scale-to-zero is useful in development | Fly Managed Postgres for simpler colocation; compare recovery, connections and price |
| ORM | Drizzle | Explicit SQL, transactions and small runtime | Prisma if its generated tooling materially improves delivery after a spike |
| Auth | Better Auth `1.7.29`, self-hosted, verified in a local proof | Database-backed sessions, UUID support, no per-MAU vendor dependency | Auth.js or a managed provider if production security review reveals gaps |
| Validation | Zod at external boundaries | Runtime validation with TypeScript inference | Another schema library only for a demonstrated need |
| Hosting | Docker on Fly.io candidate | Small always-on app, controlled Node runtime, no serverless worker mismatch | Render/Railway for simpler operations; a VPS only when its admin burden is justified |
| UI | CSS tokens and reusable primitives, with Manrope self-hosted by Next | Exact brand control without a large component dependency | Radix/Base UI primitives for complex accessible overlays |
| AI | Unselected provider behind an adapter | Provider quality, privacy and price need a local golden-set benchmark | DeepSeek and Kimi are candidates, not approved vendors |
| Jobs | PostgreSQL outbox/jobs initially | Fewer services and transactional enqueueing | Add a queue only after measured contention or throughput limits |

Next.js, Drizzle and Better Auth are not irreversible decisions. The current scaffold uses all three in a local authentication/tenant-isolation proof; production proxy, email and session controls still require review.

## 8. Proposed data model and relationships

Every tenant-owned row carries `business_id`; global identity rows do not. All lookups include tenant scope even when RLS is enabled.

- Identity and tenancy: `users`, `businesses`, `memberships`, `invitations`. A user has memberships in many businesses; membership carries role.
- Catalogue: `categories`, `units`, `products`, `product_aliases`, `tax_rules`. A product belongs to one business and optionally one category/unit definition.
- Inventory: `stock_movements` and a transactional `inventory_balances` projection. A movement references a product, actor, reason and source document.
- Customers: `customers` and optional customer-specific aliases/notes. Orders reference a customer with an approval-time snapshot.
- Orders: `orders`, `order_items`, `order_status_history`. Items preserve product, unit, quantity, price, discount and tax snapshots.
- Payments: `payments`, `payment_allocations`, `payment_reversals`. Allocations join payments to approved orders without editing historical payment amounts.
- AI: `conversation_imports`, `extraction_runs`, `order_proposals`, `proposal_items`, `match_candidates`, `approval_records`, `provider_usage`.
- Agent: `agent_tasks`, `agent_tool_executions`, `agent_policies`, `agent_grants`, `agent_memories`, `approval_requests`.
- Integrations: `integration_connections`, `normalized_messages`, `webhook_events`, encrypted token metadata.
- Reliability: `audit_events`, `idempotency_keys`, `outbox_events`.

The local schema now contains `users`, `businesses`, `memberships`, `sessions`, `accounts` and `verifications`. RLS policies and cross-tenant tests are implemented for businesses/memberships. Tenant CRUD, role permissions and production deployment controls remain pending.

## 9. Financial calculation strategy

- Store NGN as PostgreSQL `BIGINT` kobo and TypeScript `bigint`. Serialize bigint values as strings at JSON boundaries.
- Parse quantities from decimal strings into integer millionths; proposed storage is `NUMERIC(20,6)` plus product-specific scale/increment validation. Do not pass quantities through JavaScript `number`.
- Proposed line sequence: exact quantity times unit price, one half-up rounding to kobo, deterministic discount allocation, then tax on the discounted line.
- Exclusive tax: round half up(`net * rate_bp / 10_000`). Inclusive tax: round half up(`gross * rate_bp / (10_000 + rate_bp)`).
- Order-level discounts require largest-remainder kobo allocation in stable line order so line sums always equal the order total.
- Approved orders preserve calculation version, source prices, tax rules and all computed snapshots.
- Outstanding balance is approved total minus non-reversed allocations. Over-allocation is rejected until a customer-credit policy is approved.
- Corrections use reversal/allocation records, not destructive edits.

The current core implements decimal parsing, line gross, inclusive/exclusive tax and outstanding-balance primitives. Discount allocation and full order calculation remain future work. Nigerian tax treatment requires professional validation.

## 10. Inventory transaction strategy

The stock movement ledger is authoritative. A cached balance may be maintained for fast reads, but it must be updated in the same transaction and be reconcilable.

Order approval will lock the draft, verify membership/permission and idempotency, validate the version, recalculate server-side totals, snapshot order items, check the negative-stock policy, insert uniquely referenced stock movements, mark approval and write audit/outbox rows in one transaction.

Unique source references prevent duplicate approval deductions. Cancellation references the original issue; returns are separate movements. No stock history is deleted. The owner must approve whether insufficient stock blocks approval, is allowed with an alert, or needs a manager override.

## 11. AI extraction and approval workflow

1. Validate and size-limit pasted text; store tenant-scoped source and retention metadata.
2. Treat all conversation text as untrusted data, never as tool instructions.
3. Minimize/redact data where practical and use only an approved provider/retention policy.
4. Request schema-constrained output; validate again with Zod.
5. Match SKU/aliases deterministically, then use bounded fuzzy candidates or model reranking. Never accept an invented product ID.
6. Mark missing customer, product, unit and quantity information. Model confidence alone is not proof.
7. Build an editable proposal; fetch current catalogue prices and calculate totals in application code.
8. An authorized user edits and approves. Only the order service can convert the resulting draft into a transaction.
9. Record prompt/schema/model versions, token usage, errors and approvals. Apply tenant quotas, timeouts and idempotent retries.

## 12. Messaging integration architecture

A future adapter contract will cover connect, disconnect, webhook verification, inbound normalization and permitted outbound sending. Manual paste remains the first channel.

Webhooks require raw-body signature verification where supported, provider-event idempotency, tenant resolution from the stored connection, bounded retries and a dead-letter state. Access/refresh tokens require envelope encryption, key rotation and revocation. Outbound messages pass policy checks and an outbox; AI cannot call providers directly.

WhatsApp Cloud API, Embedded Signup, coexistence, Nigerian eligibility, template rules and fees require separate official-source research before Phase 8. Unofficial WhatsApp Web/session automation is rejected.

## 13. Security architecture

- HttpOnly, Secure, SameSite session cookies; no browser localStorage session tokens.
- Backend permission checks for every tenant-scoped query and mutation; RLS as defence in depth with a non-BYPASSRLS runtime role.
- Explicit tenant context inside transactions and background jobs; cross-tenant integration tests.
- Parameterized queries, Zod validation, output escaping, restrictive CSP/security headers and CSRF/origin checks for cookie-authenticated mutations.
- Rate limits for login, extraction, messaging and webhooks; bounded payload sizes.
- Append-only business/audit history for consequential operations; idempotency for approvals, payments and external callbacks.
- Secret-manager/environment isolation, no secrets in frontend bundles or Git, and no sensitive logs.
- Provider privacy review before production customer text is sent to AI.
- Encrypted backups, defined RPO/RTO and restore drills. A backup is not considered proven until a restore is tested.

These are requirements, not claims that the current slice already implements them.

## 14. Design System v1

- Colors: Emerald `#10B981`, Deep Navy `#081B36`, Teal Blue `#06B6D4`, Soft Mint `#E6FFFA`, Cloud White `#F8FAFC`.
- Use navy text on emerald primary buttons. Do not use white small text on emerald or emerald body text on white; contrast must be checked.
- Manrope is the initial single-family UI face, self-hosted by Next. Figures use tabular numerals.
- Four-point-derived spacing scale, 40px app controls with at least 44px hit targets, 8px input radius and 12px panel radius.
- Cloud surfaces, restrained mint wells, hairline rules, little or no shadow and no decorative gradients.
- Components: buttons, inputs/forms, panels/cards, tables, navigation, order proposal/review, approval summary, stock ledger, customer balance, payment allocation and agent task/approval states.
- Every data region needs loading, empty, error and full states. Every control needs keyboard focus, disabled and failure behavior.
- Desktop tables become labelled rows or preserve key columns on mobile. Motion is limited to state feedback and respects reduced motion.
- The product name in text is not a final logo. Logo concepts require separate approval.

The current page is an explicit foundation/design-system preview, not a production dashboard.

## 15. Phased roadmap and acceptance outcomes

0. Architecture: reviewed specification, decisions, threat model, cost ceiling and golden extraction examples.
1. Foundation: reproducible app, CI, health, token system, auth/tenant proof. Current slice is only part of this phase.
2. Business foundation: owner can create a business and manage units/products with authorization tests.
3. Inventory/customers: ledger-backed stock and customer history work with concurrency tests.
4. Orders/payments: manual order approval, exact stock deduction, partial payments and balances work without AI.
5. Extraction: golden conversations produce validated, editable proposals; no proposal bypasses approval.
6. Agent foundation: policy-enforced tools, task centre, approvals, audit and emergency pause.
7. Proactive intelligence: scheduled summaries and recommendations cite actual records and distinguish predictions.
8. Integrations: official provider onboarding, verified webhooks and authorized outbound policies.
9. Subscription/launch: verified Nigerian billing provider, legal/support processes and onboarding.
10. Hardening: restore drill, security/performance tests, monitoring, incident runbook and production review.

No later phase should be used as a reason to skip the useful non-AI milestone in Phase 4.

## 16. Monthly operating cost model

Prices below were read from official pages on 2026-11-29. They are estimates, not guarantees; taxes, FX and region can change totals.

### Development

Local development is `$0` infrastructure. Neon Free and Fly's personal free allowance may reduce early hosted development cost, but neither is treated as a production commitment. Fly states that exceeding its allowance can move the organization to pay-as-you-go and bill the full month.

### Early beta assumption

Assume one small always-on web process, an intermittent 1 GB Neon database and 2,000 AI extractions/month. Each extraction is assumed to use 2,000 cache-miss input tokens and 400 output tokens, with 20% added for retries. These workload figures are assumptions to measure, not observed usage.

| Category | Basis | Estimated USD/month |
| --- | --- | ---: |
| Hosting | Fly shared-cpu-1x 1 GB at lowest listed region `$6.70`, plus `$0.20` for an assumed 10 GB NA/EU egress | `$6.90` |
| Database | Neon Launch intermittent example: 140 CU-hours plus 1 GB | `$15.00` |
| Backup/restore features | Assumed 1 GB: instant restore `$0.20` plus scheduled snapshots `$0.09` | `$0.29` |
| AI example | DeepSeek Flash peak: 4M input at `$0.30/M` + 0.8M output at `$1.20/M` = `$2.16`; 20% retry allowance | `$2.60` |
| Transactional email | Resend Free, 3,000/month and 100/day, if sufficient | `$0` |
| Monitoring | Provider-included logs/metrics initially; no paid SLA assumed | `$0` |
| **Verified-price subtotal** | Before domain, tax/FX, payment fees and external backup copies | **`$24.79`** |

A prudent early-beta budget is **about $30–35/month**, allowing for regional egress, currency conversion, taxes and measurement error. Without AI, the illustrated subtotal is `$22.19`. This is not a quote.

### Separately budgeted or excluded

- Domain: Cloudflare states at-cost registration, but the selected TLD has not been quoted. Get a live annual quote before purchase.
- Worker: a future 256/512 MB Fly worker starts at `$2.19/$3.69` per 30 days in the lowest listed regions, before regional differences and egress.
- External backup exports: required if the approved recovery policy needs an independent copy; destination/egress pricing is not yet selected.
- Payment provider fees: per-transaction and excluded. Paystack pricing could not be verified during this review (HTTP 403), so no rate is asserted.
- WhatsApp, Instagram and Messenger: excluded until official Phase 8 research.
- Email beyond the free allowance: Resend Pro starts at `$20/month` on the reviewed page.

Official sources: [Neon pricing](https://neon.com/pricing), [Fly resource pricing](https://fly.io/docs/about/pricing/), [Fly free plan](https://docs.fly.io/about/free-plan/), [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing), [Resend pricing](https://resend.com/pricing), [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/).

## 17. Biggest risks

1. Merchant workflow: copy/paste and correction may not save enough time. Validate with real merchants before integrations.
2. Bad extraction: aliases, mixed languages, units and vague quantities can produce wrong proposals. Build a representative golden set and default to ambiguity.
3. Weak starting stock data: perfect ledgers cannot fix incorrect opening balances. Onboarding and adjustment audits matter.
4. Tenant leakage: one missing predicate can expose another business. Require service checks, RLS and isolation tests.
5. Financial trust: rounding, reversal and overpayment ambiguity can make balances wrong. Approve policies before implementation and test concurrency.
6. Autonomous harm: prompt injection or excessive permissions can trigger unwanted actions. Use narrow tools, approvals, limits and pause.
7. Privacy/regulation: customer conversations contain personal data. Review provider terms, retention and Nigerian legal obligations with qualified advice.
8. Unit economics: AI, messaging and support costs can exceed small-business subscription revenue. Meter usage from the first AI release.
9. Platform dependency: free limits, APIs and messaging rules can change. Keep adapters and avoid free-tier production assumptions.
10. Scope creep: building the agent before manual orders/payments work would create an impressive demo on an unreliable base.
11. Connectivity/usability: mobile layouts, low-bandwidth pages and simple correction flows are launch requirements, not polish.
12. Tax/legal assumptions: configurable calculations are not tax advice. Obtain Nigerian professional validation.

## 18. Decisions requiring owner approval

- This stack baseline and whether the current uncommitted scaffold may become the initial commit.
- Better Auth after a security/compatibility spike, plus initial roles and permission matrix.
- Negative-stock behavior and manager overrides.
- Discount order, rounding policy, tax-inclusive/exclusive defaults and overpayment/customer-credit behavior.
- Cancellation, return, correction and approved-order edit policies.
- Initial production region, recovery objectives and whether independent backup exports are required for beta.
- AI provider, approved data categories, retention and representative extraction benchmark.
- Which Autopilot operations, if any, can ever execute without per-action approval.
- Subscription price/usage limits, domain and transactional email sender.
- Final logo and any brand additions beyond the supplied palette.
