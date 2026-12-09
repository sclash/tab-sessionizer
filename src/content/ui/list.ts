import type { Session, SessionTab, SearchResult } from '../../shared/types.js';
import { browserFaviconUrl, displayTitleFromUrl, siteFaviconUrl } from '../../shared/tab-display.js';

/* ------------------------------------------------------------------ *
 * Keyed list reconciliation
 *
 * Rebuilding the whole <ul> with innerHTML on every render destroys the
 * favicon <img> nodes; even when the bytes are cached the browser has to
 * decode and repaint them, which shows up as the icons "blinking" while
 * scrolling. We keep the row (and its <img>) nodes alive and only patch
 * what changed, so favicons are never re-fetched on selection moves.
 * ------------------------------------------------------------------ */

type ItemSpec = {
  key: string;
  create: () => HTMLLIElement;
  update: (li: HTMLLIElement) => void;
};

type ListState = {
  view: string;
  nodes: Map<string, HTMLLIElement>;
};

const listStates = new WeakMap<HTMLUListElement, ListState>();

function reconcile(ul: HTMLUListElement, view: string, specs: ItemSpec[]): void {
  let state = listStates.get(ul);
  if (!state || state.view !== view) {
    ul.textContent = '';
    state = { view, nodes: new Map() };
    listStates.set(ul, state);
  }

  const next = new Map<string, HTMLLIElement>();
  let cursor: Element | null = ul.firstElementChild;

  for (const spec of specs) {
    let li = state.nodes.get(spec.key);
    if (!li) {
      li = spec.create();
    }
    spec.update(li);
    next.set(spec.key, li);

    // Only touch the DOM when the row is missing or out of order — moving
    // unchanged rows around on every keypress is pure churn.
    if (cursor === li) {
      cursor = cursor.nextElementSibling;
    } else {
      ul.insertBefore(li, cursor);
    }
  }

  // Drop rows that are no longer part of the list.
  while (cursor) {
    const nextCursor = cursor.nextElementSibling;
    cursor.remove();
    cursor = nextCursor;
  }

  state.nodes = next;
}

function createEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function setText(node: Element | null, text: string): void {
  if (node && node.textContent !== text) node.textContent = text;
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function createFavicon(className: string): HTMLImageElement {
  const img = document.createElement('img');
  img.className = className;
  img.alt = '';
  img.draggable = false;
  return img;
}

function faviconCandidates(url: string | undefined, pageUrl: string | undefined): string[] {
  const candidates = [url ?? ''];
  if (pageUrl !== undefined) {
    candidates.push(browserFaviconUrl(pageUrl), siteFaviconUrl(pageUrl));
  }
  return [...new Set(candidates.filter(candidate => candidate !== ''))];
}

function setFavicon(img: HTMLImageElement, url: string | undefined, pageUrl?: string): void {
  const candidates = faviconCandidates(url, pageUrl);
  const src = candidates[0];

  if (src === undefined) {
    img.removeAttribute('src');
    return;
  }

  // Do not retry a favicon the browser already failed to load — retrying on
  // every keystroke would flicker the slot and hammer the network.
  if (img.dataset.failed === src) return;

  // A fallback is already being attempted (or the primary is loading).
  const current = img.getAttribute('src');
  if (current !== null && candidates.includes(current)) return;

  let attempt = 0;
  img.onerror = () => {
    attempt += 1;
    const next = candidates[attempt];
    if (next !== undefined) {
      img.src = next;
      return;
    }
    img.dataset.failed = src;
    img.removeAttribute('src');
  };
  img.src = src;
}

function syncPreview(preview: HTMLElement, tabs: SessionTab[]): void {
  const shown = tabs.slice(0, 3);
  const images = Array.from(preview.querySelectorAll<HTMLImageElement>('img'));

  shown.forEach((tab, i) => {
    let img = images[i];
    if (!img) {
      img = createFavicon('');
      const moreEl = preview.querySelector('.more-tabs');
      preview.insertBefore(img, moreEl);
    }
    setFavicon(img, tab.favIconUrl, tab.url);
  });

  for (let i = shown.length; i < images.length; i++) {
    images[i]?.remove();
  }

  const overflow = tabs.length > 3 ? `+${tabs.length - 3}` : '';
  let more = preview.querySelector<HTMLElement>('.more-tabs');
  if (!overflow) {
    more?.remove();
  } else {
    if (!more) {
      more = createEl('span', 'more-tabs');
      preview.appendChild(more);
    }
    setText(more, overflow);
  }
}

function scrollActiveIntoView(ul: HTMLUListElement): void {
  const active = ul.querySelector<HTMLElement>('li.active');
  if (!active) return;

  // Scroll only the list viewport, clamped to its real bounds. scrollIntoView()
  // walks every scrollable ancestor (including the page) and fights the smooth
  // wheel/keyboard scroll, which is another source of the "blinking" feel.
  const edge = 4;
  const itemTop = active.offsetTop;
  const itemBottom = itemTop + active.offsetHeight;
  const viewTop = ul.scrollTop;
  const viewBottom = viewTop + ul.clientHeight;
  const maxScroll = Math.max(0, ul.scrollHeight - ul.clientHeight);

  if (itemTop < viewTop + edge) {
    ul.scrollTop = Math.max(0, Math.min(itemTop - edge, maxScroll));
  } else if (itemBottom > viewBottom - edge) {
    ul.scrollTop = Math.min(itemBottom - ul.clientHeight + edge, maxScroll);
  }
}

export function renderSessionList(
  sessions: Session[],
  selectedIndex: number,
  activeSessionId: string | null
): void {
  // This function is intended to be called with a <ul> element to populate.
  // Returns nothing — callers use buildSessionListItems directly.
  // For DOM-based rendering, use buildSessionListItems below.
}

export function buildSessionListItems(
  ul: HTMLUListElement,
  sessions: Session[],
  selectedIndex: number,
  activeSessionId: string | null,
  openSessionIds: string[],
  onSelect: (index: number) => void
): void {
  if (sessions.length === 0) {
    reconcile(ul, 'sessions', [
      {
        key: '@empty',
        create: () => createEl('li', 'empty-message', 'No sessions saved. Press Alt+N to create one.'),
        update: () => {},
      },
    ]);
    return;
  }

  const specs: ItemSpec[] = sessions.map((item, i) => ({
    key: `s:${item.id}`,
    create: () => {
      const li = createEl('li');
      const info = createEl('div', 'session-info');
      info.appendChild(createEl('div', 'session-name'));

      const meta = createEl('div', 'session-meta');
      meta.appendChild(createEl('span', 'session-meta-count'));
      meta.appendChild(createEl('span', 'session-badge'));
      info.appendChild(meta);

      li.appendChild(info);
      li.appendChild(createEl('div', 'tab-preview'));
      return li;
    },
    update: (li) => {
      li.className = i === selectedIndex ? 'active' : '';
      li.onclick = () => onSelect(i);

      setText(li.querySelector('.session-name'), item.name);
      setText(
        li.querySelector('.session-meta-count'),
        `${item.tabs.length} tab${item.tabs.length === 1 ? '' : 's'}`
      );

      const badge = li.querySelector<HTMLElement>('.session-badge');
      if (badge) {
        if (activeSessionId && activeSessionId === item.id) {
          badge.className = 'session-badge active';
          setText(badge, 'ACTIVE');
        } else if (openSessionIds.includes(item.id)) {
          badge.className = 'session-badge open';
          setText(badge, 'OPEN');
        } else {
          badge.className = 'session-badge';
          setText(badge, '');
        }
      }

      const preview = li.querySelector<HTMLElement>('.tab-preview');
      if (preview) syncPreview(preview, item.tabs);
    },
  }));

  reconcile(ul, 'sessions', specs);
  scrollActiveIntoView(ul);
}

export function buildTabListItems(
  ul: HTMLUListElement,
  tabs: SessionTab[],
  selectedIndex: number,
  view: 'tabs' | 'search',
  onSelect: (index: number) => void
): void {
  if (tabs.length === 0) {
    reconcile(ul, `tabs:${view}`, [
      {
        key: '@empty',
        create: () => createEl('li', 'empty-message', 'No tabs in this session'),
        update: () => {},
      },
    ]);
    return;
  }

  const specs: ItemSpec[] = tabs.map((item, i) => ({
    key: `t:${i}:${item.url}`,
    create: () => {
      const li = createEl('li');
      li.appendChild(createFavicon('favicon'));

      const info = createEl('div', 'tab-info');
      info.appendChild(createEl('div', 'tab-title'));
      info.appendChild(createEl('div', 'tab-url'));
      li.appendChild(info);
      return li;
    },
    update: (li) => {
      li.className = i === selectedIndex ? 'active' : '';
      li.onclick = () => onSelect(i);

      const img = li.querySelector<HTMLImageElement>('.favicon');
      if (img) setFavicon(img, item.favIconUrl, item.url);

      const title = item.title.trim();
      setText(li.querySelector('.tab-title'), title !== '' ? item.title : displayTitleFromUrl(item.url));
      setText(li.querySelector('.tab-url'), hostnameOf(item.url));
    },
  }));

  reconcile(ul, `tabs:${view}`, specs);
  scrollActiveIntoView(ul);
}

export function buildSearchResultItems(
  ul: HTMLUListElement,
  results: SearchResult[],
  selectedIndex: number,
  onSelect: (index: number) => void
): void {
  if (results.length === 0) {
    reconcile(ul, 'search', [
      {
        key: '@empty',
        create: () => createEl('li', 'empty-message', 'No tabs found'),
        update: () => {},
      },
    ]);
    return;
  }

  const specs: ItemSpec[] = results.map((item, i) => ({
    key: `r:${i}:${item.sessionId}:${item.url}`,
    create: () => {
      const li = createEl('li');
      li.appendChild(createFavicon('favicon'));

      const info = createEl('div', 'tab-info');
      info.appendChild(createEl('div', 'tab-title'));
      info.appendChild(createEl('div', 'tab-url'));
      li.appendChild(info);

      li.appendChild(createEl('span', 'session-tag'));
      return li;
    },
    update: (li) => {
      li.className = i === selectedIndex ? 'active' : '';
      li.onclick = () => onSelect(i);

      const img = li.querySelector<HTMLImageElement>('.favicon');
      if (img) setFavicon(img, item.favIconUrl, item.url);

      const title = item.title.trim();
      setText(li.querySelector('.tab-title'), title !== '' ? item.title : displayTitleFromUrl(item.url));
      setText(li.querySelector('.tab-url'), hostnameOf(item.url));
      setText(li.querySelector('.session-tag'), item.sessionName ?? '');
    },
  }));

  reconcile(ul, 'search', specs);
  scrollActiveIntoView(ul);
}
