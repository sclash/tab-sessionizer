import { describe, expect, it } from 'vitest';
import type { Session } from '../src/shared/types.js';
import {
  normalizeSessionsDocument,
  parseSessionsJson,
  SessionJsonError,
  sessionsToJson,
} from '../src/shared/session-json.js';

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    id: 'test-id-1',
    name: 'Test Session',
    tabs: [
      { url: 'https://example.com', title: 'Example', favIconUrl: 'https://example.com/favicon.ico', index: 0 },
    ],
    createdAt: 1_700_000_000_000,
    lastUsed: 1_700_000_100_000,
    color: 'blue',
    ...overrides,
  };
}

function errorsOf(result: ReturnType<typeof parseSessionsJson>) {
  return result.issues.filter(issue => issue.severity === 'error');
}

describe('sessionsToJson', () => {
  it('emits session names mapped to flat URL lists', () => {
    const json = sessionsToJson([
      makeSession(),
      makeSession({
        id: 'test-id-2',
        name: 'Reading',
        tabs: [
          { url: 'https://news.ycombinator.com/', title: 'HN', favIconUrl: '', index: 0 },
          { url: 'https://lwn.net/', title: 'LWN', favIconUrl: '', index: 1 },
        ],
      }),
    ]);

    expect(JSON.parse(json)).toEqual({
      'Test Session': ['https://example.com'],
      Reading: ['https://news.ycombinator.com/', 'https://lwn.net/'],
    });
    expect(json).toContain('\t"Reading"');
  });

  it('suffixes duplicate session names so no session is lost', () => {
    const json = sessionsToJson([
      makeSession({ id: 'a', name: 'Work' }),
      makeSession({ id: 'b', name: 'Work', tabs: [{ url: 'https://b.example/', title: '', favIconUrl: '', index: 0 }] }),
      makeSession({ id: 'c', name: 'work', tabs: [{ url: 'https://c.example/', title: '', favIconUrl: '', index: 0 }] }),
    ]);

    expect(JSON.parse(json)).toEqual({
      Work: ['https://example.com'],
      'Work (2)': ['https://b.example/'],
      'work (3)': ['https://c.example/'],
    });
  });

  it('round-trips names and URLs', () => {
    const sessions = [
      makeSession(),
      makeSession({
        id: 'test-id-2',
        name: 'Reading',
        tabs: [{ url: 'https://news.ycombinator.com/', title: 'HN', favIconUrl: '', index: 0 }],
      }),
    ];

    const parsed = parseSessionsJson(sessionsToJson(sessions));

    expect(errorsOf(parsed)).toEqual([]);
    expect(parsed.sessions.map(session => session.name)).toEqual(['Test Session', 'Reading']);
    expect(parsed.sessions[1]?.tabs).toEqual([
      { url: 'https://news.ycombinator.com/', title: '', favIconUrl: '', index: 0 },
    ]);
  });
});

describe('parseSessionsJson', () => {
  it('parses the URL backup format', () => {
    const parsed = parseSessionsJson(
      JSON.stringify({
        'better-dev': ['https://missing.csail.mit.edu/', 'https://beej.us/guide/'],
        linux: ['https://lwn.net/Articles/1081871/'],
      }),
    );

    expect(errorsOf(parsed)).toEqual([]);
    expect(parsed.sessions.map(session => session.name)).toEqual(['better-dev', 'linux']);
    expect(parsed.sessions[0]?.tabs.map(tab => tab.url)).toEqual([
      'https://missing.csail.mit.edu/',
      'https://beej.us/guide/',
    ]);
  });

  it('assigns indexes from the list position', () => {
    const parsed = parseSessionsJson(JSON.stringify({ Work: ['https://a.example/', 'https://b.example/'] }));

    expect(parsed.sessions[0]?.tabs.map(tab => tab.index)).toEqual([0, 1]);
  });

  it('deduplicates tab URLs inside a session', () => {
    const parsed = parseSessionsJson(
      JSON.stringify({ Work: ['https://same.example/', 'https://same.example/'] }),
    );

    expect(parsed.sessions[0]?.tabs).toHaveLength(1);
    expect(parsed.issues.some(issue => issue.severity === 'warning' && issue.message.includes('Duplicate tab'))).toBe(true);
  });

  it('reports invalid and privileged URLs as errors and skips them', () => {
    const parsed = parseSessionsJson(
      JSON.stringify({
        Bad: ['chrome://settings/', 'javascript:alert(1)', 'not a url', 'https://ok.example/'],
      }),
    );

    expect(parsed.sessions[0]?.tabs.map(tab => tab.url)).toEqual(['https://ok.example/']);
    expect(errorsOf(parsed)).toHaveLength(3);
  });

  it('accepts file URLs', () => {
    const parsed = parseSessionsJson(JSON.stringify({ Local: ['file:///home/user/notes.md'] }));

    expect(errorsOf(parsed)).toEqual([]);
    expect(parsed.sessions[0]?.tabs[0]?.url).toBe('file:///home/user/notes.md');
  });

  it('reports non-list values and non-string tabs as errors', () => {
    const parsed = parseSessionsJson(
      JSON.stringify({ NotAList: 'https://example.com/', Mixed: ['https://ok.example/', 42] }),
    );

    expect(parsed.sessions.map(session => session.name)).toEqual(['Mixed']);
    expect(errorsOf(parsed)).toHaveLength(2);
  });

  it('reports an empty session name as an error', () => {
    const parsed = parseSessionsJson(JSON.stringify({ '  ': ['https://example.com/'] }));

    expect(parsed.sessions).toEqual([]);
    expect(errorsOf(parsed)).toHaveLength(1);
  });

  it('reports an empty document as an error', () => {
    const parsed = parseSessionsJson('{}');

    expect(errorsOf(parsed)).toHaveLength(1);
  });

  it('throws SessionJsonError for malformed JSON', () => {
    expect(() => parseSessionsJson('{ "Work": [ ')).toThrow(SessionJsonError);
  });

  it('throws SessionJsonError when the root is not an object', () => {
    expect(() => parseSessionsJson('[]')).toThrow(SessionJsonError);
    expect(() => parseSessionsJson('"nope"')).toThrow(SessionJsonError);
  });
});

describe('normalizeSessionsDocument (internal payloads)', () => {
  it('accepts the internal { name, tabs } list shape', () => {
    const parsed = normalizeSessionsDocument([
      { name: 'Work', tabs: ['https://example.com/', { url: 'https://another.example/' }] },
    ]);

    expect(errorsOf(parsed)).toEqual([]);
    expect(parsed.sessions[0]?.name).toBe('Work');
    expect(parsed.sessions[0]?.tabs.map(tab => tab.url)).toEqual([
      'https://example.com/',
      'https://another.example/',
    ]);
  });

  it('keeps titles supplied by structured payloads', () => {
    const parsed = normalizeSessionsDocument([
      { name: 'Work', tabs: [{ url: 'https://example.com/', title: '  Real title  ' }] },
    ]);

    expect(errorsOf(parsed)).toEqual([]);
    expect(parsed.sessions[0]?.tabs[0]?.title).toBe('Real title');
  });

  it('rejects completely malformed payloads', () => {
    expect(() => normalizeSessionsDocument(null)).toThrow(SessionJsonError);
    expect(() => normalizeSessionsDocument('nope')).toThrow(SessionJsonError);
  });
});
