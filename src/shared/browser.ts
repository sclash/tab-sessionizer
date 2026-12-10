/**
 * Browser capability detection.
 *
 * The extension targets Chrome/Edge (MV3 service worker) and Firefox
 * (MV3 event page). Both expose the `chrome.*` namespace after the Firefox
 * bundle aliases `chrome` to `browser`. The tab-groups API is available in
 * Chrome, Edge, and Firefox 139+; feature-detect it at runtime so older
 * browsers keep working without it.
 *
 * Call this at runtime, never at module load: tests install the Chrome mock
 * in `beforeEach`, after the modules are imported.
 */
export function supportsTabGroups(): boolean {
  const api = chrome as unknown as {
    tabGroups?: unknown;
    tabs?: { group?: unknown; ungroup?: unknown };
  };
  if (typeof api.tabGroups === 'undefined' || typeof api.tabs?.group !== 'function') {
    return false;
  }
  // Chrome and Firefox 139+ both require the "tabGroups" permission. Tests
  // install a mock without getManifest, so only enforce it when available.
  if (typeof chrome.runtime.getManifest === 'function') {
    const permissions = chrome.runtime.getManifest().permissions;
    if (permissions !== undefined && !permissions.includes('tabGroups')) return false;
  }
  return true;
}

/** True when the code is running in Firefox (promise-based `browser` namespace). */
export function isFirefox(): boolean {
  return typeof (globalThis as { browser?: unknown }).browser !== 'undefined';
}
