'use client';

import { CircleAlert, RotateCcw } from 'lucide-react';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="grid min-h-screen place-items-center bg-background p-5"><div className="max-w-md rounded-2xl border border-rose-300/15 bg-rose-300/[0.025] p-6 text-center"><CircleAlert className="mx-auto size-6 text-rose-300" /><h1 className="mt-4 text-lg font-semibold">The bench did not load cleanly.</h1><p className="mt-2 text-sm leading-6 text-zinc-500">Your case was not intentionally changed. Retry the current view; if the problem persists, reset the deterministic demo.</p><button type="button" onClick={reset} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber-300 px-4 py-2 text-sm font-semibold text-zinc-950"><RotateCcw className="size-4" /> Retry</button></div></main>;
}
