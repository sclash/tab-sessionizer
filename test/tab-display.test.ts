import { describe, expect, it } from 'vitest';
import { browserFaviconUrl, displayTitleFromUrl, siteFaviconUrl } from '../src/shared/tab-display.js';

describe('browserFaviconUrl', () => {
  it('builds a chrome _favicon URL for the page', () => {
    expect(browserFaviconUrl('https://example.com/some/path?q=1')).toBe(
      'chrome-extension://test-extension-id/_favicon/?pageUrl=https%3A%2F%2Fexample.com%2Fsome%2Fpath%3Fq%3D1&size=32',
    );
  });

  it('returns an empty string for non-http schemes', () => {
    expect(browserFaviconUrl('file:///home/user/page.html')).toBe('');
    expect(browserFaviconUrl('chrome://settings/')).toBe('');
    expect(browserFaviconUrl('not a url')).toBe('');
  });

  it('returns an empty string when the favicon permission is absent (Firefox)', () => {
    (chrome.runtime as unknown as { getManifest?: () => { permissions?: string[] } }).getManifest =
      () => ({ permissions: ['tabs', 'storage'] });
    expect(browserFaviconUrl('https://example.com/')).toBe('');
  });
});

describe('siteFaviconUrl', () => {
  it('returns the origin favicon for http and https URLs', () => {
    expect(siteFaviconUrl('https://example.com/some/path?q=1')).toBe('https://example.com/favicon.ico');
    expect(siteFaviconUrl('http://example.com/')).toBe('http://example.com/favicon.ico');
  });

  it('preserves an explicit port', () => {
    expect(siteFaviconUrl('https://example.com:8443/app')).toBe('https://example.com:8443/favicon.ico');
  });

  it('returns an empty string for schemes without a usable favicon', () => {
    expect(siteFaviconUrl('file:///home/user/page.html')).toBe('');
    expect(siteFaviconUrl('chrome://settings/')).toBe('');
    expect(siteFaviconUrl('')).toBe('');
    expect(siteFaviconUrl('not a url')).toBe('');
  });
});

describe('displayTitleFromUrl', () => {
  it('renders host and path without scheme or query', () => {
    expect(displayTitleFromUrl('https://example.com/docs/page?utm=1#top')).toBe('example.com/docs/page');
    expect(displayTitleFromUrl('https://example.com/')).toBe('example.com');
  });

  it('drops a leading www. prefix', () => {
    expect(displayTitleFromUrl('https://www.example.com/a')).toBe('example.com/a');
  });

  it('decodes percent-encoded path segments', () => {
    expect(displayTitleFromUrl('https://example.com/caf%C3%A9')).toBe('example.com/café');
  });

  it('uses the filename for file URLs', () => {
    expect(displayTitleFromUrl('file:///home/user/notes.md')).toBe('notes.md');
  });

  it('falls back to the input when the URL cannot be parsed', () => {
    expect(displayTitleFromUrl('not a url')).toBe('not a url');
  });
});
