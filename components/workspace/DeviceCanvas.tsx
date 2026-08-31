'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
  type ReactFlowInstance,
} from '@xyflow/react';
import { Bot, CircuitBoard, ListTree } from 'lucide-react';
import type { CaseState } from '@/src/domain/types';

export function DeviceCanvas({ state }: { state: CaseState }) {
  const [instance, setInstance] = useState<ReactFlowInstance<Node, Edge> | null>(null);
  const focused = new Set(state.agentFocus?.entityIds ?? []);
  const nodes = useMemo<Node[]>(() => state.components.map((component) => ({
    id: component.id,
    position: component.position,
    data: { label: component.label },
    selected: focused.has(component.id),
    className: focused.has(component.id) ? 'agent-focused-node' : '',
    style: {
      width: component.kind === 'stepper_motor' ? 172 : 154,
      borderRadius: 14,
      border: `1px solid ${focused.has(component.id) ? 'rgba(94,234,212,.72)' : 'rgba(255,255,255,.13)'}`,
      background: focused.has(component.id) ? 'rgba(20,48,46,.96)' : 'rgba(24,28,31,.97)',
      color: '#f4f4f5',
      fontSize: 12,
      fontWeight: 600,
      padding: 14,
      boxShadow: focused.has(component.id) ? '0 0 0 4px rgba(45,212,191,.12), 0 16px 40px rgba(0,0,0,.34)' : '0 12px 34px rgba(0,0,0,.28)',
    },
  })), [state.components, state.agentFocus]);

  const edges = useMemo<Edge[]>(() => state.connections.map((connection) => ({
    id: connection.id,
    source: connection.from.componentId,
    target: connection.to.componentId,
    label: connection.label,
    animated: focused.has(connection.id),
    markerEnd: { type: MarkerType.ArrowClosed, color: connection.kind === 'winding' ? '#5eead4' : '#71717a' },
    style: { stroke: connection.kind === 'winding' ? '#4b9f94' : connection.kind === 'power' ? '#d6a63e' : '#5b6268', strokeWidth: focused.has(connection.id) ? 2.5 : 1.5 },
    labelStyle: { fill: '#71717a', fontSize: 9 },
    labelBgStyle: { fill: '#111416', fillOpacity: 0.88 },
  })), [state.connections, state.agentFocus]);

  useEffect(() => {
    if (!instance || !state.agentFocus?.entityIds.length) return;
    const selectedNodes = nodes.filter((node) => state.agentFocus?.entityIds.includes(node.id));
    if (selectedNodes.length) void instance.fitView({ nodes: selectedNodes, padding: 0.5, duration: 500 });
  }, [instance, nodes, state.agentFocus]);

  return (
    <section className="flex min-h-0 flex-1 flex-col" aria-labelledby="canvas-heading">
      <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
        <div>
          <p className="eyebrow">Live topology</p>
          <h2 id="canvas-heading" className="mt-1 text-sm font-semibold">Device canvas</h2>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-white/8 bg-white/[0.025] px-2.5 py-1 text-[10px] text-zinc-500"><CircuitBoard className="size-3" /> {state.components.length} components</span>
      </div>
      <div className="relative min-h-[360px] flex-1 bg-[#101315]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onInit={setInstance}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable
          fitView
          fitViewOptions={{ padding: 0.26 }}
          minZoom={0.6}
          maxZoom={1.6}
          proOptions={{ hideAttribution: true }}
          aria-label="Interactive device topology"
        >
          <Background color="rgba(255,255,255,.08)" gap={20} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
        {state.agentFocus && (
          <div className="absolute bottom-4 left-1/2 z-10 flex max-w-[86%] -translate-x-1/2 items-center gap-2 rounded-full border border-teal-300/25 bg-[#13201f]/95 px-3 py-2 text-[11px] text-teal-100 shadow-xl" role="status" aria-live="polite">
            <Bot className="size-3.5 shrink-0" /> <span className="truncate">{state.agentFocus.reason}</span>
          </div>
        )}
      </div>
      <details className="border-t border-white/8 bg-black/10 px-4 py-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-medium text-zinc-400"><ListTree className="size-3.5" /> Accessible component list</summary>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="Canvas components">
          {state.components.map((component) => (
            <li key={component.id} tabIndex={0} className="rounded-lg border border-white/8 bg-white/[0.025] px-3 py-2 text-xs outline-none focus:border-amber-300/50">
              <span className="font-medium text-zinc-200">{component.label}</span>
              <span className="ml-2 font-mono text-[9px] uppercase text-zinc-600">{component.kind.replaceAll('_', ' ')}</span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
