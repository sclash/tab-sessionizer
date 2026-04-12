import { isPrivilegedUrl } from '../shared/url-filter.js';
import { getActiveSessions } from './active-sessions.js';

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

			switch (command) {
				case 'toggle-ui':
					sendToTab(tabId, { type: 'TOGGLE_UI' });
					break;

				case 'add-all-to-new-session':
					sendToTab(tabId, { type: 'PROMPT_NEW_SESSION', addAllTabs: true });
					break;

				case 'clean-exit': {
					// Handle directly in background — no need to round-trip through content script
					const allTabs = await chrome.tabs.query({});
					const groupedIds = allTabs
						.filter(t => typeof t.groupId === 'number' && t.groupId !== -1)
						.map(t => t.id)
						.filter((id): id is number => id !== undefined);
					if (groupedIds.length > 0) {
						try { await chrome.tabs.ungroup(groupedIds as [number, ...number[]]); } catch { /* ignore */ }
					}
					const allWindows = await chrome.windows.getAll();
					for (const w of allWindows) {
						if (w.id !== undefined) {
							try { await chrome.windows.remove(w.id); } catch { /* ignore */ }
						}
					}
					break;
				}

				case 'add-tab-to-session': {
					// Block if the current tab is already in an active session group
					const activeSessions = await getActiveSessions();
					const activeGroupIds = new Set(
						Object.values(activeSessions)
							.flat()
							.map(e => e.groupId)
							.filter((id): id is number => id !== undefined)
					);
					if (tab.groupId !== undefined && tab.groupId !== -1 && activeGroupIds.has(tab.groupId)) {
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
