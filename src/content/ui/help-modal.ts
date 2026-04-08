import { getShadowRoot } from './shadow-root.js';

let helpVisible = false;

export function showHelp(): void {
  helpVisible = true;
  const root = getShadowRoot();
  if (!root) return;
  const helpModal = root.querySelector<HTMLElement>('.help-modal');
  if (helpModal) {
    helpModal.classList.add('show');
  }
}

export function hideHelp(): void {
  helpVisible = false;
  const root = getShadowRoot();
  if (!root) return;
  const helpModal = root.querySelector<HTMLElement>('.help-modal');
  if (helpModal) {
    helpModal.classList.remove('show');
  }
}

export function toggleHelp(): void {
  if (helpVisible) {
    hideHelp();
  } else {
    showHelp();
  }
}

export function isHelpVisible(): boolean {
  return helpVisible;
}

export function resetHelpState(): void {
  helpVisible = false;
}
