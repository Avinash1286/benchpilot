import { Bot, CheckCircle2, Clock3, RotateCcw, UserRound } from 'lucide-react';
import type { CaseState } from '@/src/domain/types';

export function HistoryPanel({ state, compact = false }: { state: CaseState; compact?: boolean }) {
  const events = state.auditEvents.slice(0, compact ? 5 : 30);
  return (
    <section className={compact ? 'border-t border-white/8 bg-[#101315]' : 'min-h-screen bg-background p-5 sm:p-8'} aria-labelledby="history-heading">
      <div className={compact ? 'px-4 py-3' : 'mx-auto max-w-3xl'}>
        <div className="flex items-center justify-between"><div><p className="eyebrow">Append-only trail</p><h2 id="history-heading" className="mt-1 text-sm font-semibold">Diagnostic history</h2></div><Clock3 className="size-4 text-zinc-600" /></div>
        <ol className="mt-4 space-y-3">
          {events.map((item) => (
            <li key={item.id} className="grid grid-cols-[24px_1fr] gap-3">
              <span className={`mt-0.5 grid size-6 place-items-center rounded-full border ${item.actorType === 'agent' ? 'border-teal-300/20 bg-teal-300/[0.06] text-teal-300' : item.actorType === 'human' ? 'border-amber-300/20 bg-amber-300/[0.06] text-amber-300' : 'border-white/8 text-zinc-600'}`}>
                {item.eventType.includes('undo') || item.eventType.includes('reset') ? <RotateCcw className="size-3" /> : item.actorType === 'agent' ? <Bot className="size-3" /> : item.actorType === 'human' ? <UserRound className="size-3" /> : <CheckCircle2 className="size-3" />}
              </span>
              <div className="border-b border-white/[0.06] pb-3"><p className="text-[10px] leading-4 text-zinc-400">{item.summary}</p><p className="mt-1 font-mono text-[8px] uppercase tracking-wide text-zinc-700">{item.actorType} · {item.eventType.replaceAll('_', ' ')}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
