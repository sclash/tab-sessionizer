import { describe, expect, it } from 'vitest';
import { fallbackFaviconUrl } from '../src/shared/favicon.js';

describe('fallbackFaviconUrl', () => {
  it('returns the origin favicon for http and https URLs', () => {
    expect(fallbackFaviconUrl('https://example.com/some/path?q=1')).toBe('https://example.com/favicon.ico');
    expect(fallbackFaviconUrl('http://example.com/')).toBe('http://example.com/favicon.ico');
  });

  it('preserves an explicit port', () => {
    expect(fallbackFaviconUrl('https://example.com:8443/app')).toBe('https://example.com:8443/favicon.ico');
  });

  it('returns an empty string for schemes without a usable favicon', () => {
    expect(fallbackFaviconUrl('file:///home/user/page.html')).toBe('');
    expect(fallbackFaviconUrl('chrome://settings/')).toBe('');
    expect(fallbackFaviconUrl('')).toBe('');
    expect(fallbackFaviconUrl('not a url')).toBe('');
  });
});
