import { z } from 'zod';
import {
  getActiveCaseSummary,
  getCanvasSnapshot,
  getDiagnosticHistory,
  listHypotheses,
  listMeasurements,
} from '@/src/domain/queries';
import {
  diagnosticPlanInputSchema,
  focusInputSchema,
  historyFilterSchema,
  hypothesisUpdateSchema,
  measurementInputSchema,
  testStepInputSchema,
  wiringVariantInputSchema,
} from '@/src/domain/validation';
import { aborted, toolResult } from './result';
import type { ToolContext } from './types';

const emptySchema: WebMCPJsonSchema = {
  type: 'object',
  properties: {},
  additionalProperties: false,
};

function schema(
  properties: Record<string, unknown>,
  required: string[] = [],
): WebMCPJsonSchema {
  return { type: 'object', properties, required, additionalProperties: false };
}

function clean<T>(parser: z.ZodType<T>, input: Record<string, unknown>): T {
  return parser.parse(input);
}

function readEnvelope(context: ToolContext, summary: string, data: unknown) {
  return toolResult({
    ok: true,
    caseId: context.state.id,
    revision: context.state.revision,
    summary,
    data,
  });
}

async function writeEnvelope(
  toolName: string,
  context: ToolContext,
  command: Parameters<ToolContext['runToolCommand']>[1],
  signal: AbortSignal,
  region: 'canvas' | 'evidence' | 'reasoning' | 'history',
) {
  aborted(signal);
  const result = await context.runToolCommand(toolName, command, signal);
  aborted(signal);
  return toolResult({
    ok: true,
    caseId: result.state.id,
    revision: result.state.revision,
    summary: result.summary,
    changedIds: result.changedIds,
    proposalId: result.proposalId,
    changeSetId: result.changeSetId,
    verification: { visibleRegion: region, expectedState: result.summary },
  });
}

