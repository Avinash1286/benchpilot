import type { CaseState, Hypothesis, TestStep } from './types';

export const DEMO_CASE_ID = 'case-stepper-demo';
export const DEMO_SEED_VERSION = 1;

export const deviceTemplates = [
  {
    key: 'stepper_motor',
    version: 1,
    name: 'Stepper motor + driver',
    description: 'Diagnose motion, torque, winding, and configuration issues without energized probing.',
  },
  {
    key: 'arduino_sensor',
    version: 1,
    name: 'Arduino sensor circuit',
    description: 'Organize constant, noisy, missing, or out-of-range sensor readings.',
  },
  {
    key: 'dc_motor',
    version: 1,
    name: 'Small DC motor + driver',
    description: 'Review safe low-voltage wiring, configuration, resistance, and mechanical observations.',
  },
] as const;

const createdAt = '2026-08-31T00:00:00.000Z';

const hypotheses: Hypothesis[] = [
  {
    id: 'hyp-driver-config',
    key: 'driver_configuration',
    title: 'Driver configuration mismatch',
    description: 'The configured current limit, step mode, or requested step rate may not fit this motor and load.',
    rankScore: 1,
    supportLevel: 'medium',
    status: 'open',
    evidenceRefs: [
      { kind: 'symptom', entityId: 'sym-holding', relationship: 'context' },
      { kind: 'symptom', entityId: 'sym-running', relationship: 'supports' },
    ],
    missingEvidence: ['Driver current-limit setting', 'Microstep mode', 'Requested step rate'],
    caution: 'Configuration data is user-reported; BenchPilot does not ask for energized probing.',
    updatedBy: 'system',
    updatedAt: createdAt,
  },
  {
    id: 'hyp-rating',
    key: 'rating_expectation',
    title: 'Motor rating or expectation mismatch',
    description: 'The motor may be a different winding or current variant than the comparison motors.',
    rankScore: 0,
    supportLevel: 'medium',
    status: 'open',
    evidenceRefs: [],
    missingEvidence: ['Both coil resistance readings', 'Motor label or exact part number', 'Rated current'],
    caution: 'Resistance alone cannot establish the intended motor rating.',
    updatedBy: 'system',
    updatedAt: createdAt,
  },
  {
    id: 'hyp-single-coil',
    key: 'single_winding_fault',
    title: 'Fault isolated to one winding',
    description: 'One motor winding may be open, damaged, or substantially different from the other.',
    rankScore: 0,
    supportLevel: 'medium',
    status: 'open',
    evidenceRefs: [],
    missingEvidence: ['Coil A resistance', 'Coil B resistance'],
    caution: 'Compare both disconnected windings before changing support.',
    updatedBy: 'system',
    updatedAt: createdAt,
  },
  {
    id: 'hyp-mechanical',
    key: 'mechanical_load',
    title: 'Mechanical load or binding',
    description: 'Unexpected friction, load, or coupling behavior may limit running performance.',
    rankScore: 0,
    supportLevel: 'medium',
    status: 'open',
    evidenceRefs: [],
    missingEvidence: ['Unpowered shaft and coupling observation'],
    updatedBy: 'system',
    updatedAt: createdAt,
  },
];

const seededSteps: TestStep[] = [
  {
    id: 'step-label',
    title: 'Record the motor label',
    instruction: 'With the system safe and unpowered, record the exact part number and rated-current text visible on the motor or its documentation.',
    purpose: 'Establish the intended electrical rating before drawing a conclusion.',
    componentIds: ['cmp-motor'],
    testKind: 'label_lookup',
    requiredPowerState: 'not_applicable',
    expectedInputType: 'text',
    allowedUnits: ['text'],
    safetyClass: 'visual_only',
    status: 'accepted',
    order: 1,
    createdBy: 'system',
  },
  {
    id: 'step-config',
    title: 'Record driver configuration',
    instruction: 'Record the configured current limit, microstep mode, and requested step rate from existing configuration or documentation. Do not probe an energized circuit.',
    purpose: 'Compare motor expectations with the user-reported driver configuration.',
    componentIds: ['cmp-driver'],
    testKind: 'configuration_review',
    requiredPowerState: 'not_applicable',
    expectedInputType: 'text',
    allowedUnits: ['text'],
    safetyClass: 'configuration_review',
    status: 'accepted',
    order: 2,
    createdBy: 'system',
  },
];

