import type { ActiveSessions, ActiveSessionEntry } from '../shared/types.js';
import { KEYS } from '../shared/storage-keys.js';

export async function getActiveSessions(): Promise<ActiveSessions> {
	const data = await chrome.storage.sync.get(KEYS.ACTIVE_SESSIONS);
	const raw = (data[KEYS.ACTIVE_SESSIONS] as unknown) ?? {};
	// Normalize: values should be arrays; migrate old single-entry format
	const result: ActiveSessions = {};
	for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
		const winId = Number(key);
		if (Array.isArray(value)) {
			result[winId] = value as ActiveSessionEntry[];
		} else if (value && typeof value === 'object' && 'sessionId' in value) {
			result[winId] = [value as ActiveSessionEntry];
		}
	}
	return result;
}

export async function saveActiveSessions(sessions: ActiveSessions): Promise<void> {
	await chrome.storage.sync.set({ [KEYS.ACTIVE_SESSIONS]: sessions });
}

/** Returns the primary (most recently opened) active session entry for a window. */
export async function getActiveSessionEntry(windowId: number): Promise<ActiveSessionEntry | null> {
	const sessions = await getActiveSessions();
	return sessions[windowId]?.[0] ?? null;
}

/** Finds a specific session entry in a window by sessionId. */
export async function findActiveSessionEntry(
	windowId: number,
	sessionId: string,
): Promise<ActiveSessionEntry | null> {
	const sessions = await getActiveSessions();
	return sessions[windowId]?.find(e => e.sessionId === sessionId) ?? null;
}

/**
 * Upserts an entry for the window (null clears all entries for that window).
 * When adding, new entries go to the front (most-recently-opened first).
 */
export async function setActiveSessionEntry(
	windowId: number,
	entry: ActiveSessionEntry | null,
): Promise<void> {
	const sessions = await getActiveSessions();
	if (entry === null) {
		delete sessions[windowId];
	} else {
		const entries = sessions[windowId] ?? [];
		const idx = entries.findIndex(e => e.sessionId === entry.sessionId);
		if (idx >= 0) {
			entries[idx] = entry;
		} else {
			entries.unshift(entry); // most recently opened first
		}
		sessions[windowId] = entries;
	}
	await saveActiveSessions(sessions);
}

/** Removes a specific session entry from a window (leaves other sessions intact). */
export async function removeActiveSessionEntry(
	windowId: number,
	sessionId: string,
): Promise<void> {
	const sessions = await getActiveSessions();
	const entries = sessions[windowId] ?? [];
	const filtered = entries.filter(e => e.sessionId !== sessionId);
	if (filtered.length === 0) {
		delete sessions[windowId];
	} else {
		sessions[windowId] = filtered;
	}
	await saveActiveSessions(sessions);
}
