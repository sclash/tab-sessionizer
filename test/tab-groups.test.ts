import { describe, it, expect, beforeEach } from 'vitest';
import { installChromeMock } from './mock-chrome.js';
import { pickColor } from '../src/background/tab-groups.js';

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
