import { DomainError } from '../errors';
import { evaluateStepperRules, clampScore, supportLevel } from '../rules/stepper';
import { createSeedCase } from '../templates';
import type {
  Actor,
  AuditEvent,
  CaseState,
  ChangeSet,
  CommandResult,
  DiagnosticPlan,
  Hypothesis,
  Proposal,
  TestKind,
  TestStep,
  WiringVariant,
} from '../types';
import {
  diagnosticPlanInputSchema,
  focusInputSchema,
  hypothesisUpdateSchema,
  measurementInputSchema,
  testStepInputSchema,
  wiringVariantInputSchema,
} from '../validation';

export type DomainCommand =
  | { type: 'reset_demo'; payload?: Record<string, never> }
  | { type: 'add_symptom'; payload: { text: string; componentIds: string[] } }
  | { type: 'record_measurement'; payload: unknown }
  | { type: 'focus_entities'; payload: unknown }
  | { type: 'create_test_step'; payload: unknown }
  | { type: 'update_hypotheses'; payload: unknown }
  | { type: 'create_wiring_variant'; payload: unknown }
  | { type: 'draft_diagnostic_plan'; payload: unknown }
  | { type: 'decide_proposal'; payload: { proposalId: string; decision: 'accept' | 'modify' | 'reject'; note?: string; modifiedPayload?: Record<string, unknown> } }
  | { type: 'undo_agent_change'; payload: { changeSetId?: string; reason?: string } };

const now = () => new Date().toISOString();
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

function clone(state: CaseState): CaseState {
  return structuredClone(state);
}

function allEntityIds(state: CaseState): Set<string> {
  return new Set([
    state.id,
    ...state.components.map((item) => item.id),
    ...state.connections.map((item) => item.id),
    ...state.symptoms.map((item) => item.id),
    ...state.measurements.map((item) => item.id),
    ...state.hypotheses.map((item) => item.id),
    ...state.testSteps.map((item) => item.id),
    ...state.proposals.map((item) => item.id),
    ...state.changeSets.map((item) => item.id),
  ]);
}

function assertIds(state: CaseState, ids: string[], message = 'One or more referenced entities do not belong to the active case.') {
  const known = allEntityIds(state);
  if (ids.some((id) => !known.has(id))) throw new DomainError('NOT_FOUND', message);
}

function event(actor: Actor, eventType: string, summary: string, entityId?: string, toolName?: string): AuditEvent {
  return { id: newId('evt'), actorType: actor.type, eventType, summary, entityId, toolName, createdAt: now() };
}

function increment(state: CaseState) {
  state.revision += 1;
  state.updatedAt = now();
}

function proposal(
  state: CaseState,
  actor: Actor,
  kind: Proposal['kind'],
  title: string,
  reason: string,
  evidenceIds: string[],
  payload: Record<string, unknown>,
  preview: string,
): Proposal {
  const item: Proposal = {
    id: newId('proposal'),
    kind,
    title,
    reason,
    evidenceIds,
    payload,
    preview,
    status: 'pending',
    baseRevision: state.revision,
    createdBy: actor.type,
    createdAt: now(),
  };
  state.proposals.unshift(item);
  increment(state);
  state.auditEvents.unshift(event(actor, 'proposal_created', `Created ${kind.replaceAll('_', ' ')} proposal: ${title}`, item.id));
  return item;
}

const instructions: Record<TestKind, { instruction: string; power: TestStep['requiredPowerState']; safety: TestStep['safetyClass'] }> = {
  de_energized_resistance: {
    instruction: 'Disconnect power completely, verify the system is disconnected, then record resistance only across the template-approved winding points.',
    power: 'disconnected',
    safety: 'de_energized',
  },
  visual_check: {
    instruction: 'With the system safe and unpowered, visually compare the indicated connections with the case topology. Do not move or probe energized wiring.',
    power: 'off',
    safety: 'visual_only',
  },
  configuration_review: {
    instruction: 'Record the existing configuration from software, documentation, or user-provided values. Do not probe an energized circuit.',
    power: 'not_applicable',
    safety: 'configuration_review',
  },
  label_lookup: {
    instruction: 'With the system safe and unpowered, record the exact label or part-number text from the component or its documentation.',
    power: 'not_applicable',
    safety: 'visual_only',
  },
};

