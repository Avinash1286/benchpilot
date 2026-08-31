import type { CaseState } from '../types';

export function getActiveCaseSummary(state: CaseState) {
  return {
    caseId: state.id,
    title: state.title,
    templateKey: state.templateKey,
    status: state.status,
    safetyScope: state.safetyScope,
    revision: state.revision,
    symptoms: state.symptoms.filter((item) => item.status === 'active').slice(0, 5).map(({ id, text }) => ({ id, text })),
    counts: {
      components: state.components.length,
      measurements: state.measurements.filter((item) => item.status === 'current').length,
      hypotheses: state.hypotheses.length,
      incompleteTests: state.testSteps.filter((item) => !['completed', 'rejected', 'skipped'].includes(item.status)).length,
      pendingProposals: state.proposals.filter((item) => item.status === 'pending').length,
    },
    missingContext: state.missingContext,
  };
}

export function getCanvasSnapshot(state: CaseState, includeProperties = false) {
  return {
    components: state.components.map((item) => ({
      id: item.id,
      label: item.label,
      kind: item.kind,
      ports: item.ports,
      ...(includeProperties ? { properties: item.properties } : {}),
    })),
    connections: state.connections.map(({ id, from, to, kind, label }) => ({ id, from, to, kind, label })),
    focusedIds: state.agentFocus?.entityIds ?? [],
    availableTestPointIds: state.components.flatMap((item) => item.ports.filter((port) => ['winding', 'signal', 'power'].includes(port.kind)).map((port) => `${item.id}:${port.id}`)),
  };
}

export function listMeasurements(state: CaseState, filters: { componentId?: string; measurementType?: string; status?: string; limit?: number } = {}) {
  return state.measurements
    .filter((item) => !filters.componentId || item.componentId === filters.componentId)
    .filter((item) => !filters.measurementType || item.measurementType === filters.measurementType)
    .filter((item) => !filters.status || item.status === filters.status)
    .slice(-(filters.limit ?? 10))
    .map(({ note, ...item }) => ({ ...item, note: note ? note.slice(0, 100) : undefined }));
}

export function listHypotheses(state: CaseState, filters: { status?: string; limit?: number } = {}) {
  return state.hypotheses
    .filter((item) => !filters.status || item.status === filters.status)
    .sort((a, b) => b.rankScore - a.rankScore)
    .slice(0, filters.limit ?? 15)
    .map((item) => ({
      id: item.id,
      title: item.title,
      rankScore: item.rankScore,
      supportLevel: item.supportLevel,
      status: item.status,
      supportingEvidenceIds: item.evidenceRefs.filter((ref) => ref.relationship === 'supports').map((ref) => ref.entityId),
      contradictingEvidenceIds: item.evidenceRefs.filter((ref) => ref.relationship === 'contradicts').map((ref) => ref.entityId),
      missingEvidence: item.missingEvidence,
      caution: item.caution,
    }));
}

export function getDiagnosticHistory(state: CaseState, filters: { eventType?: string; after?: string; limit?: number } = {}) {
  const filtered = state.auditEvents.filter((item) => !filters.eventType || item.eventType === filters.eventType);
  const start = filters.after ? Math.max(0, filtered.findIndex((item) => item.id === filters.after) + 1) : 0;
  const limit = filters.limit ?? 10;
  const events = filtered.slice(start, start + limit);
  return { events, nextCursor: filtered.length > start + limit ? events.at(-1)?.id : undefined };
}

export function getProposalInbox(state: CaseState) {
  return state.proposals.filter((item) => item.status === 'pending');
}

export function getReportSnapshot(state: CaseState) {
  return {
    case: getActiveCaseSummary(state),
    symptoms: state.symptoms,
    measurements: state.measurements,
    hypotheses: listHypotheses(state),
    completedTests: state.testSteps.filter((item) => item.status === 'completed'),
    diagnosticPlan: state.diagnosticPlan,
    rejectedProposals: state.proposals.filter((item) => item.status === 'rejected'),
    recentHistory: getDiagnosticHistory(state, { limit: 20 }).events,
    generatedAt: new Date().toISOString(),
  };
}
