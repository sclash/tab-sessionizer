import * as state from '../state.js';
import { sortSessions, searchAllTabs } from '../data.js';
import type { Session } from '../../shared/types.js';
import { destroyShadowRoot } from '../ui/shadow-root.js';
import { render } from '../render.js';

export function enterTabsView(session?: Session): void {
  const filtered = state.getFiltered() as Session[];
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  state.setFocusedSession(s);
  state.setView('tabs');
  state.setSelected(0);
  render();
}

export function exitTabsView(): void {
  const previousSessionId = state.getFocusedSession()?.id;
  state.setView('sessions');
  state.setFocusedSession(null);
  state.setSelected(0);

  if (previousSessionId) {
    const filtered = state.getFiltered() as Session[];
    const idx = filtered.findIndex(s => s.id === previousSessionId);
    if (idx >= 0) state.setSelected(idx);
  }

  render();
}

export function enterSearchView(): void {
  state.setView('search');
  state.setSelected(0);

  // Compute search results from all sessions with empty query to start
  const results = searchAllTabs('', state.getSessions());
  state.setSearchResults(results);

  render();
}

export function exitSearchView(): void {
  state.setView('sessions');
  state.setSearchResults([]);
  state.setFocusedSession(null);
  state.setSelected(0);
  render();
}

export function move(delta: number): void {
  const view = state.getView();
  let length: number;

  if (view === 'sessions') {
    length = state.getFiltered().length;
  } else if (view === 'tabs') {
    length = state.getFocusedSession()?.tabs.length ?? 0;
  } else {
    length = state.getSearchResults().length;
  }

  if (length === 0) return;

  const current = state.getSelected();
  const next = Math.max(0, Math.min(length - 1, current + delta));
  state.setSelected(next);
  render();
}

export function destroy(): void {
  destroyShadowRoot();
  state.setVisible(false);
  state.setSelected(0);
  state.setMode('normal');
  state.setView('sessions');
  state.setFocusedSession(null);
  state.setSelectSessionFor(null);
  state.setCommandBuffer('');
  state.setSearchResults([]);
}
