import { NextResponse, type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { DomainError } from '@/src/domain/errors';

export const SESSION_COOKIE = 'benchpilot_session';

export function sessionFromRequest(request: NextRequest) {
  return request.cookies.get(SESSION_COOKIE)?.value ?? crypto.randomUUID();
}

export function withSession<T>(body: T, sessionId: string, status = 200) {
  const response = NextResponse.json(body, { status });
  response.cookies.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}

export function errorResponse(error: unknown, sessionId: string) {
  if (error instanceof DomainError) {
    return withSession({ ok: false, error: { code: error.code, message: error.message, retryable: error.retryable } }, sessionId, error.code === 'UNAUTHORIZED' ? 403 : error.code === 'NOT_FOUND' ? 404 : error.code === 'REVISION_CONFLICT' ? 409 : 400);
  }
  if (error instanceof ZodError) {
    return withSession({ ok: false, error: { code: 'INVALID_INPUT', message: error.issues[0]?.message ?? 'Invalid input.', retryable: false } }, sessionId, 400);
  }
  return withSession({ ok: false, error: { code: 'INTERNAL_ERROR', message: 'BenchPilot could not complete the action. Retry safely.', retryable: true } }, sessionId, 500);
}
