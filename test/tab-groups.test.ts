import { describe, it, expect, beforeEach } from 'vitest';
import { installChromeMock } from './mock-chrome.js';
import { addTabToGroup, createGroupForTabs, pickColor, tryGetGroup } from '../src/background/tab-groups.js';
import { supportsTabGroups } from '../src/shared/browser.js';
import type { Session } from '../src/shared/types.js';

beforeEach(() => {
  installChromeMock();
});

describe('pickColor', () => {
  it('is deterministic: same id returns same color', () => {
    const id = 'test-session-id-abc123';
    expect(pickColor(id)).toBe(pickColor(id));
    expect(pickColor(id)).toBe(pickColor(id)); // three times to be sure
  });

  it('distributes across at least 6 of 9 colors for varied IDs', () => {
    const ids = Array.from({ length: 100 }, (_, i) =>
      `550e8400-e29b-41d4-a716-44665544${String(i).padStart(4, '0')}`
    );
    const colorSet = new Set(ids.map(id => pickColor(id)));
    expect(colorSet.size).toBeGreaterThanOrEqual(6);
  });

  it('returns a valid GroupColor value', () => {
    const validColors = new Set(['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange']);
    const result = pickColor('any-session-id');
    expect(validColors.has(result)).toBe(true);
  });
});

describe('tab groups without the Chrome API (Firefox)', () => {
  it('detects missing tab-group support', () => {
    const mock = installChromeMock();
    expect(supportsTabGroups()).toBe(true);
    delete (mock as unknown as { tabGroups?: unknown }).tabGroups;
    expect(supportsTabGroups()).toBe(false);
  });

  it('degrades grouping calls to no-ops instead of throwing', async () => {
    const mock = installChromeMock();
    delete (mock as unknown as { tabGroups?: unknown }).tabGroups;

    const session: Session = {
      id: 's1',
      name: 'Work',
      tabs: [{ url: 'https://example.com/', title: 'Example', favIconUrl: '', index: 0 }],
      createdAt: 1,
      lastUsed: 1,
      color: 'blue',
    };

    await expect(createGroupForTabs(1, [10, 11], session)).resolves.toBeNull();
    await expect(tryGetGroup(42)).resolves.toBeNull();
    await expect(addTabToGroup(42, 10)).resolves.toBe(false);
    expect(mock.tabs.group).not.toHaveBeenCalled();
  });
});
