import { describe, it, expect, beforeEach, vi } from 'vitest';
import { installChromeMock, type ChromeMock } from './mock-chrome.js';

// Will import from implementation once created:
import {
  writeSession,
  readSession,
  listSessions,
  deleteSession,
  addTabIfNew,
} from '../src/background/session-store.js';

import { KEYS } from '../src/shared/storage-keys.js';

function makeSession(overrides: Partial<import('../src/shared/types.js').Session> = {}): import('../src/shared/types.js').Session {
  return {
    id: 'test-id-1',
    name: 'Test Session',
    tabs: [
      { url: 'https://example.com', title: 'Example', favIconUrl: '', index: 0 },
    ],
    createdAt: 1000,
    lastUsed: 2000,
    color: 'blue',
    ...overrides,
  };
}

let chromeMock: ChromeMock;
beforeEach(() => {
  chromeMock = installChromeMock();
  vi.clearAllMocks();
});

describe('writeSession / readSession', () => {
  it('round-trips a session under 8KB', async () => {
    const session = makeSession();
    await writeSession(session);
    const result = await readSession(session.id);
    expect(result).toEqual(session);
  });

  it('returns null for a non-existent session id', async () => {
    const result = await readSession('does-not-exist');
    expect(result).toBeNull();
  });

  it('updates the session_index when writing a new session', async () => {
    const session = makeSession();
    await writeSession(session);
    const indexData = await chrome.storage.sync.get(KEYS.SESSION_INDEX);
    const index = indexData[KEYS.SESSION_INDEX] as { sessionIds: string[] };
    expect(index.sessionIds).toContain(session.id);
  });

  it('does not duplicate ids in session_index on re-write', async () => {
    const session = makeSession();
    await writeSession(session);
    await writeSession({ ...session, name: 'Updated' });
    const indexData = await chrome.storage.sync.get(KEYS.SESSION_INDEX);
    const index = indexData[KEYS.SESSION_INDEX] as { sessionIds: string[] };
    expect(index.sessionIds.filter(id => id === session.id)).toHaveLength(1);
  });
});

describe('listSessions', () => {
  it('returns sessions in session_index order', async () => {
    const s1 = makeSession({ id: 'id-1', name: 'A', lastUsed: 100 });
    const s2 = makeSession({ id: 'id-2', name: 'B', lastUsed: 200 });
    // Write s2 first, then s1 — index preserves insertion order
    await writeSession(s2);
    await writeSession(s1);
    const sessions = await listSessions();
    expect(sessions.map(s => s.id)).toEqual(['id-2', 'id-1']);
  });

  it('returns empty array when no sessions exist', async () => {
    const sessions = await listSessions();
    expect(sessions).toEqual([]);
  });

  it('finds synced sessions even if session_index is stale or missing', async () => {
    await writeSession(makeSession({ id: 'synced-id', name: 'Synced' }));
    // Simulate a last-write-wins sync conflict that wiped the index.
    await chrome.storage.sync.remove(KEYS.SESSION_INDEX);

    const sessions = await listSessions();
    expect(sessions.map(s => s.id)).toContain('synced-id');
  });
});

describe('deleteSession', () => {
  it('removes the session key and updates the index', async () => {
    const session = makeSession();
    await writeSession(session);
    await deleteSession(session.id);
    expect(await readSession(session.id)).toBeNull();
    const indexData = await chrome.storage.sync.get(KEYS.SESSION_INDEX);
    const index = indexData[KEYS.SESSION_INDEX] as { sessionIds: string[] };
    expect(index.sessionIds).not.toContain(session.id);
  });
});

describe('chunking', () => {
  it('session with many tabs gets split into chunks', async () => {
    // Create a session whose JSON exceeds 8192 bytes
    const manyTabs = Array.from({ length: 150 }, (_, i) => ({
      url: `https://example.com/page/${i}/with-a-very-long-path-segment`,
      title: `Page ${i} with a somewhat lengthy title for realism`,
      favIconUrl: 'https://example.com/favicon.ico',
      index: i,
    }));
    const bigSession = makeSession({ id: 'big-id', tabs: manyTabs });
    const result = await writeSession(bigSession);
    expect(result.ok).toBe(true);
    // Verify at least one chunk key exists
    const chunkKey = KEYS.sessionChunkKey('big-id', 0);
    const chunkData = await chrome.storage.sync.get(chunkKey);
    expect(chunkData[chunkKey]).toBeDefined();
    // Verify round-trip
    const readBack = await readSession('big-id');
    expect(readBack?.tabs).toHaveLength(150);
    expect(readBack?.tabs[0]?.url).toBe(manyTabs[0]?.url);
  });

  it('keeps every stored item under the 8KB per-item quota', async () => {
    const tabs = Array.from({ length: 120 }, (_, i) => ({
      url: `https://example.com/${i}/${'p'.repeat(150)}`,
      title: 'Title '.repeat(20),
      favIconUrl: 'https://example.com/favicon.ico',
      index: i,
    }));
    const result = await writeSession(makeSession({ id: 'byte-chunks', tabs }));
    expect(result.ok).toBe(true);

    for (const [key, value] of chromeMock.storage.sync._store) {
      if (!key.startsWith('session:byte-chunks')) continue;
      const bytes = new TextEncoder().encode(JSON.stringify(value)).length;
      expect(bytes).toBeLessThanOrEqual(8192);
    }

    const readBack = await readSession('byte-chunks');
    expect(readBack?.tabs).toHaveLength(120);
  });

  it('succeeds when a tab carries a huge inline favicon (Firefox)', async () => {
    const tab = {
      url: 'https://example.com/',
      title: 'Example',
      favIconUrl: `data:image/png;base64,${'A'.repeat(20000)}`,
      index: 0,
    };
    const result = await writeSession(makeSession({ id: 'big-fav', tabs: [tab] }));
    expect(result.ok).toBe(true);
    const readBack = await readSession('big-fav');
    expect(readBack?.tabs).toHaveLength(1);
    expect(readBack?.tabs[0]?.favIconUrl).toBe('');
  });
});

describe('addTabIfNew', () => {
  it('adds a tab that is not already in the session', async () => {
    const session = makeSession();
    await writeSession(session);
    const newTab = { url: 'https://new.com', title: 'New', favIconUrl: '', index: 1 };
    await addTabIfNew(session.id, newTab);
    const updated = await readSession(session.id);
    expect(updated?.tabs.some(t => t.url === 'https://new.com')).toBe(true);
  });

  it('does not duplicate a tab with the same URL', async () => {
    const session = makeSession();
    await writeSession(session);
    const dupTab = { url: 'https://example.com', title: 'Example 2', favIconUrl: '', index: 1 };
    await addTabIfNew(session.id, dupTab);
    const updated = await readSession(session.id);
    const count = updated?.tabs.filter(t => t.url === 'https://example.com').length ?? 0;
    expect(count).toBe(1);
  });

  it('returns ok: false for a non-existent session', async () => {
    const result = await addTabIfNew('no-session', { url: 'https://x.com', title: '', favIconUrl: '', index: 0 });
    expect(result.ok).toBe(false);
  });
});
