'use client';

import { create } from 'zustand';
import type { DomainCommand } from '@/src/domain/commands';
import type { CaseState } from '@/src/domain/types';

type CapabilityState = 'checking' | 'ready' | 'unavailable' | 'partial';

type CaseStore = {
  state: CaseState | null;
  loading: boolean;
  busy: boolean;
  error: string | null;
  lastMessage: string | null;
  capability: CapabilityState;
  registeredToolCount: number;
  setCapability: (capability: CapabilityState, count?: number) => void;
  setState: (state: CaseState) => void;
  load: () => Promise<void>;
  runCommand: (command: DomainCommand) => Promise<CaseState>;
  runToolCommand: (toolName: string, command: DomainCommand, signal?: AbortSignal) => Promise<{ state: CaseState; summary: string; proposalId?: string; changeSetId?: string; changedIds?: string[] }>;
  clearMessage: () => void;
};

type ApiSuccess = {
  ok: true;
  state: CaseState;
  summary?: string;
  proposalId?: string;
  changeSetId?: string;
  changedIds?: string[];
};

type ApiFailure = {
  ok: false;
  state?: CaseState;
  error: { code: string; message: string; retryable: boolean };
};

async function parse(response: Response): Promise<ApiSuccess> {
  const data = await response.json() as ApiSuccess | ApiFailure;
  if (!data.ok) throw Object.assign(new Error(data.error.message), { data });
  if (!response.ok) throw Object.assign(new Error('Request failed.'), { data });
  return data;
}

export const useCaseStore = create<CaseStore>((set, get) => ({
  state: null,
  loading: false,
  busy: false,
  error: null,
  lastMessage: null,
  capability: 'checking',
  registeredToolCount: 0,
  setCapability: (capability, count = 0) => set({ capability, registeredToolCount: count }),
  setState: (state) => set({ state }),
  clearMessage: () => set({ lastMessage: null }),
  load: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/demo', { credentials: 'same-origin' });
      const data = await parse(response);
      set({ state: data.state, loading: false });
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : 'Could not load the demo case.' });
    }
  },
  runCommand: async (command) => {
    const current = get().state;
    if (!current) throw new Error('The case is not loaded.');
    set({ busy: true, error: null });
    try {
      const response = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ expectedRevision: current.revision, command }),
      });
      const data = await parse(response);
      set({ state: data.state, busy: false, lastMessage: data.summary ?? 'Saved.' });
      return data.state;
    } catch (error) {
      const failure = error as Error & { data?: ApiFailure };
      if (failure.data?.state) set({ state: failure.data.state });
      set({ busy: false, error: failure.message });
      throw error;
    }
  },
  runToolCommand: async (toolName, command, signal) => {
    const current = get().state;
    if (!current) throw new Error('The active case is not loaded.');
    set({ busy: true, error: null });
    try {
      const response = await fetch('/api/demo/tool', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        signal,
        body: JSON.stringify({ expectedRevision: current.revision, command, toolName }),
      });
      const data = await parse(response);
      set({ state: data.state, busy: false, lastMessage: `Agent: ${data.summary ?? 'Action complete.'}` });
      return { state: data.state, summary: data.summary ?? 'Action complete.', proposalId: data.proposalId, changeSetId: data.changeSetId, changedIds: data.changedIds };
    } catch (error) {
      const failure = error as Error & { data?: ApiFailure };
      if (failure.data?.state) set({ state: failure.data.state });
      set({ busy: false, error: failure.message });
      throw error;
    }
  },
}));
