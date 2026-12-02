# Kivendi agent notes

## Product

Kivendi is a multi-tenant business management SaaS for Nigerian merchants. Build a useful orders, inventory, customers and payments product before autonomous AI. The complete proposed scope is in `docs/technical-specification.md`.

## Non-negotiable rules

- AI interprets and drafts. Deterministic application code calculates money, tax, balances and stock.
- No AI proposal becomes an approved order without the required authorization path.
- Money is NGN integer kobo (`bigint` in TypeScript, `BIGINT` in PostgreSQL). Never use JavaScript floating point for money.
- Parse decimal quantities as strings. Preserve approved-order and inventory history.
- Every tenant query and mutation needs backend tenant authorization. RLS is defence in depth, not a substitute for service checks or isolation tests.
- Never commit secrets or send production customer text to an unapproved AI provider.
- Do not silently expand scope, reverse an approved decision or claim untested functionality.

## Structure

- `apps/web`: Next.js web app, Better Auth routes, sign-up/login/dashboard UI and route handlers. Read `apps/web/AGENTS.md` and relevant installed Next.js docs before changing this area.
- `packages/core`: deterministic domain primitives and unit tests.
- `packages/db`: Drizzle schema, auth tables, lazy server-only connection, migrations and tenant-isolation tests.
- `scripts`: environment/setup helpers.
- `docs`: proposed architecture, phase status and decision records.

## Commands

- `pnpm install`
- `pnpm dev`
- `pnpm test`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm build`
- `pnpm audit --prod --audit-level high`
- `pnpm db:generate`

Run tests after changes. A generated migration is not an applied migration; report which databases, if any, were actually migrated. Do not run deployments, git commits or pushes without explicit user approval.

## Current boundary

Local authentication and RLS isolation are implemented and tested. Email verification/reset, production proxy/shared rate limiting, team roles, tenant CRUD, business records, order approval, payment recording, AI providers and messaging integrations are not implemented. Do not treat the local proof as production-ready.
