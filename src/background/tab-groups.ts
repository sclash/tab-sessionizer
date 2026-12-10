import type { GroupColor, Session } from '../shared/types.js';
import { GROUP_COLORS } from '../shared/constants.js';
import { isPrivilegedUrl } from '../shared/url-filter.js';
import { supportsTabGroups } from '../shared/browser.js';

export function pickColor(sessionId: string): GroupColor {
  let h = 0;
  for (const c of sessionId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return GROUP_COLORS[h % GROUP_COLORS.length]!;
}

/**
 * Groups a set of tabs (by id) in a window and sets title + color.
 * Returns the new groupId, or null if no valid tabIds.
 */
export async function createGroupForTabs(
  windowId: number,
  tabIds: number[],
  session: Session
): Promise<number | null> {
  if (tabIds.length === 0 || !supportsTabGroups()) return null;
  try {
    const groupId = await chrome.tabs.group({
      createProperties: { windowId },
      tabIds: tabIds as [number, ...number[]],
    }) as unknown as number;
    await chrome.tabGroups.update(groupId, {
      title: session.name,
      color: session.color,
    });
    return groupId;
  } catch (err) {
    console.warn('createGroupForTabs failed:', err);
    return null;
  }
}

/**
 * Tries to get a tab group. Returns null if it no longer exists.
 */
export async function tryGetGroup(groupId: number): Promise<chrome.tabGroups.TabGroup | null> {
  if (!supportsTabGroups()) return null;
  try {
    return await chrome.tabGroups.get(groupId);
  } catch {
    return null;
  }
}

/**
 * Adds a single tab to an existing group. If the group no longer exists, returns false.
 */
export async function addTabToGroup(groupId: number, tabId: number): Promise<boolean> {
  if (!supportsTabGroups()) return false;
  const group = await tryGetGroup(groupId);
  if (group === null) return false;
  try {
    await chrome.tabs.group({ groupId, tabIds: [tabId] });
    return true;
  } catch (err) {
    console.warn('addTabToGroup failed:', err);
    return false;
  }
}

/**
 * Creates tabs from a session's URL list in the given window, groups them,
 * and returns the created tab IDs and groupId.
 */
export async function openSessionTabs(
  session: Session,
  windowId: number
): Promise<{ tabIds: number[]; groupId: number | null }> {
  const urls = session.tabs.map(t => t.url).filter(url => !isPrivilegedUrl(url));
  if (urls.length === 0) return { tabIds: [], groupId: null };

  const createdTabs = await Promise.all(
    urls.map((url, i) =>
      chrome.tabs.create({ windowId, url, active: i === 0 })
    )
  );

  const tabIds = createdTabs
    .map(t => t.id)
    .filter((id): id is number => id !== undefined);

  const groupId = await createGroupForTabs(windowId, tabIds, session);
  return { tabIds, groupId };
}

/**
 * Creates a new window with the session's tabs as a group.
 * Returns the new windowId and groupId.
 */
export async function openSessionInNewWindow(
  session: Session
): Promise<{ windowId: number | null; groupId: number | null }> {
  const urls = session.tabs.map(t => t.url).filter(url => !isPrivilegedUrl(url));
  if (urls.length === 0) return { windowId: null, groupId: null };

  const w = await chrome.windows.create({ url: urls });
  if (!w || w.id === undefined) return { windowId: null, groupId: null };

  const tabs = await chrome.tabs.query({ windowId: w.id });
  const tabIds = tabs.map(t => t.id).filter((id): id is number => id !== undefined);

  const groupId = await createGroupForTabs(w.id, tabIds, session);
  return { windowId: w.id, groupId };
}
