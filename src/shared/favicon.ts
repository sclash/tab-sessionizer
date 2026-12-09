/**
 * Best-effort favicon URL for a tab that has no saved `favIconUrl`.
 *
 * Imported sessions (especially hand-written session.yaml files) often only
 * carry URLs, and older session records may predate favicon capture. Sites
 * virtually always expose /favicon.ico at their origin, so use that instead of
 * leaving the icon slot empty. Returns '' for schemes that have no favicon.
 */
export function fallbackFaviconUrl(pageUrl: string): string {
  try {
    const parsed = new URL(pageUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return `${parsed.origin}/favicon.ico`;
  } catch {
    return '';
  }
}
