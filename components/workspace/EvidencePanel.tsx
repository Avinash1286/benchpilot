'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, Check, ClipboardPlus, Gauge, Plus, RotateCcw } from 'lucide-react';
import type { CaseState } from '@/src/domain/types';
import { useCaseStore } from '@/src/stores/caseStore';

function latestCoil(state: CaseState, coil: 'A' | 'B') {
  return [...state.measurements].reverse().find((item) => item.pointA?.includes(`Coil ${coil}`));
}

export function EvidencePanel({ state }: { state: CaseState }) {
  const runCommand = useCaseStore((store) => store.runCommand);
  const busy = useCaseStore((store) => store.busy);
  const [coilA, setCoilA] = useState('');
  const [coilB, setCoilB] = useState('');
  const [observation, setObservation] = useState('');
  const currentA = useMemo(() => latestCoil(state, 'A'), [state]);
  const currentB = useMemo(() => latestCoil(state, 'B'), [state]);

  async function record(coil: 'A' | 'B', raw: string) {
    const value = Number(raw);
    if (!Number.isFinite(value)) return;
    await runCommand({
      type: 'record_measurement',
      payload: {
        componentId: 'cmp-motor',
        measurementType: 'resistance',
        pointA: `Coil ${coil}1`,
        pointB: `Coil ${coil}2`,
        value,
        unit: 'ohm',
        powerState: 'disconnected',
        source: 'human_reported',
        method: 'User-entered de-energized resistance reading',
      },
    });
    coil === 'A' ? setCoilA('') : setCoilB('');
  }

  async function addObservation() {
    if (observation.trim().length < 3) return;
    await runCommand({ type: 'add_symptom', payload: { text: observation, componentIds: ['cmp-motor'] } });
    setObservation('');
  }

  async function proposeChecks() {
    for (const coil of ['A', 'B'] as const) {
      await runCommand({
        type: 'create_test_step',
        payload: {
          title: `Measure disconnected coil ${coil}`,
          purpose: 'Compare both windings safely before changing diagnostic support.',
          componentIds: ['cmp-motor'],
          testKind: 'de_energized_resistance',
          expectedInputType: 'number',
          allowedUnits: ['ohm', 'kohm'],
          evidenceIds: ['sym-running'],
        },
      });
    }
  }

  return (
    <aside className="min-h-0 overflow-y-auto bg-[#121517]" aria-labelledby="evidence-heading">
      <div className="sticky top-0 z-10 border-b border-white/8 bg-[#121517]/95 px-4 py-3 backdrop-blur">
        <p className="eyebrow">Human input</p>
        <h2 id="evidence-heading" className="mt-1 text-sm font-semibold">Evidence</h2>
      </div>
      <div className="space-y-5 p-4">
        <section>
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-300">Symptoms & context</h3>
            <span className="font-mono text-[9px] text-zinc-600">{state.symptoms.filter((item) => item.status === 'active').length} active</span>
          </div>
          <ul className="mt-3 space-y-2">
            {state.symptoms.filter((item) => item.status === 'active').map((symptom) => (
              <li key={symptom.id} className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 text-[11px] leading-4 text-zinc-400">
                <span className="mb-1 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wide text-teal-400"><Check className="size-3" /> Human observation</span>
                {symptom.text}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-2">
            <label className="sr-only" htmlFor="new-observation">New observation</label>
            <input id="new-observation" value={observation} onChange={(event) => setObservation(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') void addObservation(); }} placeholder="Add an observation…" className="min-w-0 flex-1 rounded-lg border border-white/8 bg-black/20 px-3 py-2 text-xs outline-none placeholder:text-zinc-700 focus:border-amber-300/40" />
            <button type="button" onClick={() => void addObservation()} disabled={busy || observation.trim().length < 3} className="grid size-8 shrink-0 place-items-center rounded-lg border border-white/8 text-zinc-500 hover:text-white disabled:opacity-40" aria-label="Add observation"><Plus className="size-3.5" /></button>
          </div>
        </section>

        <section className="border-t border-white/8 pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-300">Disconnected coil readings</h3>
            <span className="flex items-center gap-1 text-[9px] text-teal-400"><Gauge className="size-3" /> Ω</span>
          </div>
          <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-300/15 bg-amber-300/[0.04] p-2.5 text-[10px] leading-4 text-amber-100/70">
            <AlertTriangle className="mt-0.5 size-3 shrink-0 text-amber-300" /> Only enter a reading after power is completely disconnected.
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(['A', 'B'] as const).map((coil) => {
              const current = coil === 'A' ? currentA : currentB;
              const value = coil === 'A' ? coilA : coilB;
              const setter = coil === 'A' ? setCoilA : setCoilB;
              return (
                <div key={coil} className="rounded-xl border border-white/8 bg-black/15 p-3">
                  <label htmlFor={`coil-${coil}`} className="font-mono text-[9px] uppercase tracking-wider text-zinc-600">Coil {coil}</label>
                  {current ? (
                    <div className="mt-2">
                      <p className="text-xl font-semibold tracking-tight text-teal-200">{current.value}<span className="ml-1 text-xs font-normal text-zinc-500">Ω</span></p>
                      <p className="mt-1 text-[9px] text-zinc-600">Disconnected · recorded</p>
                    </div>
                  ) : (
                    <div className="mt-2 flex gap-1.5">
                      <input id={`coil-${coil}`} inputMode="decimal" value={value} onChange={(event) => setter(event.target.value)} placeholder="0.0" className="min-w-0 flex-1 rounded-md border border-white/8 bg-black/25 px-2 py-1.5 text-sm outline-none focus:border-teal-300/40" />
                      <button type="button" onClick={() => void record(coil, value)} disabled={busy || !Number.isFinite(Number(value)) || value === ''} className="grid size-8 place-items-center rounded-md bg-teal-300 text-zinc-950 disabled:opacity-30" aria-label={`Record coil ${coil} resistance`}><ClipboardPlus className="size-3.5" /></button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {!currentA && !currentB && (
            <button type="button" onClick={() => void proposeChecks()} disabled={busy} className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/10 py-2 text-[10px] font-medium text-zinc-500 transition hover:border-teal-300/30 hover:text-teal-200 disabled:opacity-40"><Plus className="size-3" /> Propose both safe checks</button>
          )}
        </section>

        <section className="border-t border-white/8 pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-300">Test plan</h3>
            <span className="text-[9px] text-zinc-600">{state.testSteps.filter((item) => item.status === 'completed').length}/{state.testSteps.length} done</span>
          </div>
          <ol className="mt-3 space-y-2">
            {state.testSteps.map((step) => (
              <li key={step.id} className="flex gap-2.5 rounded-lg border border-white/[0.06] px-2.5 py-2">
                <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border ${step.status === 'completed' ? 'border-teal-300 bg-teal-300 text-zinc-950' : 'border-white/15 text-zinc-700'}`}>{step.status === 'completed' ? <Check className="size-2.5" /> : <span className="font-mono text-[8px]">{step.order}</span>}</span>
                <div><p className="text-[10px] font-medium leading-4 text-zinc-300">{step.title}</p><p className="mt-0.5 text-[9px] leading-3.5 text-zinc-600">{step.safetyClass.replaceAll('_', ' ')}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <button type="button" onClick={() => void runCommand({ type: 'reset_demo' })} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/8 py-2 text-[10px] text-zinc-600 transition hover:bg-white/[0.03] hover:text-zinc-300"><RotateCcw className="size-3" /> Reset deterministic demo</button>
      </div>
    </aside>
  );
}
