import type { Request } from '../shared/messages.js';
import { assertNever } from '../shared/messages.js';
import { listSessions, writeSession, deleteSession, readSession, addTabIfNew } from './session-store.js';
import { getActiveSessionEntry, setActiveSessionEntry, getActiveSessions, saveActiveSessions, findActiveSessionEntry, removeActiveSessionEntry } from './active-sessions.js';
import { updateIndicator } from './indicator.js';
import { uuid } from '../shared/uuid.js';
import { isPrivilegedUrl } from '../shared/url-filter.js';
import { pickColor, openSessionTabs, openSessionInNewWindow as openSessionInNewWindowTabs, tryGetGroup, addTabToGroup } from './tab-groups.js';
import { getVimiumId } from './vimium.js';
import type { Session, SessionTab } from '../shared/types.js';

/** Shared cleanup: deletes session record, clears active entries, ungroups tabs. */
async function performDeleteSession(sessionId: string): Promise<void> {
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

function tabToSessionTab(tab: chrome.tabs.Tab): SessionTab | null {
  if (!tab.url || isPrivilegedUrl(tab.url)) return null;
  return {
    url: tab.url,
    title: tab.title ?? tab.url,
    favIconUrl: tab.favIconUrl ?? '',
    index: tab.index,
  };
}

export function registerMessaging(): void {
  chrome.runtime.onMessage.addListener(
    (message: Request, sender, sendResponse) => {
      void (async () => {
        try {
          const response = await handleMessage(message, sender);
          sendResponse(response);
        } catch (err) {
          console.error('Background message handler error:', err);
          sendResponse({ success: false, error: err instanceof Error ? err.message : String(err) });
        }
      })();
      return true; // keep port open for async response
    }
  );
}

async function handleMessage(
  message: Request,
  sender: chrome.runtime.MessageSender
): Promise<unknown> {
  switch (message.type) {
    case 'GET_SESSIONS':
      return listSessions();

    case 'SAVE_SESSION': {
      const sessions = await listSessions();
      const existingIndex = sessions.findIndex(s => s.id === message.session.id);
      if (existingIndex !== -1) {
        sessions[existingIndex] = message.session;
      } else {
        sessions.push(message.session);
      }
      // writeSession handles the per-key storage
      await writeSession(message.session);
      // Sync tab group title if this session is active with a group in any window
      const allActiveSessions = await getActiveSessions();
      for (const entries of Object.values(allActiveSessions)) {
        const entry = entries.find(e => e.sessionId === message.session.id);
        if (entry?.groupId !== undefined) {
          const group = await tryGetGroup(entry.groupId);
          if (group !== null) {
            try { await chrome.tabGroups.update(entry.groupId, { title: message.session.name }); } catch { /* ignore */ }
          }
        }
      }
      return { success: true };
    }

    case 'DELETE_SESSION': {
      await performDeleteSession(message.sessionId);
      return { success: true };
    }

    case 'CREATE_SESSION': {
      const now = Date.now();
      const id = uuid();
      const session: Session = {
        id,
        name: message.name,
        tabs: message.tabs ?? [],
        createdAt: now,
        lastUsed: now,
        color: pickColor(id),
      };
      const result = await writeSession(session);
      if (!result.ok) return { success: false, error: result.error?.message };
      // If a windowId is provided, activate the session and group matching tabs
      if (message.windowId !== undefined) {
        const windowId = message.windowId;
        const windowTabs = await chrome.tabs.query({ windowId });
        const sessionUrls = new Set(session.tabs.map(t => t.url));
        const matchingTabIds = windowTabs
          .filter(t => t.url && sessionUrls.has(t.url) && !isPrivilegedUrl(t.url))
          .map(t => t.id)
          .filter((id): id is number => id !== undefined);
        let groupId: number | undefined;
        if (matchingTabIds.length > 0) {
          try {
            groupId = await chrome.tabs.group({
              createProperties: { windowId },
              tabIds: matchingTabIds as [number, ...number[]],
            });
            await chrome.tabGroups.update(groupId, { title: session.name, color: session.color });
          } catch {
            groupId = undefined;
          }
        }
        await setActiveSessionEntry(windowId, {
          sessionId: session.id,
          ...(groupId !== undefined ? { groupId } : {}),
        });
        await updateIndicator(windowId);
      }
      return { success: true, session };
    }

    case 'GET_ACTIVE_SESSION': {
      const windowId = message.windowId ?? sender.tab?.windowId;
      if (windowId === undefined) return null;
      const allEntries = await getActiveSessions();
      const windowEntries = allEntries[windowId] ?? [];
      if (windowEntries.length === 0) return null;

      // Prefer the session whose tab group contains the currently focused tab
      const [focusedTab] = await chrome.tabs.query({ active: true, windowId });
      if (focusedTab?.groupId !== undefined && focusedTab.groupId !== -1) {
        const match = windowEntries.find(e => e.groupId === focusedTab.groupId);
        if (match !== undefined) return readSession(match.sessionId);
      }

      // Fall back to first active session in this window
      const first = windowEntries[0];
      return first !== undefined ? readSession(first.sessionId) : null;
    }

    case 'SET_ACTIVE_SESSION': {
      const windowId = message.windowId ?? sender.tab?.windowId;
      if (windowId === undefined) return { success: false };
      if (message.sessionId === null) {
        await setActiveSessionEntry(windowId, null);
      } else {
        await setActiveSessionEntry(windowId, { sessionId: message.sessionId });
      }
      await updateIndicator(windowId);
      return { success: true };
    }

    case 'GET_CURRENT_WINDOW_ID': {
      if (sender.tab?.windowId !== undefined) {
        return sender.tab.windowId;
      }
      const win = await chrome.windows.getCurrent();
      return win.id ?? -1;
    }

    case 'GET_CURRENT_TAB': {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab) return null;
      return tab.url && !isPrivilegedUrl(tab.url)
        ? {
            url: tab.url,
            title: tab.title ?? tab.url,
            favIconUrl: tab.favIconUrl ?? '',
            index: tab.index,
          }
        : null;
    }

    case 'GET_ALL_WINDOW_TABS': {
      const windowId = message.windowId ?? sender.tab?.windowId;
      if (windowId === undefined) return [];
      const tabs = await chrome.tabs.query({ windowId });
      let filtered = tabs.filter(t => t.url && !isPrivilegedUrl(t.url));
      if (message.excludeGrouped) {
        // Exclude tabs that are in any active session's Chrome group
        const activeSessions = await getActiveSessions();
        const activeGroupIds = new Set(
          Object.values(activeSessions)
            .flat()
            .map(e => e.groupId)
            .filter((id): id is number => id !== undefined)
        );
        if (activeGroupIds.size > 0) {
          filtered = filtered.filter(t => t.groupId === undefined || !activeGroupIds.has(t.groupId));
        }
      }
      return filtered.map(t => ({
        url: t.url!,
        title: t.title ?? t.url ?? '',
        favIconUrl: t.favIconUrl ?? '',
        index: t.index,
      } satisfies SessionTab));
    }

    case 'OPEN_TABS': {
      const windowId = message.windowId;
      if (message.sessionId !== undefined) {
        // If session already has an entry in this window, focus its group instead of re-opening
        const existingEntry = await findActiveSessionEntry(windowId, message.sessionId);
        if (existingEntry !== null && existingEntry.groupId !== undefined) {
          const group = await tryGetGroup(existingEntry.groupId);
          if (group !== null) {
            const groupTabs = await chrome.tabs.query({ windowId, groupId: existingEntry.groupId });
            const firstTab = groupTabs[0];
            if (firstTab?.id !== undefined) {
              await chrome.tabs.update(firstTab.id, { active: true });
            }
            return { success: true, groupId: existingEntry.groupId };
          }
          // Group gone — remove stale entry and fall through to re-open
          await removeActiveSessionEntry(windowId, message.sessionId);
        }
        const session = await readSession(message.sessionId);
        if (session !== null) {
          const { groupId } = await openSessionTabs(session, windowId);
          await setActiveSessionEntry(windowId, {
            sessionId: session.id,
            ...(groupId !== null ? { groupId } : {}),
          });
          session.lastUsed = Date.now();
          await writeSession(session);
          await updateIndicator(windowId);
          return { success: true, ...(groupId !== null ? { groupId } : {}) };
        }
      }
      // Fallback: create tabs without grouping
      const urls = message.urls ?? [];
      for (const url of urls) {
        await chrome.tabs.create({ url, windowId, active: false });
      }
      return { success: true };
    }

    case 'OPEN_TABS_NEW_WINDOW': {
      if (message.sessionId !== undefined) {
        const session = await readSession(message.sessionId);
        if (session !== null) {
          const { windowId: newWindowId, groupId } = await openSessionInNewWindowTabs(session);
          if (newWindowId !== null) {
            await setActiveSessionEntry(newWindowId, {
              sessionId: session.id,
              ...(groupId !== null ? { groupId } : {}),
            });
            session.lastUsed = Date.now();
            await writeSession(session);
            await updateIndicator(newWindowId);
          }
          return { success: newWindowId !== null, windowId: newWindowId ?? undefined };
        }
      }
      // Fallback: create window without grouping
      const urls = message.urls ?? [];
      if (urls.length === 0) {
        return { success: false, error: 'No URLs provided' };
      }
      const newWindow = await chrome.windows.create({ url: urls[0], focused: true });
      const newWindowId = newWindow?.id;
      for (let i = 1; i < urls.length; i++) {
        await chrome.tabs.create({ url: urls[i], windowId: newWindowId, active: false });
      }
      return { success: true, windowId: newWindowId };
    }

    case 'OPEN_TAB': {
      await chrome.tabs.create({ url: message.url, windowId: message.windowId, active: true });
      return { success: true };
    }

    case 'OPEN_TAB_NEW_WINDOW': {
      const newWindow = await chrome.windows.create({ url: message.url, focused: true });
      return { success: true, windowId: newWindow?.id };
    }

    case 'ADD_TAB_TO_SESSION': {
      // Use listSessions to mutate inline — mirrors original behavior (includes lastUsed update)
      const sessions = await listSessions();
      const session = sessions.find(s => s.id === message.sessionId);
      if (session === undefined) {
        return { success: false, error: 'Session not found' };
      }
      const existingUrls = new Set(session.tabs.map(t => t.url));
      if (existingUrls.has(message.tab.url)) {
        return { success: false, error: 'Tab already in session' };
      }
      session.tabs = [...session.tabs, message.tab];
      session.lastUsed = Date.now();
      await writeSession(session);
      const windowId = sender.tab?.windowId;
      if (windowId !== undefined) {
        await updateIndicator(windowId);
        // Also add the tab to the session's group if that session is active in this window
        const entry = await findActiveSessionEntry(windowId, message.sessionId);
        if (entry?.groupId !== undefined && sender.tab?.id !== undefined) {
          const group = await tryGetGroup(entry.groupId);
          if (group !== null) {
            try { await addTabToGroup(entry.groupId, sender.tab.id); } catch { /* ignore */ }
          }
        }
      }
      return { success: true };
    }

    case 'ADD_TABS_TO_SESSION': {
      const sessions = await listSessions();
      const session = sessions.find(s => s.id === message.sessionId);
      if (session === undefined) {
        return { success: false, error: 'Session not found' };
      }
      const existingUrls = new Set(session.tabs.map(t => t.url));
      const newTabs = message.tabs.filter(t => !existingUrls.has(t.url));
      session.tabs = [...session.tabs, ...newTabs];
      session.lastUsed = Date.now();
      await writeSession(session);
      const windowId = sender.tab?.windowId;
      if (windowId !== undefined) {
        await updateIndicator(windowId);
        // Also add new tabs to the session's group if that session is active in this window
        const entry = await findActiveSessionEntry(windowId, message.sessionId);
        if (entry?.groupId !== undefined && newTabs.length > 0) {
          const group = await tryGetGroup(entry.groupId);
          if (group !== null) {
            const newTabUrls = new Set(newTabs.map(t => t.url));
            const windowTabs = await chrome.tabs.query({ windowId });
            const newTabIds = windowTabs
              .filter(t => t.url && newTabUrls.has(t.url))
              .map(t => t.id)
              .filter((id): id is number => id !== undefined);
            for (const tabId of newTabIds) {
              try { await addTabToGroup(entry.groupId, tabId); } catch { /* ignore */ }
            }
          }
        }
      }
      return { success: true, addedCount: newTabs.length };
    }

    case 'REMOVE_TAB_FROM_SESSION': {
      const sessions = await listSessions();
      const session = sessions.find(s => s.id === message.sessionId);
      if (session === undefined) {
        return { success: false, error: 'Session not found' };
      }
      session.tabs = session.tabs.filter(t => t.url !== message.tabUrl);

      // Auto-delete session when last tab is removed
      if (session.tabs.length === 0) {
        await performDeleteSession(session.id);
        const windowId = sender.tab?.windowId;
        if (windowId !== undefined) await updateIndicator(windowId);
        return { success: true };
      }

      session.lastUsed = Date.now();
      await writeSession(session);
      const windowId = sender.tab?.windowId;
      if (windowId !== undefined) {
        await updateIndicator(windowId);
        // If that session is active with a group in this window, ungroup the removed tab
        const entry = await findActiveSessionEntry(windowId, message.sessionId);
        if (entry?.groupId !== undefined) {
          const group = await tryGetGroup(entry.groupId);
          if (group !== null) {
            const windowTabs = await chrome.tabs.query({ windowId, groupId: entry.groupId });
            const matchingTab = windowTabs.find(t => t.url === message.tabUrl);
            if (matchingTab?.id !== undefined) {
              try { await chrome.tabs.ungroup([matchingTab.id]); } catch { /* ignore */ }
            }
          }
        }
      }
      return { success: true };
    }

    case 'DELETE_SESSION_AND_CLOSE_TABS': {
      const session = await readSession(message.sessionId);
      if (!session) return { success: false, error: 'Session not found' };

      const sessionName = session.name;
      const sessionUrls = new Set(session.tabs.map(t => t.url));

      // Close tabs in every window where this session is active
      const allActiveSessions = await getActiveSessions();
      let totalClosed = 0;
      for (const [winIdStr, entries] of Object.entries(allActiveSessions)) {
        const winId = Number(winIdStr);
        const entry = entries.find(e => e.sessionId === message.sessionId);
        if (!entry) continue;

        let tabIdsToClose: number[];
        if (entry.groupId !== undefined) {
          // Close only tabs in the session's tab group
          const group = await tryGetGroup(entry.groupId);
          if (group !== null) {
            const groupTabs = await chrome.tabs.query({ windowId: winId, groupId: entry.groupId });
            tabIdsToClose = groupTabs
              .map(t => t.id)
              .filter((id): id is number => id !== undefined);
          } else {
            tabIdsToClose = [];
          }
        } else {
          // No group — fall back to URL match
          const windowTabs = await chrome.tabs.query({ windowId: winId });
          tabIdsToClose = windowTabs
            .filter(t => t.url && sessionUrls.has(t.url) && !isPrivilegedUrl(t.url))
            .map(t => t.id)
            .filter((id): id is number => id !== undefined);
        }

        if (tabIdsToClose.length > 0) {
          await chrome.tabs.remove(tabIdsToClose);
          totalClosed += tabIdsToClose.length;
        }
      }

      await performDeleteSession(message.sessionId);
      return { success: true, closedCount: totalClosed, sessionName };
    }

    case 'DEACTIVATE_SESSION_AND_CLOSE_TABS': {
      const windowId = message.windowId ?? sender.tab?.windowId;
      if (windowId === undefined) return { success: false, error: 'No window ID' };

      const entry = await getActiveSessionEntry(windowId);
      if (entry === null) return { success: false, error: 'No active session' };

      const session = await readSession(entry.sessionId);
      const sessionName = session?.name;

      let tabIdsToClose: number[] = [];

      if (entry.groupId !== undefined) {
        // Close only tabs that are in the session's tab group
        const group = await tryGetGroup(entry.groupId);
        if (group !== null) {
          const groupTabs = await chrome.tabs.query({ windowId, groupId: entry.groupId });
          tabIdsToClose = groupTabs
            .map(t => t.id)
            .filter((id): id is number => id !== undefined);
        }
      } else {
        // No group — fall back to URL match but only within this window
        const sessionUrls = new Set(session?.tabs.map(t => t.url) ?? []);
        const windowTabs = await chrome.tabs.query({ windowId });
        tabIdsToClose = windowTabs
          .filter(t => t.url && sessionUrls.has(t.url) && !isPrivilegedUrl(t.url))
          .map(t => t.id)
          .filter((id): id is number => id !== undefined);
      }

      if (tabIdsToClose.length > 0) {
        await chrome.tabs.remove(tabIdsToClose);
      }

      // Deactivate just this session (other sessions in the window remain active)
      await removeActiveSessionEntry(windowId, entry.sessionId);
      await updateIndicator(windowId);

      return { success: true, closedCount: tabIdsToClose.length, sessionName };
    }

    case 'UPDATE_SESSION_INDICATOR': {
      const windowId = message.windowId ?? sender.tab?.windowId;
      if (windowId !== undefined) await updateIndicator(windowId);
      return { success: true };
    }

    case 'OPEN_SEARCH_RESULT_TAB': {
      const { url, sessionId, windowId } = message;
      const session = await readSession(sessionId);
      if (session === null) return { action: 'focused', sessionName: '' };

      const existingEntry = await findActiveSessionEntry(windowId, sessionId);

      if (existingEntry === null) {
        // Session not active in this window — open the whole session
        const { groupId } = await openSessionTabs(session, windowId);
        await setActiveSessionEntry(windowId, {
          sessionId: session.id,
          ...(groupId !== null ? { groupId } : {}),
        });
        session.lastUsed = Date.now();
        await writeSession(session);
        await updateIndicator(windowId);
        return { action: 'opened_whole_session', sessionName: session.name };
      }

      // Session is active — check if the specific tab URL is open in this window
      const windowTabs = await chrome.tabs.query({ windowId });
      const openTab = windowTabs.find(t => t.url === url);

      if (openTab?.id !== undefined) {
        // Tab is already open — focus it
        await chrome.tabs.update(openTab.id, { active: true });
        return { action: 'focused', sessionName: session.name };
      }

      // Tab is not open — create it and add to the session's group
      const newTab = await chrome.tabs.create({ url, windowId, active: true });
      if (newTab.id !== undefined && existingEntry.groupId !== undefined) {
        const group = await tryGetGroup(existingEntry.groupId);
        if (group !== null) {
          try { await addTabToGroup(existingEntry.groupId, newTab.id); } catch { /* ignore */ }
        }
      }
      // Also add this tab to the session record
      await addTabIfNew(sessionId, {
        url,
        title: session.tabs.find(t => t.url === url)?.title ?? url,
        favIconUrl: session.tabs.find(t => t.url === url)?.favIconUrl ?? '',
        index: newTab.index,
      });
      return { action: 'opened_in_session', sessionName: session.name };
    }

    case 'MOVE_TAB_TO_SESSION': {
      const { tab, fromSessionId, toSessionId, windowId } = message;

      // Remove tab from source session record
      const sourceSession = await readSession(fromSessionId);
      if (sourceSession) {
        sourceSession.tabs = sourceSession.tabs.filter(t => t.url !== tab.url);
        if (sourceSession.tabs.length === 0) {
          // Auto-delete source session when last tab is moved out
          await performDeleteSession(sourceSession.id);
        } else {
          sourceSession.lastUsed = Date.now();
          await writeSession(sourceSession);
        }
      }

      // Add tab to target session record
      const targetSession = await readSession(toSessionId);
      if (!targetSession) return { success: false, error: 'Target session not found' };
      if (!targetSession.tabs.some(t => t.url === tab.url)) {
        targetSession.tabs = [...targetSession.tabs, tab];
        targetSession.lastUsed = Date.now();
        await writeSession(targetSession);
      }

      // If source is active with a group, ungroup the physical tab
      const sourceEntry = await findActiveSessionEntry(windowId, fromSessionId);
      if (sourceEntry?.groupId !== undefined) {
        const srcGroup = await tryGetGroup(sourceEntry.groupId);
        if (srcGroup !== null) {
          const srcTabs = await chrome.tabs.query({ windowId, groupId: sourceEntry.groupId });
          const physicalTab = srcTabs.find(t => t.url === tab.url);
          if (physicalTab?.id !== undefined) {
            try { await chrome.tabs.ungroup([physicalTab.id]); } catch { /* ignore */ }
          }
        }
      }

      // If target is active, open or group the tab
      const targetEntry = await findActiveSessionEntry(windowId, toSessionId);
      let action: 'focused' | 'opened_in_group' | 'moved_only' = 'moved_only';
      if (targetEntry !== null) {
        const windowTabs = await chrome.tabs.query({ windowId });
        const existingTab = windowTabs.find(t => t.url === tab.url);
        if (existingTab?.id !== undefined) {
          // Tab already open (just ungrouped above) — add to target group and focus
          if (targetEntry.groupId !== undefined) {
            const tgtGroup = await tryGetGroup(targetEntry.groupId);
            if (tgtGroup !== null) {
              try { await addTabToGroup(targetEntry.groupId, existingTab.id); } catch { /* ignore */ }
            }
          }
          await chrome.tabs.update(existingTab.id, { active: true });
          action = 'focused';
        } else {
          // Tab not open — create it and add to target group
          const newTab = await chrome.tabs.create({ url: tab.url, windowId, active: true });
          if (newTab.id !== undefined && targetEntry.groupId !== undefined) {
            const tgtGroup = await tryGetGroup(targetEntry.groupId);
            if (tgtGroup !== null) {
              try { await addTabToGroup(targetEntry.groupId, newTab.id); } catch { /* ignore */ }
            }
          }
          action = 'opened_in_group';
        }
      }

      await updateIndicator(windowId);
      return { success: true, action };
    }

    case 'GET_OPEN_SESSION_IDS': {
      // Return all sessions that have a live tab group in ANY window.
      // The content side shows ACTIVE before checking OPEN, so the active session
      // won't display an OPEN badge even if it appears here.
      let liveGroupIds: Set<number>;
      try {
        const groups = await chrome.tabGroups.query({});
        liveGroupIds = new Set(groups.map(g => g.id));
      } catch {
        liveGroupIds = new Set();
      }

      const allSessions = await getActiveSessions();
      const ids: string[] = [];
      for (const entries of Object.values(allSessions)) {
        for (const entry of entries) {
          if (entry.groupId !== undefined && liveGroupIds.has(entry.groupId)) {
            if (!ids.includes(entry.sessionId)) ids.push(entry.sessionId);
          }
        }
      }
      return ids;
    }

    case 'DISABLE_VIMIUM': {
      const id = getVimiumId();
      if (id !== null) {
        try { await chrome.management.setEnabled(id, false); } catch { /* ignore */ }
      }
      return { success: true };
    }

    case 'ENABLE_VIMIUM': {
      const id = getVimiumId();
      if (id !== null) {
        try { await chrome.management.setEnabled(id, true); } catch { /* ignore */ }
      }
      return { success: true };
    }

    default:
      return assertNever(message);
  }
}
