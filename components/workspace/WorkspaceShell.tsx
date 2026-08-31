'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, CircleAlert, FileText, History, LayoutDashboard, LoaderCircle, RadioTower, ShieldCheck, Sparkles, Wrench, Zap } from 'lucide-react';
import { DeviceCanvas } from './DeviceCanvas';
import { EvidencePanel } from './EvidencePanel';
import { HistoryPanel } from './HistoryPanel';
import { ReasoningPanel } from './ReasoningPanel';
import { useCaseStore } from '@/src/stores/caseStore';
import { useCaseTools } from '@/src/webmcp/useCaseTools';

type Tab = 'evidence' | 'canvas' | 'reasoning' | 'history';

const tabs: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'evidence', label: 'Evidence', icon: Wrench },
  { id: 'canvas', label: 'Canvas', icon: LayoutDashboard },
  { id: 'reasoning', label: 'Reasoning', icon: Sparkles },
  { id: 'history', label: 'History', icon: History },
];

function CapabilityBadge() {
  const capability = useCaseStore((store) => store.capability);
  const count = useCaseStore((store) => store.registeredToolCount);
  const config = capability === 'ready'
    ? { label: `Site tools ready: ${count}`, className: 'border-teal-300/20 bg-teal-300/[0.06] text-teal-200', dot: 'bg-teal-400' }
    : capability === 'partial'
      ? { label: `Some tools failed: ${count}/12`, className: 'border-amber-300/20 bg-amber-300/[0.06] text-amber-200', dot: 'bg-amber-300' }
      : capability === 'unavailable'
        ? { label: 'Manual mode · site tools unavailable', className: 'border-white/8 bg-white/[0.025] text-zinc-500', dot: 'bg-zinc-600' }
        : { label: 'Checking site tools…', className: 'border-white/8 bg-white/[0.025] text-zinc-500', dot: 'bg-zinc-500 animate-pulse' };
  return <span className={`hidden items-center gap-2 rounded-full border px-2.5 py-1 text-[9px] font-medium sm:flex ${config.className}`}><span className={`size-1.5 rounded-full ${config.dot}`} />{config.label}</span>;
}

export function WorkspaceShell() {
  const state = useCaseStore((store) => store.state);
  const loading = useCaseStore((store) => store.loading);
  const busy = useCaseStore((store) => store.busy);
  const error = useCaseStore((store) => store.error);
  const lastMessage = useCaseStore((store) => store.lastMessage);
  const load = useCaseStore((store) => store.load);
  const runCommand = useCaseStore((store) => store.runCommand);
  const clearMessage = useCaseStore((store) => store.clearMessage);
  const [tab, setTab] = useState<Tab>('canvas');
  useCaseTools(state?.id ?? null);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!lastMessage) return;
    const timer = window.setTimeout(clearMessage, 4200);
    return () => window.clearTimeout(timer);
  }, [lastMessage, clearMessage]);

  if (loading || !state) {
    return (
      <main className="grid min-h-screen place-items-center bg-background">
        <div className="text-center"><LoaderCircle className="mx-auto size-6 animate-spin text-amber-300" /><p className="mt-3 text-sm text-zinc-500">Preparing the seeded diagnostic bench…</p></div>
      </main>
    );
  }

  return (
    <main className="flex h-screen min-h-[620px] flex-col overflow-hidden bg-background text-foreground">
      <header className="z-30 flex h-[62px] shrink-0 items-center justify-between border-b border-white/8 bg-[#101315] px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="grid size-9 shrink-0 place-items-center rounded-xl border border-amber-300/25 bg-amber-300/[0.08] text-amber-300" aria-label="BenchPilot home"><Zap className="size-[18px]" /></Link>
          <div className="min-w-0"><div className="flex items-center gap-2"><h1 className="truncate text-sm font-semibold tracking-[-0.01em]">{state.title}</h1><span className="hidden rounded border border-white/8 px-1.5 py-0.5 font-mono text-[8px] uppercase text-zinc-600 md:inline">rev {state.revision}</span></div><p className="mt-0.5 flex items-center gap-1.5 text-[9px] text-zinc-600"><ShieldCheck className="size-3 text-teal-500" /> Low-voltage · de-energized tests only</p></div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <CapabilityBadge />
          <button type="button" disabled={busy} onClick={() => void runCommand({ type: 'focus_entities', payload: { entityIds: ['cmp-motor', 'con-coil-a', 'con-coil-b'], reason: 'Shared attention on both motor windings', durationSec: 30 } })} className="hidden h-8 items-center gap-1.5 rounded-lg border border-white/8 px-2.5 text-[9px] text-zinc-500 hover:text-teal-200 disabled:opacity-40 lg:flex"><Bot className="size-3" /> Focus windings</button>
          <Link href="/demo/report" className="flex h-8 items-center gap-1.5 rounded-lg border border-white/8 px-2.5 text-[9px] text-zinc-400 transition hover:border-amber-300/30 hover:text-amber-200"><FileText className="size-3" /> <span className="hidden sm:inline">Report</span></Link>
        </div>
      </header>

      <div className="hidden min-h-0 flex-1 grid-cols-[270px_minmax(420px,1fr)_310px] xl:grid">
        <EvidencePanel state={state} />
        <div className="flex min-w-0 flex-col border-x border-white/8"><DeviceCanvas state={state} /><HistoryPanel state={state} compact /></div>
        <ReasoningPanel state={state} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto xl:hidden">
        {tab === 'evidence' && <EvidencePanel state={state} />}
        {tab === 'canvas' && <div className="flex min-h-full flex-col"><DeviceCanvas state={state} /></div>}
        {tab === 'reasoning' && <ReasoningPanel state={state} />}
        {tab === 'history' && <HistoryPanel state={state} />}
      </div>

      <nav className="grid h-[62px] shrink-0 grid-cols-4 border-t border-white/8 bg-[#101315] xl:hidden" aria-label="Workspace sections">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = item.id === tab;
          return <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-current={active ? 'page' : undefined} className={`flex flex-col items-center justify-center gap-1 text-[9px] ${active ? 'text-amber-300' : 'text-zinc-600'}`}><Icon className="size-4" />{item.label}</button>;
        })}
      </nav>

      {busy && <div className="pointer-events-none fixed right-4 top-[74px] z-50 flex items-center gap-2 rounded-lg border border-white/8 bg-[#181c1f] px-3 py-2 text-[10px] text-zinc-400 shadow-xl"><LoaderCircle className="size-3 animate-spin text-amber-300" /> Saving safely…</div>}
      {lastMessage && <output className="fixed bottom-[76px] left-1/2 z-50 flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-2 rounded-lg border border-teal-300/20 bg-[#15211f] px-3 py-2 text-[10px] text-teal-100 shadow-xl xl:bottom-5" aria-live="polite"><RadioTower className="size-3.5 shrink-0" />{lastMessage}</output>}
      {error && <div className="fixed bottom-[76px] left-1/2 z-50 flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-2 rounded-lg border border-rose-300/20 bg-[#271719] px-3 py-2 text-[10px] text-rose-100 shadow-xl xl:bottom-5" role="alert"><CircleAlert className="size-3.5 shrink-0" />{error}</div>}
    </main>
  );
}
