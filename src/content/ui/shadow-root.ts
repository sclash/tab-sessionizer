let shadowRoot: ShadowRoot | null = null;
let overlayEl: HTMLElement | null = null;

export function createShadowRoot(): ShadowRoot {
  const host = document.createElement('div');
  host.id = 'tab-sessionizer-host';
  document.body.appendChild(host);
  shadowRoot = host.attachShadow({ mode: 'closed' });
  return shadowRoot;
}

export function getShadowRoot(): ShadowRoot | null {
  return shadowRoot;
}

export function getOverlayEl(): HTMLElement | null {
  return overlayEl;
}

export function setOverlayEl(el: HTMLElement | null): void {
  overlayEl = el;
}

export function destroyShadowRoot(): void {
  const host = document.getElementById('tab-sessionizer-host');
  if (host) host.remove();
  shadowRoot = null;
  overlayEl = null;
}
