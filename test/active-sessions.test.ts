import { describe, it, expect, beforeEach } from 'vitest';
import { installChromeMock, type ChromeMock } from './mock-chrome.js';
import {
  getActiveSessionEntry,
  purgeSyncedActiveSessions,
  setActiveSessionEntry,
} from '../src/background/active-sessions.js';
import { KEYS } from '../src/shared/storage-keys.js';

let chromeMock: ChromeMock;

beforeEach(() => {
  chromeMock = installChromeMock();
});

describe('active session storage', () => {
  it('uses storage.local, not storage.sync', async () => {
    await setActiveSessionEntry(7, { sessionId: 's1' });

    const local = await chrome.storage.local.get(KEYS.ACTIVE_SESSIONS);
    const sync = await chrome.storage.sync.get(KEYS.ACTIVE_SESSIONS);

    expect(local[KEYS.ACTIVE_SESSIONS]).toEqual({ 7: [{ sessionId: 's1' }] });
    expect(sync[KEYS.ACTIVE_SESSIONS]).toBeUndefined();
  });

  it('round-trips an entry through the local area', async () => {
    await setActiveSessionEntry(7, { sessionId: 's1', groupId: 42 });
    expect(await getActiveSessionEntry(7)).toEqual({ sessionId: 's1', groupId: 42 });
  });

  it('purges any legacy synced copy', async () => {
    await chrome.storage.sync.set({
      [KEYS.ACTIVE_SESSIONS]: { 7: [{ sessionId: 'legacy' }] },
    });

    await purgeSyncedActiveSessions();

    const sync = await chrome.storage.sync.get(KEYS.ACTIVE_SESSIONS);
    expect(sync[KEYS.ACTIVE_SESSIONS]).toBeUndefined();
  });
});
