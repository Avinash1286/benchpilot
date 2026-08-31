import type { BenchPilotToolResult } from './types';

export const TOOL_OUTPUT_BUDGET = 1500;

export function toolResult<T>(result: Omit<BenchPilotToolResult<T>, 'toolCallId'>): string {
  const full: BenchPilotToolResult<T> = { toolCallId: crypto.randomUUID(), ...result };
  const serialized = JSON.stringify(full);
  if (serialized.length <= TOOL_OUTPUT_BUDGET) return serialized;
  const compact: BenchPilotToolResult<{ truncated: true; preview: string }> = {
    ok: full.ok,
    toolCallId: full.toolCallId,
    caseId: full.caseId,
    revision: full.revision,
    summary: `${full.summary} Output was compacted to stay within the tool budget.`,
    data: { truncated: true, preview: serialized.slice(0, 760) },
    changedIds: full.changedIds?.slice(0, 8),
    proposalId: full.proposalId,
    changeSetId: full.changeSetId,
    verification: full.verification,
    error: full.error,
  };
  return JSON.stringify(compact);
}

export function aborted(signal: AbortSignal) {
  if (signal.aborted) throw new DOMException('Tool execution was cancelled.', 'AbortError');
}
