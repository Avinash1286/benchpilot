# Devpost submission copy

## Tagline

Human evidence. Agent structure. Shared control for safer electronics troubleshooting.

## Inspiration

Hardware troubleshooting often becomes an unstructured stream of chat messages, photos, measurements, guesses, and repeated questions. The person can touch the physical system, but the agent can organize far more context than a person wants to track manually. BenchPilot was built to give both sides one inspectable workspace without letting the agent pretend it observed the hardware.

## What it does

BenchPilot is a shared diagnostic canvas for safe low-voltage electronics. The human records symptoms and de-energized measurements. The app maps the device topology, ranks evidence-linked hypotheses, maintains a safe test plan, preserves an append-only history, and produces a diagnostic report.

In a WebMCP-capable browser, BenchPilot registers 12 typed tools over the same live case state. An agent can read the case and canvas, focus visible components, propose safe test steps, record only values explicitly supplied by the human, organize hypothesis updates, draft a cautious plan, and undo its own accepted changes. Every write is visible, attributed, reviewable, and reversible.

## Why WebMCP

WebMCP is the product's collaboration layer, not a decorative integration. A troubleshooting agent needs structured topology, stable entity IDs, evidence provenance, unit and power-state validation, and a safe way to change the same workspace the person sees. Scraping page text cannot reliably provide those guarantees.

BenchPilot's WebMCP tools use strict schemas and compact result envelopes. The agent gets enough context to act without receiving an oversized page dump. Human and agent actions share one command layer, so validation, revision checks, history, proposals, and undo behave identically from either interface. The site remains fully useful when WebMCP is unavailable.

## How we built it

BenchPilot uses Vinext/Next.js App Router compatibility, React 19, TypeScript, Tailwind CSS, Zustand, Zod, `@xyflow/react`, Drizzle migrations, and Cloudflare D1 on OpenAI Sites. The deterministic NEMA 17 seed and rule engine make the flagship journey repeatable without an external LLM or physical hardware.

Safety is enforced at the domain boundary: allowlisted test templates, strict type/unit pairs, disconnected-power requirements for resistance, session/case isolation, optimistic revision checks, rate limits, proposal review, actor attribution, and targeted undo. The release gate includes unit tests, WebMCP contract tests, production builds, and desktop/mobile browser journeys.

## Challenges

The hardest design problem was balancing useful agent autonomy with human ownership of physical truth. BenchPilot lets the agent organize and propose while preventing it from silently inventing measurements or replacing canonical wiring. A second challenge was keeping tool results compact while still returning revision, changed IDs, and a visible verification target. Finally, the same workflow had to remain coherent in ordinary manual browsers.

## Accomplishments

- Twelve discoverable WebMCP tools operating on live shared state.
- A production-verified read, focus, proposal, human accept, and targeted undo loop.
- Deterministic D1-backed guest sessions with no login or paid API dependency.
- Unsafe energized resistance writes rejected at the API/domain boundary.
- Responsive, accessible manual fallback and a shareable diagnostic report.
- Public source with MIT license and automated CI/release gates.

## What we learned

The best human-agent interfaces make authority boundaries visible. Structured tools help, but collaboration becomes trustworthy only when users can see why the agent acted, review the exact change, and reverse it without damaging human evidence. WebMCP also rewards designing the site's internal state well: stable IDs, provenance, revisions, and narrow commands improve both the agent experience and the manual product.

## What's next

Next steps include team case sharing, richer but still allowlisted device templates, instrument imports that preserve provenance, image-assisted label capture, and organization-level diagnostic playbooks. The safety boundary will remain deliberately narrow until each new procedure has explicit validation and review behavior.

## Verified links

- Live app: https://benchpilot.abinashyadav3-141.chatgpt.site
- Seeded demo: https://benchpilot.abinashyadav3-141.chatgpt.site/demo
- Judge guide: https://benchpilot.abinashyadav3-141.chatgpt.site/judge
- Source: https://github.com/Avinash1286/benchpilot
- Video: pending public YouTube upload
