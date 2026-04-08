import { describe, it, expect } from 'vitest';
import { sortSessions, filterSessions, searchAllTabs } from '../src/content/data.js';
import type { Session } from '../src/shared/types.js';

function makeSession(id: string, name: string, lastUsed: number, tabs: { url: string; title: string }[] = []): Session {
  return {
    id,
    name,
    tabs: tabs.map((t, i) => ({ ...t, favIconUrl: '', index: i })),
    createdAt: 1000,
    lastUsed,
    color: 'blue',
  };
}

const sessions = [
  makeSession('id-1', 'Zeta Work', 3000, [{ url: 'https://a.com', title: 'A' }]),
  makeSession('id-2', 'Alpha Personal', 1000, [{ url: 'https://b.com', title: 'B' }]),
  makeSession('id-3', 'Beta Research', 2000, [{ url: 'https://c.com', title: 'C' }, { url: 'https://d.com', title: 'D docs' }]),
];

describe('sortSessions', () => {
  it('sorts by lastUsed descending when mode is "recent"', () => {
    const sorted = sortSessions(sessions, 'recent');
    expect(sorted.map(s => s.id)).toEqual(['id-1', 'id-3', 'id-2']);
  });

  it('sorts alphabetically ascending when mode is "alpha"', () => {
    const sorted = sortSessions(sessions, 'alpha');
    expect(sorted.map(s => s.id)).toEqual(['id-2', 'id-3', 'id-1']);
  });

  it('does not mutate the input array', () => {
    const original = [...sessions];
    sortSessions(sessions, 'recent');
    expect(sessions).toEqual(original);
  });
});

describe('filterSessions', () => {
  it('returns all sessions on empty query', () => {
    expect(filterSessions(sessions, '')).toHaveLength(3);
  });

  it('filters case-insensitively by name', () => {
    const result = filterSessions(sessions, 'alpha');
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('id-2');
  });

  it('matches partial name substrings', () => {
    const result = filterSessions(sessions, 'eta');
    expect(result).toHaveLength(2); // Zeta + Beta
  });

  it('returns empty array for no match', () => {
    expect(filterSessions(sessions, 'xxxxxxx')).toHaveLength(0);
  });
});

describe('searchAllTabs', () => {
  it('returns SearchResult with sessionId and sessionName', () => {
    const results = searchAllTabs('docs', sessions);
    expect(results).toHaveLength(1);
    expect(results[0]?.title).toBe('D docs');
    expect(results[0]?.sessionId).toBe('id-3');
    expect(results[0]?.sessionName).toBe('Beta Research');
  });

  it('searches case-insensitively across all sessions', () => {
    const results = searchAllTabs('a.com', sessions);
    expect(results).toHaveLength(1);
    expect(results[0]?.url).toBe('https://a.com');
  });

  it('returns empty array on no match', () => {
    expect(searchAllTabs('xxxxxxx', sessions)).toHaveLength(0);
  });

  it('matches both URL and title', () => {
    const byUrl = searchAllTabs('b.com', sessions);
    const byTitle = searchAllTabs('B', sessions);
    expect(byUrl).toHaveLength(1);
    expect(byTitle.length).toBeGreaterThanOrEqual(1);
  });
});
