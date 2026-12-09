import { describe, expect, it, vi } from 'vitest';
import { extractHtmlTitle, resolvePageTitles } from '../src/background/title-resolver.js';

function htmlResponse(html: string, contentType = 'text/html; charset=utf-8'): Response {
  return new Response(html, {
    status: 200,
    headers: { 'content-type': contentType },
  });
}

describe('extractHtmlTitle', () => {
  it('reads the title and decodes entities', () => {
    expect(
      extractHtmlTitle('<html><head><title>Tom &amp; Jerry &#8212; Cartoons</title></head></html>'),
    ).toBe('Tom & Jerry \u2014 Cartoons');
  });

  it('decodes hex numeric entities', () => {
    expect(extractHtmlTitle('<title>Caf&#xE9; &quot;du&quot; Monde</title>')).toBe('Caf\u00e9 "du" Monde');
  });

  it('collapses whitespace in multi-line titles', () => {
    expect(extractHtmlTitle('<title>\n  Hello\n    world  \n</title>')).toBe('Hello world');
  });

  it('returns an empty string when there is no title', () => {
    expect(extractHtmlTitle('<html><head></head><body>No title</body></html>')).toBe('');
  });

  it('truncates very long titles', () => {
    const title = extractHtmlTitle(`<title>${'a'.repeat(400)}</title>`);
    expect(title).toHaveLength(300);
    expect(title.endsWith('\u2026')).toBe(true);
  });
});

describe('resolvePageTitles', () => {
  it('fetches unique http(s) URLs and returns their titles', async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      return htmlResponse(`<html><head><title>Title of ${url}</title></head></html>`);
    });

    const titles = await resolvePageTitles(
      [
        'https://a.example/',
        'https://a.example/',
        'http://b.example/',
        'file:///home/user/notes.md',
        'not a url',
      ],
      { fetchFn: fetchFn as unknown as typeof fetch },
    );

    expect(titles.get('https://a.example/')).toBe('Title of https://a.example/');
    expect(titles.get('http://b.example/')).toBe('Title of http://b.example/');
    expect(titles.size).toBe(2);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it('skips non-HTML responses', async () => {
    const fetchFn = vi.fn(async () => htmlResponse('not html', 'application/pdf'));

    const titles = await resolvePageTitles(['https://a.example/file.pdf'], {
      fetchFn: fetchFn as unknown as typeof fetch,
    });

    expect(titles.size).toBe(0);
  });

  it('skips error responses', async () => {
    const fetchFn = vi.fn(async () => new Response('nope', { status: 403 }));

    const titles = await resolvePageTitles(['https://a.example/'], {
      fetchFn: fetchFn as unknown as typeof fetch,
    });

    expect(titles.size).toBe(0);
  });

  it('drops requests that time out', async () => {
    const fetchFn = vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
      });
    });

    const titles = await resolvePageTitles(['https://slow.example/'], {
      fetchFn: fetchFn as unknown as typeof fetch,
      timeoutMs: 10,
      budgetMs: 100,
    });

    expect(titles.size).toBe(0);
  });

  it('does not fetch when no usable URLs are present', async () => {
    const fetchFn = vi.fn();

    const titles = await resolvePageTitles(['file:///tmp/a.html', 'chrome://settings/'], {
      fetchFn: fetchFn as unknown as typeof fetch,
    });

    expect(titles.size).toBe(0);
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
