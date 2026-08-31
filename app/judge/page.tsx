import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MonitorUp,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';

const prompts = [
  'Inspect the active case and identify the safest next checks.',
  'Record the readings I just gave you: 32.1 and 31.8 ohms for the two disconnected coils.',
  'Update the hypotheses using only recorded evidence, then draft a cautious plan without claiming the motor is defective.',
];

const tools = [
  'get_active_case',
  'get_device_canvas',
  'list_measurements',
  'list_hypotheses',
  'get_case_history',
  'focus_canvas_entities',
  'create_test_step',
  'record_measurement',
  'update_hypotheses',
  'create_wiring_variant',
  'draft_diagnostic_plan',
  'undo_agent_change',
];

export default function JudgePage() {
  return (
    <main className="min-h-screen bg-background px-5 py-10 text-foreground sm:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">WebMCP Challenge</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
              Judge quick start
            </h1>
          </div>
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-5 py-3 text-sm font-semibold text-zinc-950"
          >
            Open live demo <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
          <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 sm:p-7">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <MonitorUp className="size-4 text-teal-300" /> Browser setup
            </h2>
            <ol className="mt-5 space-y-4 text-sm leading-6 text-zinc-400">
              <li className="flex gap-3">
                <span className="font-mono text-amber-300">01</span>
                <span>
                  Use ChatGPT’s desktop in-app browser, which supports WebMCP,
                  or Chrome 149+ with{' '}
                  <code className="rounded bg-white/[0.05] px-1.5 py-0.5 text-xs text-zinc-300">
                    chrome://flags/#enable-webmcp-testing
                  </code>{' '}
                  enabled.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-amber-300">02</span>
                <span>
                  Open the seeded demo. No account, credentials, or hardware are
                  required.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-amber-300">03</span>
                <span>
                  Open Available site tools and confirm exactly 12 BenchPilot
                  tools.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-amber-300">04</span>
                <span>
                  Run the prompts below and verify each change in the visible
                  workspace.
                </span>
              </li>
            </ol>
            <div className="mt-6 rounded-xl border border-teal-300/15 bg-teal-300/[0.035] p-4 text-xs leading-5 text-teal-100/70">
              <ShieldCheck className="mr-2 inline size-4 text-teal-300" />
              All measurements are seeded or explicitly supplied by the judge.
              Resistance writes are rejected unless the power state is{' '}
              <strong>disconnected</strong>.
            </div>
          </section>
          <section className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 sm:p-7">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="size-4 text-amber-300" /> Essential prompts
            </h2>
            <ol className="mt-5 space-y-3">
              {prompts.map((prompt, index) => (
                <li
                  key={prompt}
                  className="rounded-xl border border-white/8 bg-black/15 p-4"
                >
                  <p className="font-mono text-[9px] uppercase text-zinc-600">
                    Prompt {index + 1}
                  </p>
                  <p className="mt-2 text-sm leading-5 text-zinc-300">
                    “{prompt}”
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-center gap-2 text-xs text-zinc-600">
              <RotateCcw className="size-3.5" /> Use Reset demo before a fresh
              run.
            </p>
          </section>
        </div>
        <section className="mt-5 rounded-2xl border border-white/8 bg-white/[0.025] p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Wrench className="size-4 text-teal-300" /> Registered tool
              contract
            </h2>
            <span className="font-mono text-[10px] text-zinc-600">
              12 total
            </span>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool, index) => (
              <div
                key={tool}
                className="flex items-center gap-2 rounded-lg border border-white/[0.06] px-3 py-2.5"
              >
                <CheckCircle2 className="size-3.5 text-teal-400" />
                <code className="text-[11px] text-zinc-400">{tool}</code>
                <span className="ml-auto font-mono text-[8px] uppercase text-zinc-700">
                  {index < 5 ? 'read' : 'write'}
                </span>
              </div>
            ))}
          </div>
        </section>
        <footer className="mt-8 flex flex-wrap gap-5 text-xs text-zinc-600">
          <a
            href="https://webmcp.devpost.com/"
            className="flex items-center gap-1.5 hover:text-white"
          >
            Challenge page <ExternalLink className="size-3" />
          </a>
          <Link href="/about/safety" className="hover:text-white">
            Safety boundary
          </Link>
          <Link href="/demo/report" className="hover:text-white">
            Diagnostic report
          </Link>
        </footer>
      </div>
    </main>
  );
}
