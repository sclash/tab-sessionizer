import type { SessionTab } from './types.js';

const MAX_TITLE_LENGTH = 512;
const MAX_FAVICON_URL_LENGTH = 2048;

/**
 * Keep a tab record small enough for `storage.sync`'s 8KB per-item quota.
 *
 * Firefox can report an inline `data:` URL as `tab.favIconUrl`; those are often
 * tens of kilobytes and make the whole session write fail with a quota error.
 * The UI already falls back to `<origin>/favicon.ico` when the stored favicon is
 * empty, so dropping inline icons is safe.
 */
export function sanitizeSessionTab(tab: SessionTab): SessionTab {
  const faviconIsInlineData = tab.favIconUrl.startsWith('data:');
  const faviconIsTooLong = tab.favIconUrl.length > MAX_FAVICON_URL_LENGTH;
  return {
    ...tab,
    title: tab.title.slice(0, MAX_TITLE_LENGTH),
    favIconUrl: faviconIsInlineData || faviconIsTooLong ? '' : tab.favIconUrl,
  };
}
