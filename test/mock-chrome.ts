import { vi } from 'vitest';

// ---- Storage mock ----

function makeStorageArea() {
  const store = new Map<string, unknown>();
  const listeners: Array<(changes: Record<string, chrome.storage.StorageChange>, area: string) => void> = [];

  return {
    get: vi.fn(async (keys?: string | string[] | null) => {
      if (keys === null || keys === undefined) {
        return Object.fromEntries(store);
      }
      const keyArr = typeof keys === 'string' ? [keys] : keys;
      const result: Record<string, unknown> = {};
      for (const k of keyArr) {
        if (store.has(k)) result[k] = store.get(k);
      }
      return result;
    }),
    set: vi.fn(async (items: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(items)) store.set(k, v);
    }),
    remove: vi.fn(async (keys: string | string[]) => {
      const keyArr = typeof keys === 'string' ? [keys] : keys;
      for (const k of keyArr) store.delete(k);
    }),
    clear: vi.fn(async () => store.clear()),
    _store: store, // test helper for direct inspection
    _emit: (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      for (const l of listeners) l(changes, area);
    },
    onChanged: {
      addListener: vi.fn((cb: (changes: Record<string, chrome.storage.StorageChange>, area: string) => void) => {
        listeners.push(cb);
      }),
      removeListener: vi.fn(),
      hasListener: vi.fn(),
    },
  };
}

export function makeChromeMock() {
  const syncArea = makeStorageArea();
  const localArea = makeStorageArea();

  return {
    storage: {
      sync: syncArea,
      local: localArea,
      onChanged: {
        addListener: vi.fn(),
        removeListener: vi.fn(),
        hasListener: vi.fn(),
      },
    },
    runtime: {
      getURL: vi.fn((path: string) => `chrome-extension://test-extension-id${path}`),
      sendMessage: vi.fn(),
      onMessage: {
        addListener: vi.fn(),
        removeListener: vi.fn(),
        hasListener: vi.fn(),
      },
      lastError: null as { message: string } | null,
    },
    tabs: {
      create: vi.fn(),
      query: vi.fn(),
      group: vi.fn(),
      remove: vi.fn(),
      update: vi.fn(),
      onCreated: { addListener: vi.fn() },
      onUpdated: { addListener: vi.fn() },
      onRemoved: { addListener: vi.fn() },
    },
    tabGroups: {
      get: vi.fn(),
      update: vi.fn(),
      onRemoved: { addListener: vi.fn() },
      onMoved: { addListener: vi.fn() },
      onUpdated: { addListener: vi.fn() },
    },
    windows: {
      create: vi.fn(),
      get: vi.fn(),
      getAll: vi.fn(),
      onRemoved: { addListener: vi.fn() },
      onFocusChanged: { addListener: vi.fn() },
    },
    commands: {
      onCommand: { addListener: vi.fn() },
    },
    action: {
      setBadgeText: vi.fn(),
      setBadgeBackgroundColor: vi.fn(),
      setTitle: vi.fn(),
      setIcon: vi.fn(),
    },
    management: {
      getAll: vi.fn(async () => []),
    },
  };
}

export type ChromeMock = ReturnType<typeof makeChromeMock>;

export function installChromeMock(): ChromeMock {
  const mock = makeChromeMock();
  (globalThis as Record<string, unknown>).chrome = mock;
  return mock;
}
