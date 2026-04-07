import type { GroupColor } from './types.js';

export const GROUP_COLORS: readonly GroupColor[] = [
  'grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange',
];

export const SYNC_QUOTA_BYTES_PER_ITEM = 8192;
export const SYNC_QUOTA_BYTES_TOTAL = 102400;
export const MAX_WRITES_PER_MINUTE = 120;
export const MAX_WRITES_PER_HOUR = 1800;

// Keybinding command names (must match manifest.json "commands" keys)
export const COMMANDS = {
  TOGGLE_UI: 'toggle-ui',
  ADD_ALL_TO_NEW_SESSION: 'add-all-to-new-session',
  ADD_ALL_TO_SESSION: 'add-all-to-session',
  ADD_TAB_TO_SESSION: 'add-tab-to-session',
} as const;
