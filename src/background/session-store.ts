import type { Session, SessionTab } from '../shared/types.js';
import { KEYS } from '../shared/storage-keys.js';
import { SYNC_QUOTA_BYTES_PER_ITEM } from '../shared/constants.js';
import { addToIndex, removeFromIndex, getSessionIndex } from './session-index.js';

export interface StoreWriteResult {
  ok: boolean;
  kind?: 'per_item' | 'total' | 'rate' | 'unknown';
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

async function syncSet(items: Record<string, unknown>): Promise<StoreWriteResult> {
  try {
    await chrome.storage.sync.set(items);
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('QUOTA_BYTES_PER_ITEM')) return { ok: false, kind: 'per_item', error: err instanceof Error ? err : new Error(msg) };
    if (msg.includes('QUOTA_BYTES')) return { ok: false, kind: 'total', error: err instanceof Error ? err : new Error(msg) };
    if (msg.includes('MAX_WRITE_OPERATIONS')) return { ok: false, kind: 'rate', error: err instanceof Error ? err : new Error(msg) };
    return { ok: false, kind: 'unknown', error: err instanceof Error ? err : new Error(msg) };
  }
}

export async function writeSession(session: Session): Promise<StoreWriteResult> {
  const mainKey = KEYS.sessionKey(session.id);
  const bytes = estimateBytes(session);

  if (bytes <= SYNC_QUOTA_BYTES_PER_ITEM) {
    const result = await syncSet({ [mainKey]: session });
    if (result.ok) await addToIndex(session.id);
    return result;
  }

  // Chunked write
  const TABS_PER_CHUNK = 30;
  const chunks: SessionTab[][] = [];
  for (let i = 0; i < session.tabs.length; i += TABS_PER_CHUNK) {
    chunks.push(session.tabs.slice(i, i + TABS_PER_CHUNK));
  }

  const meta: SessionMeta = {
    id: session.id,
    name: session.name,
    createdAt: session.createdAt,
    lastUsed: session.lastUsed,
    color: session.color,
    tabCount: session.tabs.length,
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
  if (result.ok) await addToIndex(session.id);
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
  const index = await getSessionIndex();
  const sessions: Session[] = [];
  for (const id of index.sessionIds) {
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
    await removeFromIndex(id);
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
