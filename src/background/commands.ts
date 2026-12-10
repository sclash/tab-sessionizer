import { isPrivilegedUrl } from '../shared/url-filter.js';
import { getActiveSessions, isUrlInActiveSession } from './active-sessions.js';
import { supportsTabGroups } from '../shared/browser.js';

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

async function toggleUiForTab(tab: chrome.tabs.Tab): Promise<void> {
	if (!tab.id || !tab.url || isPrivilegedUrl(tab.url)) return;
	const injected = await injectContentScript(tab.id);
	if (!injected) return;
	sendToTab(tab.id, { type: 'TOGGLE_UI' });
}

export function registerCommands(): void {
	// The toolbar action and the Alt+W command both open/close the palette.
	chrome.action.onClicked.addListener((tab) => {
		void toggleUiForTab(tab);
	});

	chrome.commands.onCommand.addListener((command) => {
		void (async () => {
			const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
			if (!tab?.id) return;
			if (!tab.url || isPrivilegedUrl(tab.url)) return;

			const injected = await injectContentScript(tab.id);
			if (!injected) return;

			const tabId = tab.id;

			switch (command) {
				case 'toggle-ui':
					sendToTab(tabId, { type: 'TOGGLE_UI' });
					break;

				case 'add-all-to-new-session':
					sendToTab(tabId, { type: 'PROMPT_NEW_SESSION', addAllTabs: true });
					break;

				case 'clean-exit': {
					const windowId = tab.windowId;
					if (supportsTabGroups()) {
						const windowTabs = await chrome.tabs.query({ windowId });
						const groupedIds = windowTabs
							.filter(t => typeof t.groupId === 'number' && t.groupId !== -1)
							.map(t => t.id)
							.filter((id): id is number => id !== undefined);
						if (groupedIds.length > 0) {
							try { await chrome.tabs.ungroup(groupedIds as [number, ...number[]]); } catch { /* ignore */ }
						}
					}
					try { await chrome.windows.remove(windowId); } catch { /* ignore */ }
					break;
				}

				case 'add-tab-to-session': {
					// Block if the current tab is already part of an active session
					let alreadyActive: boolean;
					if (supportsTabGroups()) {
						const activeSessions = await getActiveSessions();
						const activeGroupIds = new Set(
							Object.values(activeSessions)
								.flat()
								.map(e => e.groupId)
								.filter((id): id is number => id !== undefined)
						);
						alreadyActive = tab.groupId !== undefined && tab.groupId !== -1 && activeGroupIds.has(tab.groupId);
					} else {
						alreadyActive = await isUrlInActiveSession(tab.windowId, tab.url);
					}
					if (alreadyActive) {
						sendToTab(tabId, {
							type: 'SHOW_TOAST',
							message: 'Tab is already part of an active session',
							toastType: 'error',
						});
						break;
					}
					sendToTab(tabId, { type: 'TOGGLE_UI', selectSessionFor: 'addCurrentTab' });
					break;
				}

				case 'add-tab-to-new-session':
					sendToTab(tabId, { type: 'TOGGLE_UI', selectSessionFor: 'addCurrentTab' });
					break;
			}
		})();
	});
}
