import { getVisible, getMode } from '../state.js';
import { getShadowRoot } from '../ui/shadow-root.js';
import { handleNormalKey } from './normal-mode.js';
import { handleInsertKey } from './insert-mode.js';
import { isPromptVisible } from '../ui/prompt-modal.js';
import { isConfirmVisible } from '../ui/confirm-modal.js';

// Keys we never intercept so modifier-only combos stay transparent.
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);

/**
 * Forward a key press to a shadow-DOM <input> by updating its value directly and
 * dispatching a synthetic `input` event so live-filter listeners fire.
 * Because the input is never browser-focused (the main-doc hidden input always
 * holds focus), we must drive it manually.
 */
function forwardKeyToInput(key: string, selector: string): void {
  const root = getShadowRoot();
  const input = root?.querySelector<HTMLInputElement>(selector);
  if (!input) return;

  if (key === 'Backspace') {
    input.value = input.value.slice(0, -1);
  } else if (key === 'Delete') {
    input.value = '';
  } else if (key.length === 1) {
    // Single printable character (e.key for printable chars is exactly 1 code-unit)
    input.value += key;
  } else {
    return; // Nothing to forward (F-keys, PageUp, etc.)
  }
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function handleKeydown(e: KeyboardEvent): void {
  if (!getVisible()) return;

  // Let modifier-only key events pass through untouched.
  if (MODIFIER_KEYS.has(e.key)) return;

  // Let Ctrl/Meta combos (Ctrl+C, Ctrl+V, Ctrl+Z …) through so the browser handles
  // them normally.  AltGr on European keyboards sends ctrlKey+altKey, so exclude that.
  if ((e.ctrlKey || e.metaKey) && !e.altKey) return;

  // ── Full intercept ────────────────────────────────────────────────────────────
  // stopImmediatePropagation:  blocks other window-level listeners (Vimium if it
  //   registered at window).
  // stopPropagation:           blocks document-level listeners (Vimium if it
  //   registered at document capture) from ever seeing the event.
  // preventDefault:            prevents browser defaults (scrolling, typing, …).
  //
  // Typing forwarding to shadow inputs is done manually below.
  e.stopImmediatePropagation();
  e.stopPropagation();
  e.preventDefault();

  const mode = getMode();

  // ── Prompt modal ──────────────────────────────────────────────────────────────
  if (isPromptVisible()) {
    const kl = e.key.toLowerCase();
    if (kl === 'escape' || kl === 'enter') {
      void handleNormalKey(e.key, e.shiftKey);
    } else {
      forwardKeyToInput(e.key, '.prompt-input');
    }
    return;
  }

  // ── Confirm modal ─────────────────────────────────────────────────────────────
  if (isConfirmVisible()) {
    const kl = e.key.toLowerCase();
    if (kl === 'escape' || kl === 'enter') {
      void handleNormalKey(e.key, e.shiftKey);
    }
    return;
  }

  // ── Insert mode ───────────────────────────────────────────────────────────────
  if (mode === 'insert') {
    handleInsertKey(e.key);
    return;
  }

  // ── Normal mode ───────────────────────────────────────────────────────────────
  void handleNormalKey(e.key, e.shiftKey);
}

export function registerKeyboardHandler(): void {
  window.addEventListener('keydown', handleKeydown, true); // capture phase
}

export function unregisterKeyboardHandler(): void {
  window.removeEventListener('keydown', handleKeydown, true);
}
