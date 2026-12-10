const PRIVILEGED_PREFIXES = [
  'chrome://',
  'chrome-extension://',
  'moz-extension://',
  'resource://',
  'about:',
  'edge://',
  'devtools://',
  'view-source:',
] as const;

export function isPrivilegedUrl(url: string | undefined): boolean {
  if (url === undefined) return true; // treat missing URL as privileged (skip grouping)
  return PRIVILEGED_PREFIXES.some(prefix => url.startsWith(prefix));
}

export function filterPrivilegedUrls(urls: string[]): string[] {
  return urls.filter(url => !isPrivilegedUrl(url));
}
