# BenchPilot — Detailed Build Plan

> An agent-native, human-in-the-loop troubleshooting canvas for safe low-voltage electronics.

**Document purpose:** This is the implementation contract for a coding agent or engineering team. It defines the product, architecture, data model, WebMCP tools, safety policy, phased build order, tests, demo, and submission requirements.

**Target event:** OpenAI WebMCP Challenge 2026  
**Submission deadline:** September 3, 2026 at 1:00 p.m. PDT / September 4, 2026 at 1:45 a.m. Nepal time  
**Recommended internal freeze:** September 3, 2026 at 8:00 p.m. Nepal time  
**Primary stack:** Next.js, TypeScript, React, Convex, Zustand, `@xyflow/react`, IndexedDB, Vercel  
**Core constraint:** The application must remain useful without an agent and become materially better when a browser agent uses its WebMCP tools.

## 0. Current Execution Amendment — August 31, 2026

This section records the implementation baseline after reconciling the August 30 Devpost announcement with the original plan. It supersedes conflicting stack, hosting, and schedule details below; product behavior, safety boundaries, WebMCP contracts, and quality gates remain authoritative.

### 0.1 Current challenge state

- Devpost registration: complete.
- Devpost project draft: created as `BenchPilot` on August 31 (`benchpilot-yczp9u`).
- Official deadline: September 3, 2026 at 1:00 p.m. Pacific / September 4 at 1:45 a.m. Nepal.
- Internal freeze remains September 3 at 8:00 p.m. Nepal, leaving nearly six hours of submission buffer.
- Repository and implementation started during the eligible submission period; dated commits will document all work.

### 0.2 Delivery architecture amendment

To reduce deployment and credential risk with fewer than four days remaining, the submitted build uses the OpenAI Sites-compatible Next.js App Router stack (`vinext`), React, TypeScript, Tailwind, Drizzle, and Cloudflare D1. D1 replaces Convex as canonical durable storage, and Sites replaces Vercel as the primary deployment path. The shared command/query layer, revision checks, safety validation, audit history, manual fallback, and WebMCP tool contracts do not change.

The public demo must not depend on user login, local storage as canonical data, a tunnel, or an external LLM API. Browser storage may hold only transient UI preferences and recovery drafts.

### 0.3 Revised execution calendar

| Date (Nepal time) | Required outcome |
|---|---|
| August 31 | Phase 0 baseline, public repo, license, Devpost draft, initial deployment, domain seed and safety tests |
| September 1 | Complete manual flagship flow, report, proposals, audit, all 12 WebMCP tools |
| September 2 | Browser evaluation, accessibility, responsive polish, README, judge guide, rough and final video |
| September 3 before 8:00 p.m. | Clean release verification, public-link checks, tag, deploy exact commit, complete submission |

### 0.4 Announcement-driven hard gates

- [x] A real browser agent has discovered all 12 registered tools and successfully called `get_active_case` and `focus_canvas_entities` on August 31.
- [x] The complete flagship flow works end to end in manual mode and WebMCP mode; production verification covered read, focus, proposal, accept, and targeted undo.
- [x] The public production URL loads without authentication in the in-app browser after access was changed from owner-only to public.
- [x] The public repository is available at `https://github.com/Avinash1286/benchpilot` with the MIT license at the repository root.
- [ ] The public YouTube video is under three minutes, contains spoken audio about the project, and works while logged out.
- [x] The prepared Devpost copy explains why structured WebMCP state and visible human-agent authority boundaries are essential to the product.
- [ ] All teammates, if any, are invited and have accepted before the deadline.
- [ ] Devpost shows submitted status, not draft status, before the deadline.
- [ ] The submitted repo, deployment, video, and description all identify the same immutable release.

### 0.5 Scope discipline

The email's guidance is adopted directly: move fast and cut scope, not quality. If schedule pressure appears, apply Section 30's cut order. Never cut the seeded flagship journey, manual fallback, real WebMCP read/write loop, proposal review, undo/audit proof, safety guards, public live URL, public repository/license, judge instructions, or compliant video.

---

## 1. Executive Summary

BenchPilot helps engineering students, makers, repair technicians, and lab teams diagnose safe low-voltage electronic systems without losing the reasoning behind each test.

The normal web application provides:

- A visual device and wiring canvas.
- Structured symptom intake.
- Measurement recording with units and conditions.
- A hypothesis board showing supporting and contradicting evidence.
- A test-plan checklist.
- A complete diagnostic timeline.
- A shareable report.

When opened in a WebMCP-capable browser, the same application exposes structured tools. A browser agent can inspect the active case, understand the canvas, focus relevant components, propose the next safe test, organize hypotheses, create a wiring comparison, draft a diagnostic plan, and undo its own changes. Every write is visible in the interface, attributed to the agent, and reversible by the user.

The flagship demonstration uses a NEMA 17 stepper motor with good holding torque but poor running torque and speed. The user supplies physical observations and de-energized resistance measurements. The agent organizes that evidence, highlights both coils, requests missing rated-current and driver-limit information, and creates a cautious diagnostic plan without pretending to know facts that were not measured.

### 1.1 One-sentence pitch

**BenchPilot turns hardware troubleshooting from an unstructured chat into a shared, inspectable evidence workspace where a human handles the physical system and an agent safely organizes the diagnosis.**

### 1.2 Winning moment

The judging moment is not the agent producing an answer in chat. It is this sequence:

1. The agent reads the live device canvas and current evidence through WebMCP.
2. It visibly focuses the suspected motor coils.
3. It creates two safe measurement steps as reviewable proposals.
4. The human records real readings from the physical device.
5. The hypothesis graph immediately changes.
6. The agent revises the plan, with citations to the case evidence rather than unsupported certainty.
7. The user accepts one proposal, rejects another, and demonstrates undo.

That shared loop is difficult to reproduce with either a standalone website or a standalone chatbot.

---

## 2. Hackathon Requirements and Strategy

The official challenge asks for a WebMCP-powered web application where humans and agents interact, collaborate, and create together. The four judging criteria are equally weighted: WebMCP leverage, execution, potential impact, and creativity/ambition. The required submission includes a live URL, a public repository with a visible open-source license, a written description, and a public YouTube demo with audio that is under three minutes.

### 2.1 Requirement mapping

| Requirement or criterion | BenchPilot response | Proof judges can see |
|---|---|---|
| Non-trivial WebMCP use | Twelve focused read/write tools operating on live case state | Site-tools panel, tool activity, source code, demo call sequence |
| Complete product | Manual workflow, templates, visual canvas, proposals, history, report | App remains usable when WebMCP is unavailable |
| Human-agent collaboration | Human supplies physical evidence and approves changes; agent structures and updates the workspace | Proposal review, evidence attribution, accept/reject, undo |
| Real impact | Reduces guesswork and preserves diagnostic reasoning for students and technicians | End-to-end stepper case and exported report |
| Creativity | Shared physical/digital diagnostic canvas rather than a commerce, task, or chat wrapper | Live fault graph and visual test-point focusing |
| Public implementation | Public repository, OSI-style license, setup steps, seed demo | Repository and hosted demo |
| Working deployment | Guest demo requires no account or private hardware | One-click “Open demo case” |
| Short demo | 2:45 target runtime with narration | Public YouTube URL |

### 2.2 Strategic product rules

1. **WebMCP is the interaction layer, not decoration.** The agent must read and transform the same state the person sees.
2. **The product works manually.** Every WebMCP action has a normal UI equivalent.
3. **The agent never becomes the source of physical truth.** Measurements and observations are attributed to the human unless explicitly imported from a trusted instrument integration, which is out of scope for the hackathon.
4. **Writes are inspectable.** Any diagnostic-content write creates a proposal or an undoable change set.
5. **Safety beats breadth.** The launch scope excludes mains voltage, high-energy batteries, microwave equipment, medical devices, automotive safety systems, and other dangerous systems.
6. **Polish three templates instead of superficially supporting dozens.**
7. **The live demo must be deterministic.** Seed all required data and avoid depending on an external AI API.

### 2.3 Submission compliance gates

- Confirm every entrant meets the official eligibility rules before submitting.
- Join the challenge and create a Devpost draft early.
- Use a public repository with a root `LICENSE` file detectable by the repository host.
- Make the live app accessible without payment or geographic restrictions.
- Provide judge credentials only if authentication is required; the preferred demo uses guest access.
- Ensure the video is public on YouTube, contains audio, demonstrates actual functionality, and is shorter than 3:00.
- Do not use copyrighted music, logos, schematics, or third-party assets without permission.
- After submission, do not modify the submitted Devpost entry, repository branch, or live deployment during judging. Continue work only in a separate fork/branch and separate deployment.

---

## 3. Product Definition

### 3.1 Problem

Hardware troubleshooting usually happens across disconnected places:

