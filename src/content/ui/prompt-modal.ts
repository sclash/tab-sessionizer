import { getShadowRoot } from './shadow-root.js';

let promptCallback: ((value: string) => void) | null = null;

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
  if (inputEl) inputEl.value = defaultValue;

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
