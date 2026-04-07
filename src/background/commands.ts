import { isPrivilegedUrl } from '../shared/url-filter.js';
import { getActiveSessionEntry } from './active-sessions.js';
import { listSessions, writeSession } from './session-store.js';
import { updateIndicator } from './indicator.js';

async function injectContentScript(tabId: number): Promise<boolean> {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js'],
    });
    return true;
  } catch (err) {
    console.error('Failed to inject content script:', err);
    return false;
  }
}

function sendToTab(tabId: number, message: object): void {
  chrome.tabs.sendMessage(tabId, message).catch((err: unknown) => {
    console.error('Failed to send message to tab:', err);
  });
}

export function registerCommands(): void {
  chrome.commands.onCommand.addListener((command) => {
    void (async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;
      if (!tab.url || isPrivilegedUrl(tab.url)) return;

      const injected = await injectContentScript(tab.id);
      if (!injected) return;

      const tabId = tab.id;
      const windowId = tab.windowId;

      switch (command) {
        case 'toggle-ui':
          sendToTab(tabId, { type: 'TOGGLE_UI' });
          break;

        case 'add-all-to-new-session':
          sendToTab(tabId, { type: 'PROMPT_NEW_SESSION', addAllTabs: true });
          break;

        case 'add-all-to-session': {
          const entry = await getActiveSessionEntry(windowId);
          if (entry !== null) {
            // Active session exists: add all window tabs directly
            const windowTabs = await chrome.tabs.query({ windowId });
            const tabsToAdd = windowTabs
              .filter(t => t.url && !isPrivilegedUrl(t.url))
              .map(t => ({
                url: t.url!,
                title: t.title ?? t.url ?? '',
                favIconUrl: t.favIconUrl ?? '',
                index: t.index,
              }));

            const sessions = await listSessions();
            const session = sessions.find(s => s.id === entry.sessionId);
            if (session !== undefined) {
              const existingUrls = new Set(session.tabs.map(t => t.url));
              const newTabs = tabsToAdd.filter(t => !existingUrls.has(t.url));
              session.tabs = [...session.tabs, ...newTabs];
              session.lastUsed = Date.now();
              await writeSession(session);
              await updateIndicator(windowId);
              sendToTab(tabId, {
                type: 'SHOW_TOAST',
                message: `Added ${newTabs.length} tab(s) to "${session.name}"`,
                toastType: 'success',
              });
            }
          } else {
            // No active session: prompt user to select one
            sendToTab(tabId, { type: 'TOGGLE_UI', selectSessionFor: 'addAllTabs' });
          }
          break;
        }

        case 'add-tab-to-session': {
          const entry = await getActiveSessionEntry(windowId);
          if (entry !== null) {
            const tabData = {
              url: tab.url!,
              title: tab.title ?? tab.url ?? '',
              favIconUrl: tab.favIconUrl ?? '',
              index: tab.index,
            };

            const sessions = await listSessions();
            const session = sessions.find(s => s.id === entry.sessionId);
            if (session !== undefined) {
              const existingUrls = new Set(session.tabs.map(t => t.url));
              if (!existingUrls.has(tabData.url)) {
                session.tabs = [...session.tabs, tabData];
                session.lastUsed = Date.now();
                await writeSession(session);
                await updateIndicator(windowId);
                sendToTab(tabId, {
                  type: 'SHOW_TOAST',
                  message: `Added tab to "${session.name}"`,
                  toastType: 'success',
                });
              } else {
                sendToTab(tabId, {
                  type: 'SHOW_TOAST',
                  message: 'Tab already in session',
                  toastType: 'error',
                });
              }
            }
          } else {
            sendToTab(tabId, { type: 'TOGGLE_UI', selectSessionFor: 'addCurrentTab' });
          }
          break;
        }

        case 'add-tab-to-new-session':
          sendToTab(tabId, { type: 'TOGGLE_UI', selectSessionFor: 'addCurrentTab' });
          break;
      }
    })();
  });
}
