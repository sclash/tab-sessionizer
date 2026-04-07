import type { Request } from '../shared/messages.js';
import { assertNever } from '../shared/messages.js';
import { listSessions, writeSession, deleteSession, readSession, addTabIfNew } from './session-store.js';
import { getActiveSessionEntry, setActiveSessionEntry, getActiveSessions, saveActiveSessions } from './active-sessions.js';
import { updateIndicator } from './indicator.js';
import { uuid } from '../shared/uuid.js';
import { isPrivilegedUrl } from '../shared/url-filter.js';
import { pickColor } from './tab-groups.js';
import type { Session, SessionTab } from '../shared/types.js';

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
      return { success: true };
    }

    case 'DELETE_SESSION': {
      await deleteSession(message.sessionId);
      // Also clear any active session mappings pointing to this session
      const activeSessions = await getActiveSessions();
      let changed = false;
      for (const windowIdStr of Object.keys(activeSessions)) {
        const winId = Number(windowIdStr);
        if (activeSessions[winId]?.sessionId === message.sessionId) {
          delete activeSessions[winId];
          changed = true;
        }
      }
      if (changed) await saveActiveSessions(activeSessions);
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
      return result.ok
        ? { success: true, session }
        : { success: false, error: result.error?.message };
    }

    case 'GET_ACTIVE_SESSION': {
      const windowId = message.windowId ?? sender.tab?.windowId;
      if (windowId === undefined) return null;
      const entry = await getActiveSessionEntry(windowId);
      if (entry === null) return null;
      return readSession(entry.sessionId);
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
      return tabs
        .filter(t => t.url && !isPrivilegedUrl(t.url))
        .map(t => ({
          url: t.url!,
          title: t.title ?? t.url ?? '',
          favIconUrl: t.favIconUrl ?? '',
          index: t.index,
        } satisfies SessionTab));
    }

    case 'OPEN_TABS': {
      const urls = message.urls ?? [];
      for (const url of urls) {
        await chrome.tabs.create({ url, windowId: message.windowId, active: false });
      }
      return { success: true };
    }

    case 'OPEN_TABS_NEW_WINDOW': {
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
      if (windowId !== undefined) await updateIndicator(windowId);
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
      if (windowId !== undefined) await updateIndicator(windowId);
      return { success: true, addedCount: newTabs.length };
    }

    case 'REMOVE_TAB_FROM_SESSION': {
      const sessions = await listSessions();
      const session = sessions.find(s => s.id === message.sessionId);
      if (session === undefined) {
        return { success: false, error: 'Session not found' };
      }
      session.tabs = session.tabs.filter(t => t.url !== message.tabUrl);
      session.lastUsed = Date.now();
      await writeSession(session);
      const windowId = sender.tab?.windowId;
      if (windowId !== undefined) await updateIndicator(windowId);
      return { success: true };
    }

    case 'DEACTIVATE_SESSION_AND_CLOSE_TABS': {
      const windowId = message.windowId ?? sender.tab?.windowId;
      if (windowId === undefined) return { success: false, error: 'No window ID' };

      const entry = await getActiveSessionEntry(windowId);
      if (entry === null) return { success: false, error: 'No active session' };

      const session = await readSession(entry.sessionId);
      const sessionName = session?.name;

      // Get all tabs in the window
      const windowTabs = await chrome.tabs.query({ windowId });
      const sessionUrls = new Set(session?.tabs.map(t => t.url) ?? []);

      // Find tabs that belong to the session (non-privileged)
      const tabIdsToClose = windowTabs
        .filter(t => t.url && sessionUrls.has(t.url) && !isPrivilegedUrl(t.url))
        .map(t => t.id)
        .filter((id): id is number => id !== undefined);

      if (tabIdsToClose.length > 0) {
        await chrome.tabs.remove(tabIdsToClose);
      }

      // Deactivate the session
      await setActiveSessionEntry(windowId, null);
      await updateIndicator(windowId);

      return { success: true, closedCount: tabIdsToClose.length, sessionName };
    }

    case 'UPDATE_SESSION_INDICATOR': {
      const windowId = message.windowId ?? sender.tab?.windowId;
      if (windowId !== undefined) await updateIndicator(windowId);
      return { success: true };
    }

    default:
      return assertNever(message);
  }
}
