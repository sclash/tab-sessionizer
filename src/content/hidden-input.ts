let hiddenInput: HTMLInputElement | null = null;

/**
 * Creates a hidden <input> in the MAIN document (not shadow DOM) and focuses it.
 * Because document.activeElement is an actual <input>, Vimium recognises it as an
 * editable element and skips its key handling entirely — no need to disable Vimium.
 */
export function createHiddenInput(): void {
  if (hiddenInput) return;
  hiddenInput = document.createElement('input');
  hiddenInput.type = 'text';
  hiddenInput.setAttribute('aria-hidden', 'true');
  hiddenInput.tabIndex = -1;
  hiddenInput.style.cssText =
    'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none';
  document.body.appendChild(hiddenInput);
  hiddenInput.focus();
}

export function focusHiddenInput(): void {
  hiddenInput?.focus();
}

export function removeHiddenInput(): void {
  hiddenInput?.remove();
  hiddenInput = null;
}
