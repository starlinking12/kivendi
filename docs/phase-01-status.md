# Phase 1 foundation status

Updated: 2026-12-01

## Implemented foundation

- Public GitHub repository `starlinking12/kivendi`, with initial commit pushed and initial CI passing.
- Next.js/React/TypeScript workspace, exact brand tokens and reusable UI primitives.
- Liveness endpoint and deterministic bigint-kobo/decimal-quantity core.
- Better Auth `1.7.29` with UUID PostgreSQL-backed sessions and a shared user model.
- Browser sign-up, login, protected dashboard and sign-out.
- Explicit CSRF/origin checks, strict sign-in/sign-up limits, production base URL and secure-cookie requirements.
- Initial users/businesses/memberships schema plus forward auth/RLS migrations.
- Runtime `NOBYPASSRLS` role, separate migration role, and PostgreSQL integration tests proving tenant isolation.
- Reproducible local Docker PostgreSQL setup and CI workflow that provisions the same database/migrations.

## Verification performed

- 26/26 unit/integration tests passed: 16 core, 4 PostgreSQL isolation, 6 web (1 health + 5 auth).
- Browser account creation, login, protected redirect and sign-out passed with zero console errors.
- ESLint, fresh Next type generation, workspace TypeScript checks and Drizzle generation checks passed.
- Next.js production build completed.
- Production audit has no high/critical advisories. One documented moderate esbuild development-server advisory remains in `docs/security/dependency-exceptions.md`.
- Hallmark UI lint reports 0 FAIL and 0 WARN; exact Cloud White is owner-supplied.

## Not implemented or not verified

- No production deployment, HTTPS/proxy verification, shared rate-limit storage or multi-instance session test.
- No email verification, password reset, team invitations or full role permission matrix.
- No tenant CRUD, product, inventory, order, payment, AI or messaging workflows.
- No coverage percentage claim; browser smoke is not yet automated in CI.
- This milestone's changes are local and uncommitted. GitHub CI has not run for them yet.

## Next milestone

Business foundation: business registration/onboarding and catalogue management, using the authenticated session as the sole source of tenant identity and keeping RLS plus backend authorization tests in every mutation path.
