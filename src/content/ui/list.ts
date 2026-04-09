import type { Session, SessionTab, SearchResult } from '../../shared/types.js';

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
  ul.innerHTML = '';

  if (sessions.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-message';
    li.textContent = 'No sessions saved. Press Alt+N to create one.';
    ul.appendChild(li);
    return;
  }

  sessions.forEach((item, i) => {
    const li = document.createElement('li');
    li.className = i === selectedIndex ? 'active' : '';

    const info = document.createElement('div');
    info.className = 'session-info';

    const name = document.createElement('div');
    name.className = 'session-name';
    name.textContent = item.name;

    const meta = document.createElement('div');
    meta.className = 'session-meta';
    meta.textContent = `${item.tabs.length} tab${item.tabs.length !== 1 ? 's' : ''}`;

    if (activeSessionId && activeSessionId === item.id) {
      const activeBadge = document.createElement('span');
      activeBadge.className = 'active-badge';
      activeBadge.textContent = 'ACTIVE';
      meta.appendChild(activeBadge);
    } else if (openSessionIds.includes(item.id)) {
      const openBadge = document.createElement('span');
      openBadge.className = 'open-badge';
      openBadge.textContent = 'OPEN';
      meta.appendChild(openBadge);
    }

    info.appendChild(name);
    info.appendChild(meta);
    li.appendChild(info);

    if (item.tabs.length > 0) {
      const preview = document.createElement('div');
      preview.className = 'tab-preview';
      const previewTabs = item.tabs.slice(0, 3);
      previewTabs.forEach(tab => {
        const img = document.createElement('img');
        img.src = tab.favIconUrl || '';
        img.alt = '';
        img.onerror = () => { img.style.display = 'none'; };
        preview.appendChild(img);
      });
      if (item.tabs.length > 3) {
        const more = document.createElement('span');
        more.className = 'more-tabs';
        more.textContent = `+${item.tabs.length - 3}`;
        preview.appendChild(more);
      }
      li.appendChild(preview);
    }

    li.onclick = () => onSelect(i);
    ul.appendChild(li);
  });

  const activeItem = ul.querySelector<HTMLElement>('li.active');
  if (activeItem) {
    activeItem.scrollIntoView({ block: 'nearest' });
  }
}

export function buildTabListItems(
  ul: HTMLUListElement,
  tabs: SessionTab[],
  selectedIndex: number,
  view: 'tabs' | 'search',
  onSelect: (index: number) => void
): void {
  ul.innerHTML = '';

  if (tabs.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-message';
    li.textContent = 'No tabs in this session';
    ul.appendChild(li);
    return;
  }

  tabs.forEach((item, i) => {
    const li = document.createElement('li');
    li.className = i === selectedIndex ? 'active' : '';

    const img = document.createElement('img');
    img.src = item.favIconUrl || '';
    img.alt = '';
    img.onerror = () => { img.style.display = 'none'; };

    const info = document.createElement('div');
    info.className = 'tab-info';

    const title = document.createElement('div');
    title.className = 'tab-title';
    title.textContent = item.title;

    const url = document.createElement('div');
    url.className = 'tab-url';
    try {
      url.textContent = new URL(item.url).hostname;
    } catch {
      url.textContent = item.url;
    }

    info.appendChild(title);
    info.appendChild(url);

    li.appendChild(img);
    li.appendChild(info);

    li.onclick = () => onSelect(i);
    ul.appendChild(li);
  });

  const activeItem = ul.querySelector<HTMLElement>('li.active');
  if (activeItem) {
    activeItem.scrollIntoView({ block: 'nearest' });
  }
}

export function buildSearchResultItems(
  ul: HTMLUListElement,
  results: SearchResult[],
  selectedIndex: number,
  onSelect: (index: number) => void
): void {
  ul.innerHTML = '';

  if (results.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-message';
    li.textContent = 'No tabs found';
    ul.appendChild(li);
    return;
  }

  results.forEach((item, i) => {
    const li = document.createElement('li');
    li.className = i === selectedIndex ? 'active' : '';

    const img = document.createElement('img');
    img.src = item.favIconUrl || '';
    img.alt = '';
    img.onerror = () => { img.style.display = 'none'; };

    const info = document.createElement('div');
    info.className = 'tab-info';

    const title = document.createElement('div');
    title.className = 'tab-title';
    title.textContent = item.title;

    const url = document.createElement('div');
    url.className = 'tab-url';
    try {
      url.textContent = new URL(item.url).hostname;
    } catch {
      url.textContent = item.url;
    }

    info.appendChild(title);
    info.appendChild(url);

    li.appendChild(img);
    li.appendChild(info);

    if (item.sessionName) {
      const sessionTag = document.createElement('span');
      sessionTag.className = 'session-tag';
      sessionTag.textContent = item.sessionName;
      li.appendChild(sessionTag);
    }

    li.onclick = () => onSelect(i);
    ul.appendChild(li);
  });

  const activeItem = ul.querySelector<HTMLElement>('li.active');
  if (activeItem) {
    activeItem.scrollIntoView({ block: 'nearest' });
  }
}