export function createSeedCase(sessionId: string): CaseState {
  return {
    id: DEMO_CASE_ID,
    sessionId,
    title: 'NEMA 17: holding torque but poor speed',
    templateKey: 'stepper_motor',
    templateVersion: 1,
    status: 'open',
    safetyScope: 'safe_low_voltage',
    revision: 1,
    seedVersion: DEMO_SEED_VERSION,
    createdAt,
    updatedAt: createdAt,
    components: [
      { id: 'cmp-supply', kind: 'dc_supply', label: '12 V DC supply', properties: { reportedVoltage: 12 }, position: { x: 40, y: 170 }, ports: [{ id: 'supply-out', label: 'DC out', kind: 'power' }] },
      { id: 'cmp-controller', kind: 'controller', label: 'Arduino controller', properties: { stepRate: null, microstepMode: null }, position: { x: 40, y: 55 }, ports: [{ id: 'step', label: 'STEP', kind: 'signal' }, { id: 'dir', label: 'DIR', kind: 'signal' }] },
      { id: 'cmp-driver', kind: 'stepper_driver', label: 'A4988 driver', properties: { currentLimit: null, model: 'A4988-style' }, position: { x: 265, y: 105 }, ports: [{ id: 'vmot', label: 'VMOT', kind: 'power' }, { id: 'a1', label: '1A', kind: 'winding' }, { id: 'a2', label: '1B', kind: 'winding' }, { id: 'b1', label: '2A', kind: 'winding' }, { id: 'b2', label: '2B', kind: 'winding' }] },
      { id: 'cmp-motor', kind: 'stepper_motor', label: 'NEMA 17 motor', properties: { partNumber: null, ratedCurrent: null }, position: { x: 520, y: 105 }, ports: [{ id: 'coil-a1', label: 'Coil A1', kind: 'winding' }, { id: 'coil-a2', label: 'Coil A2', kind: 'winding' }, { id: 'coil-b1', label: 'Coil B1', kind: 'winding' }, { id: 'coil-b2', label: 'Coil B2', kind: 'winding' }] },
    ],
    connections: [
      { id: 'con-supply-driver', from: { componentId: 'cmp-supply', portId: 'supply-out' }, to: { componentId: 'cmp-driver', portId: 'vmot' }, kind: 'power', label: '12 V reported' },
      { id: 'con-controller-driver', from: { componentId: 'cmp-controller', portId: 'step' }, to: { componentId: 'cmp-driver', portId: 'a1' }, kind: 'signal', label: 'STEP / DIR' },
      { id: 'con-coil-a', from: { componentId: 'cmp-driver', portId: 'a1' }, to: { componentId: 'cmp-motor', portId: 'coil-a1' }, kind: 'winding', label: 'Coil A' },
      { id: 'con-coil-b', from: { componentId: 'cmp-driver', portId: 'b1' }, to: { componentId: 'cmp-motor', portId: 'coil-b1' }, kind: 'winding', label: 'Coil B' },
    ],
    symptoms: [
      { id: 'sym-holding', text: 'Motor holds position strongly when enabled.', category: 'torque', componentIds: ['cmp-motor'], status: 'active', createdBy: 'human', createdAt },
      { id: 'sym-running', text: 'Running torque is weak and maximum speed is low.', category: 'motion', componentIds: ['cmp-motor', 'cmp-driver'], status: 'active', createdBy: 'human', createdAt },
      { id: 'sym-comparison', text: 'Known-good comparison motors reportedly measure around 2–3 Ω per coil.', category: 'comparison', componentIds: ['cmp-motor'], status: 'active', createdBy: 'human', createdAt },
    ],
    measurements: [],
    hypotheses: structuredClone(hypotheses),
    testSteps: structuredClone(seededSteps),
    proposals: [],
    changeSets: [],
    auditEvents: [
      { id: 'evt-seed', actorType: 'system', eventType: 'case_created', summary: 'Created deterministic NEMA 17 demo case from template v1.', createdAt },
    ],
    wiringVariants: [],
    diagnosticPlan: null,
    agentFocus: null,
    missingContext: ['Motor part number', 'Rated motor current', 'Driver current limit', 'Microstep mode', 'Requested step rate'],
  };
}
