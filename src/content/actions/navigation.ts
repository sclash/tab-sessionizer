import * as state from '../state.js';
import { sortSessions, searchAllTabs } from '../data.js';
import type { Session } from '../../shared/types.js';
import { destroyShadowRoot, getShadowRoot } from '../ui/shadow-root.js';
import { render } from '../render.js';
import { removeHiddenInput } from '../hidden-input.js';
import { activateInsertMode, deactivateInsertMode } from '../keyboard/insert-mode.js';
import { updateModeBadge } from '../ui/indicators.js';
import { resetHelpState } from '../ui/help-modal.js';

function clearSearchInput(): void {
  const root = getShadowRoot();
  const input = root?.querySelector<HTMLInputElement>('.search-input');
  if (input) input.value = '';
}

export function enterTabsView(session?: Session): void {
  const filtered = state.getFiltered() as Session[];
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  state.setFocusedSession(s);
  state.setView('tabs');
  state.setFilteredTabs(null);
  state.setSelected(0);
  clearSearchInput();
  render();
}

export function exitTabsView(): void {
  const previousSessionId = state.getFocusedSession()?.id;
  state.setView('sessions');
  state.setFocusedSession(null);
  state.setFilteredTabs(null);
  state.setSelected(0);
  clearSearchInput();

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
  state.setMode('insert');
  clearSearchInput();
  activateInsertMode();
  updateModeBadge('insert');

  // Show all tabs initially (empty query)
  const results = searchAllTabs('', state.getSessions());
  state.setSearchResults(results);

  render();
}

export function exitSearchView(): void {
  state.setView('sessions');
  state.setSearchResults([]);
  state.setFocusedSession(null);
  state.setSelected(0);
  state.setMode('normal');
  deactivateInsertMode();
  updateModeBadge('normal');
  clearSearchInput();
  render();
}

export function move(delta: number): void {
  const view = state.getView();
  let length: number;

  if (view === 'sessions') {
    length = state.getFiltered().length;
  } else if (view === 'tabs') {
    // Use filteredTabs count when a filter is active
    const ft = state.getFilteredTabs();
    length = ft !== null ? ft.length : (state.getFocusedSession()?.tabs.length ?? 0);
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
  removeHiddenInput();
  resetHelpState();
  state.setVisible(false);
  state.setSelected(0);
  state.setMode('normal');
  state.setView('sessions');
  state.setFocusedSession(null);
  state.setFilteredTabs(null);
  state.setSelectSessionFor(null);
  state.setMovingTab(null);
  state.setCommandBuffer('');
  state.setSearchResults([]);
}