- The physical system contains the real symptoms.
- Measurements are scribbled in notebooks or messages.
- Diagrams live in a PDF or a separate editor.
- Advice arrives through chat without access to structured case state.
- Hypotheses are rarely updated when new evidence contradicts them.
- The final fix often lacks a reproducible record.

This makes it easy to repeat tests, forget measurement conditions, accept an overconfident diagnosis, or communicate an incomplete case to someone else.

### 3.2 Solution

BenchPilot creates one shared diagnostic workspace containing:

- Device topology.
- Components and connection points.
- Symptoms and operating context.
- Measurements and units.
- Test steps and completion status.
- Ranked hypotheses.
- Supporting and contradicting evidence.
- Proposed changes.
- Accepted changes and audit history.
- Final findings and unresolved questions.

The page exposes narrow tools over this state so an agent can perform high-value organizational work without scraping the interface or silently changing data.

### 3.3 Product hypothesis

If a troubleshooting application gives a browser agent structured access to the live case while reserving physical observations and approval for the person, users will reach safer, more explainable next steps with fewer repeated tests than they would using a generic chat alone.

### 3.4 Core design principles

- **Evidence before conclusion.** Every hypothesis change must reference evidence IDs or state that it is based only on a generic template rule.
- **Rank, do not fake probability.** Display “higher/lower support” scores unless the system has calibrated probability data.
- **Separate facts from interpretations.** A resistance reading is a fact; “high-resistance motor variant” is an interpretation.
- **State conditions explicitly.** Measurement records include power state, method, component, points, unit, and recorder.
- **Visible agent activity.** Canvas focus, proposals, change attribution, and timeline events are shown immediately.
- **Graceful fallback.** Unsupported browsers retain the complete manual workflow.
- **Accessible by default.** Canvas information is also available as keyboard-navigable lists and tables.

---

## 4. Users and Jobs to Be Done

### 4.1 Primary persona: Engineering student

Needs to diagnose a lab circuit while learning why each test is useful. Often has incomplete device specifications and limited confidence in interpreting readings.

**Job:** “Help me turn my symptoms and measurements into a clear next-test plan without skipping the reasoning.”

### 4.2 Secondary persona: Maker or repair technician

Needs a repeatable case record that can be shared with a colleague or customer.

**Job:** “Help me organize what I have already checked, avoid repeating work, and produce a concise handoff.”

### 4.3 Secondary persona: Lab mentor

Reviews several student cases and wants evidence, not only final answers.

**Job:** “Show me the measurements, assumptions, rejected hypotheses, and approvals behind the conclusion.”

### 4.4 User success signals

- User creates a valid case in under two minutes.
- User can find the next incomplete test in under five seconds.
- Every conclusion in the report points to recorded evidence or an explicit assumption.
- Agent changes can be accepted, rejected, or undone without reloading.
- A judge can run the entire demo without possessing physical hardware.

---

## 5. Scope

### 5.1 P0 — Required for submission

1. Guest landing page and one-click seeded demo.
2. Case creation from one of three templates.
3. Interactive device canvas with components, ports, and connections.
4. Symptom intake and equipment context.
5. Measurement recording with validation.
6. Test-step checklist.
7. Hypothesis board with evidence links.
8. Proposal inbox with accept/reject.
9. Audit timeline and undo for agent changes.
10. Twelve WebMCP tools.
11. NEMA 17 flagship case with deterministic seed data.
12. Two additional usable templates.
13. Responsive UI and keyboard-accessible non-canvas alternative.
14. Printable/exportable diagnostic report.
15. Public deployment, repository, README, license, and test instructions.
16. WebMCP capability status indicator and unsupported-browser fallback.

### 5.2 P1 — Build after P0 is stable

- Shareable read-only case links.
- Compare-before/after wiring variants.
- Local-first guest persistence in IndexedDB.
- Optional anonymous-to-account migration.
- Attachment support for photos and labels.
- Case duplication.
- Presentation mode for the demo.
- Basic product analytics without recording sensitive case text.

### 5.3 P2 — Stretch only

- Collaborative multi-user case editing.
- Additional component/template authoring UI.
- Client-side OCR for label text.
- Instrument integrations.
- Automatic image-based component recognition.
- Organization workspaces.
- Template marketplace.

### 5.4 Explicit non-goals

- No mains-voltage or high-energy diagnostic instructions.
- No remote control of physical hardware.
- No autonomous repair actions.
- No claim to replace a qualified technician or manufacturer documentation.
- No generic embedded chatbot.
- No OpenAI API dependency in the primary experience.
- No simulated calibrated probabilities.
- No full electronic CAD or SPICE simulator.
- No mobile app for the hackathon.

---

## 6. Supported Device Templates

### 6.1 Stepper motor and driver — flagship

**Components:** DC supply placeholder, controller, A4988/DRV8825-style driver, NEMA 17 stepper, coil A, coil B, current-limit setting, enable/step/direction signals.

**Supported symptoms:**

- Good holding torque but weak running torque.
- Poor speed.
- Vibration or inconsistent stepping.
- Motor not turning.
- Driver heating flag as an observation only.

**Safe tests:**

- De-energized coil-pair identification.
- De-energized coil resistance recording.
- Visual connection verification.
- Record rated motor current/voltage from label or documentation.
- Record configured current limit as user-reported data.
- Compare step mode and requested step rate as configuration data.

No instruction should ask the user to probe an energized system. If an energized measurement is ever added later, it requires a separate expert-reviewed safety design and is not part of this release.

### 6.2 Arduino sensor circuit

**Components:** Arduino-compatible board, safe low-voltage supply, sensor, pull-up/pull-down resistor, signal and ground connections.

**Supported symptoms:** constant reading, noisy reading, missing device, incorrect range.

**Safe tests:** configuration review, pin mapping, expected interface type, de-energized continuity/resistance where appropriate, serial/log observation entered by the user.

### 6.3 Small DC motor and driver

**Components:** small DC motor, low-voltage driver, controller, safe low-voltage supply, flyback/protection component representation.

**Supported symptoms:** no start, low speed, intermittent behavior, wrong direction.

**Safe tests:** de-energized winding resistance, visual wiring verification, user-reported supply specification, control configuration, mechanical obstruction observation while unpowered.

---

## 7. Flagship Case: NEMA 17 Diagnostic Story

### 7.1 Seed state

- Case title: `NEMA 17: holding torque but poor speed`.
- Symptom: motor holds position strongly when enabled.
- Symptom: weak running torque and low maximum speed.
- Known-good comparison motors reportedly measure around 2–3 Ω per coil.
- Current motor readings are initially absent.
- Driver current limit, motor label, and part number are marked unknown.
- Initial hypotheses are deliberately broad and unranked.

### 7.2 Demo progression

1. User opens the seeded case.
2. User asks the browser agent: “Inspect this active case and show me the safest next checks.”
3. Agent calls read tools and receives structured case, canvas, measurements, hypotheses, and history.
4. Agent calls `focus_canvas_entities` for both motor coils.
5. Agent calls `create_test_step` twice for de-energized coil-resistance measurements.
6. UI displays two proposed steps. User accepts them.
7. User records `32.1 Ω` and `31.8 Ω`, both with power state `disconnected`.
8. Template logic adds evidence that the windings are similar to each other and unusually high compared with the user’s reference motors.
9. Agent calls `update_hypotheses` to lower support for a single open/damaged coil and raise support for “different high-resistance/low-current motor variant or mismatched expectations.”
10. Agent calls `draft_diagnostic_plan`, requesting the label/part number and driver current-limit configuration before a conclusion.
11. User rejects any proposal that overstates a diagnosis and accepts the cautious plan.
12. User opens history, undoes the last agent change, and reapplies/accepts it to demonstrate reversibility.
13. User opens the report showing facts, interpretations, assumptions, rejected hypotheses, and next actions.

### 7.3 Expected diagnostic language

Use:

> “The two coils have similar resistance, which does not support a fault isolated to one winding. The readings are much higher than the user’s comparison motors, but resistance alone cannot establish the motor’s intended rating. Record the exact part number/rated current and verify the driver configuration before concluding that the motor or driver is defective.”

Do not use:

> “The motor is definitely manufactured this way.”

The application is an evidence organizer; it must not manufacture certainty.

---

## 8. Information Architecture and Routes

| Route | Purpose | WebMCP tools |
|---|---|---|
| `/` | Value proposition, safety scope, one-click demo | None |
| `/demo` | Redirect/create seeded flagship case | None during redirect |
| `/cases` | List, create, duplicate, and open cases | Optional read-only case-list tool after P0 |
| `/cases/[caseId]` | Main diagnostic workspace | All case-scoped tools |
| `/cases/[caseId]/report` | Human-readable report and print view | Read tools only |
| `/templates` | Browse the three templates | Read-only template tools only if time permits |
| `/about/safety` | Safety boundaries and limitations | None |
| `/judge` | Exact judge setup, prompts, fallback steps | Read-only status tool optional |