function acceptProposal(state: CaseState, item: Proposal, actor: Actor, modifiedPayload?: Record<string, unknown>): ChangeSet {
  if (item.status !== 'pending') throw new DomainError('INVALID_INPUT', 'Only pending proposals can be accepted.');
  if (item.baseRevision > state.revision) throw new DomainError('PROPOSAL_STALE', 'This proposal was created from a newer case revision.', true);
  const payload = modifiedPayload ? { ...item.payload, ...modifiedPayload } : item.payload;
  let before: unknown = null;
  let entityIds: string[] = [];

  if (item.kind === 'test_step') {
    const parsed = testStepInputSchema.parse(payload);
    assertIds(state, parsed.componentIds);
    const approved = instructions[parsed.testKind];
    const step: TestStep = {
      id: newId('step'),
      title: parsed.title,
      instruction: approved.instruction,
      purpose: parsed.purpose,
      componentIds: parsed.componentIds,
      testKind: parsed.testKind,
      requiredPowerState: approved.power,
      expectedInputType: parsed.expectedInputType,
      allowedUnits: parsed.allowedUnits,
      safetyClass: approved.safety,
      status: 'accepted',
      order: state.testSteps.length + 1,
      createdBy: item.createdBy,
    };
    state.testSteps.push(step);
    entityIds = [step.id];
  } else if (item.kind === 'hypothesis_update') {
    const parsed = hypothesisUpdateSchema.parse(payload);
    const targetIds = parsed.updates.map((update) => update.hypothesisId);
    assertIds(state, targetIds);
    before = state.hypotheses.filter((hypothesis) => targetIds.includes(hypothesis.id));
    state.hypotheses = state.hypotheses.map((hypothesis) => {
      const update = parsed.updates.find((candidate) => candidate.hypothesisId === hypothesis.id);
      if (!update) return hypothesis;
      const evidenceIds = [...update.supportingEvidenceIds, ...update.contradictingEvidenceIds];
      assertIds(state, evidenceIds, 'Hypothesis evidence must belong to the active case.');
      if (update.status === 'resolved' && !evidenceIds.some((id) => state.measurements.some((measurement) => measurement.id === id))) {
        throw new DomainError('INVALID_INPUT', 'A resolved hypothesis requires an accepted measurement or configuration fact.');
      }
      const rankScore = clampScore(hypothesis.rankScore + update.supportDelta);
      return {
        ...hypothesis,
        rankScore,
        supportLevel: supportLevel(rankScore),
        status: update.status ?? hypothesis.status,
        evidenceRefs: [
          ...hypothesis.evidenceRefs,
          ...update.supportingEvidenceIds.map((entityId) => ({ kind: 'measurement' as const, entityId, relationship: 'supports' as const, note: update.reason })),
          ...update.contradictingEvidenceIds.map((entityId) => ({ kind: 'measurement' as const, entityId, relationship: 'contradicts' as const, note: update.reason })),
        ],
        updatedBy: item.createdBy,
        updatedAt: now(),
      };
    });
    entityIds = targetIds;
  } else if (item.kind === 'diagnostic_plan') {
    const parsed = diagnosticPlanInputSchema.parse(payload);
    assertIds(state, [...parsed.stepIds, ...parsed.hypothesisIds]);
    before = state.diagnosticPlan;
    const plan: DiagnosticPlan = { id: newId('plan'), ...parsed, updatedAt: now() };
    state.diagnosticPlan = plan;
    entityIds = [plan.id];
  } else if (item.kind === 'wiring_variant') {
    const parsed = wiringVariantInputSchema.parse(payload);
    const referencedIds = parsed.operations.flatMap((operation) => [operation.fromComponentId, operation.toComponentId, operation.componentId, operation.connectionId].filter(Boolean) as string[]);
    assertIds(state, referencedIds);
    const variant: WiringVariant = { id: newId('variant'), title: parsed.title, reason: parsed.reason, operations: parsed.operations, createdAt: now() };
    state.wiringVariants.push(variant);
    entityIds = [variant.id];
  }

  const changeSet: ChangeSet = {
    id: newId('change'),
    proposalId: item.id,
    kind: item.kind,
    entityIds,
    before,
    status: 'applied',
    actorType: item.createdBy,
    createdAt: now(),
  };
  state.changeSets.unshift(changeSet);
  item.status = modifiedPayload ? 'modified' : 'accepted';
  item.decidedAt = now();
  increment(state);
  state.auditEvents.unshift(event(actor, 'proposal_accepted', `${modifiedPayload ? 'Modified and accepted' : 'Accepted'} proposal: ${item.title}`, item.id));
  return changeSet;
}

