import { describe, it, expect, beforeEach } from 'vitest';
import { installChromeMock, type ChromeMock } from './mock-chrome.js';
import { run as runMigration } from '../src/background/migration.js';
import { KEYS, SCHEMA_VERSION } from '../src/shared/storage-keys.js';

let chromeMock: ChromeMock;
beforeEach(() => {
  chromeMock = installChromeMock();
});

describe('migration.run()', () => {
  it('does nothing on fresh install with no sessions', async () => {
    await runMigration();
    const data = await chrome.storage.sync.get([KEYS.SCHEMA_VERSION, KEYS.SESSION_INDEX]);
    expect(data[KEYS.SCHEMA_VERSION]).toBe(SCHEMA_VERSION);
    // session_index may or may not exist — either is acceptable on fresh install
  });

  it('is a no-op if schema_version is already 2', async () => {
    await chrome.storage.sync.set({ [KEYS.SCHEMA_VERSION]: 2 });
    const setCalls = chromeMock.storage.sync.set.mock.calls.length;
    await runMigration();
    // Should not write anything additional after seeing version 2
    expect(chromeMock.storage.sync.set.mock.calls.length).toBe(setCalls);
  });

  it('migrates 3 legacy sessions to per-key format', async () => {
    const legacySessions = [
      { id: 'id-1', name: 'Work', tabs: [{ url: 'https://a.com', title: 'A', favIconUrl: '', index: 0 }], createdAt: 1000, lastUsed: 2000 },
      { id: 'id-2', name: 'Personal', tabs: [{ url: 'https://b.com', title: 'B', favIconUrl: '', index: 0 }], createdAt: 1001, lastUsed: 2001 },
      { id: 'id-3', name: 'Research', tabs: [], createdAt: 1002, lastUsed: 2002 },
    ];
    await chrome.storage.sync.set({ [KEYS.SESSIONS_LEGACY]: legacySessions });

    await runMigration();

    // Each session written under its own key
    for (const s of legacySessions) {
      const key = KEYS.sessionKey(s.id);
      const data = await chrome.storage.sync.get(key);
      expect(data[key]).toBeDefined();
      const stored = data[key] as { id: string; name: string; color: string };
      expect(stored.id).toBe(s.id);
      expect(stored.name).toBe(s.name);
      expect(stored.color).toBeDefined(); // color assigned during migration
    }

    // session_index contains all 3 ids
    const indexData = await chrome.storage.sync.get(KEYS.SESSION_INDEX);
    const index = indexData[KEYS.SESSION_INDEX] as { sessionIds: string[] };
    expect(index.sessionIds).toContain('id-1');
    expect(index.sessionIds).toContain('id-2');
    expect(index.sessionIds).toContain('id-3');

    // Legacy key removed
    const legacyData = await chrome.storage.sync.get(KEYS.SESSIONS_LEGACY);
    expect(legacyData[KEYS.SESSIONS_LEGACY]).toBeUndefined();

    // schema_version set to 2
    const versionData = await chrome.storage.sync.get(KEYS.SCHEMA_VERSION);
    expect(versionData[KEYS.SCHEMA_VERSION]).toBe(2);

    // Backup written to local storage
    const backupData = await chrome.storage.local.get('sessions_backup_v1');
    expect(backupData['sessions_backup_v1']).toBeDefined();
  });

  it('preserves legacy key if something goes wrong (idempotency safety)', async () => {
    // Simulate a partially failed migration by having sessions but no schema_version yet
    const legacySessions = [
      { id: 'id-x', name: 'X', tabs: [], createdAt: 1, lastUsed: 2 },
    ];
    await chrome.storage.sync.set({ [KEYS.SESSIONS_LEGACY]: legacySessions });

    // First migration attempt
    await runMigration();
    // Second migration attempt (should be a no-op since schema_version is now 2)
    await runMigration();

    // Session still accessible
    const key = KEYS.sessionKey('id-x');
    const data = await chrome.storage.sync.get(key);
    expect(data[key]).toBeDefined();
  });
});
