# Contributing

BenchPilot is being built against the phased contract in [`plan.md`](plan.md). Before contributing, read the safety boundary and preserve these rules:

1. UI actions and WebMCP tools use the same domain commands and queries.
2. Physical measurements must be explicitly human-supplied.
3. Resistance measurements require a disconnected power state.
4. Durable agent reasoning changes remain reviewable and attributable.
5. Human evidence is never deleted by agent undo.

Run lint, type-check, tests, and the production build before opening a pull request.
