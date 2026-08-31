import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  CircleDot,
  GitBranch,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';

const evidence = [
  { label: 'Holding torque', value: 'Strong', state: 'observed' },
  { label: 'Running torque', value: 'Weak', state: 'observed' },
  { label: 'Coil resistance', value: 'Not measured', state: 'missing' },
];

const hypotheses = [
  { label: 'Driver configuration mismatch', level: 'medium', width: '64%' },
  { label: 'Motor rating mismatch', level: 'medium', width: '52%' },
  { label: 'Single damaged winding', level: 'low', width: '28%' },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-white/8 bg-background/88 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1480px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="BenchPilot home">
            <span className="grid size-9 place-items-center rounded-xl border border-amber-300/30 bg-amber-300/10 text-amber-300 shadow-[0_0_24px_rgba(251,191,36,.1)]">
              <Zap className="size-[18px]" strokeWidth={2.2} />
            </span>
            <span className="font-heading text-[17px] font-semibold tracking-[-0.02em]">BenchPilot</span>
            <span className="hidden rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 sm:inline">WebMCP lab</span>
          </Link>
          <nav className="flex items-center gap-2" aria-label="Primary navigation">
            <Link href="/judge" className="hidden rounded-lg px-3 py-2 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white sm:block">Judge guide</Link>
            <Link href="/demo" className="inline-flex h-9 items-center gap-2 rounded-lg bg-amber-300 px-3.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">
              Open demo <ArrowRight className="size-4" />
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-white/8">
        <div className="bench-grid absolute inset-0 opacity-35" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1480px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-center lg:py-20">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-300/8 px-3 py-1.5 text-xs font-medium text-teal-200">
              <Sparkles className="size-3.5" /> Human evidence. Agent structure. Shared control.
            </div>
            <h1 className="text-balance font-heading text-4xl font-semibold leading-[1.04] tracking-[-0.045em] sm:text-6xl">
              Troubleshoot the circuit, <span className="text-zinc-500">not the conversation.</span>
            </h1>
            <p className="mt-6 max-w-lg text-pretty text-base leading-7 text-zinc-400 sm:text-lg">
              BenchPilot gives people and browser agents one inspectable workspace for low-voltage electronics—so every measurement, hypothesis, and next step stays visible, safe, and reversible.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/demo" className="inline-flex h-11 items-center gap-2 rounded-xl bg-amber-300 px-5 text-sm font-semibold text-zinc-950 transition hover:-translate-y-0.5 hover:bg-amber-200">
                Diagnose the seeded motor <ArrowRight className="size-4" />
              </Link>
              <Link href="/about/safety" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.06]">
                <ShieldCheck className="size-4 text-teal-300" /> Safety boundary
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-xs text-zinc-500">
              <span className="flex items-center gap-2"><CheckCircle2 className="size-3.5 text-teal-400" /> Works without an agent</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="size-3.5 text-teal-400" /> No hardware required</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="size-3.5 text-teal-400" /> Low-voltage scope</span>
            </div>
          </div>

          <div className="relative min-w-0">
            <div className="absolute -inset-10 bg-[radial-gradient(circle_at_55%_40%,rgba(45,212,191,.13),transparent_55%)] blur-2xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[22px] border border-white/10 bg-[#111416] shadow-[0_32px_100px_rgba(0,0,0,.5)]">
              <div className="flex items-center justify-between border-b border-white/8 px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,.55)]" />
                  <p className="truncate text-sm font-medium">NEMA 17 · poor running torque</p>
                </div>
                <span className="rounded-full border border-teal-300/20 bg-teal-300/8 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-teal-200">12 tools ready</span>
              </div>

              <div className="grid min-h-[470px] lg:grid-cols-[180px_1fr_210px]">
                <aside className="border-b border-white/8 bg-black/10 p-4 lg:border-b-0 lg:border-r">
                  <p className="eyebrow">Evidence</p>
                  <div className="mt-4 space-y-2">
                    {evidence.map((item) => (
                      <div key={item.label} className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                        <p className="text-[11px] text-zinc-500">{item.label}</p>
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-zinc-200">
                          <CircleDot className={`size-3 ${item.state === 'missing' ? 'text-amber-300' : 'text-teal-400'}`} /> {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="mt-3 w-full rounded-lg border border-dashed border-white/10 py-2 text-[11px] text-zinc-500" type="button">+ Record evidence</button>
                </aside>

                <section className="relative min-h-[300px] overflow-hidden border-b border-white/8 p-4 lg:border-b-0 lg:border-r" aria-label="Device topology preview">
                  <div className="canvas-grid absolute inset-0 opacity-45" aria-hidden="true" />
                  <div className="relative flex h-full min-h-[270px] items-center justify-center">
                    <svg className="absolute inset-0 h-full w-full text-teal-300/45" viewBox="0 0 460 300" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M95 150H188" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 5" />
                      <path d="M270 125H370" fill="none" stroke="currentColor" strokeWidth="2" />
                      <path d="M270 175H370" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    <div className="absolute left-[4%] top-1/2 w-24 -translate-y-1/2 rounded-xl border border-white/10 bg-[#191d20] p-3 shadow-xl">
                      <p className="font-mono text-[9px] text-zinc-500">CONTROLLER</p>
                      <p className="mt-1 text-xs font-semibold">Arduino</p>
                    </div>
                    <div className="relative z-10 rounded-2xl border border-amber-300/35 bg-amber-300/[0.07] p-4 shadow-[0_0_35px_rgba(251,191,36,.08)]">
                      <p className="font-mono text-[9px] text-amber-300/75">DRIVER</p>
                      <p className="mt-1 text-sm font-semibold">A4988</p>
                      <p className="mt-2 text-[10px] text-zinc-500">Current limit unknown</p>
                    </div>
                    <div className="absolute right-[2%] top-1/2 w-28 -translate-y-1/2 rounded-2xl border border-teal-300/35 bg-teal-300/[0.06] p-3 shadow-[0_0_38px_rgba(45,212,191,.1)]">
                      <p className="font-mono text-[9px] text-teal-300/80">MOTOR</p>
                      <p className="mt-1 text-xs font-semibold">NEMA 17</p>
                      <div className="mt-2 space-y-1.5">
                        <span className="block rounded border border-teal-300/20 px-2 py-1 text-[9px] text-teal-100">Coil A · focus</span>
                        <span className="block rounded border border-teal-300/20 px-2 py-1 text-[9px] text-teal-100">Coil B · focus</span>
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-teal-300/20 bg-[#15201f] px-3 py-1.5 text-[10px] text-teal-100 shadow-lg">
                      <Bot className="size-3.5" /> Agent focused both windings
                    </div>
                  </div>
                </section>

                <aside className="bg-black/10 p-4">
                  <div className="flex items-center justify-between">
                    <p className="eyebrow">Hypotheses</p>
                    <GitBranch className="size-3.5 text-zinc-600" />
                  </div>
                  <div className="mt-4 space-y-4">
                    {hypotheses.map((item) => (
                      <div key={item.label}>
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[11px] leading-4 text-zinc-300">{item.label}</p>
                          <span className="font-mono text-[9px] uppercase text-zinc-600">{item.level}</span>
                        </div>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                          <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-300" style={{ width: item.width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-3">
                    <div className="flex items-center gap-2 text-[11px] font-medium text-amber-200"><Activity className="size-3.5" /> Next safe check</div>
                    <p className="mt-1.5 text-[10px] leading-4 text-zinc-500">Measure both windings while disconnected.</p>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1480px] gap-6 px-5 py-10 text-sm text-zinc-500 sm:px-8 md:grid-cols-3">
        <p><span className="mr-2 font-mono text-amber-300">01</span> Human records physical truth.</p>
        <p><span className="mr-2 font-mono text-amber-300">02</span> Agent organizes safe next steps.</p>
        <p><span className="mr-2 font-mono text-amber-300">03</span> Every change stays reviewable.</p>
      </section>
      <footer className="border-t border-white/8 px-5 py-6 text-xs text-zinc-600 sm:px-8">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center gap-x-6 gap-y-2">
          <a href="https://github.com/Avinash1286/benchpilot" className="hover:text-white">Source on GitHub</a>
          <Link href="/judge" className="hover:text-white">Judge quick start</Link>
          <Link href="/about/safety" className="hover:text-white">Safety policy</Link>
          <span className="ml-auto">MIT licensed · WebMCP Challenge 2026</span>
        </div>
      </footer>
    </main>
  );
}
