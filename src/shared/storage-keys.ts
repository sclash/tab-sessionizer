export const SCHEMA_VERSION = 2;

export const KEYS = {
  SCHEMA_VERSION: 'schema_version',
  SESSION_INDEX: 'session_index',
  ACTIVE_SESSIONS: 'activeSessions',
  SESSIONS_LEGACY: 'sessions',       // v1 format — migration only
  MIGRATION_IN_PROGRESS: 'migration_in_progress',
  sessionKey: (id: string): string => `session:${id}`,
  sessionChunkKey: (id: string, i: number): string => `session:${id}:tabs:${i}`,
} as const;

export interface SessionIndex {
  sessionIds: string[];
  schemaVersion: number;
}
