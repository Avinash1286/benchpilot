import { describe, expect, it } from 'vitest';
import { applyCommand } from '@/src/domain/commands';
import { DomainError } from '@/src/domain/errors';
import { createSeedCase } from '@/src/domain/templates';
import { measurementInputSchema } from '@/src/domain/validation';

const human = { type: 'human' as const, id: 'tester' };
const agent = { type: 'agent' as const, id: 'tool:test' };

describe('BenchPilot domain safety and rules', () => {
  it('creates a deterministic, isolated seeded case', () => {
    const first = createSeedCase('session-a');
    const second = createSeedCase('session-a');
    expect(first).toEqual(second);
    expect(createSeedCase('session-b').sessionId).toBe('session-b');
    expect(first.measurements).toHaveLength(0);
  });

  it('rejects energized resistance measurements and extra fields', () => {
    const base = {
      componentId: 'cmp-motor',
      measurementType: 'resistance',
      value: 32.1,
      unit: 'ohm',
      powerState: 'off',
      source: 'human_reported',
    } as const;
    expect(() => measurementInputSchema.parse(base)).toThrow(/disconnected/);
    expect(() => measurementInputSchema.parse({ ...base, powerState: 'disconnected', invented: true })).toThrow();
  });

  it('uses two disconnected readings to update cautious deterministic evidence', () => {
    let state = createSeedCase('session-a');
    state = applyCommand(state, {
      type: 'record_measurement',
      payload: { componentId: 'cmp-motor', measurementType: 'resistance', pointA: 'Coil A1', pointB: 'Coil A2', value: 32.1, unit: 'ohm', powerState: 'disconnected', source: 'human_reported' },
    }, human).state;
    state = applyCommand(state, {
      type: 'record_measurement',
      payload: { componentId: 'cmp-motor', measurementType: 'resistance', pointA: 'Coil B1', pointB: 'Coil B2', value: 31.8, unit: 'ohm', powerState: 'disconnected', source: 'human_reported' },
    }, human).state;

    const singleCoil = state.hypotheses.find((item) => item.key === 'single_winding_fault');
    const rating = state.hypotheses.find((item) => item.key === 'rating_expectation');
    expect(singleCoil?.status).toBe('deprioritized');
    expect(singleCoil?.supportLevel).toBe('low');
    expect(rating?.status).toBe('supported');
    expect(rating?.caution).toMatch(/resistance alone/i);
  });

  it('blocks cross-case component ids in agent proposals', () => {
    const state = createSeedCase('session-a');
    expect(() => applyCommand(state, {
      type: 'create_test_step',
      payload: { title: 'Measure unknown motor', purpose: 'Check the winding', componentIds: ['cmp-other-case'], testKind: 'de_energized_resistance', expectedInputType: 'number', allowedUnits: ['ohm'] },
    }, agent)).toThrow(DomainError);
  });

  it('rejects a proposal without changing canonical test steps', () => {
    let state = createSeedCase('session-a');
    const created = applyCommand(state, {
      type: 'create_test_step',
      payload: { title: 'Measure coil A', purpose: 'Compare both windings', componentIds: ['cmp-motor'], testKind: 'de_energized_resistance', expectedInputType: 'number', allowedUnits: ['ohm'] },
    }, agent);
    state = created.state;
    const before = state.testSteps.length;
    state = applyCommand(state, { type: 'decide_proposal', payload: { proposalId: created.proposalId!, decision: 'reject', note: 'Already checked.' } }, human).state;
    expect(state.testSteps).toHaveLength(before);
    expect(state.proposals[0]?.status).toBe('rejected');
  });

  it('undoes accepted agent reasoning without deleting human measurements', () => {
    let state = createSeedCase('session-a');
    state = applyCommand(state, {
      type: 'record_measurement',
      payload: { componentId: 'cmp-motor', measurementType: 'resistance', value: 32.1, unit: 'ohm', powerState: 'disconnected', source: 'human_reported' },
    }, human).state;
    const measurementId = state.measurements[0]!.id;
    const planProposal = applyCommand(state, {
      type: 'draft_diagnostic_plan',
      payload: { goal: 'Identify the safest next evidence', stepIds: ['step-label'], hypothesisIds: ['hyp-rating'], unresolvedQuestions: ['What is the exact motor part number?'], summary: 'Record identity before concluding.' },
    }, agent);
    state = applyCommand(planProposal.state, { type: 'decide_proposal', payload: { proposalId: planProposal.proposalId!, decision: 'accept' } }, human).state;
    expect(state.diagnosticPlan).not.toBeNull();
    state = applyCommand(state, { type: 'undo_agent_change', payload: { reason: 'Demonstrate reversibility.' } }, agent).state;
    expect(state.diagnosticPlan).toBeNull();
    expect(state.measurements.some((item) => item.id === measurementId)).toBe(true);
  });
});
