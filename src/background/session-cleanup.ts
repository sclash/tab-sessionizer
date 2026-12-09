import { readSession, deleteSession } from './session-store.js';
import { getActiveSessions, saveActiveSessions } from './active-sessions.js';
import { tryGetGroup } from './tab-groups.js';

/** Shared cleanup: deletes session record, clears active entries, ungroups tabs. */
export async function performDeleteSession(sessionId: string): Promise<void> {
  const sessionToDelete = await readSession(sessionId);
  await deleteSession(sessionId);
  const activeSessions = await getActiveSessions();
  let changed = false;
  for (const windowIdStr of Object.keys(activeSessions)) {
    const winId = Number(windowIdStr);
    const entries = activeSessions[winId] ?? [];
    const matchingEntry = entries.find(e => e.sessionId === sessionId);
    if (matchingEntry !== undefined) {
      if (matchingEntry.groupId !== undefined) {
        const group = await tryGetGroup(matchingEntry.groupId);
        if (group !== null) {
          const groupTabs = await chrome.tabs.query({ groupId: matchingEntry.groupId });
          const tabIds = groupTabs.map(t => t.id).filter((id): id is number => id !== undefined);
          if (tabIds.length > 0) {
            try { await chrome.tabs.ungroup(tabIds as [number, ...number[]]); } catch { /* group may already be gone */ }
          }
        }
      }
      const remaining = entries.filter(e => e.sessionId !== sessionId);
      if (remaining.length === 0) {
        delete activeSessions[winId];
      } else {
        activeSessions[winId] = remaining;
      }
      changed = true;
    }
  }
  if (changed) await saveActiveSessions(activeSessions);
  // Fallback: dissolve any remaining tab groups with the session's name
  if (sessionToDelete) {
    try {
      const namedGroups = await chrome.tabGroups.query({ title: sessionToDelete.name });
      for (const group of namedGroups) {
        const groupTabs = await chrome.tabs.query({ groupId: group.id });
        const tabIds = groupTabs.map(t => t.id).filter((id): id is number => id !== undefined);
        if (tabIds.length > 0) {
          try { await chrome.tabs.ungroup(tabIds as [number, ...number[]]); } catch { /* ignore */ }
        }
      }
    } catch { /* tabGroups API may not be available */ }
  }
}
