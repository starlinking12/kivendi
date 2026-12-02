# Dependency exception: esbuild development-server advisory

Reviewed: 2026-12-01
Advisory: GHSA-67mh-4wv8-2f99 (moderate)

`pnpm audit --prod` reports esbuild `<=0.24.2` through:

`better-auth -> drizzle-kit -> @esbuild-kit/esm-loader -> @esbuild-kit/core-utils -> esbuild`

The advisory affects the esbuild development server. Kivendi does not expose or invoke that server. The path is in Better Auth's schema/CLI tooling, not a Kivendi production route or development server. No direct production exploit path was identified during this review.

Action: retain the dependency and review again with the next Better Auth/Drizzle tooling update. CI fails on high/critical advisories (`--audit-level high`) but does not hide this moderate exception. This is not a claim that the dependency is vulnerability-free.
