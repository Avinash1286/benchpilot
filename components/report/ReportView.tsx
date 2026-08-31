'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileWarning, LoaderCircle, Printer, ShieldCheck, Zap } from 'lucide-react';
import { getReportSnapshot } from '@/src/domain/queries';
import { useCaseStore } from '@/src/stores/caseStore';

export function ReportView() {
  const state = useCaseStore((store) => store.state);
  const loading = useCaseStore((store) => store.loading);
  const load = useCaseStore((store) => store.load);
  useEffect(() => { if (!state) void load(); }, [state, load]);
  if (loading || !state) return <main className="grid min-h-screen place-items-center"><LoaderCircle className="size-6 animate-spin text-amber-300" /></main>;
  const report = getReportSnapshot(state);
  return (
    <main className="min-h-screen bg-[#0f1214] text-zinc-100">
      <header className="no-print sticky top-0 z-20 border-b border-white/8 bg-[#0f1214]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link href="/demo" className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft className="size-4" /> Back to workspace</Link>
          <button type="button" onClick={() => window.print()} className="flex h-9 items-center gap-2 rounded-lg bg-amber-300 px-3.5 text-sm font-semibold text-zinc-950"><Printer className="size-4" /> Print / save PDF</button>
        </div>
      </header>
      <article className="print-report mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <div className="flex items-start justify-between gap-6 border-b border-white/10 pb-8">
          <div><p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-amber-300"><Zap className="size-3.5" /> BenchPilot diagnostic report</p><h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">{state.title}</h1><p className="mt-3 text-sm text-zinc-500">Case revision {state.revision} · Seed version {state.seedVersion} · Updated {new Date(state.updatedAt).toLocaleString()}</p></div>
          <span className="hidden rounded-full border border-teal-300/20 bg-teal-300/[0.06] px-3 py-1.5 text-xs text-teal-200 sm:flex sm:items-center sm:gap-2"><ShieldCheck className="size-4" /> Safe low-voltage scope</span>
        </div>

        <section className="print-card mt-8 rounded-2xl border border-amber-300/20 bg-amber-300/[0.04] p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-100"><FileWarning className="size-4 text-amber-300" /> Safety boundary</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">This report covers only low-voltage educational electronics, visual inspection, configuration review, label lookup, and disconnected measurements. It does not authorize energized probing or hazardous repair work.</p>
        </section>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <section className="print-card rounded-2xl border border-white/8 bg-white/[0.025] p-5"><h2 className="text-sm font-semibold">Observed symptoms</h2><ul className="mt-4 space-y-3">{report.symptoms.map((item) => <li key={item.id} className="border-l border-amber-300/50 pl-3 text-sm leading-5 text-zinc-400">{item.text}</li>)}</ul></section>
          <section className="print-card rounded-2xl border border-white/8 bg-white/[0.025] p-5"><h2 className="text-sm font-semibold">Measurements</h2>{report.measurements.length ? <table className="mt-4 w-full text-left text-xs"><thead className="text-zinc-600"><tr><th className="pb-2">Points</th><th className="pb-2">Reading</th><th className="pb-2">Condition</th></tr></thead><tbody>{report.measurements.map((item) => <tr key={item.id} className="border-t border-white/8"><td className="py-2 text-zinc-400">{item.pointA ?? '—'} → {item.pointB ?? '—'}</td><td className="py-2 font-medium text-teal-200">{item.value} {item.unit}</td><td className="py-2 text-zinc-500">{item.powerState}</td></tr>)}</tbody></table> : <p className="mt-4 text-sm text-zinc-600">No physical measurements recorded yet.</p>}</section>
        </div>

        <section className="print-card mt-5 rounded-2xl border border-white/8 bg-white/[0.025] p-5"><h2 className="text-sm font-semibold">Current hypothesis ranking</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{report.hypotheses.map((item) => <article key={item.id} className="rounded-xl border border-white/8 p-4"><div className="flex items-start justify-between gap-3"><h3 className="text-sm font-medium">{item.title}</h3><span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[9px] uppercase text-zinc-400">{item.supportLevel}</span></div><p className="mt-2 text-xs text-zinc-500">{item.supportingEvidenceIds.length} supporting · {item.contradictingEvidenceIds.length} contradicting</p>{item.caution && <p className="mt-2 text-xs leading-5 text-amber-100/60">{item.caution}</p>}</article>)}</div></section>

        <section className="print-card mt-5 rounded-2xl border border-white/8 bg-white/[0.025] p-5"><h2 className="text-sm font-semibold">Accepted plan & unresolved questions</h2>{report.diagnosticPlan ? <><p className="mt-3 text-sm text-zinc-300">{report.diagnosticPlan.summary}</p><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-zinc-500">{report.diagnosticPlan.unresolvedQuestions.map((item) => <li key={item}>{item}</li>)}</ol></> : <p className="mt-3 text-sm text-zinc-600">No diagnostic plan has been accepted yet.</p>}</section>

        <section className="print-card mt-5 rounded-2xl border border-white/8 bg-white/[0.025] p-5"><h2 className="text-sm font-semibold">Change attribution</h2><ol className="mt-4 space-y-2">{report.recentHistory.map((item) => <li key={item.id} className="grid grid-cols-[70px_1fr] gap-3 border-t border-white/[0.06] pt-2 text-xs"><span className="font-mono uppercase text-zinc-600">{item.actorType}</span><span className="text-zinc-400">{item.summary}</span></li>)}</ol></section>
        <footer className="mt-10 border-t border-white/10 pt-5 text-xs leading-5 text-zinc-600">BenchPilot organizes evidence; it does not replace manufacturer documentation or a qualified technician. Facts, interpretations, assumptions, and agent-authored changes remain visibly separated.</footer>
      </article>
    </main>
  );
}
