import { getActiveSessionEntry } from './active-sessions.js';
import { readSession } from './session-store.js';
import { isPrivilegedUrl } from '../shared/url-filter.js';

export async function updateIndicator(windowId: number): Promise<void> {
  if (windowId === chrome.windows.WINDOW_ID_NONE) return;

  try {
    const entry = await getActiveSessionEntry(windowId);

    if (entry === null) {
      await chrome.action.setBadgeText({ text: '' });
      await chrome.action.setTitle({ title: 'Tab Sessionizer\nNo active session' });
      return;
    }

    const session = await readSession(entry.sessionId);
    if (session === null) {
      // Session was deleted — clear the stale active mapping
      await chrome.action.setBadgeText({ text: '' });
      return;
    }

    // Get all non-privileged tabs in this window
    const tabs = await chrome.tabs.query({ windowId });
    const sessionUrls = new Set(session.tabs.map(t => t.url));

    // Find tabs not in session (exclude privileged pages)
    const tabsOutsideSession = tabs.filter(t =>
      !isPrivilegedUrl(t.url) && !sessionUrls.has(t.url ?? '')
    );

    const badgeColor = tabsOutsideSession.length > 0
      ? '#f59e0b'  // Warning: orange
      : '#22c55e'; // OK: green

    await chrome.action.setBadgeText({ text: '●' });
    await chrome.action.setBadgeBackgroundColor({ color: badgeColor });

    // Build tooltip with full session info
    let tooltip = `Tab Sessionizer\nSession: ${session.name} (${session.tabs.length} tabs)`;
    if (tabsOutsideSession.length > 0) {
      tooltip += `\n⚠ ${tabsOutsideSession.length} tab(s) not in session`;
    }

    await chrome.action.setTitle({ title: tooltip });
  } catch (err) {
    console.error('Failed to update session indicator:', err);
  }
}
