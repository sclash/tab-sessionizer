import type { Session, SessionTab } from '../shared/types.js';
import { KEYS } from '../shared/storage-keys.js';
import { SYNC_QUOTA_BYTES_PER_ITEM } from '../shared/constants.js';
import { sanitizeSessionTab } from '../shared/session-tab.js';
import { addToIndex, removeFromIndex, getSessionIndex } from './session-index.js';

export interface StoreWriteResult {
  ok: boolean;
  kind?: 'per_item' | 'total' | 'rate' | 'quota' | 'unknown';
  error?: Error;
}

interface SessionMeta {
  id: string;
  name: string;
  createdAt: number;
  lastUsed: number;
  color: import('../shared/types.js').GroupColor;
  tabCount: number;
  chunkCount: number;
  _chunked: true;
}

function isChunked(value: unknown): value is SessionMeta {
  return typeof value === 'object' && value !== null && '_chunked' in value;
}

function estimateBytes(obj: unknown): number {
  return new TextEncoder().encode(JSON.stringify(obj)).length;
}

async function updateIndexSafely(sessionId: string): Promise<void> {
  try {
    await addToIndex(sessionId);
  } catch (err) {
    // The index is advisory: listSessions also derives IDs from session keys.
    console.warn('writeSession: could not update session_index', err);
  }
}

async function syncSet(items: Record<string, unknown>): Promise<StoreWriteResult> {
  try {
    await chrome.storage.sync.set(items);
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    // Firefox reports a generic QuotaExceededError for both per-item and total
    // quota violations. Chrome includes the specific QUOTA_BYTES* key.
    if (/quota/i.test(msg)) {
      return {
        ok: false,
        kind: 'quota',
        error: new Error(
          'Sync storage quota exceeded (8KB per item / 100KB total). Remove old sessions or split the session into smaller ones.',
        ),
      };
    }
    if (msg.includes('MAX_WRITE_OPERATIONS')) return { ok: false, kind: 'rate', error: err instanceof Error ? err : new Error(msg) };
    return { ok: false, kind: 'unknown', error: err instanceof Error ? err : new Error(msg) };
  }
}

const SYNC_ITEM_HEADROOM = 256;
const MAX_ITEM_BYTES = SYNC_QUOTA_BYTES_PER_ITEM - SYNC_ITEM_HEADROOM;

/** Trim a single tab until it fits one sync item, or drop it if impossible. */
function compactTabForStorage(tab: SessionTab): SessionTab | null {
  if (estimateBytes(tab) + 1 <= MAX_ITEM_BYTES) return tab;
  const trimmed: SessionTab = { ...tab, title: tab.title.slice(0, 128), favIconUrl: '' };
  if (estimateBytes(trimmed) + 1 <= MAX_ITEM_BYTES) return trimmed;
  return null;
}

/** Split tabs into chunks that each stay below the per-item quota. */
function buildTabChunks(tabs: SessionTab[]): { chunks: SessionTab[][]; skipped: number } {
  const chunks: SessionTab[][] = [];
  let current: SessionTab[] = [];
  let currentBytes = 2; // "[]"
  let skipped = 0;

  for (const tab of tabs) {
    const compact = compactTabForStorage(tab);
    if (compact === null) {
      skipped += 1;
      continue;
    }
    const tabBytes = estimateBytes(compact) + 1; // + comma
    if (current.length > 0 && currentBytes + tabBytes > MAX_ITEM_BYTES) {
      chunks.push(current);
      current = [];
      currentBytes = 2;
    }
    current.push(compact);
    currentBytes += tabBytes;
  }

  if (current.length > 0) chunks.push(current);
  return { chunks, skipped };
}

