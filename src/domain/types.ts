export type ActorType = 'human' | 'agent' | 'system';
export type SupportLevel = 'low' | 'medium' | 'high';
export type ProposalStatus = 'pending' | 'accepted' | 'modified' | 'rejected' | 'expired';
export type PowerState = 'disconnected' | 'off' | 'not_applicable';

export type Actor = {
  type: ActorType;
  id: string;
};

export type ComponentPort = {
  id: string;
  label: string;
  kind: 'power' | 'ground' | 'signal' | 'winding' | 'mechanical' | 'unknown';
};

export type CaseComponent = {
  id: string;
  kind: string;
  label: string;
  properties: Record<string, string | number | boolean | null>;
  position: { x: number; y: number };
  ports: ComponentPort[];
};

export type CaseConnection = {
  id: string;
  from: { componentId: string; portId: string };
  to: { componentId: string; portId: string };
  kind: ComponentPort['kind'];
  label?: string;
};

export type Symptom = {
  id: string;
  text: string;
  category: string;
  componentIds: string[];
  status: 'active' | 'resolved' | 'superseded';
  createdBy: ActorType;
  createdAt: string;
};

export type Measurement = {
  id: string;
  testStepId?: string;
  componentId: string;
  measurementType: 'resistance' | 'continuity' | 'configuration' | 'observation';
  pointA?: string;
  pointB?: string;
  value: number;
  unit: 'ohm' | 'kohm' | 'bool' | 'text';
  normalizedValue: number;
  normalizedUnit: string;
  powerState: PowerState;
  method?: string;
  note?: string;
  status: 'current' | 'corrected' | 'invalidated';
  createdBy: ActorType;
  createdAt: string;
};

export type EvidenceRef = {
  kind: 'symptom' | 'measurement' | 'configuration' | 'template_rule';
  entityId: string;
  relationship: 'supports' | 'contradicts' | 'context';
  note?: string;
};

export type Hypothesis = {
  id: string;
  key: string;
  title: string;
  description: string;
  rankScore: number;
  supportLevel: SupportLevel;
  status: 'open' | 'deprioritized' | 'supported' | 'rejected' | 'resolved';
  evidenceRefs: EvidenceRef[];
  missingEvidence: string[];
  caution?: string;
  updatedBy: ActorType;
  updatedAt: string;
};

export type TestKind =
  | 'de_energized_resistance'
  | 'visual_check'
  | 'configuration_review'
  | 'label_lookup';

export type TestStep = {
  id: string;
  title: string;
  instruction: string;
  purpose: string;
  componentIds: string[];
  testKind: TestKind;
  requiredPowerState: PowerState;
  expectedInputType: 'number' | 'boolean' | 'text';
  allowedUnits: Measurement['unit'][];
  safetyClass: 'de_energized' | 'configuration_review' | 'visual_only';
  status: 'proposed' | 'accepted' | 'in_progress' | 'completed' | 'skipped' | 'rejected';
  order: number;
  createdBy: ActorType;
};

export type ProposalKind = 'test_step' | 'hypothesis_update' | 'wiring_variant' | 'diagnostic_plan';

export type Proposal = {
  id: string;
  kind: ProposalKind;
  title: string;
  reason: string;
  evidenceIds: string[];
  payload: Record<string, unknown>;
  preview: string;
  status: ProposalStatus;
  baseRevision: number;
  createdBy: ActorType;
  createdAt: string;
  decidedAt?: string;
  decisionNote?: string;
};

export type DiagnosticPlan = {
  id: string;
  goal: string;
  stepIds: string[];
  hypothesisIds: string[];
  unresolvedQuestions: string[];
  summary: string;
  updatedAt: string;
};

export type WiringVariant = {
  id: string;
  title: string;
  reason: string;
  operations: Array<Record<string, unknown>>;
  createdAt: string;
};

export type ChangeSet = {
  id: string;
  proposalId?: string;
  kind: ProposalKind;
  entityIds: string[];
  before: unknown;
  status: 'applied' | 'undone';
  actorType: ActorType;
  createdAt: string;
  undoneAt?: string;
};

export type AuditEvent = {
  id: string;
  actorType: ActorType;
  eventType: string;
  summary: string;
  entityId?: string;
  toolName?: string;
  createdAt: string;
};

export type AgentFocus = {
  entityIds: string[];
  reason: string;
  expiresAt: string;
} | null;

export type CaseState = {
  id: string;
  sessionId: string;
  title: string;
  templateKey: 'stepper_motor' | 'arduino_sensor' | 'dc_motor';
  templateVersion: number;
  status: 'open' | 'paused' | 'resolved' | 'archived';
  safetyScope: 'safe_low_voltage';
  revision: number;
  seedVersion: number;
  createdAt: string;
  updatedAt: string;
  components: CaseComponent[];
  connections: CaseConnection[];
  symptoms: Symptom[];
  measurements: Measurement[];
  hypotheses: Hypothesis[];
  testSteps: TestStep[];
  proposals: Proposal[];
  changeSets: ChangeSet[];
  auditEvents: AuditEvent[];
  wiringVariants: WiringVariant[];
  diagnosticPlan: DiagnosticPlan | null;
  agentFocus: AgentFocus;
  missingContext: string[];
};

export type CommandResult = {
  state: CaseState;
  changedIds: string[];
  summary: string;
  proposalId?: string;
  changeSetId?: string;
};
