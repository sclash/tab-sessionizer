import { beforeEach, describe, expect, it, vi } from 'vitest';
import { installChromeMock } from './mock-chrome.js';
import { importSessions } from '../src/background/import-export.js';
import { readSession, listSessions, writeSession } from '../src/background/session-store.js';
import type { Session } from '../src/shared/types.js';
import type { ImportedSession } from '../src/shared/session-yaml.js';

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
    tabs: [{ url: 'https://new.example/', title: 'New', favIconUrl: '', index: 0 }],
    ...overrides,
  };
}

beforeEach(() => {
  installChromeMock();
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

  it('updates an existing session matched by id', async () => {
    await writeSession(makeSession());

    const summary = await importSessions([makeImport({ id: 'existing-1', name: 'Work renamed' })], 'merge');

    expect(summary.updated).toBe(1);
    expect(summary.created).toBe(0);

    const updated = await readSession('existing-1');
    expect(updated?.name).toBe('Work renamed');
    expect(updated?.tabs.map(tab => tab.url)).toEqual(['https://new.example/']);
    expect(updated?.createdAt).toBe(1000);
    expect(updated?.color).toBe('blue');
  });

  it('matches an existing session by name when the id is unknown', async () => {
    await writeSession(makeSession());

    const summary = await importSessions([makeImport({ id: 'from-another-machine' })], 'merge');

    expect(summary.updated).toBe(1);
    expect(await readSession('existing-1')).not.toBeNull();
    expect(await readSession('from-another-machine')).toBeNull();
  });

  it('keeps unrelated sessions', async () => {
    await writeSession(makeSession());
    await writeSession(makeSession({ id: 'existing-2', name: 'Other' }));

    const summary = await importSessions([makeImport()], 'merge');

    expect(summary.updated).toBe(1);
    expect(summary.deleted).toBe(0);
    expect(await readSession('existing-2')).not.toBeNull();
  });

  it('applies colors supplied in the YAML', async () => {
    await writeSession(makeSession());

    await importSessions([makeImport({ color: 'red' })], 'merge');

    expect((await readSession('existing-1'))?.color).toBe('red');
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

    const summary = await importSessions(
      [makeImport({ id: 'existing-1' }), makeImport({ name: 'Work' })],
      'merge',
    );

    expect(summary.updated).toBe(1);
    expect(summary.skipped).toBe(1);
  });
});
