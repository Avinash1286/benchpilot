import type { NextRequest } from 'next/server';
import { applyCommand, type DomainCommand } from '@/src/domain/commands';
import { getOrCreateDemoCase, saveDemoCase } from '@/src/server/caseRepository';
import { errorResponse, sessionFromRequest, withSession } from '@/src/server/http';

export async function GET(request: NextRequest) {
  const sessionId = sessionFromRequest(request);
  try {
    const state = await getOrCreateDemoCase(sessionId);
    return withSession({ ok: true, state }, sessionId);
  } catch (error) {
    return errorResponse(error, sessionId);
  }
}

export async function POST(request: NextRequest) {
  const sessionId = sessionFromRequest(request);
  try {
    const body = await request.json() as { expectedRevision: number; command: DomainCommand };
    if (!Number.isInteger(body.expectedRevision)) throw new Error('Missing revision');
    const state = await getOrCreateDemoCase(sessionId);
    if (state.revision !== body.expectedRevision) {
      return withSession({ ok: false, error: { code: 'REVISION_CONFLICT', message: 'The case changed. Refresh and retry.', retryable: true }, state }, sessionId, 409);
    }
    const result = applyCommand(state, body.command, { type: 'human', id: sessionId });
    await saveDemoCase(sessionId, body.expectedRevision, result.state);
    return withSession({ ok: true, ...result }, sessionId);
  } catch (error) {
    return errorResponse(error, sessionId);
  }
}
