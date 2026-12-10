import { describe, expect, it } from 'vitest';
import { sanitizeSessionTab } from '../src/shared/session-tab.js';

describe('sanitizeSessionTab', () => {
  it('drops inline data: favicons that can exceed the sync quota', () => {
    const tab = {
      url: 'https://example.com/',
      title: 'Example',
      favIconUrl: `data:image/png;base64,${'A'.repeat(20000)}`,
      index: 0,
    };
    expect(sanitizeSessionTab(tab).favIconUrl).toBe('');
  });

  it('keeps normal http(s) favicon URLs', () => {
    const tab = {
      url: 'https://example.com/',
      title: 'Example',
      favIconUrl: 'https://example.com/favicon.ico',
      index: 0,
    };
    expect(sanitizeSessionTab(tab).favIconUrl).toBe('https://example.com/favicon.ico');
  });

  it('caps very long titles', () => {
    const tab = {
      url: 'https://example.com/',
      title: 'T'.repeat(5000),
      favIconUrl: '',
      index: 0,
    };
    expect(sanitizeSessionTab(tab).title.length).toBe(512);
  });
});
