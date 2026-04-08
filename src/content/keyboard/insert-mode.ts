import { setMode } from '../state.js';
import { updateModeBadge } from '../ui/indicators.js';
import { getShadowRoot } from '../ui/shadow-root.js';
import { move } from '../actions/navigation.js';
import { handleEnter } from '../actions/tab-actions.js';

/**
 * Handle a keydown event in insert mode.
 * Returns true if the key was handled (caller should preventDefault).
 * Returns false if the input element should handle the key natively.
 */
export function handleInsertKey(key: string, inputEl: HTMLInputElement | null): boolean {
  const keyLower = key.toLowerCase();

  if (keyLower === 'escape') {
    setMode('normal');
    updateModeBadge('normal');
    if (inputEl) inputEl.blur();
    // Focus the hidden input so normal mode keyboard events are captured
    const root = getShadowRoot();
    const hiddenInput = root?.querySelector<HTMLInputElement>('.hidden-input');
    if (hiddenInput) hiddenInput.focus();
    return true;
  }

  if (keyLower === 'enter') {
    void handleEnter();
    return true;
  }

  if (keyLower === 'arrowdown') {
    move(1);
    return true;
  }

  if (keyLower === 'arrowup') {
    move(-1);
    return true;
  }

  // All other keys — let the input handle them natively
  return false;
}
