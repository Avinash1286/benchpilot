import type { CaseState, Hypothesis, Measurement, SupportLevel } from '../types';

export function supportLevel(score: number): SupportLevel {
  if (score >= 2) return 'high';
  if (score <= -1) return 'low';
  return 'medium';
}

export function clampScore(score: number): number {
  return Math.max(-5, Math.min(5, score));
}

function currentCoilReadings(measurements: Measurement[]) {
  return measurements
    .filter((measurement) => measurement.status === 'current' && measurement.measurementType === 'resistance' && measurement.componentId === 'cmp-motor')
    .slice(-2);
}

export function evaluateStepperRules(state: CaseState): CaseState {
  if (state.templateKey !== 'stepper_motor') return state;

  const readings = currentCoilReadings(state.measurements);
  if (readings.length < 2) return state;

  const [first, second] = readings;
  const relativeDifference = Math.abs(first.normalizedValue - second.normalizedValue) / Math.max(first.normalizedValue, second.normalizedValue, 0.001);
  const similar = Number.isFinite(relativeDifference) && relativeDifference <= 0.1;
  const average = (first.normalizedValue + second.normalizedValue) / 2;
  const muchHigherThanComparison = average >= 10;
  const evidenceIds = [first.id, second.id];
  const evaluatedAt = state.updatedAt;

  const updateHypothesis = (hypothesis: Hypothesis): Hypothesis => {
    if (hypothesis.key === 'single_winding_fault' && similar) {
      const rankScore = clampScore(-2);
      return {
        ...hypothesis,
        rankScore,
        supportLevel: supportLevel(rankScore),
        status: 'deprioritized',
        evidenceRefs: evidenceIds.map((entityId) => ({ kind: 'measurement' as const, entityId, relationship: 'contradicts' as const, note: 'Both disconnected coil readings are finite and within 10%.' })),
        missingEvidence: [],
        updatedBy: 'system',
        updatedAt: evaluatedAt,
      };
    }

    if (hypothesis.key === 'rating_expectation' && similar && muchHigherThanComparison) {
      const rankScore = clampScore(2);
      return {
        ...hypothesis,
        rankScore,
        supportLevel: supportLevel(rankScore),
        status: 'supported',
        evidenceRefs: evidenceIds.map((entityId) => ({ kind: 'measurement' as const, entityId, relationship: 'supports' as const, note: 'Both readings are similar and substantially above the user-reported 2–3 Ω comparison range.' })),
        missingEvidence: ['Motor label or exact part number', 'Rated current'],
        caution: 'The readings support a different winding/rating expectation, but resistance alone cannot identify the intended rating.',
        updatedBy: 'system',
        updatedAt: evaluatedAt,
      };
    }

    return hypothesis;
  };

  return { ...state, hypotheses: state.hypotheses.map(updateHypothesis) };
}