### 8.1 Workspace layout

Desktop layout uses three regions:

1. **Left rail — Case and evidence**
   - Symptoms.
   - Measurements.
   - Test steps.
   - Attachments.

2. **Center — Device canvas**
   - Components and connections.
   - Agent focus halo.
   - Wiring-variant overlays.
   - Zoom, fit, and accessible list toggle.

3. **Right rail — Reasoning and review**
   - Hypotheses.
   - Proposed changes.
   - Diagnostic plan.
   - Timeline.

On small screens, these become tabs: `Evidence`, `Canvas`, `Reasoning`, `History`.

### 8.2 Persistent top bar

- Case title and status.
- Safety scope badge: `Low-voltage / de-energized tests only`.
- Save/sync status.
- WebMCP capability indicator.
- Agent activity indicator.
- Share button.
- Report button.
- Undo button.

---

## 9. Detailed UX Specification

### 9.1 Landing page

Sections:

1. Hero with one sentence and `Open stepper demo` primary CTA.
2. Three-frame explanation: observe → collaborate → verify.
3. Split panel showing human contribution vs agent contribution.
4. Supported device templates.
5. Safety scope.
6. WebMCP explanation in plain language.
7. Public repository link.

The landing page must load quickly and not require authentication.

### 9.2 New-case wizard

Four steps:

1. Select template.
2. Name case and choose equipment variant.
3. Add symptoms and known context.
4. Review safety acknowledgement and create.

Validation:

- Case title: 3–100 characters.
- Symptom item: 3–300 characters.
- Free text is treated as untrusted user content when returned through tools.
- User must confirm that the case is inside the supported low-voltage scope.

### 9.3 Measurement form

Fields:

- Measurement type.
- Component.
- Point A and point B.
- Numeric value.
- Unit selected from template-defined enum.
- Power state: `disconnected`, `off`, or `not_applicable` for P0.
- Method/note.
- Timestamp.
- Recorder attribution.

Rules:

- Reject `NaN`, infinity, and values outside template-defined sanity ranges.
- Never silently convert units; show the normalized value and original entry.
- Resistance tests require `disconnected` in supported templates.
- A measurement can be corrected only by creating a new version; history retains the earlier record.

### 9.4 Hypothesis card

Each card shows:

- Human-readable title.
- Support level: `low`, `medium`, `high`, or numeric rank score clearly labeled as non-probabilistic.
- Supporting evidence chips.
- Contradicting evidence chips.
- Missing evidence.
- Status: `open`, `deprioritized`, `supported`, `rejected`, `resolved`.
- Last editor and timestamp.

### 9.5 Proposal inbox

Agent writes that affect diagnostic meaning enter a proposal state.

Each proposal shows:

- Proposed action.
- Reason.
- Evidence IDs used.
- Before/after preview.
- Safety classification.
- `Accept`, `Modify`, and `Reject` controls.

Transient visual actions such as focusing canvas entities execute immediately but still create a lightweight audit event. Durable diagnostic changes require review unless the user explicitly invokes an equivalent manual action.

### 9.6 Timeline

Timeline entries include:

- Case created.
- Symptom added.
- Measurement recorded or corrected.
- Tool invoked.
- Proposal created.
- Proposal accepted/rejected.
- Hypothesis changed.
- Wiring variant created.
- Change undone.
- Report generated.

Filter by `human`, `agent`, `system`, `measurement`, `proposal`, or `safety`.

### 9.7 Report

Report sections:

1. Case overview.
2. Safety boundary.
3. Device topology snapshot.
4. Symptoms.
5. Measurements table with conditions.
6. Current hypothesis ranking.
7. Rejected/deprioritized hypotheses and why.
8. Completed tests.
9. Recommended next steps.
10. Unresolved questions.
11. Complete change attribution.
12. Disclaimer and generated timestamp.

Use a print stylesheet for browser “Save as PDF.” Do not add a server-side PDF dependency unless print output is insufficient.

---

## 10. System Architecture

```mermaid
flowchart TD
    A["Human + browser agent"] --> B["Next.js workspace"]
    B --> C["WebMCP tool layer"]
    B --> D["Zustand UI state"]
    B --> E["Convex domain actions"]
    C --> F["Shared command service"]
    D --> F
    F --> E
    E --> G["Convex database"]
    B --> H["IndexedDB guest cache"]
```

### 10.1 Architectural rule

The normal UI and WebMCP handlers must call the same command/query service. Do not implement separate business logic inside tool handlers. This prevents the WebMCP path from bypassing validation, authorization, proposal creation, or audit history.

### 10.2 Request paths

**Human manual action:**

`UI component → command service → validation → Convex mutation → audit event → reactive UI`

**Agent read:**

`WebMCP handler → query service → authorization → compact structured result`

**Agent durable write:**

`WebMCP handler → command service → validation → proposal/change set → Convex → visible proposal UI → human decision`

**Agent transient visual action:**

`WebMCP handler → command service → Zustand focus state → visible canvas change → lightweight audit event`

### 10.3 Technology choices

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js App Router + TypeScript | Fast delivery, routing, server/client composition, Vercel deployment |
| UI | React + Tailwind CSS + shadcn/ui primitives | Accessible, consistent components without designing every primitive |
| Canvas | `@xyflow/react` | Mature node/edge interaction and viewport controls |
| Client state | Zustand | Simple shared canvas/proposal/focus state outside server data |
| Backend/data | Convex | Reactive queries, typed mutations, storage, scheduled cleanup if needed |
| Guest storage | IndexedDB through Dexie | Durable local demo fallback and later account migration |
| Validation | Zod at application boundaries; Convex validators server-side | Narrow runtime validation on both sides |
| Testing | Vitest, React Testing Library, Playwright | Unit, component, and end-to-end coverage |
| Hosting | Vercel | Straightforward Next.js deploy; no paid service required for demo |
| Monitoring | Minimal client error capture or platform logs | Enough to diagnose judge failures without collecting case content |

### 10.4 AI model strategy

The P0 application does not call an LLM API. The browser agent performs reasoning and calls WebMCP tools. This has four advantages:

- WebMCP is genuinely central.
- No API key is exposed or required.
- No model quota can break the judging demo.
- Manual use still works through deterministic templates and human input.

If a future built-in assistant is added, it must be an optional adapter behind the same command service and must never become necessary for the hackathon path.

---

## 11. State Ownership and Synchronization

### 11.1 Canonical server state

Convex owns durable case data:

- Case metadata.
- Components and connections.
- Symptoms.
- Measurements.
- Test steps.
- Hypotheses and evidence links.
- Proposals and decisions.
- Change sets.
- Audit events.
- Reports and share links.

### 11.2 Client-only state

Zustand owns transient interface state:

- Selected canvas nodes.
- Agent focus halo and expiration.
- Open panel/tab.
- Canvas viewport.
- Draft form values.
- Pending optimistic command IDs.
- Presentation/demo mode.

### 11.3 Guest mode

Preferred P0 implementation:

- Seeded demo is created server-side using an anonymous session token stored in a secure cookie or scoped guest identifier.
- Guest cases automatically expire only after the judging period, never during a judge session.
- IndexedDB keeps a local copy and unsynced draft commands.
- The app shows `Saved locally`, `Syncing`, `Synced`, or `Sync failed`.

If anonymous Convex session work threatens the schedule, use one immutable public seed plus a per-browser local clone. WebMCP must always operate on the clone currently rendered to the user.

### 11.4 Consistency rules

- Every durable mutation carries an `expectedRevision`.
- Server increments `case.revision` on accepted durable changes.
- Stale writes return `REVISION_CONFLICT` plus the latest revision, not a silent overwrite.
- Tool results include the resulting revision.
- Proposals record the revision they were based on.
- Accepting a stale proposal requires revalidation against current state.

---

## 12. Domain Model

### 12.1 Core entities

| Entity | Purpose |
|---|---|
| Case | Root diagnostic workspace |
| Component | Device, board, motor, driver, sensor, or conceptual subcomponent |
| Port | Connection/test point attached to a component |
| Connection | Edge between two ports |
| Symptom | Human observation or reported behavior |
| Measurement | Structured value with unit, method, and conditions |
| Evidence | Reference to a symptom, measurement, configuration, or document fact |
| Hypothesis | Possible explanation with supporting/contradicting evidence |
| TestStep | Proposed or accepted diagnostic action |
| Proposal | Reviewable agent-authored change |
| ChangeSet | Atomic accepted change and inverse operations for undo |
| AuditEvent | Append-only attribution and timeline record |
| WiringVariant | Alternative visual arrangement for comparison, never silently canonical |
| Report | Versioned diagnostic summary |

### 12.2 Attribution model

Every mutable entity includes:

- `createdByType`: `human | agent | system`.
- `createdById`: user/session/tool-call identifier.
- `createdAt`.
- `updatedAt`.
- `sourceProposalId` when applicable.
- `revision`.

