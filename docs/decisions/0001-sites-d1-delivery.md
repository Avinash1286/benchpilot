# ADR 0001: Use Sites-compatible Next.js and D1 for the submission build

- Status: accepted
- Date: 2026-08-31

## Context

The original plan selected Next.js, Convex, and Vercel. Implementation began with fewer than four days before the WebMCP Challenge deadline, and the current Codex Sites workflow provides an integrated Next.js-compatible runtime, D1 persistence, and deployment path without adding application secrets.

## Decision

Use the Sites scaffold (`vinext` App Router compatibility), React, TypeScript, Drizzle, and Cloudflare D1. Keep the framework-independent domain layer, revision checks, safety policy, audit model, manual fallback, and WebMCP contracts from the original plan.

## Consequences

- Convex-specific schema and deployment tasks become D1/Drizzle tasks.
- The app can deploy without a private API key or separate backend project.
- Durable data remains platform-backed; browser storage is not canonical.
- If D1 blocks the deterministic judge demo, the static seed remains readable and resettable, but durable writes must still use D1 before release.
