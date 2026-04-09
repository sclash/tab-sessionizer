import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { feed, timeout, type BufferState } from '../src/content/keyboard/command-buffer.js';

const emptyState: BufferState = { buffer: '', pendingKey: null };

describe('command-buffer feed()', () => {

  it('fires "dd" command after two d keys', () => {
    const { next: s1 } = feed(emptyState, 'd');
    const { result } = feed(s1, 'd');
    expect(result.kind).toBe('command');
    if (result.kind === 'command') expect(result.name).toBe('dd');
  });

  it('fires "ff" command after two f keys', () => {
    const { next: s1 } = feed(emptyState, 'f');
    const { result } = feed(s1, 'f');
    expect(result.kind).toBe('command');
    if (result.kind === 'command') expect(result.name).toBe('ff');
  });

  it('does not fire dd when d is followed by a different key', () => {
    const { next: s1 } = feed(emptyState, 'd');
    const { result, next: s2 } = feed(s1, 'j');
    expect(result.kind).toBe('none');
    expect(s2.buffer).toBe('');
  });
});