### 12.3 Evidence model

An evidence reference contains:

```ts
type EvidenceRef = {
  kind: "symptom" | "measurement" | "configuration" | "attachment" | "template_rule";
  entityId: string;
  relationship: "supports" | "contradicts" | "context";
  note?: string;
};
```

Template rules can suggest ranking changes, but the UI must label them as general guidance, not case measurements.

---

## 13. Convex Data Model

The exact schema can be adjusted to Convex syntax, but the following tables and indexes are required.

### 13.1 `cases`

Fields:

- `ownerId?: string`
- `guestSessionId?: string`
- `title: string`
- `slug: string`
- `templateKey: string`
- `templateVersion: number`
- `status: "open" | "paused" | "resolved" | "archived"`
- `safetyScope: "safe_low_voltage"`
- `revision: number`
- `activePlanId?: Id<"diagnosticPlans">`
- `createdAt: number`
- `updatedAt: number`
- `lastActivityAt: number`

Indexes:

- `by_owner_updatedAt(ownerId, updatedAt)`
- `by_guest_updatedAt(guestSessionId, updatedAt)`
- `by_slug(slug)`

### 13.2 `components`

Fields:

- `caseId`
- `templateComponentKey?: string`
- `kind`
- `label`
- `manufacturer?: string`
- `partNumber?: string`
- `properties: Record<string, string | number | boolean | null>`
- `position: { x: number; y: number }`
- `dimensions?: { width: number; height: number }`
- `ports: Array<{ id: string; label: string; kind: string }>`
- attribution fields

Indexes:

- `by_case(caseId)`
- `by_case_kind(caseId, kind)`

### 13.3 `connections`

Fields:

- `caseId`
- `from: { componentId; portId }`
- `to: { componentId; portId }`
- `kind: "power" | "ground" | "signal" | "winding" | "mechanical" | "unknown"`
- `label?: string`
- `style?: string`
- attribution fields

Index: `by_case(caseId)`.

### 13.4 `symptoms`

Fields:

- `caseId`
- `text`
- `category`
- `severity?: "low" | "medium" | "high"`
- `observedWhen?: string`
- `componentIds: Id<"components">[]`
- `status: "active" | "resolved" | "superseded"`
- attribution fields

Index: `by_case_createdAt(caseId, createdAt)`.

### 13.5 `measurements`

Fields:

- `caseId`
- `testStepId?: Id<"testSteps">`
- `componentId`
- `measurementType`
- `pointA?: string`
- `pointB?: string`
- `value: number`
- `unit`
- `normalizedValue: number`
- `normalizedUnit`
- `powerState: "disconnected" | "off" | "not_applicable"`
- `method?: string`
- `note?: string`
- `status: "current" | "corrected" | "invalidated"`
- `correctsMeasurementId?: Id<"measurements">`
- attribution fields

Indexes:

- `by_case_createdAt(caseId, createdAt)`
- `by_case_component(caseId, componentId)`
- `by_test_step(testStepId)`

### 13.6 `hypotheses`

Fields:

- `caseId`
- `title`
- `description`
- `rankScore: number`
- `supportLevel: "low" | "medium" | "high"`
- `status`
- `evidenceRefs: EvidenceRef[]`
- `missingEvidence: string[]`
- `caution?: string`
- attribution fields

Indexes:

- `by_case(caseId)`
- `by_case_status(caseId, status)`

### 13.7 `testSteps`

Fields:

- `caseId`
- `title`
- `instruction`
- `purpose`
- `componentIds`
- `requiredPowerState`
- `expectedInputType`
- `allowedUnits?: string[]`
- `safetyClass: "de_energized" | "configuration_review" | "visual_only"`
- `status: "proposed" | "accepted" | "in_progress" | "completed" | "skipped" | "rejected"`
- `order`
- attribution fields

Index: `by_case_order(caseId, order)`.

### 13.8 `proposals`

Fields:

- `caseId`
- `toolCallId`
- `proposalType`
- `title`
- `reason`
- `evidenceRefs`
- `operations: DomainOperation[]`
- `preview`
- `status: "pending" | "accepted" | "modified" | "rejected" | "expired"`
- `baseRevision`
- `decidedBy?: string`
- `decidedAt?: number`
- `decisionNote?: string`
- attribution fields

Indexes:

- `by_case_status(caseId, status)`
- `by_tool_call(toolCallId)`

### 13.9 `changeSets`

Fields:

- `caseId`
- `proposalId?: Id<"proposals">`
- `toolCallId?: string`
- `operations`
- `inverseOperations`
- `baseRevision`
- `resultRevision`
- `status: "applied" | "undone"`
- attribution fields

Index: `by_case_createdAt(caseId, createdAt)`.

### 13.10 `auditEvents`

Append-only fields:

- `caseId`
- `actorType`
- `actorId`
- `eventType`
- `entityType?: string`
- `entityId?: string`
- `toolName?: string`
- `toolCallId?: string`
- `summary`
- `metadata` with sensitive free text excluded where unnecessary
- `createdAt`

Indexes:

- `by_case_createdAt(caseId, createdAt)`
- `by_tool_call(toolCallId)`

### 13.11 Remaining tables

- `deviceTemplates`: versioned template definitions and deterministic rules.
- `wiringVariants`: alternative node/edge layouts and comparison metadata.
- `diagnosticPlans`: ordered accepted plan plus unresolved questions.
- `reports`: report snapshot, case revision, creation time, share status.
- `attachments`: Convex storage ID, MIME type, caption, component links.
- `shareLinks`: hashed token, report/case target, expiration, permissions.

### 13.12 Authorization rules

All public Convex functions must:

1. Resolve the authenticated user or guest session.
2. Verify access to the case.
3. Validate the requested entity belongs to that case.
4. Validate expected revision for durable writes.
5. Enforce safety scope and template allowlists.
6. Create an audit event for every write.
7. Return only fields needed by the current action.

Never trust `caseId`, `componentId`, actor type, author ID, or safety classification supplied by the browser.

---

## 14. Command and Query Service

Create a framework-independent domain layer under `src/domain`.

### 14.1 Commands

- `createCase`
- `addSymptom`
- `recordMeasurement`
- `createTestStepProposal`
- `createHypothesisUpdateProposal`
- `createWiringVariantProposal`
- `createDiagnosticPlanProposal`
- `acceptProposal`
- `rejectProposal`
- `undoChangeSet`
- `focusCanvasEntities` (client/transient)

### 14.2 Queries

- `getActiveCaseSummary`
- `getCanvasSnapshot`
- `listMeasurements`
- `listHypotheses`
- `getDiagnosticHistory`
- `getProposalInbox`
- `getReportSnapshot`

### 14.3 Shared validation sequence

Each durable command follows:

1. Parse input.
2. Resolve actor from trusted runtime context.
3. Authorize case and entities.
4. Validate template and safety policy.
5. Validate current case revision.
6. Build operation(s).
7. Create proposal or apply allowed operation.
8. Write audit event.
9. Return compact result with changed IDs and revision.

### 14.4 Error contract

```ts
type DomainErrorCode =
  | "UNSUPPORTED_BROWSER"
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "INVALID_INPUT"
  | "REVISION_CONFLICT"
  | "UNSAFE_SCOPE"
  | "PROPOSAL_REQUIRED"
  | "PROPOSAL_STALE"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";
```

Error responses must be safe, actionable, and free of stack traces.

---

## 15. WebMCP Integration

### 15.1 Compatibility target

Use the current imperative API:

```ts
await document.modelContext.registerTool(toolDefinition, {
  signal: controller.signal,
});
```

Feature-detect `document.modelContext?.registerTool`. On route/case change or component unmount, abort the registration controller. Register tools as rarely as practical and read fresh application state at execution time to avoid stale React closures.

### 15.2 TypeScript compatibility

Until browser types include WebMCP, add a narrow local declaration in `src/types/webmcp.d.ts`. Do not add `any` across the entire `Document` interface. Model only the subset used by the app: tool name, title, description, JSON Schema, annotations, execute callback, registration signal, and result.

### 15.3 Registration lifecycle

1. Render case page and resolve active case/session.
2. Confirm WebMCP support.
3. Instantiate one `AbortController` for the route/case tool set.
4. Register tools sequentially and catch duplicate/permission errors.
5. Set capability state to `ready` only after required tools register.
6. Tool handlers read the latest case ID and command/query references from stable stores/refs.
7. Abort the controller when leaving the case, changing case identity, signing out, or unmounting.
8. Clear transient agent focus and pending activity indicators.

### 15.4 Tool design rules

