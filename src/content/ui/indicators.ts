import { getShadowRoot } from './shadow-root.js';
import type { Mode, View, SortMode } from '../../shared/types.js';

export function updateModeBadge(mode: Mode): void {
  const root = getShadowRoot();
  if (!root) return;
  const modeIndicator = root.querySelector<HTMLElement>('.mode-indicator');
  if (modeIndicator) {
    modeIndicator.textContent = mode.toUpperCase();
    modeIndicator.classList.toggle('insert', mode === 'insert');
  }
}

export function updateViewBadge(view: View): void {
  const root = getShadowRoot();
  if (!root) return;
  const viewIndicator = root.querySelector<HTMLElement>('.view-indicator');
  if (viewIndicator) {
    viewIndicator.textContent = view.toUpperCase();
  }
}

export function updateSortBadge(sortBy: SortMode): void {
  const root = getShadowRoot();
  if (!root) return;
  const sortIndicator = root.querySelector<HTMLElement>('.sort-indicator');
  if (sortIndicator) {
    sortIndicator.textContent = sortBy === 'recent' ? 'Sorted by: Recent' : 'Sorted by: A-Z';
  }
}

const VIEW_HINTS: Record<View, string> = {
  sessions: 'j/k move \u00b7 Enter open \u00b7 l tabs \u00b7 s sort \u00b7 q quit \u00b7 ? help',
  tabs: 'j/k move \u00b7 Enter open \u00b7 h back \u00b7 q quit \u00b7 ? help',
  search: 'j/k move \u00b7 Enter open \u00b7 h back \u00b7 q quit \u00b7 ? help',
};

export function updateFooterHints(view: View): void {
  const root = getShadowRoot();
  if (!root) return;
  const hints = root.querySelector<HTMLElement>('.footer-hints');
  if (hints) {
    hints.textContent = VIEW_HINTS[view];
  }
}

export function updateHeaderTitle(title: string): void {
  const root = getShadowRoot();
  if (!root) return;
  const headerTitle = root.querySelector<HTMLElement>('.header-title');
  if (headerTitle) {
    headerTitle.textContent = title;
  }
}

export function updateActiveSessionBadge(sessionName: string | null): void {
  const root = getShadowRoot();
  if (!root) return;
  const badge = root.querySelector<HTMLElement>('.active-session-badge');
  if (badge) {
    if (sessionName) {
      badge.textContent = `Active: ${sessionName}`;
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  }
}
