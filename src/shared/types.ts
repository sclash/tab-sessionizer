export type SortMode = 'recent' | 'alpha';
export type Mode = 'normal' | 'insert';
export type View = 'sessions' | 'tabs' | 'search';
export type ToastType = 'success' | 'info' | 'error';

export type GroupColor =
  | 'grey' | 'blue' | 'red' | 'yellow'
  | 'green' | 'pink' | 'purple' | 'cyan' | 'orange';

export interface SessionTab {
  readonly url: string;
  readonly title: string;
  readonly favIconUrl: string;
  readonly index: number;
}

export interface Session {
  readonly id: string;
  name: string;
  tabs: SessionTab[];
  readonly createdAt: number;
  lastUsed: number;
  color: GroupColor;           // assigned on creation; stable for lifetime
}

export type ImportMode = 'merge' | 'replace';

export interface ImportSummary {
  mode: ImportMode;
  created: number;
  updated: number;
  deleted: number;
  skipped: number;
  errors: string[];
}

export interface ActiveSessionEntry {
  readonly sessionId: string;
  groupId?: number;             // chrome tabGroups id; absent if user ungrouped
}

export type ActiveSessions = Record<number, ActiveSessionEntry[]>;

export interface SearchResult extends SessionTab {
  readonly sessionId: string;
  readonly sessionName: string;
}
