import { z } from 'zod';

const id = z.string().trim().min(2).max(100);

export const measurementInputSchema = z.object({
  componentId: id,
  testStepId: id.optional(),
  measurementType: z.enum(['resistance', 'continuity', 'configuration', 'observation']),
  pointA: z.string().trim().max(80).optional(),
  pointB: z.string().trim().max(80).optional(),
  value: z.number().min(0).max(1_000_000),
  unit: z.enum(['ohm', 'kohm', 'bool', 'text']),
  powerState: z.enum(['disconnected', 'off', 'not_applicable']),
  source: z.literal('human_reported'),
  method: z.string().trim().max(160).optional(),
  note: z.string().trim().max(300).optional(),
}).strict().superRefine((input, context) => {
  if (input.measurementType === 'resistance' && input.powerState !== 'disconnected') {
    context.addIssue({ code: 'custom', message: 'Resistance measurements require powerState="disconnected".', path: ['powerState'] });
  }
  if (input.measurementType === 'resistance' && !['ohm', 'kohm'].includes(input.unit)) {
    context.addIssue({ code: 'custom', message: 'Resistance measurements require ohm or kohm units.', path: ['unit'] });
  }
  if (input.measurementType === 'continuity' && input.unit !== 'bool') {
    context.addIssue({ code: 'custom', message: 'Continuity entries require bool units.', path: ['unit'] });
  }
});

export const testStepInputSchema = z.object({
  title: z.string().trim().min(3).max(80),
  purpose: z.string().trim().min(3).max(180),
  componentIds: z.array(id).min(1).max(4),
  testKind: z.enum(['de_energized_resistance', 'visual_check', 'configuration_review', 'label_lookup']),
  expectedInputType: z.enum(['number', 'boolean', 'text']),
  allowedUnits: z.array(z.enum(['ohm', 'kohm', 'bool', 'text'])).max(4).optional().default([]),
  evidenceIds: z.array(id).max(8).optional().default([]),
}).strict();

export const hypothesisUpdateSchema = z.object({
  updates: z.array(z.object({
    hypothesisId: id,
    supportDelta: z.number().int().min(-2).max(2),
    status: z.enum(['open', 'deprioritized', 'supported', 'rejected', 'resolved']).optional(),
    supportingEvidenceIds: z.array(id).max(8).optional().default([]),
    contradictingEvidenceIds: z.array(id).max(8).optional().default([]),
    reason: z.string().trim().min(3).max(220),
  }).strict()).min(1).max(5),
}).strict();

export const diagnosticPlanInputSchema = z.object({
  goal: z.string().trim().min(3).max(160),
  stepIds: z.array(id).min(1).max(8),
  hypothesisIds: z.array(id).min(1).max(8),
  unresolvedQuestions: z.array(z.string().trim().min(3).max(160)).max(8),
  summary: z.string().trim().min(3).max(400),
}).strict();

export const wiringVariantInputSchema = z.object({
  title: z.string().trim().min(3).max(80),
  reason: z.string().trim().min(3).max(180),
  operations: z.array(z.object({
    type: z.enum(['add_connection', 'remove_connection', 'relabel_port']),
    fromComponentId: id.optional(),
    fromPortId: id.optional(),
    toComponentId: id.optional(),
    toPortId: id.optional(),
    connectionId: id.optional(),
    componentId: id.optional(),
    portId: id.optional(),
    label: z.string().trim().max(60).optional(),
  }).strict()).min(1).max(8),
  evidenceIds: z.array(id).max(8).optional().default([]),
}).strict();

export const focusInputSchema = z.object({
  entityIds: z.array(id).min(1).max(8),
  reason: z.string().trim().min(3).max(180),
  durationSec: z.number().int().min(5).max(60).optional().default(20),
}).strict();

export const historyFilterSchema = z.object({
  eventType: z.string().trim().max(60).optional(),
  after: z.string().trim().max(100).optional(),
  limit: z.number().int().min(1).max(20).optional().default(10),
}).strict();
