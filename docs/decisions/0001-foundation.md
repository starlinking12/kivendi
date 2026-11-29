# ADR 0001: Initial foundation

Date: 2026-11-29
Status: Proposed, implementation started by explicit owner request

## Context

Kivendi needs a low-cost modular monolith with strict financial integrity and future AI/provider flexibility. The owner first requested architecture-only work, then explicitly authorized a private repository and coding.

## Decisions in the current scaffold

- Private repository: `starlinking12/kivendi`.
- pnpm workspace with one Next.js deployable and internal core/database packages.
- TypeScript strict mode throughout.
- Drizzle/PostgreSQL candidate with a lazy connection guarded by `server-only`; runtime and migration roles must be separate, and the runtime role must not be a superuser/table owner or have `BYPASSRLS`.
- Integer kobo arithmetic and decimal-string quantities in `packages/core`.
- Copilot as the default autonomy mode, with AI paused by default.
- Exact user-supplied brand colors and Manrope as the initial UI font.
- No AI, queue, Redis, microservices or deployment added.

## Rationale

This keeps the operational footprint small while preserving testable domain boundaries. A database-backed outbox and a worker can be added later without changing financial rules.

## Rejected for now

- Microservices or a separate API before there is a demonstrated scaling/team need.
- AI-selected prices, totals, payments or stock values.
- Live WhatsApp integration before the manual workflow and official provider research.
- Claiming production readiness from free-tier availability.
- A final logo or a generic metric-filled dashboard.

## Open decisions

The authentication library, production region, database provider, negative-stock policy, discount allocation details, AI provider and backup objectives remain subject to owner approval. The current schema and stack can be revised before the initial commit.

## Git state

No commit or push is authorized by this record. Repository and local file creation were authorized; subsequent git mutations require explicit approval.
