import Link from 'next/link';
import { ArrowRight, CircuitBoard, Gauge, RotateCw } from 'lucide-react';
import { deviceTemplates } from '@/src/domain/templates';

const icons = [RotateCw, CircuitBoard, Gauge];

export default function TemplatesPage() {
  return <main className="min-h-screen bg-background px-5 py-12 text-foreground"><div className="mx-auto max-w-5xl"><p className="eyebrow">Safe starting points</p><h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">Device templates</h1><p className="mt-4 max-w-2xl text-zinc-400">Three intentionally narrow templates keep test types, units, and safety instructions predictable. The stepper template contains the full submission demo; the others are usable manual starting points.</p><div className="mt-8 grid gap-4 md:grid-cols-3">{deviceTemplates.map((template, index) => { const Icon = icons[index]!; return <article key={template.key} className="rounded-2xl border border-white/8 bg-white/[0.025] p-5"><span className="grid size-10 place-items-center rounded-xl border border-teal-300/15 bg-teal-300/[0.04] text-teal-300"><Icon className="size-5" /></span><h2 className="mt-5 text-sm font-semibold">{template.name}</h2><p className="mt-2 text-sm leading-6 text-zinc-500">{template.description}</p>{template.key === 'stepper_motor' && <Link href="/demo" className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-amber-300">Open flagship demo <ArrowRight className="size-3.5" /></Link>}</article>; })}</div></div></main>;
}
