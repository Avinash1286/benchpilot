import type { NextRequest } from 'next/server';
import { applyCommand, type DomainCommand } from '@/src/domain/commands';
import { enforceToolRateLimit, getOrCreateDemoCase, saveDemoCase } from '@/src/server/caseRepository';
import { errorResponse, sessionFromRequest, withSession } from '@/src/server/http';

export async function POST(request: NextRequest) {
  const sessionId = sessionFromRequest(request);
  try {
    const body = await request.json() as { expectedRevision: number; command: DomainCommand; toolName: string };
    if (!Number.isInteger(body.expectedRevision) || typeof body.toolName !== 'string') throw new Error('Invalid tool request');
    const state = await getOrCreateDemoCase(sessionId);
    if (state.revision !== body.expectedRevision) {
      return withSession({ ok: false, error: { code: 'REVISION_CONFLICT', message: 'The case changed. Read the active case and retry.', retryable: true }, state }, sessionId, 409);
    }
    const limit = body.command.type === 'record_measurement' || body.command.type === 'undo_agent_change' ? 10 : body.command.type === 'focus_entities' ? 20 : 60;
    await enforceToolRateLimit(sessionId, body.toolName, limit);
    const result = applyCommand(state, body.command, { type: 'agent', id: `tool:${body.toolName}` }, body.toolName);
    await saveDemoCase(sessionId, body.expectedRevision, result.state);
    return withSession({ ok: true, ...result }, sessionId);
  } catch (error) {
    return errorResponse(error, sessionId);
  }
}
