import type { ActiveSessions, ActiveSessionEntry } from '../shared/types.js';
import { KEYS } from '../shared/storage-keys.js';

export async function getActiveSessions(): Promise<ActiveSessions> {
  const data = await chrome.storage.sync.get(KEYS.ACTIVE_SESSIONS);
  return (data[KEYS.ACTIVE_SESSIONS] as ActiveSessions | undefined) ?? {};
}

export async function saveActiveSessions(sessions: ActiveSessions): Promise<void> {
  await chrome.storage.sync.set({ [KEYS.ACTIVE_SESSIONS]: sessions });
}

export async function getActiveSessionEntry(windowId: number): Promise<ActiveSessionEntry | null> {
  const sessions = await getActiveSessions();
  return sessions[windowId] ?? null;
}

export async function setActiveSessionEntry(windowId: number, entry: ActiveSessionEntry | null): Promise<void> {
  const sessions = await getActiveSessions();
  if (entry === null) {
    delete sessions[windowId];
  } else {
    sessions[windowId] = entry;
  }
  await saveActiveSessions(sessions);
}
