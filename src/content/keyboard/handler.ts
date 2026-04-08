import { getVisible, getMode } from '../state.js';
import { getShadowRoot } from '../ui/shadow-root.js';
import { handleNormalKey } from './normal-mode.js';
import { handleInsertKey } from './insert-mode.js';

function handleKeydown(e: KeyboardEvent): void {
  // If the UI is not visible, do nothing
  if (!getVisible()) return;

  // Stop propagation when visible to prevent Vimium and other extensions
  // from intercepting our keys (capture phase)
  e.stopPropagation();

  const mode = getMode();

  if (mode === 'insert') {
    const root = getShadowRoot();
    const inputEl = root?.querySelector<HTMLInputElement>('.search-input') ?? null;
    const handled = handleInsertKey(e.key, inputEl);
    if (handled) {
      e.preventDefault();
    }
    return;
  }

  // Normal mode
  e.preventDefault();
  void handleNormalKey(e.key, e.shiftKey);
}

export function registerKeyboardHandler(): void {
  window.addEventListener('keydown', handleKeydown, true); // capture phase
}

export function unregisterKeyboardHandler(): void {
  window.removeEventListener('keydown', handleKeydown, true);
}
