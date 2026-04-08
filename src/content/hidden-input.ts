import { getShadowRoot } from './ui/shadow-root.js';

export function focusHiddenInput(): void {
  const root = getShadowRoot();
  const input = root?.querySelector<HTMLElement>('.ts-hidden-input');
  input?.focus();
}
