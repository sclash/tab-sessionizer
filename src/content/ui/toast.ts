import { getShadowRoot } from './shadow-root.js';
import { palette } from './styles.js';
import type { ToastType } from '../../shared/types.js';

let toastTimeout: ReturnType<typeof setTimeout> | null = null;

export function showToast(message: string, type: ToastType): void {
  const root = getShadowRoot();
  if (!root) return;

  const toast = root.querySelector<HTMLElement>('.toast');
  if (!toast) return;

  const icon = toast.querySelector<HTMLElement>('.icon');
  const msg = toast.querySelector<HTMLElement>('.message');

  if (!icon || !msg) return;

  if (type === 'success') {
    icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
    toast.style.borderColor = palette.borderSelected;
    icon.style.color = palette.fgBright;
  } else if (type === 'info') {
    icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    toast.style.borderColor = palette.borderActive;
    icon.style.color = palette.fgMuted;
  } else {
    icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
    toast.style.borderColor = palette.critical;
    icon.style.color = palette.critical;
  }

  msg.textContent = message;
  toast.classList.add('show');

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
    toastTimeout = null;
  }, 2500);
}