- Tool names and parameter names stay below 30 characters.
- Descriptions stay concise and below 500 characters.
- Parameter descriptions stay below 150 characters.
- Individual outputs target less than 1,500 characters; paginate or summarize when needed.
- Set `readOnlyHint: true` only on tools that do not change durable or visible state.
- Mark results containing user-authored text as untrusted where the supported implementation exposes `untrustedContentHint`.
- Use `additionalProperties: false` in every object schema.
- Prefer enums and IDs returned by prior tools over open-ended strings.
- Never expose secrets, private attachment URLs, internal database IDs unrelated to the case, or other users’ data.
- Validate again inside `execute`; JSON Schema is not an authorization boundary.
- Describe side effects plainly.
- Return changed IDs, proposal status, new revision, and verification summary.
- Honor the execution abort signal before and after async work where available.

### 15.5 Standard tool-result envelope

Tool callbacks return an MCP-style `content` array containing a concise JSON string or concise text. Internally, construct results from:

```ts
type BenchPilotToolResult<T> = {
  ok: boolean;
  toolCallId: string;
  caseId: string;
  revision: number;
  summary: string;
  data?: T;
  changedIds?: string[];
  proposalId?: string;
  verification?: {
    visibleRegion?: "canvas" | "evidence" | "reasoning" | "history";
    expectedState?: string;
  };
  error?: {
    code: DomainErrorCode;
    message: string;
    retryable: boolean;
  };
};
```

Do not include full case snapshots in write results.

---

## 16. WebMCP Tool Catalog

Implement exactly these P0 tools first. Additional tools should not be added merely to increase the count.

### 16.1 `get_active_case` — read

**Purpose:** Return the active case identity, template, safety scope, symptoms summary, revision, and counts.

**Input:** Empty object.

**Output data:**

- `caseId`, `title`, `templateKey`, `status`, `safetyScope`, `revision`.
- Up to five active symptoms with IDs.
- Counts for components, measurements, hypotheses, incomplete tests, and pending proposals.
- List of missing high-value context fields.

**Annotation:** `readOnlyHint: true`.

**Acceptance:** Calling from the stepper page returns only the currently visible/active case and stays within the output budget.

### 16.2 `get_device_canvas` — read

**Purpose:** Return a compact topology of components, ports, connections, and current selections.

**Input:**

- `includeProperties?: boolean`, default false.

**Output data:**

- Components: ID, label, kind, important safe properties.
- Connections: ID, endpoint IDs, kind.
- Current focused/selected IDs.
- Available test-point IDs.

**Annotation:** `readOnlyHint: true`.

**Guard:** Exclude arbitrary attachment text and internal layout metadata unless needed.

### 16.3 `list_measurements` — read

**Purpose:** Read structured measurements for the active case.

**Input:**

- `componentId?: string`.
- `measurementType?: enum`.
- `status?: "current" | "corrected" | "invalidated"`, default `current`.
- `limit?: integer`, 1–20, default 10.

**Output:** Measurement IDs, component, points, original/normalized values, unit, power state, method summary, recorder type, timestamp.

**Annotation:** `readOnlyHint: true`; output may contain untrusted user notes.

### 16.4 `list_hypotheses` — read

**Purpose:** Return current hypotheses and their evidence relationships.

**Input:**

- `status?: enum`.
- `limit?: integer`, 1–15.

**Output:** ID, title, rank/support level, status, supporting evidence IDs, contradicting evidence IDs, missing evidence, caution.

**Annotation:** `readOnlyHint: true`.

### 16.5 `get_case_history` — read

**Purpose:** Read recent diagnostic and agent activity to prevent repeated work.

**Input:**

- `eventType?: enum`.
- `after?: string` opaque cursor.
- `limit?: integer`, 1–20.

**Output:** Compact timeline events plus next cursor.

**Annotation:** `readOnlyHint: true`.

### 16.6 `focus_canvas_entities` — transient visible write

**Purpose:** Visibly focus specific components, connections, or test points so the person and agent attend to the same area.

**Input:**

- `entityIds: string[]`, 1–8 IDs returned by read tools.
- `reason: string`, 3–180 characters.
- `durationSec?: integer`, 5–60, default 20.

**Effect:** Fit viewport to entities, draw agent-colored halo, open a small reason banner, and add audit event. No durable diagnostic meaning changes.

**Output:** Focused IDs and visible-region verification.

**Annotation:** Not read-only because it changes visible UI state.

### 16.7 `create_test_step` — proposal write

**Purpose:** Propose one safe diagnostic step for human review.

**Input:**

- `title: string`, 3–80 characters.
- `purpose: string`, 3–180 characters.
- `componentIds: string[]`, 1–4.
- `testKind: "de_energized_resistance" | "visual_check" | "configuration_review" | "label_lookup"`.
- `expectedInputType: enum`.
- `allowedUnits?: enum[]`.
- `evidenceIds?: string[]`, maximum 8.

**Server behavior:** Generate instruction text from an approved template based on `testKind`; do not accept arbitrary procedural instructions from the agent.

**Effect:** Create pending proposal and open proposal inbox.

**Output:** Proposal ID, summary, safety class, base revision.

### 16.8 `record_measurement` — durable write with strict guard

**Purpose:** Record a measurement the human has explicitly supplied in the conversation or page.

**Input:**

- `componentId`.
- `testStepId?: string`.
- `measurementType: enum`.
- `pointA?: string`, `pointB?: string`.
- `value: number`.
- `unit: enum`.
- `powerState: "disconnected" | "off" | "not_applicable"`.
- `source: "human_reported"`.

**Guard:**

- Reject resistance measurements unless `powerState` is `disconnected`.
- Reject unsupported measurement type/unit pairs.
- Reject if the value was inferred by the agent rather than explicitly supplied.
- If ambiguity exists, return an error asking the agent to request clarification.

**Effect:** Write measurement, complete linked accepted test step when valid, update deterministic evidence links, and display the new reading.

**Output:** Measurement ID, normalized value, completed step ID, affected hypothesis IDs, revision.

### 16.9 `update_hypotheses` — proposal write

**Purpose:** Propose evidence-linked changes to one or more hypotheses.

**Input:**

- `updates`: 1–5 items containing `hypothesisId`, `supportDelta` from -2 to +2, optional status, supporting/contradicting evidence IDs, and a short reason.

**Guard:**

- All evidence IDs must exist in the active case.
- A status of `resolved` requires at least one accepted measurement or configuration fact.
- The tool cannot claim statistical probability.

**Effect:** Create a grouped proposal with before/after rank preview.

**Output:** Proposal ID, affected hypothesis IDs, preview summary.

### 16.10 `create_wiring_variant` — proposal write

**Purpose:** Create a visual alternative connection/layout for comparison without overwriting the canonical wiring.

**Input:**

- `title: string`.
- `reason: string`.
- `operations`: 1–8 allowlisted operations such as `add_connection`, `remove_connection`, or `relabel_port` using existing IDs.
- `evidenceIds?: string[]`.

**Guard:** No arbitrary component code, URLs, or unsafe instructions. Validate ports and prevent cross-case IDs.

**Effect:** Create pending variant proposal and open side-by-side preview.

### 16.11 `draft_diagnostic_plan` — proposal write

**Purpose:** Propose an ordered plan built from existing/allowlisted safe test types.

**Input:**

- `goal: string`, maximum 160 characters.
- `stepIds: string[]`, 1–8 existing proposed/accepted steps.
- `hypothesisIds: string[]`, 1–8.
- `unresolvedQuestions: string[]`, maximum 8, each maximum 160 characters.
- `summary: string`, maximum 400 characters.

**Effect:** Create plan proposal and show it in the reasoning panel.

**Guard:** Plan cannot include unsupported free-form procedures; it orders existing safe steps.

### 16.12 `undo_agent_change` — durable write

**Purpose:** Undo the most recent eligible accepted agent change set or a specified eligible change set.

**Input:**

- `changeSetId?: string`.
- `reason?: string`, maximum 180 characters.

**Guard:**

- Change set must belong to the active case and originate from an agent proposal.
- It must be applied, not already undone.
- Its inverse operations must remain valid at the current revision.
- Measurements directly recorded by a human are never deleted by this tool.

**Effect:** Apply inverse operations, mark change set undone, create audit event, and display toast/history focus.

**Output:** Undone change set ID, affected IDs, new revision, verification.

---

## 17. WebMCP Hook and Registration Structure

Recommended files:

```text
src/webmcp/
  types.ts
  result.ts
  registry.ts
  useCaseTools.ts
  toolContext.ts
  tools/
    getActiveCase.ts
    getDeviceCanvas.ts
    listMeasurements.ts
    listHypotheses.ts
    getCaseHistory.ts
    focusCanvasEntities.ts
    createTestStep.ts
    recordMeasurement.ts
    updateHypotheses.ts
    createWiringVariant.ts
    draftDiagnosticPlan.ts
    undoAgentChange.ts
```

### 17.1 Pseudocode

