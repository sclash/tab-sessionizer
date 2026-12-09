import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installChromeMock } from './mock-chrome.js';
import { importSessions } from '../src/background/import-export.js';
import { readSession, listSessions, writeSession } from '../src/background/session-store.js';
import type { Session } from '../src/shared/types.js';
import type { ImportedSession } from '../src/shared/session-json.js';

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    id: 'existing-1',
    name: 'Work',
    tabs: [{ url: 'https://old.example/', title: 'Old', favIconUrl: '', index: 0 }],
    createdAt: 1000,
    lastUsed: 2000,
    color: 'blue',
    ...overrides,
  };
}

function makeImport(overrides: Partial<ImportedSession> = {}): ImportedSession {
  return {
    name: 'Work',
    tabs: [{ url: 'https://new.example/', title: '', favIconUrl: '', index: 0 }],
    ...overrides,
  };
}

beforeEach(() => {
  installChromeMock();
  // Never reach the network from import tests unless a test opts in.
  vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 404 })));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('importSessions — merge mode', () => {
  it('creates sessions that do not exist yet', async () => {
    const summary = await importSessions([makeImport({ name: 'Fresh' })], 'merge');

    expect(summary.created).toBe(1);
    expect(summary.updated).toBe(0);
    expect(summary.deleted).toBe(0);
    expect(summary.errors).toEqual([]);

    const [session] = await listSessions();
    expect(session?.name).toBe('Fresh');
    expect(session?.tabs.map(tab => tab.url)).toEqual(['https://new.example/']);
  });

  it('sources real page titles for URL-only imports', async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      return new Response(`<html><head><title>Real title for ${url}</title></head></html>`, {
        status: 200,
        headers: { 'content-type': 'text/html' },
      });
    });
    vi.stubGlobal('fetch', fetchFn);

    const summary = await importSessions([makeImport({ name: 'Fresh' })], 'merge');

    expect(summary.created).toBe(1);
    const [session] = await listSessions();
    expect(session?.tabs[0]?.title).toBe('Real title for https://new.example/');
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('keeps titles supplied by structured payloads without fetching', async () => {
    const fetchFn = vi.fn();
    vi.stubGlobal('fetch', fetchFn);

    const summary = await importSessions(
      [
        {
          name: 'Fresh',
          tabs: [{ url: 'https://new.example/', title: 'Given title', favIconUrl: '', index: 0 }],
        },
      ],
      'merge',
    );

    expect(summary.created).toBe(1);
    const [session] = await listSessions();
    expect(session?.tabs[0]?.title).toBe('Given title');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('reuses a stored title for the same URL instead of fetching it again', async () => {
    await writeSession(makeSession({
      tabs: [{ url: 'https://new.example/', title: 'Stored title', favIconUrl: '', index: 0 }],
    }));
    const fetchFn = vi.fn();
    vi.stubGlobal('fetch', fetchFn);

    await importSessions([makeImport()], 'merge');

    const updated = await readSession('existing-1');
    expect(updated?.tabs[0]?.title).toBe('Stored title');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('updates an existing session with the same name', async () => {
    await writeSession(makeSession());

    const summary = await importSessions([makeImport()], 'merge');

    expect(summary.updated).toBe(1);
    expect(summary.created).toBe(0);

    const updated = await readSession('existing-1');
    expect(updated?.name).toBe('Work');
    expect(updated?.tabs.map(tab => tab.url)).toEqual(['https://new.example/']);
  });

  it('preserves createdAt, lastUsed and color when updating', async () => {
    await writeSession(makeSession());

    await importSessions([makeImport()], 'merge');

    const updated = await readSession('existing-1');
    expect(updated?.createdAt).toBe(1000);
    expect(updated?.lastUsed).toBe(2000);
    expect(updated?.color).toBe('blue');
  });

  it('creates a new session when no name matches', async () => {
    await writeSession(makeSession());

    const summary = await importSessions([makeImport({ name: 'Work renamed' })], 'merge');

    expect(summary.created).toBe(1);
    expect(summary.updated).toBe(0);
    expect(await readSession('existing-1')).not.toBeNull();
    expect((await listSessions()).map(session => session.name)).toEqual(['Work', 'Work renamed']);
  });

  it('keeps unrelated sessions', async () => {
    await writeSession(makeSession());
    await writeSession(makeSession({ id: 'existing-2', name: 'Other' }));

    const summary = await importSessions([makeImport()], 'merge');

    expect(summary.updated).toBe(1);
    expect(summary.deleted).toBe(0);
    expect(await readSession('existing-2')).not.toBeNull();
  });
});

describe('importSessions — replace mode', () => {
  it('deletes sessions that are missing from the import', async () => {
    await writeSession(makeSession());
    await writeSession(makeSession({ id: 'existing-2', name: 'Other' }));

    const summary = await importSessions([makeImport()], 'replace');

    expect(summary.updated).toBe(1);
    expect(summary.deleted).toBe(1);
    expect(await readSession('existing-2')).toBeNull();
    expect(await readSession('existing-1')).not.toBeNull();
  });

  it('refuses to replace everything with an empty list', async () => {
    await writeSession(makeSession());

    const summary = await importSessions([], 'replace');

    expect(summary.errors.length).toBeGreaterThan(0);
    expect(await readSession('existing-1')).not.toBeNull();
  });

  it('does not delete an existing session when its replacement write fails', async () => {
    await writeSession(makeSession());
    vi.spyOn(chrome.storage.sync, 'set').mockRejectedValueOnce(new Error('QUOTA_BYTES quota exceeded'));

    const summary = await importSessions([makeImport()], 'replace');

    expect(summary.errors.length).toBe(1);
    expect(summary.deleted).toBe(0);
    expect(await readSession('existing-1')).not.toBeNull();
  });
});

describe('importSessions — validation', () => {
  it('rejects invalid payloads without writing anything', async () => {
    const bad: ImportedSession[] = [
      {
        name: 'Bad',
        tabs: [{ url: 'chrome://settings/', title: '', favIconUrl: '', index: 0 }],
      },
    ];

    const summary = await importSessions(bad, 'merge');

    expect(summary.created).toBe(0);
    expect(summary.errors.length).toBeGreaterThan(0);
    expect(await readSession('existing-1')).toBeNull();
  });

  it('skips an import that would update the same existing session twice', async () => {
    await writeSession(makeSession());

    const summary = await importSessions([makeImport(), makeImport()], 'merge');

    expect(summary.updated).toBe(1);
    expect(summary.skipped).toBe(1);
  });
});
