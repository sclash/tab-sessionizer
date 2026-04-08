import * as state from './state.js';
import { getShadowRoot } from './ui/shadow-root.js';
import {
  buildSessionListItems,
  buildTabListItems,
  buildSearchResultItems,
} from './ui/list.js';
import {
  updateViewBadge,
  updateHeaderTitle,
  updateActiveSessionBadge,
  updateSortBadge,
} from './ui/indicators.js';

export function render(): void {
  const root = getShadowRoot();
  if (!root) return;

  const ul = root.querySelector<HTMLUListElement>('ul');
  if (!ul) return;

  const view = state.getView();
  const selected = state.getSelected();
  const activeSession = state.getActiveSession();
  const activeSessionId = activeSession?.id ?? null;

  if (view === 'sessions') {
    const filtered = state.getFiltered();
    buildSessionListItems(ul, filtered, selected, activeSessionId, (i) => {
      state.setSelected(i);
      render();
    });
    updateHeaderTitle('Sessions');
  } else if (view === 'tabs') {
    const focusedSession = state.getFocusedSession();
    const tabs = (focusedSession?.tabs ?? []) as import('../shared/types.js').SessionTab[];
    buildTabListItems(ul, tabs, selected, 'tabs', (i) => {
      state.setSelected(i);
      render();
    });
    updateHeaderTitle(focusedSession?.name ?? 'Tabs');
  } else if (view === 'search') {
    const results = state.getSearchResults();
    buildSearchResultItems(ul, results, selected, (i) => {
      state.setSelected(i);
      render();
    });
    updateHeaderTitle('Search All Tabs');
  }

  updateViewBadge(view);
  updateActiveSessionBadge(activeSession?.name ?? null);
  updateSortBadge(state.getSortBy());
}
