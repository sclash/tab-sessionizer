/**
 * Best-effort display values for tabs that are missing saved metadata.
 *
 * Imported sessions (especially hand-written session.yaml files) often only
 * carry URLs, and older session records may predate favicon/title capture.
 * These helpers derive something usable from the URL instead of leaving an
 * empty icon slot or showing a raw, scheme-prefixed URL.
 */

/** Best-effort favicon URL; '' for schemes that have no favicon. */
export function fallbackFaviconUrl(pageUrl: string): string {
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
