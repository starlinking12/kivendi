# ADR 0002: Authentication and tenant isolation proof

Date: 2026-12-01
Status: Implemented locally, pending review and push

## Decisions

- Use Better Auth `1.7.29` with the official Drizzle adapter and PostgreSQL-backed sessions.
- Keep UUID identities and one shared `users` table. Add `sessions`, `accounts`, and `verifications` through forward migrations.
- Keep sign-up and sign-in separate (`autoSignIn: false`) to enable duplicate-account enumeration protection.
- Require at least 12-character passwords. Do not enable cookie-cache sessions.
- Require explicit production base URL/secret, enable CSRF and origin checks explicitly, and use secure cookies in production.
- Limit sign-in/sign-up to five attempts per 60 seconds per path in the local single-process proof. Shared production rate-limit storage remains a deployment decision.
- Disable password-reset endpoints until email delivery is configured. Email verification/reset is not implemented.
- Enable RLS on `businesses` and `memberships`. A transaction-local `app.user_id` set by trusted server code restricts reads to the current member. Missing identity returns no rows.
- Runtime database access is non-superuser and `NOBYPASSRLS`. Tenant tables are read-only to the runtime role; only migration-owned auth tables receive required DML grants.

## Why

This is the smallest useful proof of real authentication and defence-in-depth tenant isolation without adding business CRUD or pretending production deployment is complete.

## Production gates

Proxy/IP trust configuration, shared rate-limit storage, email verification/reset, role permissions, tenant CRUD, session rotation review, backup/restore testing, HTTPS deployment and a full security review remain pending. Do not deploy this proof as a production multi-tenant service without closing those gates.
