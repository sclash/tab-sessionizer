import { getActiveSessionEntry, setActiveSessionEntry, getActiveSessions } from './active-sessions.js';
import { checkAndDeactivateSession } from './deactivation.js';
import { addTabToGroup, tryGetGroup } from './tab-groups.js';
import { addTabIfNew } from './session-store.js';
import { updateIndicator } from './indicator.js';
import { isPrivilegedUrl } from '../shared/url-filter.js';

function tabToSessionTab(tab: chrome.tabs.Tab): import('../shared/types.js').SessionTab | null {
  if (!tab.url || !tab.id || isPrivilegedUrl(tab.url)) return null;
  return {
    url: tab.url,
    title: tab.title ?? '',
    favIconUrl: tab.favIconUrl ?? '',
    index: tab.index,
  };
}

export function registerTabWatchers(): void {
  // Auto-add new tabs to the active session's group
  chrome.tabs.onCreated.addListener((tab) => {
    if (tab.windowId === undefined || tab.id === undefined) return;
    const windowId = tab.windowId;
    const tabId = tab.id;
    void (async () => {
      const entry = await getActiveSessionEntry(windowId);
      if (entry?.groupId === undefined) return;
      // Verify the group still exists
      const group = await tryGetGroup(entry.groupId);
      if (group === null) {
        // Group was destroyed — clear groupId but keep session active
        await setActiveSessionEntry(windowId, { sessionId: entry.sessionId });
        return;
      }
      await addTabToGroup(entry.groupId, tabId);
    })();
  });

  // Enrich session with final URL/title once a tab finishes loading
  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status !== 'complete') return;
    if (!tab.windowId) return;
    const windowId = tab.windowId;
    void (async () => {
      const entry = await getActiveSessionEntry(windowId);
      if (entry === null) return;
      const sessionTab = tabToSessionTab(tab);
      if (sessionTab !== null) {
        await addTabIfNew(entry.sessionId, sessionTab);
      }
      await updateIndicator(windowId);
    })();
  });

  // Check deactivation when a tab closes
  chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
    void checkAndDeactivateSession(removeInfo.windowId);
    void updateIndicator(removeInfo.windowId);
  });

  // When a tab group is manually removed, clear the groupId (keep session active)
  chrome.tabGroups.onRemoved.addListener((group) => {
    void (async () => {
      const sessions = await getActiveSessions();
      const entry = sessions[group.windowId];
      if (entry?.groupId === group.id) {
        await setActiveSessionEntry(group.windowId, { sessionId: entry.sessionId });
      }
    })();
  });

  // When a tab group moves to another window, update the active sessions mapping
  chrome.tabGroups.onMoved.addListener((group) => {
    void (async () => {
      const sessions = await getActiveSessions();
      // Find which windowId previously tracked this groupId
      for (const [winIdStr, entry] of Object.entries(sessions)) {
        const winId = Number(winIdStr);
        if (entry.groupId === group.id && winId !== group.windowId) {
          // Remove from old window
          await setActiveSessionEntry(winId, null);
          // Add to new window
          await setActiveSessionEntry(group.windowId, { sessionId: entry.sessionId, groupId: group.id });
          break;
        }
      }
    })();
  });

  // Clean up active session when a window closes
  chrome.windows.onRemoved.addListener((windowId) => {
    void setActiveSessionEntry(windowId, null);
  });

  // Update indicator when focus changes
  chrome.windows.onFocusChanged.addListener((windowId) => {
    if (windowId === chrome.windows.WINDOW_ID_NONE) return;
    void updateIndicator(windowId);
  });
}
