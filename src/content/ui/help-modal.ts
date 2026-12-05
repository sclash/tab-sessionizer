import { getShadowRoot } from './shadow-root.js';
import { setMode } from '../state.js';
import { updateModeBadge } from './indicators.js';

let helpVisible = false;
let helpSelected = 0;

function visibleItems(root: ShadowRoot): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>('.help-item')).filter(
    (item) => !item.hidden
  );
}

function scrollSelectionIntoView(root: ShadowRoot, item: HTMLElement): void {
  const body = root.querySelector<HTMLElement>('.help-body');
  if (!body) return;

  const edge = 4;
  const itemTop = item.offsetTop;
  const itemBottom = itemTop + item.offsetHeight;
  const viewTop = body.scrollTop;
  const viewBottom = viewTop + body.clientHeight;
  const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);

  if (itemTop < viewTop + edge) {
    body.scrollTop = Math.max(0, Math.min(itemTop - edge, maxScroll));
  } else if (itemBottom > viewBottom - edge) {
    body.scrollTop = Math.min(itemBottom - body.clientHeight + edge, maxScroll);
  }
}

function paintSelection(): void {
  const root = getShadowRoot();
  if (!root) return;

  const items = visibleItems(root);
  if (items.length === 0) {
    helpSelected = 0;
    return;
  }
  helpSelected = Math.max(0, Math.min(items.length - 1, helpSelected));

  items.forEach((item, i) => item.classList.toggle('selected', i === helpSelected));

  const current = items[helpSelected];
  if (current) scrollSelectionIntoView(root, current);
}

function applyFilter(): void {
  const root = getShadowRoot();
  if (!root) return;

  const input = root.querySelector<HTMLInputElement>('.help-search');
  const query = (input?.value ?? '').trim().toLowerCase();

  root.querySelectorAll<HTMLElement>('.help-item').forEach((item) => {
    const text = (item.textContent ?? '').toLowerCase();
    item.hidden = query !== '' && !text.includes(query);
  });

  root.querySelectorAll<HTMLElement>('.help-section').forEach((section) => {
    const hasVisibleItem = Array.from(
      section.querySelectorAll<HTMLElement>('.help-item')
    ).some((item) => !item.hidden);
    section.hidden = !hasVisibleItem;
  });

  const anyVisible = Array.from(
    root.querySelectorAll<HTMLElement>('.help-item')
  ).some((item) => !item.hidden);
  const empty = root.querySelector<HTMLElement>('.help-empty');
  if (empty) empty.hidden = anyVisible;

  helpSelected = 0;
  paintSelection();
}

function updateCaretBlock(): void {
  const root = getShadowRoot();
  if (!root) return;
  const input = root.querySelector<HTMLInputElement>('.help-search');
  const pre = root.querySelector<HTMLPreElement>('.help-modal pre.caret-block');
  if (!input || !pre) return;

  const span = document.createElement('span');
  span.textContent = '\u00a0';
  pre.replaceChildren(document.createTextNode(input.value), span);
}

function activateHelpInsert(): void {
  const root = getShadowRoot();
  if (!root) return;
  const input = root.querySelector<HTMLInputElement>('.help-search');
  if (!input) return;

  input.classList.add('insert-mode');
  setMode('insert');
  updateModeBadge('insert');
  updateCaretBlock();
}

function exitHelpInsert(): void {
  const root = getShadowRoot();
  root?.querySelector<HTMLInputElement>('.help-search')?.classList.remove('insert-mode');
  setMode('normal');
  updateModeBadge('normal');
}

/**
 * Normal-mode keys while the help window is open.
 * Same vim logic as the rest of the UI: j/k move, i filters, Esc/? close.
 */
export function handleHelpNormalKey(key: string): void {
  const keyLower = key.toLowerCase();

  if (keyLower === 'escape' || key === '?') {
    hideHelp();
    return;
  }

  switch (keyLower) {
    case 'i':
      activateHelpInsert();
      break;
    case 'j':
    case 'arrowdown':
      moveHelpSelection(1);
      break;
    case 'k':
    case 'arrowup':
      moveHelpSelection(-1);
      break;
  }
}

/**
 * Insert-mode keys while the help window is open: typing filters the shortcut
 * list, arrows still move the selection, Esc returns to normal mode.
 */
export function handleHelpInsertKey(key: string): void {
  if (key === 'Escape') {
    exitHelpInsert();
    return;
  }

  if (key === 'Enter') {
    exitHelpInsert();
    return;
  }

  if (key === 'ArrowDown') {
    moveHelpSelection(1);
    return;
  }

  if (key === 'ArrowUp') {
    moveHelpSelection(-1);
    return;
  }

  const root = getShadowRoot();
  const input = root?.querySelector<HTMLInputElement>('.help-search');
  if (!input) return;

  if (key === 'Backspace') {
    input.value = input.value.slice(0, -1);
  } else if (key === 'Delete') {
    input.value = '';
  } else if (key.length === 1) {
    input.value += key;
  } else {
    return;
  }

  updateCaretBlock();
  applyFilter();
}

export function moveHelpSelection(delta: number): void {
  const root = getShadowRoot();
  if (!root) return;

  const items = visibleItems(root);
  if (items.length === 0) return;

  helpSelected = Math.max(0, Math.min(items.length - 1, helpSelected + delta));
  paintSelection();
}

export function showHelp(): void {
  helpVisible = true;
  helpSelected = 0;

  const root = getShadowRoot();
  if (!root) return;

  const helpModal = root.querySelector<HTMLElement>('.help-modal');
  if (!helpModal) return;

  const input = root.querySelector<HTMLInputElement>('.help-search');
  if (input) {
    input.value = '';
    input.classList.remove('insert-mode');
  }

  applyFilter();
  helpModal.classList.add('show');
}

export function hideHelp(): void {
  helpVisible = false;

  const root = getShadowRoot();
  if (root) {
    root.querySelector<HTMLElement>('.help-modal')?.classList.remove('show');
    const input = root.querySelector<HTMLInputElement>('.help-search');
    if (input) {
      input.value = '';
      input.classList.remove('insert-mode');
    }
    applyFilter();
  }

  setMode('normal');
  updateModeBadge('normal');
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
  helpSelected = 0;
}
