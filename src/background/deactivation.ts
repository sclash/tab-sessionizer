import { getActiveSessionEntry, setActiveSessionEntry } from './active-sessions.js';
import { readSession } from './session-store.js';
import { updateIndicator } from './indicator.js';

/**
 * Checks if the active session in a window still has any open tabs.
 * If all session tabs are closed, deactivates the session for that window.
 *
 * Called on: tabs.onRemoved, tabs.onUpdated (URL change), tabs.onCreated (to detect navigation away)
 */
export async function checkAndDeactivateSession(windowId: number): Promise<void> {
  const entry = await getActiveSessionEntry(windowId);
  if (entry === null) return;

  const session = await readSession(entry.sessionId);
  if (session === null) {
    // Session deleted from storage — clean up active mapping
    await setActiveSessionEntry(windowId, null);
    await updateIndicator(windowId);
    return;
  }

  // Query all tabs in the window, filtering out privileged URLs (chrome://, chrome-extension://)
  const tabs = await chrome.tabs.query({ windowId });
  const openUrls = new Set(
    tabs
      .filter(t => t.url && !t.url.startsWith('chrome://') && !t.url.startsWith('chrome-extension://'))
      .map(t => t.url as string)
  );

  // Check if any session tab URL is still open
  const anySessionTabOpen = session.tabs.some(t => openUrls.has(t.url));

  if (!anySessionTabOpen) {
    await setActiveSessionEntry(windowId, null);
    await updateIndicator(windowId);
  }
}
