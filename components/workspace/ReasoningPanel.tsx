'use client';

import { Bot, Check, ChevronRight, GitBranch, ShieldCheck, Sparkles, Undo2, X } from 'lucide-react';
import type { CaseState, Proposal } from '@/src/domain/types';
import { useCaseStore } from '@/src/stores/caseStore';

const supportStyles = {
  high: 'bg-teal-300 text-zinc-950',
  medium: 'bg-amber-300/15 text-amber-200',
  low: 'bg-zinc-800 text-zinc-400',
};

function ProposalCard({ proposal }: { proposal: Proposal }) {
  const runCommand = useCaseStore((store) => store.runCommand);
  const busy = useCaseStore((store) => store.busy);
  return (
    <article className="rounded-xl border border-amber-300/20 bg-amber-300/[0.045] p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-amber-300"><Bot className="size-3" /> {proposal.kind.replaceAll('_', ' ')}</p>
          <h4 className="mt-1.5 text-[11px] font-semibold leading-4 text-zinc-200">{proposal.title}</h4>
        </div>
        <span className="rounded-full border border-amber-300/20 px-2 py-0.5 text-[8px] uppercase text-amber-200">Review</span>
      </div>
      <p className="mt-2 text-[10px] leading-4 text-zinc-500">{proposal.reason}</p>
      <p className="mt-2 rounded-lg bg-black/15 px-2.5 py-2 text-[9px] leading-3.5 text-zinc-600">{proposal.preview}</p>
      <div className="mt-3 grid grid-cols-[1fr_1fr_auto] gap-1.5">
        <button type="button" disabled={busy} onClick={() => void runCommand({ type: 'decide_proposal', payload: { proposalId: proposal.id, decision: 'accept' } })} className="flex items-center justify-center gap-1 rounded-md bg-teal-300 py-1.5 text-[9px] font-semibold text-zinc-950 disabled:opacity-40"><Check className="size-3" /> Accept</button>
        <button type="button" disabled={busy} onClick={() => void runCommand({ type: 'decide_proposal', payload: { proposalId: proposal.id, decision: 'modify', note: 'Reviewed and accepted with human confirmation.' } })} className="rounded-md border border-white/8 py-1.5 text-[9px] text-zinc-400 hover:text-white disabled:opacity-40">Modify + accept</button>
        <button type="button" disabled={busy} onClick={() => void runCommand({ type: 'decide_proposal', payload: { proposalId: proposal.id, decision: 'reject', note: 'Rejected during human review.' } })} className="grid size-7 place-items-center rounded-md border border-white/8 text-zinc-600 hover:text-rose-300 disabled:opacity-40" aria-label={`Reject ${proposal.title}`}><X className="size-3" /></button>
      </div>
    </article>
  );
}

