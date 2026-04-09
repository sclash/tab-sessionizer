import type { ActiveSessionEntry } from '../shared/types.js';
import { getActiveSessions, saveActiveSessions } from './active-sessions.js';
import { readSession } from './session-store.js';
import { updateIndicator } from './indicator.js';

/**
 * Checks all active sessions in a window. Deactivates any whose session tabs
 * are no longer open. Called on tabs.onRemoved.
 */
export async function checkAndDeactivateSession(windowId: number): Promise<void> {
  const allSessions = await getActiveSessions();
  const entries = allSessions[windowId] ?? [];
  if (entries.length === 0) return;

  const tabs = await chrome.tabs.query({ windowId });
  const openUrls = new Set(
    tabs
      .filter(t => t.url && !t.url.startsWith('chrome://') && !t.url.startsWith('chrome-extension://'))
      .map(t => t.url as string)
  );

  const surviving: ActiveSessionEntry[] = [];
  for (const entry of entries) {
    const session = await readSession(entry.sessionId);
    if (session !== null) {
      const anyTabOpen = session.tabs.some(t => openUrls.has(t.url));
      if (anyTabOpen) surviving.push(entry);
      // If no tab open, session is deactivated (not added to surviving)
    }
    // If session deleted from storage, also drop entry (not added to surviving)
  }

  if (surviving.length !== entries.length) {
    if (surviving.length === 0) {
      delete allSessions[windowId];
    } else {
      allSessions[windowId] = surviving;
    }
    await saveActiveSessions(allSessions);
    await updateIndicator(windowId);
  }
}
