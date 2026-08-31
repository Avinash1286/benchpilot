import Link from 'next/link';

export default function NotFound() {
  return <main className="grid min-h-screen place-items-center bg-background p-5 text-center"><div><p className="font-mono text-sm text-amber-300">404</p><h1 className="mt-3 text-3xl font-semibold">That bench is not here.</h1><p className="mt-2 text-sm text-zinc-500">Open the deterministic demo to continue.</p><Link href="/demo" className="mt-5 inline-flex rounded-lg bg-amber-300 px-4 py-2 text-sm font-semibold text-zinc-950">Open demo</Link></div></main>;
}
