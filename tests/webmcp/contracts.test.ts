import { describe, expect, it, vi } from 'vitest';
import { applyCommand } from '@/src/domain/commands';
import { createSeedCase } from '@/src/domain/templates';
import { buildCaseTools, registerCaseTools } from '@/src/webmcp/registry';
import { TOOL_OUTPUT_BUDGET } from '@/src/webmcp/result';

function harness() {
  let state = createSeedCase('webmcp-test');
  const runToolCommand = vi.fn(async (toolName, command) => {
    const result = applyCommand(state, command, { type: 'agent', id: `tool:${toolName}` }, toolName);
    state = result.state;
    return result;
  });
  const getContext = () => ({ state, runToolCommand });
  return { get state() { return state; }, getContext, runToolCommand };
}

const expectedNames = [
  'get_active_case',
  'get_device_canvas',
  'list_measurements',
  'list_hypotheses',
  'get_case_history',
  'focus_canvas_entities',
  'create_test_step',
  'record_measurement',
  'update_hypotheses',
  'create_wiring_variant',
  'draft_diagnostic_plan',
  'undo_agent_change',
];

describe('WebMCP tool contracts', () => {
  it('registers exactly the documented 12 tools with strict top-level schemas', () => {
    const tools = buildCaseTools(harness().getContext);
    expect(tools.map((tool) => tool.name)).toEqual(expectedNames);
    expect(tools).toHaveLength(12);
    for (const tool of tools) {
      expect(tool.name.length).toBeLessThan(30);
      expect(tool.description.length).toBeLessThan(500);
      expect(tool.inputSchema?.additionalProperties).toBe(false);
    }
  });

  it('keeps all read-tool output within budget without changing state', async () => {
    const runtime = harness();
    const before = structuredClone(runtime.state);
    const tools = buildCaseTools(runtime.getContext).slice(0, 5);
    for (const tool of tools) {
      const output = await tool.execute({}, { signal: new AbortController().signal });
      expect(output.length).toBeLessThanOrEqual(TOOL_OUTPUT_BUDGET);
      expect(JSON.parse(output).ok).toBe(true);
    }
    expect(runtime.state).toEqual(before);
    expect(runtime.runToolCommand).not.toHaveBeenCalled();
  });

  it('rejects unknown properties at execution time', async () => {
    const tool = buildCaseTools(harness().getContext).find((item) => item.name === 'get_active_case')!;
    await expect(tool.execute({ injected: true }, { signal: new AbortController().signal })).rejects.toThrow();
  });

  it('makes focus visibly verifiable and records an agent command', async () => {
    const runtime = harness();
    const tool = buildCaseTools(runtime.getContext).find((item) => item.name === 'focus_canvas_entities')!;
    const output = await tool.execute({ entityIds: ['cmp-motor', 'con-coil-a'], reason: 'Compare both winding paths', durationSec: 20 }, { signal: new AbortController().signal });
    const parsed = JSON.parse(output);
    expect(parsed.verification.visibleRegion).toBe('canvas');
    expect(runtime.state.agentFocus?.entityIds).toEqual(['cmp-motor', 'con-coil-a']);
    expect(runtime.runToolCommand).toHaveBeenCalledOnce();
  });

  it('honors a cancelled execution signal', async () => {
    const controller = new AbortController();
    controller.abort();
    const tool = buildCaseTools(harness().getContext)[0]!;
    await expect(tool.execute({}, { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('registers sequentially and reports failures', async () => {
    const registerTool = vi.fn(async (tool: WebMCPTool) => {
      if (tool.name === 'create_wiring_variant') throw new Error('blocked');
    });
    const modelContext = { registerTool } as unknown as WebMCPModelContext;
    const result = await registerCaseTools(modelContext, new AbortController().signal, harness().getContext);
    expect(result.registered).toBe(11);
    expect(result.failed).toEqual(['create_wiring_variant']);
    expect(registerTool).toHaveBeenCalledTimes(12);
  });
});
