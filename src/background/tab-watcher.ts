import { getActiveSessions, saveActiveSessions } from './active-sessions.js';
import { checkAndDeactivateSession } from './deactivation.js';
import { updateIndicator } from './indicator.js';
import { supportsTabGroups } from '../shared/browser.js';

export function registerTabWatchers(): void {
  // Check deactivation when a tab closes
  chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
    void checkAndDeactivateSession(removeInfo.windowId);
    void updateIndicator(removeInfo.windowId);
  });

  // Firefox has no tab-groups API: active sessions are tracked by URL instead.
  if (supportsTabGroups()) {
    // When a tab group is manually removed, clear its groupId but keep the session entry
    chrome.tabGroups.onRemoved.addListener((group) => {
      void (async () => {
        const allSessions = await getActiveSessions();
        const entries = allSessions[group.windowId] ?? [];
        const idx = entries.findIndex(e => e.groupId === group.id);
        if (idx >= 0) {
          entries[idx] = { sessionId: entries[idx]!.sessionId };
          allSessions[group.windowId] = entries;
          await saveActiveSessions(allSessions);
        }
      })();
    });

    // When a tab group moves to another window, rekey the matching entry
    chrome.tabGroups.onMoved.addListener((group) => {
      void (async () => {
        const allSessions = await getActiveSessions();
        for (const [winIdStr, entries] of Object.entries(allSessions)) {
          const winId = Number(winIdStr);
          if (winId === group.windowId) continue;
          const entryIdx = entries.findIndex(e => e.groupId === group.id);
          if (entryIdx < 0) continue;

          const entry = entries[entryIdx]!;
          // Remove from old window
          const remaining = entries.filter((_, i) => i !== entryIdx);
          if (remaining.length === 0) {
            delete allSessions[winId];
          } else {
            allSessions[winId] = remaining;
          }
          // Add to new window (front = most recent)
          const newEntries = allSessions[group.windowId] ?? [];
          newEntries.unshift({ sessionId: entry.sessionId, groupId: group.id });
          allSessions[group.windowId] = newEntries;
          await saveActiveSessions(allSessions);
          break;
        }
      })();
    });
  }


  // Clean up all active sessions when a window closes
  chrome.windows.onRemoved.addListener((windowId) => {
    void (async () => {
      const allSessions = await getActiveSessions();
      if (windowId in allSessions) {
        delete allSessions[windowId];
        await saveActiveSessions(allSessions);
      }
    })();
  });

  // Update indicator when focus changes
  chrome.windows.onFocusChanged.addListener((windowId) => {
    if (windowId === chrome.windows.WINDOW_ID_NONE) return;
    void updateIndicator(windowId);
  });
}