export async function writeSession(session: Session): Promise<StoreWriteResult> {
  const mainKey = KEYS.sessionKey(session.id);
  const tabs = session.tabs.map(sanitizeSessionTab);
  const normalized: Session = { ...session, tabs };
  const bytes = estimateBytes(normalized) + estimateBytes(mainKey);

  if (bytes <= MAX_ITEM_BYTES) {
    const result = await syncSet({ [mainKey]: normalized });
    if (result.ok) await updateIndexSafely(session.id);
    return result;
  }

  // Chunked write: chunk by byte size, not by a fixed tab count, because
  // 30 tabs with long URLs/titles can exceed the 8KB per-item limit.
  const { chunks, skipped } = buildTabChunks(tabs);
  if (skipped > 0) {
    console.warn(`writeSession: skipped ${skipped} tab(s) that are too large for sync storage`);
  }
  if (chunks.length === 0 && tabs.length > 0) {
    return {
      ok: false,
      kind: 'per_item',
      error: new Error('Session tabs are too large for sync storage (8KB per item).'),
    };
  }

  const meta: SessionMeta = {
    id: session.id,
    name: session.name,
    createdAt: session.createdAt,
    lastUsed: session.lastUsed,
    color: session.color,
    tabCount: tabs.length - skipped,
    chunkCount: chunks.length,
    _chunked: true,
  };

  const items: Record<string, unknown> = { [mainKey]: meta };
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    if (chunk !== undefined) {
      items[KEYS.sessionChunkKey(session.id, i)] = chunk;
    }
  }

  const result = await syncSet(items);
  if (result.ok) await updateIndexSafely(session.id);
  return result;
}

export async function readSession(id: string): Promise<Session | null> {
  const mainKey = KEYS.sessionKey(id);
  const data = await chrome.storage.sync.get(mainKey);
  const value = data[mainKey];
  if (value === undefined) return null;

  if (isChunked(value)) {
    const chunkKeys = Array.from({ length: value.chunkCount }, (_, i) =>
      KEYS.sessionChunkKey(id, i)
    );
    const chunkData = await chrome.storage.sync.get(chunkKeys);
    const tabs: SessionTab[] = [];
    for (const key of chunkKeys) {
      const chunk = chunkData[key] as SessionTab[] | undefined;
      if (chunk) tabs.push(...chunk);
    }
    return {
      id: value.id,
      name: value.name,
      tabs,
      createdAt: value.createdAt,
      lastUsed: value.lastUsed,
      color: value.color,
    };
  }

  return value as Session;
}

export async function listSessions(): Promise<Session[]> {
  const [index, all] = await Promise.all([
    getSessionIndex(),
    chrome.storage.sync.get(null),
  ]);

  // The index is an optimization. Deriving IDs from the `session:<id>` keys as
  // well means a stale index (for example after a last-write-wins sync
  // conflict between two devices) can never hide synced sessions.
  const ids = new Set<string>(index.sessionIds);
  for (const key of Object.keys(all)) {
    const match = /^session:([^:]+)$/.exec(key);
    if (match?.[1] !== undefined) ids.add(match[1]);
  }

  const sessions: Session[] = [];
  for (const id of ids) {
    const session = await readSession(id);
    if (session !== null) sessions.push(session);
  }
  return sessions;
}

export async function deleteSession(id: string): Promise<StoreWriteResult> {
  try {
    const mainKey = KEYS.sessionKey(id);
    const data = await chrome.storage.sync.get(mainKey);
    const value = data[mainKey];

    const keysToRemove = [mainKey];
    if (isChunked(value)) {
      for (let i = 0; i < value.chunkCount; i++) {
        keysToRemove.push(KEYS.sessionChunkKey(id, i));
      }
    }

    await chrome.storage.sync.remove(keysToRemove);
    try {
      await removeFromIndex(id);
    } catch (err) {
      // The session keys are gone; a stale index entry is harmless because
      // listSessions skips IDs whose session record no longer exists.
      console.warn('deleteSession: could not update session_index', err);
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, kind: 'unknown', error: err instanceof Error ? err : new Error(String(err)) };
  }
}

export async function addTabIfNew(sessionId: string, tab: SessionTab): Promise<StoreWriteResult> {
  const session = await readSession(sessionId);
  if (session === null) {
    return { ok: false, kind: 'unknown', error: new Error(`Session ${sessionId} not found`) };
  }
  if (session.tabs.some(t => t.url === tab.url)) {
    return { ok: true }; // already present — no-op
  }
  const updated: Session = { ...session, tabs: [...session.tabs, tab] };
  return writeSession(updated);
}
