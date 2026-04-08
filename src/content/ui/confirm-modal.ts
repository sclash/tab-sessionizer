import { getShadowRoot } from './shadow-root.js';

let confirmCallback: (() => void) | null = null;

export function showConfirm(message: string, onConfirm: () => void, onCancel?: () => void): void {
  const root = getShadowRoot();
  if (!root) return;

  const confirmModal = root.querySelector<HTMLElement>('.confirm-modal');
  if (!confirmModal) return;

  const msgEl = confirmModal.querySelector<HTMLElement>('.confirm-message');
  if (msgEl) msgEl.textContent = message;

  confirmCallback = onConfirm;
  confirmModal.classList.add('show');
}

export function executeConfirm(): void {
  const root = getShadowRoot();
  if (!root) return;

  const confirmModal = root.querySelector<HTMLElement>('.confirm-modal');
  if (confirmModal) confirmModal.classList.remove('show');

  if (confirmCallback) {
    confirmCallback();
    confirmCallback = null;
  }
}

export function cancelConfirm(): void {
  const root = getShadowRoot();
  if (!root) return;

  const confirmModal = root.querySelector<HTMLElement>('.confirm-modal');
  if (confirmModal) confirmModal.classList.remove('show');
  confirmCallback = null;
}

export function hideConfirm(): void {
  cancelConfirm();
}

export function isConfirmVisible(): boolean {
  const root = getShadowRoot();
  if (!root) return false;
  const confirmModal = root.querySelector<HTMLElement>('.confirm-modal');
  return confirmModal?.classList.contains('show') ?? false;
}

export function resetConfirmState(): void {
  confirmCallback = null;
}
