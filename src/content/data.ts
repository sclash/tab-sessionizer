import type { Session, SortMode, SearchResult } from '../shared/types.js';

export function sortSessions(sessions: readonly Session[], mode: SortMode): Session[] {
  const copy = [...sessions];
  if (mode === 'recent') {
    copy.sort((a, b) => b.lastUsed - a.lastUsed);
  } else {
    copy.sort((a, b) => a.name.localeCompare(b.name));
  }
  return copy;
}

export function filterSessions(sessions: readonly Session[], query: string): Session[] {
  if (query === '') return [...sessions];
  const q = query.toLowerCase();
  return sessions.filter(s => s.name.toLowerCase().includes(q));
}

export function searchAllTabs(query: string, sessions: readonly Session[]): SearchResult[] {
  if (query === '') return [];
  const q = query.toLowerCase();
  const results: SearchResult[] = [];
  for (const session of sessions) {
    for (const tab of session.tabs) {
      if (
        tab.title.toLowerCase().includes(q) ||
        tab.url.toLowerCase().includes(q)
      ) {
        results.push({
          ...tab,
          sessionId: session.id,
          sessionName: session.name,
        });
      }
    }
  }
  return results;
}