export function applyCommand(source: CaseState, command: DomainCommand, actor: Actor, toolName?: string): CommandResult {
  if (source.safetyScope !== 'safe_low_voltage') throw new DomainError('UNSAFE_SCOPE', 'This case is outside BenchPilot’s supported low-voltage scope.');
  if (command.type === 'reset_demo') {
    const reset = createSeedCase(source.sessionId);
    reset.auditEvents.unshift(event(actor, 'demo_reset', 'Reset the deterministic demo case.', reset.id, toolName));
    return { state: reset, changedIds: [reset.id], summary: 'Demo reset to the original seeded case.' };
  }

  const state = clone(source);

  if (command.type === 'add_symptom') {
    const text = command.payload.text.trim();
    if (text.length < 3 || text.length > 300) throw new DomainError('INVALID_INPUT', 'Symptom text must be 3–300 characters.');
    assertIds(state, command.payload.componentIds);
    const id = newId('sym');
    state.symptoms.push({ id, text, category: 'user_observation', componentIds: command.payload.componentIds, status: 'active', createdBy: 'human', createdAt: now() });
    increment(state);
    state.auditEvents.unshift(event(actor, 'symptom_added', 'Recorded a human observation.', id, toolName));
    return { state, changedIds: [id], summary: 'Observation recorded.' };
  }

  if (command.type === 'record_measurement') {
    const input = measurementInputSchema.parse(command.payload);
    assertIds(state, [input.componentId, ...(input.testStepId ? [input.testStepId] : [])]);
    if (input.componentId !== 'cmp-motor' && input.measurementType === 'resistance') {
      throw new DomainError('INVALID_INPUT', 'The active template only allows de-energized resistance entries for the motor windings.');
    }
    const id = newId('measurement');
    const normalizedValue = input.unit === 'kohm' ? input.value * 1000 : input.value;
    state.measurements.push({ ...input, id, normalizedValue, normalizedUnit: input.unit === 'kohm' ? 'ohm' : input.unit, status: 'current', createdBy: 'human', createdAt: now() });
    if (input.testStepId) {
      const step = state.testSteps.find((candidate) => candidate.id === input.testStepId);
      if (step) step.status = 'completed';
    }
    increment(state);
    const evaluated = evaluateStepperRules(state);
    evaluated.auditEvents.unshift(event(actor, 'measurement_recorded', `Recorded human-supplied ${input.measurementType} evidence.`, id, toolName));
    return { state: evaluated, changedIds: [id], summary: `Recorded ${input.value} ${input.unit} with power ${input.powerState}.` };
  }

  if (command.type === 'focus_entities') {
    const input = focusInputSchema.parse(command.payload);
    assertIds(state, input.entityIds);
    state.agentFocus = { entityIds: input.entityIds, reason: input.reason, expiresAt: new Date(Date.now() + input.durationSec * 1000).toISOString() };
    state.updatedAt = now();
    state.auditEvents.unshift(event(actor, 'canvas_focused', `Focused ${input.entityIds.length} canvas entities: ${input.reason}`, input.entityIds[0], toolName));
    return { state, changedIds: input.entityIds, summary: 'Canvas focus is visible in the workspace.' };
  }

  if (command.type === 'create_test_step') {
    const input = testStepInputSchema.parse(command.payload);
    assertIds(state, [...input.componentIds, ...input.evidenceIds]);
    const item = proposal(state, actor, 'test_step', input.title, input.purpose, input.evidenceIds, input, `${input.testKind.replaceAll('_', ' ')} · ${input.componentIds.length} component(s) · human review required`);
    return { state, changedIds: [item.id], proposalId: item.id, summary: 'Safe test-step proposal created for human review.' };
  }

  if (command.type === 'update_hypotheses') {
    const input = hypothesisUpdateSchema.parse(command.payload);
    const ids = input.updates.flatMap((update) => [update.hypothesisId, ...update.supportingEvidenceIds, ...update.contradictingEvidenceIds]);
    assertIds(state, ids);
    const item = proposal(state, actor, 'hypothesis_update', 'Update evidence-linked hypotheses', 'Re-rank hypotheses using only evidence already recorded in this case.', ids.slice(1), input, `${input.updates.length} hypothesis change(s) with before/after review`);
    return { state, changedIds: [item.id], proposalId: item.id, summary: 'Hypothesis update proposal created for human review.' };
  }

  if (command.type === 'create_wiring_variant') {
    const input = wiringVariantInputSchema.parse(command.payload);
    const item = proposal(state, actor, 'wiring_variant', input.title, input.reason, input.evidenceIds, input, `${input.operations.length} allowlisted visual operation(s); canonical wiring remains unchanged`);
    return { state, changedIds: [item.id], proposalId: item.id, summary: 'Wiring variant proposal created for comparison.' };
  }

  if (command.type === 'draft_diagnostic_plan') {
    const input = diagnosticPlanInputSchema.parse(command.payload);
    assertIds(state, [...input.stepIds, ...input.hypothesisIds]);
    const item = proposal(state, actor, 'diagnostic_plan', 'Diagnostic plan', input.goal, [], input, `${input.stepIds.length} safe step(s) · ${input.unresolvedQuestions.length} unresolved question(s)`);
    return { state, changedIds: [item.id], proposalId: item.id, summary: 'Diagnostic plan proposal created for human review.' };
  }

  if (command.type === 'decide_proposal') {
    const item = state.proposals.find((candidate) => candidate.id === command.payload.proposalId);
    if (!item) throw new DomainError('NOT_FOUND', 'Proposal not found in the active case.');
    if (item.status !== 'pending') throw new DomainError('INVALID_INPUT', 'This proposal has already been decided.');
    if (command.payload.decision === 'reject') {
      item.status = 'rejected';
      item.decidedAt = now();
      item.decisionNote = command.payload.note;
      increment(state);
      state.auditEvents.unshift(event(actor, 'proposal_rejected', `Rejected proposal: ${item.title}`, item.id, toolName));
      return { state, changedIds: [item.id], summary: 'Proposal rejected; canonical diagnostic state was not changed.' };
    }
    const changeSet = acceptProposal(state, item, actor, command.payload.decision === 'modify' ? command.payload.modifiedPayload : undefined);
    item.decisionNote = command.payload.note;
    return { state, changedIds: [item.id, ...changeSet.entityIds], changeSetId: changeSet.id, summary: 'Proposal applied and recorded as an undoable change set.' };
  }

  if (command.type === 'undo_agent_change') {
    const eligible = command.payload.changeSetId
      ? state.changeSets.find((candidate) => candidate.id === command.payload.changeSetId)
      : state.changeSets.find((candidate) => candidate.status === 'applied' && candidate.actorType === 'agent');
    if (!eligible || eligible.actorType !== 'agent') throw new DomainError('NOT_FOUND', 'No eligible accepted agent change is available to undo.');
    if (eligible.status !== 'applied') throw new DomainError('INVALID_INPUT', 'This change set has already been undone.');

    if (eligible.kind === 'hypothesis_update') {
      const prior = eligible.before as Hypothesis[];
      const priorById = new Map(prior.map((item) => [item.id, item]));
      state.hypotheses = state.hypotheses.map((item) => priorById.get(item.id) ?? item);
    } else if (eligible.kind === 'diagnostic_plan') {
      state.diagnosticPlan = eligible.before as DiagnosticPlan | null;
    } else if (eligible.kind === 'wiring_variant') {
      state.wiringVariants = state.wiringVariants.filter((item) => !eligible.entityIds.includes(item.id));
    } else if (eligible.kind === 'test_step') {
      const measurementsByStep = new Set(state.measurements.map((item) => item.testStepId).filter(Boolean));
      state.testSteps = state.testSteps.filter((item) => !eligible.entityIds.includes(item.id) || measurementsByStep.has(item.id));
      state.testSteps = state.testSteps.map((item) => eligible.entityIds.includes(item.id) && measurementsByStep.has(item.id) ? { ...item, status: 'completed' } : item);
    }

    eligible.status = 'undone';
    eligible.undoneAt = now();
    increment(state);
    state.auditEvents.unshift(event(actor, 'agent_change_undone', command.payload.reason?.trim() || `Undid accepted agent ${eligible.kind.replaceAll('_', ' ')} change.`, eligible.id, toolName));
    return { state, changedIds: eligible.entityIds, changeSetId: eligible.id, summary: 'Agent change undone without deleting human measurements.' };
  }

  throw new DomainError('INVALID_INPUT', 'Unsupported domain command.');
}
