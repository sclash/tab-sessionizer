import { describe, it, expect } from 'vitest';
import { assertNever } from '../src/shared/messages.js';

describe('assertNever', () => {
  it('throws for any value passed at runtime', () => {
    expect(() => assertNever('unexpected' as never)).toThrow('Unhandled message type');
  });
});

describe('isPrivilegedUrl', () => {
  it('is covered in url-filter tests — placeholder', () => {
    expect(true).toBe(true);
  });
});
