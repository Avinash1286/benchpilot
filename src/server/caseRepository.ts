import { env } from 'cloudflare:workers';
import { DomainError } from '@/src/domain/errors';
import { createSeedCase, DEMO_CASE_ID } from '@/src/domain/templates';
import type { CaseState } from '@/src/domain/types';

let schemaReady: Promise<void> | null = null;

async function ensureSchema() {
  if (!env.DB) throw new DomainError('INTERNAL_ERROR', 'Persistent storage is unavailable.', true);
  if (!schemaReady) {
    schemaReady = (async () => {
      await env.DB.batch([
        env.DB.prepare(`CREATE TABLE IF NOT EXISTS case_snapshots (
          session_id TEXT NOT NULL,
          case_id TEXT NOT NULL,
          revision INTEGER NOT NULL,
          seed_version INTEGER NOT NULL,
          state_json TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          PRIMARY KEY (session_id, case_id)
        )`),
        env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_case_snapshots_updated_at ON case_snapshots(updated_at)'),
        env.DB.prepare(`CREATE TABLE IF NOT EXISTS tool_calls (
          id TEXT PRIMARY KEY NOT NULL,
          session_id TEXT NOT NULL,
          tool_name TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL
        )`),
        env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_tool_calls_session_time ON tool_calls(session_id, created_at_ms)'),
      ]);
      await env.DB.prepare('PRAGMA optimize').run();
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

export async function getOrCreateDemoCase(sessionId: string): Promise<CaseState> {
  await ensureSchema();
  const existing = await env.DB.prepare(
    'SELECT state_json FROM case_snapshots WHERE session_id = ? AND case_id = ? LIMIT 1',
  ).bind(sessionId, DEMO_CASE_ID).first<{ state_json: string }>();
  if (existing) return JSON.parse(existing.state_json) as CaseState;

  const state = createSeedCase(sessionId);
  await env.DB.prepare(
    `INSERT OR IGNORE INTO case_snapshots
      (session_id, case_id, revision, seed_version, state_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).bind(sessionId, state.id, state.revision, state.seedVersion, JSON.stringify(state), state.createdAt, state.updatedAt).run();

  const inserted = await env.DB.prepare(
    'SELECT state_json FROM case_snapshots WHERE session_id = ? AND case_id = ? LIMIT 1',
  ).bind(sessionId, DEMO_CASE_ID).first<{ state_json: string }>();
  return inserted ? JSON.parse(inserted.state_json) as CaseState : state;
}

export async function saveDemoCase(sessionId: string, expectedRevision: number, state: CaseState): Promise<void> {
  await ensureSchema();
  if (state.sessionId !== sessionId || state.id !== DEMO_CASE_ID) {
    throw new DomainError('UNAUTHORIZED', 'The case does not belong to this guest session.');
  }
  const result = await env.DB.prepare(
    `UPDATE case_snapshots
      SET revision = ?, seed_version = ?, state_json = ?, updated_at = ?
      WHERE session_id = ? AND case_id = ? AND revision = ?`,
  ).bind(state.revision, state.seedVersion, JSON.stringify(state), state.updatedAt, sessionId, state.id, expectedRevision).run();
  if ((result.meta.changes ?? 0) !== 1) {
    throw new DomainError('REVISION_CONFLICT', 'The case changed before this action completed. Refresh and retry.', true);
  }
}

export async function enforceToolRateLimit(sessionId: string, toolName: string, limit: number): Promise<void> {
  await ensureSchema();
  const cutoff = Date.now() - 60_000;
  const row = await env.DB.prepare(
    'SELECT COUNT(*) AS count FROM tool_calls WHERE session_id = ? AND created_at_ms >= ?',
  ).bind(sessionId, cutoff).first<{ count: number }>();
  if ((row?.count ?? 0) >= limit) throw new DomainError('RATE_LIMITED', 'Too many tool calls. Wait a moment and retry.', true);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO tool_calls (id, session_id, tool_name, created_at_ms) VALUES (?, ?, ?, ?)').bind(crypto.randomUUID(), sessionId, toolName, Date.now()),
    env.DB.prepare('DELETE FROM tool_calls WHERE created_at_ms < ?').bind(Date.now() - 3_600_000),
  ]);
}
