import { setMode } from '../state.js';
import { updateModeBadge } from '../ui/indicators.js';
import { getShadowRoot } from '../ui/shadow-root.js';
import { focusHiddenInput } from '../hidden-input.js';
import { move } from '../actions/navigation.js';
import { handleEnter } from '../actions/tab-actions.js';

/**
 * Handle a keydown event while in insert mode.
 * The main-doc hidden input always holds browser focus (preventing Vimium from
 * intercepting), so we drive the shadow search input manually here.
 */
export function handleInsertKey(key: string): void {
  if (key === 'Escape') {
    setMode('normal');
    updateModeBadge('normal');
    focusHiddenInput();
    return;
  }

  if (key === 'Enter') {
    void handleEnter();
    return;
  }

  if (key === 'ArrowDown') {
    move(1);
    return;
  }

  if (key === 'ArrowUp') {
    move(-1);
    return;
  }

  // Typing: forward to the shadow search input manually.
  const root = getShadowRoot();
  const searchInput = root?.querySelector<HTMLInputElement>('.search-input');
  if (!searchInput) return;

  if (key === 'Backspace') {
    searchInput.value = searchInput.value.slice(0, -1);
  } else if (key === 'Delete') {
    searchInput.value = '';
  } else if (key.length === 1) {
    searchInput.value += key;
  } else {
    return; // Nothing to forward (F-keys, PageUp, Tab, …)
  }

  searchInput.dispatchEvent(new Event('input', { bubbles: true }));
}
