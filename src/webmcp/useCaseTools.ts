'use client';

import { useEffect } from 'react';
import { buildCaseTools, registerCaseTools } from './registry';
import { useCaseStore } from '@/src/stores/caseStore';

export function useCaseTools(caseId: string | null) {
  useEffect(() => {
    if (!caseId) return;
    const modelContext = document.modelContext;
    if (!modelContext?.registerTool) {
      useCaseStore.getState().setCapability('unavailable', 0);
      return;
    }
    const controller = new AbortController();
    const getContext = () => {
      const store = useCaseStore.getState();
      if (!store.state) throw new Error('The active case is not loaded.');
      return { state: store.state, runToolCommand: store.runToolCommand };
    };
    useCaseStore.getState().setCapability('checking', 0);
    void registerCaseTools(modelContext, controller.signal, getContext).then(({ registered, failed, total }) => {
      if (controller.signal.aborted) return;
      useCaseStore.getState().setCapability(failed.length === 0 && registered === total ? 'ready' : registered > 0 ? 'partial' : 'unavailable', registered);
    });
    return () => controller.abort();
  }, [caseId]);
}

export const caseToolCount = buildCaseTools(() => { throw new Error('No runtime context.'); }).length;
