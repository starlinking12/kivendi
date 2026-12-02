# Kivendi

Kivendi is an AI-powered business operations platform being built for Nigerian merchants. The initial product will turn reviewed customer conversations and manual entries into orders, inventory movements and payment records.

## Current status

The repository contains a Phase 1 authentication and tenant-isolation foundation:

- Next.js, React, strict TypeScript and a pnpm workspace.
- Exact Kivendi brand tokens and reusable UI primitives.
- Better Auth with PostgreSQL-backed sessions, sign-up, login, protected dashboard and sign-out.
- PostgreSQL RLS for businesses/memberships, separate migration/runtime roles and cross-tenant tests.
- Liveness endpoint at `/api/health`.
- Tested bigint-kobo arithmetic and decimal quantity primitives.
- Local Docker PostgreSQL setup and CI database/migration steps.

Email verification/reset, production proxy/shared rate limiting, team roles, tenant CRUD, business records, orders, payments, AI extraction and messaging are not implemented. This is not production-ready.

## Requirements

- Node.js 22 or a compatible version supported by the installed Next.js release.
- pnpm 12.15.0.
- Docker with the Compose plugin.

## Run locally

Create local credentials and replace every placeholder:

```sh
cp .env.example .env.local
```

Start PostgreSQL and apply migrations:

```sh
docker compose --env-file .env.local up -d --wait postgres
pnpm db:migrate
```

Start the app on the canonical local origin, `http://localhost:3100`:

```sh
pnpm dev
```

To use another port, update `BETTER_AUTH_URL` in `.env.local` to that exact origin and run the command through the environment wrapper:

```sh
sh scripts/with-env.sh pnpm --filter @kivendi/web exec next dev --port 3101
```

The root scripts explicitly load `.env.local`. Never commit that file or use its local credentials in production.

## Verify

```sh
pnpm test
pnpm lint
pnpm typecheck
pnpm build
pnpm audit --prod --audit-level high
```

`pnpm test` runs unit and real PostgreSQL integration tests. The database must be running and migrated first. Generate SQL without applying it:

```sh
pnpm db:generate
```

## Documentation

- [Technical specification](docs/technical-specification.md)
- [Phase 1 status](docs/phase-01-status.md)
- [Foundation decision](docs/decisions/0001-foundation.md)
- [Authentication/tenancy decision](docs/decisions/0002-authentication-and-tenancy.md)
- [TDD evidence](docs/security/authentication-tenancy-tdd.md)
- [Dependency exception](docs/security/dependency-exceptions.md)

The GitHub repository is public under `starlinking12/kivendi`. Local changes are not automatically committed or pushed.