export function buildCaseTools(getContext: () => ToolContext): WebMCPTool[] {
  return [
    {
      name: 'get_active_case',
      title: 'Get active BenchPilot case',
      description:
        'Read the active diagnostic case, safety scope, symptoms, revision, counts, and missing context. Makes no changes.',
      inputSchema: emptySchema,
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        aborted(signal);
        clean(z.object({}).strict(), input);
        const context = getContext();
        return readEnvelope(
          context,
          'Active case summary.',
          getActiveCaseSummary(context.state),
        );
      },
    },
    {
      name: 'get_device_canvas',
      title: 'Read device topology',
      description:
        'Read compact components, ports, connections, focused entities, and safe test-point IDs from the visible device canvas.',
      inputSchema: schema({
        includeProperties: {
          type: 'boolean',
          description: 'Include safe component properties.',
        },
      }),
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        aborted(signal);
        const parsed = clean(
          z
            .object({
              includeProperties: z.boolean().optional().default(false),
            })
            .strict(),
          input,
        );
        const context = getContext();
        return readEnvelope(
          context,
          'Current device topology.',
          getCanvasSnapshot(context.state, parsed.includeProperties),
        );
      },
    },
    {
      name: 'list_measurements',
      title: 'List case measurements',
      description:
        'Read human-supplied structured measurements and their conditions. Filter by component, type, status, and limit.',
      inputSchema: schema({
        componentId: { type: 'string' },
        measurementType: {
          type: 'string',
          enum: ['resistance', 'continuity', 'configuration', 'observation'],
        },
        status: {
          type: 'string',
          enum: ['current', 'corrected', 'invalidated'],
        },
        limit: { type: 'integer', minimum: 1, maximum: 20 },
      }),
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        aborted(signal);
        const parsed = clean(
          z
            .object({
              componentId: z.string().optional(),
              measurementType: z
                .enum([
                  'resistance',
                  'continuity',
                  'configuration',
                  'observation',
                ])
                .optional(),
              status: z
                .enum(['current', 'corrected', 'invalidated'])
                .optional()
                .default('current'),
              limit: z.number().int().min(1).max(20).optional().default(10),
            })
            .strict(),
          input,
        );
        const context = getContext();
        return readEnvelope(
          context,
          'Structured measurements for the active case.',
          listMeasurements(context.state, parsed),
        );
      },
    },
    {
      name: 'list_hypotheses',
      title: 'List diagnostic hypotheses',
      description:
        'Read ranked hypotheses, evidence relationships, missing evidence, status, and caution text from the active case.',
      inputSchema: schema({
        status: {
          type: 'string',
          enum: ['open', 'deprioritized', 'supported', 'rejected', 'resolved'],
        },
        limit: { type: 'integer', minimum: 1, maximum: 15 },
      }),
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        aborted(signal);
        const parsed = clean(
          z
            .object({
              status: z
                .enum([
                  'open',
                  'deprioritized',
                  'supported',
                  'rejected',
                  'resolved',
                ])
                .optional(),
              limit: z.number().int().min(1).max(15).optional().default(15),
            })
            .strict(),
          input,
        );
        const context = getContext();
        return readEnvelope(
          context,
          'Current evidence-linked hypotheses.',
          listHypotheses(context.state, parsed),
        );
      },
    },
    {
      name: 'get_case_history',
      title: 'Read diagnostic history',
      description:
        'Read recent human, agent, system, measurement, proposal, and safety activity so repeated work can be avoided.',
      inputSchema: schema({
        eventType: { type: 'string', maxLength: 60 },
        after: {
          type: 'string',
          description: 'Opaque cursor from a prior result.',
        },
        limit: { type: 'integer', minimum: 1, maximum: 20 },
      }),
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        aborted(signal);
        const parsed = clean(historyFilterSchema, input);
        const context = getContext();
        return readEnvelope(
          context,
          'Recent diagnostic activity.',
          getDiagnosticHistory(context.state, parsed),
        );
      },
    },
    {
      name: 'focus_canvas_entities',
      title: 'Focus visible canvas entities',
      description:
        'Visibly focus 1–8 existing components or connections, fit them in view, show a reason banner, and record agent activity.',
      inputSchema: schema(
        {
          entityIds: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1,
            maxItems: 8,
          },
          reason: { type: 'string', minLength: 3, maxLength: 180 },
          durationSec: { type: 'integer', minimum: 5, maximum: 60 },
        },
        ['entityIds', 'reason'],
      ),
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        const parsed = clean(focusInputSchema, input);
        return writeEnvelope(
          'focus_canvas_entities',
          getContext(),
          { type: 'focus_entities', payload: parsed },
          signal,
          'canvas',
        );
      },
    },
    {
      name: 'create_test_step',
      title: 'Propose a safe test step',
      description:
        'Create one reviewable safe test step from an approved de-energized, visual, configuration, or label template. Does not accept free-form procedures.',
      inputSchema: schema(
        {
          title: { type: 'string', minLength: 3, maxLength: 80 },
          purpose: { type: 'string', minLength: 3, maxLength: 180 },
          componentIds: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1,
            maxItems: 4,
          },
          testKind: {
            type: 'string',
            enum: [
              'de_energized_resistance',
              'visual_check',
              'configuration_review',
              'label_lookup',
            ],
          },
          expectedInputType: {
            type: 'string',
            enum: ['number', 'boolean', 'text'],
          },
          allowedUnits: {
            type: 'array',
            items: { type: 'string', enum: ['ohm', 'kohm', 'bool', 'text'] },
            maxItems: 4,
          },
          evidenceIds: {
            type: 'array',
            items: { type: 'string' },
            maxItems: 8,
          },
        },
        ['title', 'purpose', 'componentIds', 'testKind', 'expectedInputType'],
      ),
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        const parsed = clean(testStepInputSchema, input);
        return writeEnvelope(
          'create_test_step',
          getContext(),
          { type: 'create_test_step', payload: parsed },
          signal,
          'reasoning',
        );
      },
    },
    {
      name: 'record_measurement',
      title: 'Record human-supplied measurement',
      description:
        'Record a measurement explicitly supplied by the human. Resistance requires disconnected power. Reject inferred values and unsupported type/unit pairs.',
      inputSchema: schema(
        {
          componentId: { type: 'string' },
          testStepId: { type: 'string' },
          measurementType: {
            type: 'string',
            enum: ['resistance', 'continuity', 'configuration', 'observation'],
          },
          pointA: { type: 'string', maxLength: 80 },
          pointB: { type: 'string', maxLength: 80 },
          value: { type: 'number' },
          unit: { type: 'string', enum: ['ohm', 'kohm', 'bool', 'text'] },
          powerState: {
            type: 'string',
            enum: ['disconnected', 'off', 'not_applicable'],
          },
          source: { type: 'string', enum: ['human_reported'] },
          method: { type: 'string', maxLength: 160 },
          note: { type: 'string', maxLength: 300 },
        },
        [
          'componentId',
          'measurementType',
          'value',
          'unit',
          'powerState',
          'source',
        ],
      ),
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        const parsed = clean(measurementInputSchema, input);
        return writeEnvelope(
          'record_measurement',
          getContext(),
          { type: 'record_measurement', payload: parsed },
          signal,
          'evidence',
        );
      },
    },
    {
      name: 'update_hypotheses',
      title: 'Propose evidence-linked hypothesis updates',
      description:
        'Create a grouped before/after proposal for 1–5 hypotheses using only evidence IDs already present in the active case.',
      inputSchema: schema(
        {
          updates: {
            type: 'array',
            minItems: 1,
            maxItems: 5,
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['hypothesisId', 'supportDelta', 'reason'],
              properties: {
                hypothesisId: { type: 'string' },
                supportDelta: { type: 'integer', minimum: -2, maximum: 2 },
                status: {
                  type: 'string',
                  enum: [
                    'open',
                    'deprioritized',
                    'supported',
                    'rejected',
                    'resolved',
                  ],
                },
                supportingEvidenceIds: {
                  type: 'array',
                  items: { type: 'string' },
                  maxItems: 8,
                },
                contradictingEvidenceIds: {
                  type: 'array',
                  items: { type: 'string' },
                  maxItems: 8,
                },
                reason: { type: 'string', minLength: 3, maxLength: 220 },
              },
            },
          },
        },
        ['updates'],
      ),
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        const parsed = clean(hypothesisUpdateSchema, input);
        return writeEnvelope(
          'update_hypotheses',
          getContext(),
          { type: 'update_hypotheses', payload: parsed },
          signal,
          'reasoning',
        );
      },
    },
    {
      name: 'create_wiring_variant',
      title: 'Propose a wiring comparison',
      description:
        'Create a reviewable visual wiring variant from allowlisted operations. It never silently replaces canonical wiring.',
      inputSchema: schema(
        {
          title: { type: 'string', minLength: 3, maxLength: 80 },
          reason: { type: 'string', minLength: 3, maxLength: 180 },
          operations: {
            type: 'array',
            minItems: 1,
            maxItems: 8,
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['type'],
              properties: {
                type: {
                  type: 'string',
                  enum: ['add_connection', 'remove_connection', 'relabel_port'],
                },
                fromComponentId: { type: 'string' },
                fromPortId: { type: 'string' },
                toComponentId: { type: 'string' },
                toPortId: { type: 'string' },
                connectionId: { type: 'string' },
                componentId: { type: 'string' },
                portId: { type: 'string' },
                label: { type: 'string', maxLength: 60 },
              },
            },
          },
          evidenceIds: {
            type: 'array',
            items: { type: 'string' },
            maxItems: 8,
          },
        },
        ['title', 'reason', 'operations'],
      ),
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        const parsed = clean(wiringVariantInputSchema, input);
        return writeEnvelope(
          'create_wiring_variant',
          getContext(),
          { type: 'create_wiring_variant', payload: parsed },
          signal,
          'canvas',
        );
      },
    },
    {
      name: 'draft_diagnostic_plan',
      title: 'Propose a cautious diagnostic plan',
      description:
        'Propose an ordered plan using existing safe test steps and hypotheses. It cannot add free-form procedures and requires human review.',
      inputSchema: schema(
        {
          goal: { type: 'string', minLength: 3, maxLength: 160 },
          stepIds: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1,
            maxItems: 8,
          },
          hypothesisIds: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1,
            maxItems: 8,
          },
          unresolvedQuestions: {
            type: 'array',
            items: { type: 'string', minLength: 3, maxLength: 160 },
            maxItems: 8,
          },
          summary: { type: 'string', minLength: 3, maxLength: 400 },
        },
        ['goal', 'stepIds', 'hypothesisIds', 'unresolvedQuestions', 'summary'],
      ),
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        const parsed = clean(diagnosticPlanInputSchema, input);
        return writeEnvelope(
          'draft_diagnostic_plan',
          getContext(),
          { type: 'draft_diagnostic_plan', payload: parsed },
          signal,
          'reasoning',
        );
      },
    },
    {
      name: 'undo_agent_change',
      title: 'Undo an accepted agent change',
      description:
        'Undo the latest eligible accepted agent change or a specified change set. Human measurements are never deleted.',
      inputSchema: schema({
        changeSetId: { type: 'string' },
        reason: { type: 'string', maxLength: 180 },
      }),
      annotations: { readOnlyHint: false, untrustedContentHint: true },
      execute: async (input, { signal = new AbortController().signal } = {}) => {
        const parsed = clean(
          z
            .object({
              changeSetId: z.string().optional(),
              reason: z.string().max(180).optional(),
            })
            .strict(),
          input,
        );
        return writeEnvelope(
          'undo_agent_change',
          getContext(),
          { type: 'undo_agent_change', payload: parsed },
          signal,
          'history',
        );
      },
    },
  ];
}

export async function registerCaseTools(
  modelContext: WebMCPModelContext,
  signal: AbortSignal,
  getContext: () => ToolContext,
) {
  const tools = buildCaseTools(getContext);
  const failed: string[] = [];
  let registered = 0;
  for (const tool of tools) {
    if (signal.aborted) break;
    try {
      await modelContext.registerTool(tool, { signal });
      registered += 1;
    } catch {
      failed.push(tool.name);
    }
  }
  return { registered, failed, total: tools.length };
}