export function ReasoningPanel({ state }: { state: CaseState }) {
  const runCommand = useCaseStore((store) => store.runCommand);
  const busy = useCaseStore((store) => store.busy);
  const pending = state.proposals.filter((item) => item.status === 'pending');
  const ordered = [...state.hypotheses].sort((a, b) => b.rankScore - a.rankScore);
  const eligibleUndo = state.changeSets.find((item) => item.status === 'applied' && item.actorType === 'agent');

  async function draftPlan() {
    const stepIds = state.testSteps.filter((step) => ['accepted', 'completed'].includes(step.status)).slice(0, 4).map((step) => step.id);
    await runCommand({
      type: 'draft_diagnostic_plan',
      payload: {
        goal: 'Identify the safest next evidence without claiming the motor is defective.',
        stepIds: stepIds.length ? stepIds : ['step-label'],
        hypothesisIds: ordered.slice(0, 3).map((hypothesis) => hypothesis.id),
        unresolvedQuestions: ['What is the exact motor part number and rated current?', 'What current limit and microstep mode are configured?'],
        summary: 'Use disconnected winding evidence, then record identity and configuration before drawing a conclusion.',
      },
    });
  }

  return (
    <aside className="min-h-0 overflow-y-auto bg-[#121517]" aria-labelledby="reasoning-heading">
      <div className="sticky top-0 z-10 flex items-end justify-between border-b border-white/8 bg-[#121517]/95 px-4 py-3 backdrop-blur">
        <div><p className="eyebrow">Human review</p><h2 id="reasoning-heading" className="mt-1 text-sm font-semibold">Reasoning</h2></div>
        {eligibleUndo && <button type="button" disabled={busy} onClick={() => void runCommand({ type: 'undo_agent_change', payload: { changeSetId: eligibleUndo.id, reason: 'Human requested undo from the workspace.' } })} className="flex items-center gap-1.5 rounded-lg border border-white/8 px-2 py-1.5 text-[9px] text-zinc-500 hover:text-white"><Undo2 className="size-3" /> Undo agent change</button>}
      </div>
      <div className="space-y-5 p-4">
        {pending.length > 0 && (
          <section>
            <div className="mb-3 flex items-center justify-between"><h3 className="text-xs font-semibold text-zinc-300">Proposal inbox</h3><span className="grid size-5 place-items-center rounded-full bg-amber-300 text-[9px] font-bold text-zinc-950">{pending.length}</span></div>
            <div className="space-y-2">{pending.map((item) => <ProposalCard key={item.id} proposal={item} />)}</div>
          </section>
        )}

        <section className={pending.length ? 'border-t border-white/8 pt-5' : ''}>
          <div className="flex items-center justify-between"><h3 className="text-xs font-semibold text-zinc-300">Hypothesis board</h3><GitBranch className="size-3.5 text-zinc-600" /></div>
          <div className="mt-3 space-y-2">
            {ordered.map((hypothesis) => {
              const width = `${Math.max(12, Math.min(100, (hypothesis.rankScore + 5) * 10))}%`;
              return (
                <article key={hypothesis.id} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                  <div className="flex items-start justify-between gap-2"><h4 className="text-[11px] font-medium leading-4 text-zinc-300">{hypothesis.title}</h4><span className={`rounded px-1.5 py-0.5 font-mono text-[8px] uppercase ${supportStyles[hypothesis.supportLevel]}`}>{hypothesis.supportLevel}</span></div>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.05]"><div className="h-full rounded-full bg-gradient-to-r from-teal-600 to-teal-300" style={{ width }} /></div>
                  <div className="mt-2 flex gap-3 text-[9px] text-zinc-600"><span>{hypothesis.evidenceRefs.filter((ref) => ref.relationship === 'supports').length} supports</span><span>{hypothesis.evidenceRefs.filter((ref) => ref.relationship === 'contradicts').length} contradicts</span></div>
                  {hypothesis.caution && <p className="mt-2 flex gap-1.5 text-[9px] leading-3.5 text-amber-100/55"><ShieldCheck className="mt-0.5 size-3 shrink-0 text-amber-300/70" /> {hypothesis.caution}</p>}
                </article>
              );
            })}
          </div>
        </section>

        <section className="border-t border-white/8 pt-5">
          <div className="flex items-center justify-between"><h3 className="text-xs font-semibold text-zinc-300">Diagnostic plan</h3><Sparkles className="size-3.5 text-amber-300" /></div>
          {state.diagnosticPlan ? (
            <div className="mt-3 rounded-xl border border-teal-300/15 bg-teal-300/[0.035] p-3">
              <p className="text-[10px] font-medium leading-4 text-teal-100">{state.diagnosticPlan.goal}</p>
              <p className="mt-2 text-[9px] leading-4 text-zinc-500">{state.diagnosticPlan.summary}</p>
              <ul className="mt-2 space-y-1">{state.diagnosticPlan.unresolvedQuestions.map((question) => <li key={question} className="flex gap-1.5 text-[9px] leading-3.5 text-zinc-600"><ChevronRight className="mt-0.5 size-2.5 shrink-0" /> {question}</li>)}</ul>
            </div>
          ) : (
            <button type="button" disabled={busy} onClick={() => void draftPlan()} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/10 py-2.5 text-[10px] text-zinc-500 transition hover:border-amber-300/30 hover:text-amber-200"><Sparkles className="size-3" /> Draft cautious plan</button>
          )}
        </section>
      </div>
    </aside>
  );
}
