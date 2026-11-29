# Kivendi

Kivendi is a proposed AI-powered business operations platform for Nigerian merchants. The initial product turns reviewed customer conversations and manual entries into orders, inventory movements and payment records.

## Current status

This repository contains only an initial Phase 1 foundation slice:

- pnpm workspace with Next.js, React and strict TypeScript.
- Exact Kivendi brand tokens and reusable UI primitives.
- Liveness endpoint at `/api/health`.
- Initial Drizzle schema for users, businesses and memberships.
- Generated, unapplied SQL migration.
- Tested bigint-kobo arithmetic and decimal quantity primitives.

Authentication, RLS, business CRUD, orders, payments, AI extraction and messaging are not implemented.

## Requirements

- Node.js 22 or a compatible version supported by the installed Next.js release.
- pnpm 12.15.0.

## Run locally

```sh
pnpm install
pnpm dev
```

The web app defaults to `http://localhost:3000`. Use another port if that port is occupied:

```sh
pnpm --filter @kivendi/web exec next dev --port 3100
```

No database is needed for the current foundation page. Copy `.env.example` when local database work begins; never commit the copied `.env` file.

## Verify

```sh
pnpm test
pnpm lint
pnpm typecheck
pnpm build
pnpm audit --prod --audit-level high
```

Generate SQL from the Drizzle schema without applying it:

```sh
pnpm db:generate
```

## Documentation

- [Technical specification](docs/technical-specification.md)
- [Phase 1 status](docs/phase-01-status.md)
- [Decision record](docs/decisions/0001-foundation.md)

The GitHub repository is private under `starlinking12/kivendi`. Local changes are not automatically committed or pushed.
