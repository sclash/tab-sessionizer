import type { Session, GroupColor } from '../shared/types.js';
import { KEYS, SCHEMA_VERSION } from '../shared/storage-keys.js';
import { writeSession } from './session-store.js';

function pickColorForMigration(sessionId: string): GroupColor {
  const colors: readonly GroupColor[] = ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];
  let h = 0;
  for (const c of sessionId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return colors[h % colors.length]!;
}

type LegacySession = Omit<Session, 'color'> & { color?: GroupColor };

export async function run(): Promise<void> {
  // Acquire lock to prevent concurrent runs (onInstalled + onStartup race)
  const lockData = await chrome.storage.local.get(KEYS.MIGRATION_IN_PROGRESS);
  if (lockData[KEYS.MIGRATION_IN_PROGRESS] === true) {
    return; // Another run is in progress
  }
  await chrome.storage.local.set({ [KEYS.MIGRATION_IN_PROGRESS]: true });

  try {
    // Check if already migrated
    const versionData = await chrome.storage.sync.get(KEYS.SCHEMA_VERSION);
    const currentVersion = versionData[KEYS.SCHEMA_VERSION];
    if (currentVersion === SCHEMA_VERSION) return;

    // Check for legacy data
    const legacyData = await chrome.storage.sync.get(KEYS.SESSIONS_LEGACY);
    const legacySessions = legacyData[KEYS.SESSIONS_LEGACY] as LegacySession[] | undefined;

    if (!legacySessions || legacySessions.length === 0) {
      // Fresh install — just set schema version
      await chrome.storage.sync.set({ [KEYS.SCHEMA_VERSION]: SCHEMA_VERSION });
      return;
    }

    // 1. Write backup to local storage (won't eat sync quota)
    await chrome.storage.local.set({
      sessions_backup_v1: legacySessions,
      backup_at: Date.now(),
    });

    // 2. Assign color to any session that lacks one
    const sessionsToMigrate: Session[] = legacySessions.map(s => ({
      ...s,
      color: s.color ?? pickColorForMigration(s.id),
    }));

    // 3. Write each session under its own key
    for (const session of sessionsToMigrate) {
      const result = await writeSession(session);
      if (!result.ok) {
        // Leave legacy key intact — next startup will retry
        console.error(`Migration: failed to write session ${session.id}:`, result.error);
        return;
      }
    }

    // 4. Verify at least one session was written
    const firstSession = sessionsToMigrate[0];
    if (firstSession !== undefined) {
      const verifyData = await chrome.storage.sync.get(KEYS.sessionKey(firstSession.id));
      if (verifyData[KEYS.sessionKey(firstSession.id)] === undefined) {
        console.error('Migration: verification failed — aborting');
        return;
      }
    }

    // 5. Remove legacy key and mark complete
    await chrome.storage.sync.remove(KEYS.SESSIONS_LEGACY);
    await chrome.storage.sync.set({ [KEYS.SCHEMA_VERSION]: SCHEMA_VERSION });
  } finally {
    await chrome.storage.local.remove(KEYS.MIGRATION_IN_PROGRESS);
  }
}