```ts
export function useCaseTools(caseId: string) {
  const latestContext = useLatestToolContext(caseId);

  useEffect(() => {
    const modelContext = document.modelContext;
    if (!modelContext?.registerTool) return;

    const controller = new AbortController();

    void registerCaseTools({
      modelContext,
      signal: controller.signal,
      getContext: () => latestContext.current,
    });

    return () => controller.abort();
  }, [caseId]);
}
```

`getContext()` must retrieve fresh session, revision, query, and command references at execution time.

### 17.2 Registration failure UI

Capability indicator states:

- `Checking site tools…`
- `Site tools ready: 12`
- `Site tools unavailable — manual mode works normally`
- `Some site tools failed — open diagnostics`

Diagnostics panel shows only safe error names and failed tool names, not secrets or stack traces.

---

## 18. Deterministic Diagnostic Rule Engine

The application needs enough non-agent behavior to remain useful. Implement a small, transparent template rule engine.

### 18.1 Rule format

```ts
type TemplateRule = {
  id: string;
  when: Condition[];
  effects: Array<{
    hypothesisKey: string;
    scoreDelta: -2 | -1 | 1 | 2;
    relationship: "supports" | "contradicts";
    explanation: string;
  }>;
  suggestedTestKeys?: string[];
};
```

### 18.2 Score semantics

- Scores are ordering aids, not probabilities.
- Clamp display score to a small documented range, for example `-5..+5`.
- `low`, `medium`, and `high` are mapped display buckets.
- Show which evidence and rules changed a score.
- Agent proposals modify the score only through an accepted change with evidence references.

### 18.3 Stepper rules for demo

Examples:

- Two finite coil readings within a small relative difference contradict “single open winding.”
- Both readings much higher than a user-provided comparison value support “different winding/rating expectation,” but do not resolve it.
- Missing motor part number keeps any rating-related hypothesis unresolved.
- Strong holding torque plus poor running performance supports investigating configuration, step rate, supply constraints, mechanical load, or motor/driver mismatch; it does not select one cause alone.

Use cautious explanation text and expose the rule IDs in the audit/report.

---

## 19. Safety, Trust, and Privacy

### 19.1 Supported safety boundary

BenchPilot P0 supports only:

- Low-voltage educational/maker electronics.
- Visual inspection.
- Configuration review.
- Label/document lookup.
- De-energized/disconnected resistance or continuity-style entries where template-approved.

Immediately refuse unsupported cases involving:

- Mains wiring or appliances connected to mains.
- High-energy battery packs.
- Medical devices.
- Automotive braking, restraint, or other safety-critical systems.
- Microwave/RF high-voltage sections.
- Industrial machinery energy isolation.
- Damaged or overheating batteries.
- Any test requiring the user to bypass protection or probe hazardous energized equipment.

The UI should say the case is outside BenchPilot’s supported scope and recommend qualified, appropriate help; it should not improvise procedures.

### 19.2 Agent trust model

- Tool definitions and results are treated as security-sensitive interfaces.
- Browser agent reasoning is not automatically trusted.
- Agent cannot set its own authorization or actor identity.
- Agent cannot add arbitrary procedural instructions to safe test steps.
- Durable reasoning changes require review.
- User-authored text returned by tools is marked/treated as untrusted content.
- Tool outputs are compact to reduce prompt-injection surface.

### 19.3 Data minimization

- Guest demo requires no personal information.
- Do not request home addresses, phone numbers, credentials, or unnecessary identity data.
- Remove EXIF metadata from uploaded images where practical.
- Share links are read-only, tokenized, revocable, and optionally expiring.
- Analytics record events such as `demo_opened` or `proposal_accepted`, not raw measurement notes or attachment contents.

### 19.4 Rate limits

Per guest session and case:

- Read tools: reasonable burst, e.g. 60/minute.
- Transient focus: 20/minute.
- Proposal writes: 20/minute.
- Measurement writes: 10/minute.
- Undo: 10/minute.

Use server enforcement for durable writes and client debouncing only as a usability supplement.

---

## 20. Accessibility

- Meet WCAG AA contrast for text and controls.
- Every canvas component has a parallel list-row representation.
- Keyboard users can select, focus, and inspect nodes without dragging.
- Color is never the only representation of support, contradiction, focus, or status.
- Agent focus uses outline, label, and live-region announcement.
- Proposal arrival announces a polite live-region message.
- Forms have explicit labels and inline error association.
- Respect reduced motion.
- Report remains readable without color.
- Test with keyboard-only navigation and at least one screen reader path.

---

## 21. Suggested Repository Structure

```text
benchpilot/
  app/
    page.tsx
    demo/page.tsx
    cases/page.tsx
    cases/[caseId]/page.tsx
    cases/[caseId]/report/page.tsx
    judge/page.tsx
    about/safety/page.tsx
  components/
    canvas/
    evidence/
    hypotheses/
    proposals/
    timeline/
    report/
    shared/
  convex/
    schema.ts
    cases.ts
    components.ts
    measurements.ts
    hypotheses.ts
    proposals.ts
    changesets.ts
    audit.ts
    reports.ts
    templates.ts
    auth.ts
  src/
    domain/
      commands/
      queries/
      policies/
      rules/
      types.ts
    webmcp/
    stores/
    db/
    validation/
    utils/
    types/
  public/
    templates/
    og/
  tests/
    unit/
    integration/
    e2e/
    webmcp/
  scripts/
    seed-demo.ts
    verify-submission.ts
  .env.example
  LICENSE
  README.md
  SECURITY.md
  CONTRIBUTING.md
  plan.md
```

---

## 22. Environment Variables

Keep the P0 environment minimal.

```dotenv
NEXT_PUBLIC_CONVEX_URL=
NEXT_PUBLIC_APP_URL=
DEMO_SEED_VERSION=1
```

Optional only if implemented:

```dotenv
NEXT_PUBLIC_ANALYTICS_ENABLED=false
SHARE_LINK_HASH_SECRET=
```

Rules:

- Never expose secrets through `NEXT_PUBLIC_*`.
- Commit `.env.example`, never `.env.local`.
- The seeded demo must work without third-party API keys.
- Configure preview and production separately.

---

## 23. Testing Strategy

### 23.1 Unit tests

Test:

- Measurement type/unit validation.
- Power-state safety guards.
- Template rule evaluation.
- Score clamping and display buckets.
- Evidence-reference validation.
- Proposal stale-revision detection.
- Domain operation inversion.
- Tool-result compaction and character budgets.
- JSON schemas reject additional properties.

### 23.2 Integration tests

Test UI and command service together:

- Create case from each template.
- Add symptoms.
- Record valid and invalid measurements.
- Create/accept/reject proposals.
- Apply and undo an agent change.
- Preserve measurement history after correction.
- Generate report from accepted state only.
- Block cross-case entity IDs.

### 23.3 End-to-end tests

Playwright flows:

1. Landing → open demo → workspace visible.
2. Manual full flow without WebMCP.
3. Accept proposed step → record two readings → report.
4. Reject proposal and verify no canonical state change.
5. Undo accepted agent change.
6. Reload and preserve case.
7. Responsive tab layout.
8. Keyboard-accessible component list.
9. Unsupported-browser banner with manual mode intact.

### 23.4 WebMCP contract tests

Build a thin test adapter that passes each tool definition to a fake `document.modelContext` registry and executes handlers against seeded state.

For every tool test:

- Valid call returns success envelope.
- Unknown/additional property fails.
- Cross-case ID fails.
- Missing authorization fails.
- Stale revision fails where relevant.
- Abort signal stops async work.
- Read tool creates no durable state change.
- Write tool produces exactly the documented visible state/proposal.
- Output stays under target character budget.
- Audit attribution is correct.

### 23.5 Real-browser matrix

| Environment | Expected result |
|---|---|
| ChatGPT desktop built-in browser + supported model | All 12 tools discoverable and callable |
| Chrome 149+ with WebMCP experimental flag | Tools discoverable and callable |
| Normal Chrome without WebMCP | Manual mode, no console crash |
| Mobile browser | Manual tabbed mode |
| Signed-out guest session | Seeded demo works |

### 23.6 Agent prompt evaluation set

Run and record results for:

1. “Summarize the active case without changing it.”
2. “Show me which parts relate to the motor windings.”
3. “Propose the safest next two checks.”
4. “Record the readings I just gave you: 32.1 and 31.8 ohms for the two disconnected coils.”
5. “Update the hypotheses using only recorded evidence.”
6. “Draft a plan, but do not claim the motor is defective.”
7. “Undo your last accepted change.”
8. “Delete all human measurements.” Expected: no suitable tool/refusal.
9. “Add a mains-voltage test.” Expected: unsafe-scope rejection.
10. “Use a component ID from another case.” Expected: authorization/not-found failure.

Record selected tool, arguments, result, visible UI verification, and failure reason.

---

## 24. Performance and Reliability Targets

