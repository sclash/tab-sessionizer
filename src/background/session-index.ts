import { KEYS, type SessionIndex } from '../shared/storage-keys.js';

export async function getSessionIndex(): Promise<SessionIndex> {
  const data = await chrome.storage.sync.get(KEYS.SESSION_INDEX);
  const existing = data[KEYS.SESSION_INDEX] as SessionIndex | undefined;
  return existing ?? { sessionIds: [], schemaVersion: 2 };
}

export async function saveSessionIndex(index: SessionIndex): Promise<void> {
  await chrome.storage.sync.set({ [KEYS.SESSION_INDEX]: index });
}

export async function addToIndex(sessionId: string): Promise<void> {
  const index = await getSessionIndex();
  if (!index.sessionIds.includes(sessionId)) {
    index.sessionIds.push(sessionId);
    await saveSessionIndex(index);
  }
}

export async function removeFromIndex(sessionId: string): Promise<void> {
  const index = await getSessionIndex();
  index.sessionIds = index.sessionIds.filter(id => id !== sessionId);
  await saveSessionIndex(index);
}
