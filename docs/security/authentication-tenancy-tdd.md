# Authentication and tenancy TDD evidence

Date: 2026-12-01

## Journeys

- As a user, I want to create an account and sign in securely so that I can access a protected page.
- As a business member, I want database enforcement to prevent access to another business's records.
- As an owner, I want hostile origins and repeated password attempts rejected.

## RED evidence

- Tenant isolation test initially returned both businesses to User A and to a missing identity: 2 failed tests, with role and write-denial tests passing.
- Authentication test initially failed because `src/lib/auth` did not exist.
- Adapter/schema integration then exposed real mapping and test-environment origin-check issues, which were corrected using installed Better Auth source and official documentation.

## GREEN evidence

- `pnpm --filter @kivendi/db test`: 4/4 tenant isolation tests passed after the RLS migration.
- `NODE_ENV=production pnpm --filter @kivendi/web exec vitest run tests/auth-flow.test.ts`: 5/5 auth tests passed.
- Final `NODE_ENV=production pnpm test`: 26/26 tests passed across core, database and web.
- Browser verification on port 3100: anonymous `/dashboard` redirected to `/login`; account creation succeeded; login reached `/dashboard`; sign-out returned to `/login`; console reported zero errors.

## Guarantees covered

| Guarantee | Test/evidence | Type | Result |
| --- | --- | --- | --- |
| Users see only their own business | `packages/db/tests/tenant-isolation.test.ts` | PostgreSQL integration | PASS |
| Missing tenant identity sees nothing | Same file | PostgreSQL integration | PASS |
| Runtime is non-superuser and not BYPASSRLS | Same file | PostgreSQL integration | PASS |
| Direct runtime tenant writes are denied | Same file | PostgreSQL integration | PASS |
| Sign-up does not auto-create a session; duplicate response has same safe shape | `apps/web/tests/auth-flow.test.ts` | Auth integration | PASS |
| Short passwords and hostile origins are rejected | Same file | Auth integration | PASS |
| HttpOnly session cookie, session read and sign-out work | Same file | Auth integration | PASS |
| Wrong password creates no session | Same file | Auth integration | PASS |
| Repeated sign-in attempts are rate limited | Same file | Auth integration | PASS |
| Browser account flow and protected redirect work | Playwright browser session | E2E smoke | PASS |

## Known gaps

- Coverage percentage was not measured; no 80% claim is made.
- Browser smoke was run interactively, not yet automated in CI.
- Production proxy/IP trust, shared rate-limit storage, HTTPS cookies, email verification/reset and multi-instance session behavior were not tested.
- CI workflow changes have not been pushed or run on GitHub for this milestone.
- No role matrix, tenant CRUD or production deployment exists yet.