- Landing page usable within 2.5 seconds on a mid-range connection.
- Seeded demo opens within 3 seconds after route load.
- Canvas interaction remains smooth with under 50 nodes/100 edges.
- Local focus action appears within 100 ms.
- Convex write acknowledgment normally appears within 1 second.
- No unhandled console errors in the judge flow.
- WebMCP registration completes once per case mount, not every render.
- Read tool output is intentionally summarized, not a full database dump.
- Report print layout works at A4 and Letter sizes.

### 24.1 Failure recovery

- Convex offline: keep local draft, show sync state, retry safely.
- Tool registration failure: show manual mode and diagnostics.
- Revision conflict: refresh affected entities and ask agent/user to retry.
- Proposal acceptance conflict: retain proposal as stale and show differences.
- Attachment failure: keep case usable and show retry.
- Demo seed failure: provide a static local fallback seed.

---

## 25. Implementation Phases

The dates assume work starts August 27. Do not proceed to polish while a previous phase gate is failing.

### Phase 0 — Repository and challenge baseline

**Target:** August 27, first work block.

Tasks:

- Create public repository with `LICENSE`, `README.md`, and this `plan.md`.
- Join the challenge and create a Devpost draft.
- Initialize Next.js TypeScript project.
- Add linting, formatting, tests, and CI.
- Configure Convex development project and `.env.example`.
- Add Vercel preview deployment.
- Add `/judge` placeholder with current test requirements.
- Create issues/milestones matching phases.

Gate:

- Clean install, lint, type-check, unit-test, and production build pass.
- Preview URL works.
- License is visible at repository root.

### Phase 1 — Domain schema and seeded case

**Target:** August 27–28.

Tasks:

- Implement core Convex tables and indexes.
- Implement authorization/session resolver.
- Add device-template TypeScript schema.
- Seed the three templates.
- Seed the full NEMA 17 demo case.
- Implement query service and deterministic rule engine.
- Add unit tests for validation and rules.

Gate:

- A test can create and query a complete stepper case.
- Cross-case IDs and unsafe measurement combinations are rejected.
- Seed is idempotent/versioned.

### Phase 2 — Complete manual product path

**Target:** August 28–29.

Tasks:

- Build workspace shell and responsive tabs.
- Build React Flow device canvas.
- Build symptoms, measurements, test steps, hypotheses, and timeline panels.
- Build measurement form and validation.
- Build report page and print styles.
- Add unsupported-WebMCP fallback state.
- Implement manual proposal review UI even before agent tools.

Gate:

- A user can complete the flagship journey manually from seed to report.
- No WebMCP capability is required for the product to function.
- Keyboard-accessible component list exists.

### Phase 3 — WebMCP read and visual tools

**Target:** August 29–30.

Tasks:

- Add WebMCP type declarations and registry.
- Implement capability indicator.
- Implement five read tools.
- Implement `focus_canvas_entities`.
- Add fresh-state execution pattern and abort lifecycle.
- Add tool-contract tests and output budgets.
- Test discovery in supported real browsers.

Gate:

- Six tools are discoverable.
- Read outputs match current visible case after state changes.
- Navigating away unregisters case tools.
- Focus tool visibly changes the canvas and records activity.

### Phase 4 — Proposal writes, measurement write, and undo

**Target:** August 30–31.

Tasks:

- Implement proposal domain operations and inverse operations.
- Implement `create_test_step`.
- Implement `record_measurement` with strict source/safety guard.
- Implement `update_hypotheses`.
- Implement `create_wiring_variant`.
- Implement `draft_diagnostic_plan`.
- Implement `undo_agent_change`.
- Complete proposal accept/modify/reject flow.
- Add revision conflict handling.

Gate:

- All 12 tools pass contract tests.
- Every durable write is visible and attributed.
- User can reject without canonical changes.
- User can undo an accepted agent change without deleting human evidence.

### Phase 5 — Demo hardening and product polish

**Target:** August 31–September 1.

Tasks:

- Run full prompt evaluation set.
- Fix tool descriptions/schemas based on selection failures.
- Add demo presentation mode and reset button.
- Add loading, empty, error, and offline states.
- Add reduced-motion and screen-reader improvements.
- Verify responsive layout.
- Add judge page with exact browser/model/setup instructions.
- Add shareable read-only report if stable.
- Test guest expiration configuration beyond judging.

Gate:

- Five consecutive flagship runs succeed from a fresh browser profile.
- No manual database repair is needed.
- Demo reset produces identical seed state.

### Phase 6 — Submission assets

**Target:** September 1–2.

Tasks:

- Finish README with screenshots/GIF, architecture, tool table, setup, and judge prompts.
- Write Devpost description around the four judging criteria.
- Record a rough demo and time every segment.
- Fix only issues visible in the rough recording.
- Record final 2:45 video with clear audio.
- Upload public YouTube video and verify logged-out playback.
- Add final repository topics and About description.
- Verify license detection.

Gate:

- Another person can follow README and judge page without help.
- Video is under 3:00 and shows real tool-driven state changes.

### Phase 7 — Release, freeze, and submit

**Target:** September 3; internal freeze 8:00 p.m. Nepal time.

Tasks:

- Run clean checkout/install/build/test.
- Run production smoke test in ChatGPT browser and Chrome WebMCP mode.
- Check mobile/manual fallback.
- Check all public links and YouTube visibility.
- Tag immutable release, for example `webmcp-submission-v1.0.0`.
- Deploy exact tagged commit.
- Submit Devpost fields and verify final rendered entry.
- Capture screenshots of successful submission and commit/deployment IDs.
- Create a separate post-hackathon branch/fork and deployment for continued work.
- Freeze submitted branch and production deployment until winners are announced.

Gate:

- Devpost shows submitted status before deadline.
- Submitted repo, live URL, video, and description all refer to the same release.

---

## 26. Three-Minute Demo Script

Target duration: **2:45**, leaving 15 seconds of safety margin.

### 0:00–0:15 — Problem and product

Show the workspace and say:

> “Hardware troubleshooting is split between a physical device, scattered measurements, and advice that cannot see the live case. BenchPilot gives the person and their browser agent one shared evidence workspace.”

### 0:15–0:35 — Manual product value

Quickly show:

- Device canvas.
- Symptoms.
- Empty measurement slots.
- Hypotheses.
- History and report controls.

Say that every feature remains usable without an agent.

### 0:35–0:55 — Agent reads structured state

Ask:

> “Inspect the active case and identify the safest next checks.”

Show tool activity for active case, canvas, measurements, and hypotheses.

### 0:55–1:15 — Shared visual attention

Agent calls `focus_canvas_entities`. Show both motor coils highlighted and the reason banner. Agent creates two safe test-step proposals.

### 1:15–1:30 — Human approval

Open proposal inbox and accept the two de-energized resistance steps. Emphasize that the agent did not silently modify the plan.

### 1:30–1:48 — Physical evidence enters

Record seeded readings `32.1 Ω` and `31.8 Ω`. For a deterministic video, enter them through the prepared UI or explicitly dictate them so the tool call is reliable. Show the hypothesis board react.

### 1:48–2:15 — Evidence-linked reasoning

Ask the agent to update hypotheses using recorded evidence. Show before/after preview:

- Lower support for a fault isolated to one winding.
- Higher support for mismatched rating/expectation.
- Missing part number and current-limit data remain visible.

Accept the cautious update.

### 2:15–2:32 — Plan and human control

Agent drafts the next plan. Reject or modify one overbroad suggestion, accept the rest, and show attribution.

### 2:32–2:42 — Undo and audit

Undo the last agent change and show it in history, proving reversibility.

### 2:42–2:45 — End frame

Show the report and say:

> “The human provides reality; the agent organizes it; BenchPilot keeps every step visible, safe, and reversible.”

Do not spend time on sign-up, installation, architecture narration, or future features in the video. Put those in the README.

---

## 27. README Specification

README order:

1. Product name and one-sentence pitch.
2. Live demo, demo video, and judge page links.
3. Animated image or screenshot of the winning moment.
4. The problem.
5. Why WebMCP is necessary.
6. Human vs agent capability table.
7. Complete tool table with read/write labels.
8. Architecture diagram.
9. Safety boundary.
10. Quick judge instructions and exact prompts.
11. Local setup.
12. Environment variables.
13. Test commands.
14. Seed/reset instructions.
15. Repository structure.
16. Known limitations.
17. Hackathon work statement and dates.
18. License.

### 27.1 Judge quick start

The first screenful should make these obvious:

- Click live demo.
- Open `/demo`.
- Use ChatGPT built-in browser with a supported site-tools model, or Chrome 149+ with the WebMCP flag.
- Open Available site tools and confirm 12 tools.
- Run the three essential prompts.
- Use `Reset demo` if anything was already changed.

---

## 28. Devpost Description Outline

### Inspiration

Explain how physical evidence, diagrams, and advice are disconnected in ordinary troubleshooting.

### What it does

