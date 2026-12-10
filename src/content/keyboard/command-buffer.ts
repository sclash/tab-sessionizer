export type CommandName = 'gg' | 'dd' | 'ff';

export type BufferResult =
  | { kind: 'none' }
  | { kind: 'command'; name: CommandName };

export interface BufferState {
  buffer: string;
  pendingKey: string | null;
}

const DOUBLE_KEY_COMMANDS: Record<string, CommandName> = {
  g: 'gg',
  d: 'dd',
  f: 'ff',
};

export function feed(state: BufferState, key: string): { next: BufferState; result: BufferResult } {
  const expectedRepeat = state.pendingKey;

  if (expectedRepeat !== null && key === expectedRepeat) {
    const command = DOUBLE_KEY_COMMANDS[expectedRepeat];
    if (command !== undefined) {
      return {
        next: { buffer: '', pendingKey: null },
        result: { kind: 'command', name: command },
      };
    }
  }

  if (key in DOUBLE_KEY_COMMANDS) {
    return {
      next: { buffer: key, pendingKey: key },
      result: { kind: 'none' },
    };
  }

  // key is not a double-key command — clear buffer
  return {
    next: { buffer: '', pendingKey: null },
    result: { kind: 'none' },
  };
}

export function timeout(_state: BufferState): BufferState {
  return { buffer: '', pendingKey: null };
}
