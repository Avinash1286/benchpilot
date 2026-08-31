import type { CaseState } from '@/src/domain/types';
import type { DomainCommand } from '@/src/domain/commands';
import type { DomainErrorCode } from '@/src/domain/errors';

export type ToolContext = {
  state: CaseState;
  runToolCommand: (toolName: string, command: DomainCommand, signal?: AbortSignal) => Promise<{ state: CaseState; summary: string; proposalId?: string; changeSetId?: string; changedIds?: string[] }>;
};

export type BenchPilotToolResult<T = unknown> = {
  ok: boolean;
  toolCallId: string;
  caseId: string;
  revision: number;
  summary: string;
  data?: T;
  changedIds?: string[];
  proposalId?: string;
  changeSetId?: string;
  verification?: { visibleRegion?: 'canvas' | 'evidence' | 'reasoning' | 'history'; expectedState?: string };
  error?: { code: DomainErrorCode; message: string; retryable: boolean };
};
