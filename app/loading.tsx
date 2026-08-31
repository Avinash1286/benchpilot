import { LoaderCircle } from 'lucide-react';

export default function Loading() {
  return <main className="grid min-h-screen place-items-center bg-background"><div className="text-center"><LoaderCircle className="mx-auto size-6 animate-spin text-amber-300" /><p className="mt-3 text-sm text-zinc-500">Loading BenchPilot…</p></div></main>;
}
