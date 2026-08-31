# BenchPilot demo video — 2:35 target

The final Devpost video must be public on YouTube, under three minutes, and contain spoken audio. Record at 1440×900 or larger with the browser zoom at 100%. Reset the demo immediately before recording.

## Shot list and narration

### 0:00–0:18 — Problem and promise

Show the landing page, then open the seeded demo.

> Hardware troubleshooting usually disappears into chat: measurements, guesses, and decisions become hard to verify. BenchPilot gives the person and a browser agent one shared evidence workspace. The human supplies physical truth; the agent adds structure; every change stays visible and reversible.

### 0:18–0:42 — Manual product

Briefly show Evidence, Canvas, Reasoning, and History. Point to the low-voltage safety boundary.

> This NEMA 17 case starts with strong holding torque but weak running torque. BenchPilot still works without an agent: I can record observations, enter disconnected measurements, review hypotheses, and export a report.

### 0:42–1:10 — Real WebMCP discovery and read

Show Available site tools and the 12 registered tools. Ask: “Inspect the active case and identify the safest next checks.”

> WebMCP gives the agent structured access to the same case I see—not a scraped copy. It reads the topology, evidence, hypotheses, and history, then visibly focuses both motor windings so we share attention.

### 1:10–1:38 — Human physical truth

Record coil A as `32.1 Ω` and coil B as `31.8 Ω`, explicitly saying power is disconnected.

> I remain responsible for the physical reading. BenchPilot rejects resistance input unless power is disconnected, and the agent cannot invent a measurement. With two similar readings, the deterministic rules deprioritize a single-winding fault and cautiously strengthen a rating or expectation mismatch.

### 1:38–2:08 — Proposal and control

Have the agent create a safe test step or diagnostic plan. Open Reasoning, accept one proposal, reject another if present, then use Undo agent change.

> Agent writes arrive as proposals. I can accept, modify, reject, or undo an accepted agent change. Undo never deletes my measurements, and History shows who did what.

### 2:08–2:28 — Report and value

Open the report and show measurements, ranked hypotheses, unresolved questions, and attribution.

> The result is a shareable diagnostic record with facts separated from interpretations and unresolved questions kept honest. This can help students, makers, and lab teams troubleshoot without losing the reasoning behind each test.

### 2:28–2:35 — Close

Return to the landing page.

> BenchPilot: human evidence, agent structure, shared control.

## Pre-upload checklist

- The recording is under 3:00 and has clear spoken audio.
- The production URL, not localhost, is visible.
- A real WebMCP tool discovery and call are shown.
- Accept/reject and undo are visible.
- No notification, account, token, or private tab is exposed.
- Upload as **Public**, not Unlisted or Private.
- Open the YouTube URL in a logged-out window and confirm audio playback.
