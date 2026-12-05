import { setMode } from '../state.js';
import { updateModeBadge } from '../ui/indicators.js';
import { getShadowRoot } from '../ui/shadow-root.js';
import { focusHiddenInput } from '../hidden-input.js';
import { move } from '../actions/navigation.js';
import { handleEnter } from '../actions/tab-actions.js';
import { isHelpVisible, handleHelpInsertKey } from '../ui/help-modal.js';

export function activateInsertMode(): void {
  const root = getShadowRoot();
  const input = root?.querySelector<HTMLInputElement>('.search-input');
  if (input) input.classList.add('insert-mode');
  updateCaretBlock('');
}

export function deactivateInsertMode(): void {
  const root = getShadowRoot();
  const input = root?.querySelector<HTMLInputElement>('.search-input');
  if (input) input.classList.remove('insert-mode');
}

function updateCaretBlock(text: string): void {
  const root = getShadowRoot();
  const pre = root?.querySelector<HTMLPreElement>('.palette pre.caret-block');
  if (!pre) return;
  // Show text before cursor + block cursor span (cursor always at end)
  const textNode = document.createTextNode(text);
  const span = document.createElement('span');
  span.textContent = text.length > 0 ? '\u00a0' : '\u00a0'; // non-breaking space as block cursor
  pre.replaceChildren(textNode, span);
}

/**
 * Handle a keydown event while in insert mode.
 * The main-doc hidden input always holds browser focus (preventing Vimium from
 * intercepting), so we drive the shadow search input manually here.
 */
export function handleInsertKey(key: string): void {
  // The help window owns its own filter field and caret block.
  if (isHelpVisible()) {
    handleHelpInsertKey(key);
    return;
  }

  if (key === 'Escape') {
    setMode('normal');
    updateModeBadge('normal');
    deactivateInsertMode();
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

  updateCaretBlock(searchInput.value);
  searchInput.dispatchEvent(new Event('input', { bubbles: true }));
}
