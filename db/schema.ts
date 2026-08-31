import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const caseSnapshots = sqliteTable(
  'case_snapshots',
  {
    sessionId: text('session_id').notNull(),
    caseId: text('case_id').notNull(),
    revision: integer('revision').notNull(),
    seedVersion: integer('seed_version').notNull(),
    stateJson: text('state_json').notNull(),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.sessionId, table.caseId] }),
    index('idx_case_snapshots_updated_at').on(table.updatedAt),
  ],
);

export const toolCalls = sqliteTable(
  'tool_calls',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id').notNull(),
    toolName: text('tool_name').notNull(),
    createdAtMs: integer('created_at_ms').notNull(),
  },
  (table) => [index('idx_tool_calls_session_time').on(table.sessionId, table.createdAtMs)],
);
