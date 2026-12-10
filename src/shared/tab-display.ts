/**
 * Best-effort display values for tabs that are missing saved metadata.
 *
 * Imported sessions (especially JSON URL backups) only carry URLs, and older
 * session records may predate favicon/title capture. These helpers derive
 * something usable from the URL instead of leaving an empty icon slot or
 * showing a raw, scheme-prefixed URL.
 */

/**
 * Chrome's cached favicon for the page, served through the extension's
 * `_favicon` endpoint (requires the "favicon" permission and the
 * web_accessible_resources entry in manifest.json).
 *
 * Returns '' when the API is unavailable (e.g. Firefox, tests) so callers can
 * fall back to `siteFaviconUrl()`.
 */
export function browserFaviconUrl(pageUrl: string): string {
  try {
    const parsed = new URL(pageUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    if (typeof chrome === 'undefined' || typeof chrome.runtime?.getURL !== 'function') return '';

    // `_favicon` is a Chrome-only endpoint gated by the "favicon" permission.
    // Firefox's manifest omits it, so fall back to the site favicon there.
    if (typeof chrome.runtime.getManifest === 'function') {
      const permissions = chrome.runtime.getManifest()?.permissions;
      if (permissions !== undefined && !permissions.includes('favicon')) return '';
    }

    const url = new URL(chrome.runtime.getURL('/_favicon/'));
    url.searchParams.set('pageUrl', parsed.href);
    url.searchParams.set('size', '32');
    return url.toString();
  } catch {
    return '';
  }
}

/** The site's own /favicon.ico; '' for schemes that have no favicon. */
export function siteFaviconUrl(pageUrl: string): string {
  try {
    const parsed = new URL(pageUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return `${parsed.origin}/favicon.ico`;
  } catch {
    return '';
  }
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Readable title for a tab with no saved title: `example.com/docs/page`
 * rather than the full `https://www.example.com/docs/page?utm=...` URL.
 */
export function displayTitleFromUrl(pageUrl: string): string {
  try {
    const parsed = new URL(pageUrl);

    if (parsed.protocol === 'file:') {
      const filename = parsed.pathname.split('/').filter(Boolean).pop();
      return filename !== undefined ? safeDecode(filename) : pageUrl;
    }

    const host = parsed.hostname.replace(/^www\./, '');
    const path = safeDecode(parsed.pathname).replace(/\/+$/, '');
    return path === '' ? host : `${host}${path}`;
  } catch {
    return pageUrl;
  }
}