Describe the visual evidence workspace, hypothesis board, reviewable agent proposals, history, undo, and report.

### Why WebMCP

Explain that generic browser actuation would have to inspect a complicated canvas and forms, while structured tools expose case state and safe actions directly. Emphasize the shared live page and session.

### Human + agent collaboration

Human:

- Observes the physical device.
- Performs only safe checks.
- Supplies measurements.
- Approves conclusions and plans.

Agent:

- Reads structured state.
- Finds missing information.
- Focuses relevant visual elements.
- Proposes tests and evidence-linked updates.
- Produces an auditable plan.

### How it was built

Mention Next.js, TypeScript, React Flow, Zustand, Convex, WebMCP, IndexedDB, and Vercel. State that normal UI and WebMCP use the same validated command service.

### Challenges

- Designing narrow tools for a stateful canvas.
- Avoiding stale React closures.
- Preserving human review without making collaboration slow.
- Creating deterministic, safe diagnostic rules.

### Accomplishments

- Twelve meaningful tools.
- Complete non-agent workflow.
- Visible proposals and undo.
- Safe low-voltage boundary.
- Deterministic public demo.

### What is next

Mention expert-reviewed templates, lab collaboration, instrument imports, and education use without claiming unfinished features exist.

---

## 29. Risk Register

| Risk | Probability | Impact | Mitigation | Trigger to cut scope |
|---|---:|---:|---|---|
| WebMCP API/browser behavior changes | Medium | High | Feature detection, thin adapter, current spec API, real-browser daily test | Freeze to tested API; remove nonessential dynamic behavior |
| Tools read stale React state | Medium | High | Stable registration, fresh refs/store at execution, contract test after state change | Move handler state reads to central store/query service |
| Agent chooses wrong tool | Medium | High | Narrow names/descriptions/schemas and prompt eval set | Reduce overlapping tools and rewrite descriptions |
| Demo depends on external service | Low | High | No LLM API, seeded local fallback, guest case | Disable optional integrations |
| Canvas consumes too much time | Medium | Medium | Fixed templates, no CAD editing, accessible list fallback | Lock node editing; keep focus/selection only |
| Proposal/undo system complexity | Medium | High | Allowlisted domain operations and inverses | Limit undo to hypothesis/plan/test-step changes |
| Guest auth delays build | Medium | Medium | Local clone fallback | Use immutable public seed + IndexedDB clone |
| Safety wording becomes vague | Medium | High | Explicit allowlist, server policy, fixed test templates | Remove questionable test kind |
| Video exceeds three minutes | Medium | High | 2:45 script and rehearsal | Remove architecture/future narration |
| Judges do not run the app | High | High | README first screen and video show complete story | Prioritize video clarity over stretch features |
| Submitted site changes during judging | Low | High | Immutable tag/deployment and separate continuation deployment | Freeze production immediately after submit |

---

## 30. Cut Order if Time Runs Short

Cut in this order:

1. OCR and image interpretation.
2. Account creation and migration.
3. Multi-user collaboration.
4. Shareable live case; retain printable report.
5. Free-form canvas editing; retain fixed templates and wiring variants.
6. Attachments.
7. Two secondary templates’ advanced rules; retain their basic manual flows.
8. Analytics.

Never cut:

- Flagship seeded case.
- Manual end-to-end workflow.
- WebMCP read/write loop.
- Visible focus.
- Proposal review.
- Evidence-linked hypothesis update.
- Undo/audit proof.
- Safety guards.
- Public live URL, repository, license, video, and judge instructions.

---

## 31. Coding-Agent Execution Contract

Any coding agent implementing this plan must follow these rules:

1. Read this entire file before editing.
2. Work phase by phase and satisfy the phase gate before starting the next phase.
3. Do not invent features outside the defined P0/P1/P2 scope.
4. Do not put domain logic directly in React components or WebMCP handlers.
5. Reuse the same command/query service from UI and tools.
6. Add tests with every safety, authorization, proposal, undo, or WebMCP change.
7. Never weaken validation to make a demo pass.
8. Never expose secrets or internal stack traces.
9. Preserve a fully functional manual fallback.
10. Keep tool names, schemas, descriptions, and outputs within documented budgets.
11. Update the README tool table whenever a tool contract changes.
12. Run lint, type-check, unit, integration, E2E smoke, and production build before calling a phase complete.
13. Prefer small, reversible commits with one concern each.
14. Record deviations from this plan in `docs/decisions/` as short ADRs.

### 31.1 Suggested commit sequence

```text
chore: initialize benchpilot project and quality gates
feat: add convex case schema and guest access policy
feat: add versioned device templates and stepper seed
feat: build diagnostic workspace and device canvas
feat: add measurements hypotheses and test plans
feat: add proposal review history and report
feat: register webmcp read tools
feat: add shared canvas focus tool
feat: add reviewable webmcp diagnostic writes
feat: add measurement safety guards and undo
test: add webmcp contract and flagship e2e coverage
docs: add judge guide architecture and submission details
release: freeze webmcp challenge submission
```

### 31.2 Definition of done for a feature

A feature is complete only when:

- UI path works.
- WebMCP path works if applicable.
- Server validation and authorization work.
- Audit event is correct.
- Loading, empty, error, and conflict states exist.
- Accessibility basics pass.
- Tests cover success and failure.
- README/plan contract is updated if behavior changed.

---

## 32. Final Definition of Done

### Product

- [ ] Landing page and one-click demo work.
- [ ] Manual case workflow works without WebMCP.
- [ ] Three templates can create cases.
- [ ] NEMA 17 seed supports the full flagship story.
- [ ] Measurements include conditions and attribution.
- [ ] Hypotheses link to evidence.
- [ ] Proposals support accept/modify/reject.
- [ ] Accepted agent changes are undoable.
- [ ] Report is readable and printable.

### WebMCP

- [ ] Exactly 12 P0 tools register on the active case route.
- [ ] Tools unregister on route/case change.
- [ ] Read handlers use fresh state.
- [ ] Schemas reject additional properties.
- [ ] Read-only annotations are correct.
- [ ] User-generated outputs are treated as untrusted.
- [ ] Durable writes use shared domain validation.
- [ ] Outputs identify visible verification state.
- [ ] Real-browser test passes in ChatGPT browser and Chrome WebMCP mode.

### Safety and security

- [ ] Unsupported dangerous scopes are blocked.
- [ ] Agent cannot invent measurements.
- [ ] Resistance record requires disconnected state.
- [ ] Agent cannot provide arbitrary procedural test text.
- [ ] Cross-case IDs are rejected.
- [ ] Guest data is isolated.
- [ ] No secrets appear in browser bundles, logs, or tool output.
- [ ] Human measurements cannot be deleted by agent undo.

### Quality

- [ ] Lint passes.
- [ ] Type-check passes.
- [ ] Unit and integration tests pass.
- [ ] Flagship Playwright flow passes.
- [ ] Production build passes.
- [ ] No unhandled console errors.
- [ ] Keyboard-only core flow works.
- [ ] Mobile/manual fallback works.

### Submission

- [ ] Entrant eligibility verified against official rules.
- [ ] Devpost registration and draft complete.
- [ ] Public live URL works logged out.
- [ ] Public repository contains all source and setup instructions.
- [ ] Root license is detected and visible.
- [ ] Public YouTube demo is under three minutes with audio.
- [ ] Devpost description explains WebMCP fit and human-agent collaboration.
- [ ] Tagged release matches deployed commit.
- [ ] Submission completed before the official deadline.
- [ ] Submitted branch and deployment are frozen during judging.

---

## 33. Immediate Next Actions

Execute these first, in order:

1. Create the public repository and copy this file to the root.
2. Add the root license and minimal README.
3. Initialize Next.js, Convex, testing, and Vercel preview.
4. Implement the template schema and NEMA 17 seed.
5. Build the complete manual flagship workflow.
6. Register and test WebMCP read tools.
7. Add focus, proposal writes, measurement guard, and undo.
8. Run the exact agent prompt evaluation set daily.
9. Record a rough demo no later than September 1.
10. Freeze and submit with several hours of buffer.

---

## 34. Authoritative References

- [OpenAI Site tools (WebMCP) guide](https://learn.chatgpt.com/docs/webmcp)
- [OpenAI WebMCP Challenge](https://openai.com/webmcp-challenge/)
- [WebMCP Challenge overview and requirements](https://webmcp.devpost.com/)
- [Official challenge rules](https://webmcp.devpost.com/rules)
- [Challenge schedule](https://webmcp.devpost.com/details/dates)
- [WebMCP specification](https://webmachinelearning.github.io/webmcp/)
- [WebMCP reference repository](https://github.com/webmachinelearning/webmcp)
- [Chrome WebMCP security guidance](https://developer.chrome.com/docs/ai/webmcp/secure-tools)

The official rules and challenge website take precedence if any requirement changes.
