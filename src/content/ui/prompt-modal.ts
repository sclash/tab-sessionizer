import { getShadowRoot } from './shadow-root.js';

let promptCallback: ((value: string) => void) | null = null;
let caretSyncCleanup: (() => void) | null = null;

function syncCaretBlock(inputEl: HTMLInputElement): void {
  const pre = inputEl.closest('.search-wrapper')?.querySelector<HTMLPreElement>('pre.caret-block');
  if (!pre) return;
  const pos = inputEl.selectionStart ?? inputEl.value.length;
  const before = inputEl.value.slice(0, pos);
  const cursorChar = inputEl.value[pos] ?? '\u00a0';
  const after = inputEl.value.slice(pos + 1);
  const span = document.createElement('span');
  span.textContent = cursorChar;
  pre.replaceChildren(document.createTextNode(before), span, document.createTextNode(after));
}

function activatePromptCaret(inputEl: HTMLInputElement): void {
  inputEl.classList.add('insert-mode');
  syncCaretBlock(inputEl);
  const handler = () => syncCaretBlock(inputEl);
  inputEl.addEventListener('input', handler);
  inputEl.addEventListener('keyup', handler);
  inputEl.addEventListener('mouseup', handler);
  inputEl.addEventListener('click', handler);
  caretSyncCleanup = () => {
    inputEl.removeEventListener('input', handler);
    inputEl.removeEventListener('keyup', handler);
    inputEl.removeEventListener('mouseup', handler);
    inputEl.removeEventListener('click', handler);
    inputEl.classList.remove('insert-mode');
  };
}

function deactivatePromptCaret(): void {
  caretSyncCleanup?.();
  caretSyncCleanup = null;
}

export function showPrompt(
  message: string,
  defaultValue: string,
  onSubmit: (value: string) => void,
  onCancel?: () => void
): void {
  const root = getShadowRoot();
  if (!root) return;

  const promptModal = root.querySelector<HTMLElement>('.prompt-modal');
  if (!promptModal) return;

  const msgEl = promptModal.querySelector<HTMLElement>('.prompt-message');
  const inputEl = promptModal.querySelector<HTMLInputElement>('.prompt-input');

  if (msgEl) msgEl.textContent = message;
  if (inputEl) {
    inputEl.value = defaultValue;
    activatePromptCaret(inputEl);
  }

  promptCallback = onSubmit;
  promptModal.classList.add('show');
}

export function executePrompt(): void {
  const root = getShadowRoot();
  if (!root) return;

  const promptModal = root.querySelector<HTMLElement>('.prompt-modal');
  const inputEl = promptModal?.querySelector<HTMLInputElement>('.prompt-input');
  const value = inputEl?.value ?? '';

  if (promptModal) promptModal.classList.remove('show');
  deactivatePromptCaret();

  if (promptCallback) {
    const cb = promptCallback;
    promptCallback = null; // clear BEFORE calling so recursive showPrompt isn't overwritten
    cb(value);
  }
}

export function cancelPrompt(): void {
  const root = getShadowRoot();
  if (!root) return;

  const promptModal = root.querySelector<HTMLElement>('.prompt-modal');
  if (promptModal) promptModal.classList.remove('show');
  deactivatePromptCaret();
  promptCallback = null;
}

export function hidePrompt(): void {
  cancelPrompt();
}

export function isPromptVisible(): boolean {
  const root = getShadowRoot();
  if (!root) return false;
  const promptModal = root.querySelector<HTMLElement>('.prompt-modal');
  return promptModal?.classList.contains('show') ?? false;
}

export function resetPromptState(): void {
  promptCallback = null;
}
