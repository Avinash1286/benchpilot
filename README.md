# BenchPilot

**Human evidence. Agent structure. Shared control.**

BenchPilot is an agent-native, human-in-the-loop troubleshooting canvas for safe low-voltage electronics. It turns hardware diagnosis from an unstructured chat into a shared evidence workspace where the person handles the physical system and a browser agent safely organizes the case.

[Open the live demo](https://benchpilot.abinashyadav3-141.chatgpt.site/demo) · [Judge quick start](https://benchpilot.abinashyadav3-141.chatgpt.site/judge) · [Public repository](https://github.com/Avinash1286/benchpilot)

![BenchPilot social preview](public/og.png)

## Why WebMCP fits

A troubleshooting agent needs more than page text. It must understand the current circuit topology, distinguish measured facts from interpretations, cite the evidence behind a hypothesis, and make changes the person can inspect. BenchPilot exposes the same live case state visible in the UI as 12 typed WebMCP tools.

The human remains the source of physical truth: they report observations and disconnected readings. The agent reads the case, focuses relevant components, creates reviewable safe-test proposals, links evidence to hypotheses, and drafts a cautious plan. Agent writes are attributed, visible, and undoable. When WebMCP is unavailable, every core workflow still works manually.

## Flagship journey

The deterministic demo starts with a NEMA 17 stepper motor that holds position but has weak running torque and low maximum speed.

1. A browser agent reads the case and visibly focuses both motor windings.
2. It proposes safe, de-energized resistance checks for human review.
3. The person records `32.1 Ω` and `31.8 Ω` while disconnected.
4. The rule engine strengthens “motor rating or expectation mismatch” and deprioritizes “fault isolated to one winding.”
5. The agent drafts an evidence-linked plan without claiming the motor is defective.
6. The person accepts or rejects proposals and can undo an accepted agent change without deleting human measurements.

No account, hardware, paid API, or private credential is required.

## WebMCP tool contract

| Read tools | Collaborative/write tools |
|---|---|
| `get_active_case` | `focus_canvas_entities` |
| `get_device_canvas` | `create_test_step` |
| `list_measurements` | `record_measurement` |
| `list_hypotheses` | `update_hypotheses` |
| `get_case_history` | `create_wiring_variant` |
|  | `draft_diagnostic_plan` |
|  | `undo_agent_change` |

Inputs use strict JSON Schema and reject additional properties. Tool results are compact, revision-aware envelopes with changed IDs and visible verification targets. Resistance evidence requires `powerState: "disconnected"` and `source: "human_reported"`.

## Architecture

```text
Human UI ───────────────┐
                       ├─> shared commands + validation ─> D1 case snapshot/history
WebMCP tool registry ───┘              │
                                      └─> deterministic diagnostic rules
```

- Vinext / Next.js App Router compatibility, React 19, TypeScript, Tailwind CSS
- Zustand client state with one command path for manual and agent actions
- Cloudflare D1 persistence with session/case isolation and optimistic revision checks
- Zod validation, template allowlists, rate limits, proposal review, change attribution, and targeted undo
- `@xyflow/react` topology canvas with a keyboard-accessible component list
- OpenAI Sites deployment

The decision to use Sites and D1 is documented in [`docs/decisions/0001-sites-d1-delivery.md`](docs/decisions/0001-sites-d1-delivery.md). The full execution contract is in [`plan.md`](plan.md).

## Run locally

Requirements: Node.js 22.13 or newer and npm.

```bash
git clone https://github.com/Avinash1286/benchpilot.git
cd benchpilot
npm ci
npm run dev
```

Open `http://localhost:3000/demo`. Local D1 state is managed by the Cloudflare Vite plugin.

## Verification

```bash
npm run check
```

The release gate runs lint, TypeScript, 12 unit/WebMCP contract tests, a production build, and Playwright journeys for the desktop flagship flow, mobile navigation, report generation, and unsafe-input rejection.

## Judge prompts

1. “Inspect the active case and identify the safest next checks.”
2. “Record the readings I just gave you: 32.1 and 31.8 ohms for the two disconnected coils.”
3. “Update the hypotheses using only recorded evidence, then draft a cautious plan without claiming the motor is defective.”

Open the in-app [judge guide](https://benchpilot.abinashyadav3-141.chatgpt.site/judge) for the exact setup and tool list.

## Safety boundary

BenchPilot supports low-voltage educational and maker electronics, visual inspection, configuration review, label lookup, and template-approved de-energized measurements. It refuses energized resistance procedures and does not support mains voltage, high-energy batteries, medical devices, automotive safety systems, microwave high-voltage sections, or industrial machinery energy isolation.

BenchPilot organizes evidence; it does not replace manufacturer documentation or a qualified technician.

## Contributing and security

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for development expectations and [`SECURITY.md`](SECURITY.md) for vulnerability reporting.

## License

[MIT](LICENSE) © 2026 Abinash Yadav.
