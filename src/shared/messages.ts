import type { Session, SessionTab, ActiveSessionEntry, ToastType, ImportMode, ImportSummary } from './types.js';
import type { ImportedSession } from './session-json.js';

// ---- Content → Background requests ----
export type Request =
	| { type: 'GET_SESSIONS' }
	| { type: 'SAVE_SESSION'; session: Session }
	| { type: 'DELETE_SESSION'; sessionId: string }
	| { type: 'CREATE_SESSION'; name: string; tabs?: SessionTab[]; windowId?: number }
	| { type: 'GET_ACTIVE_SESSION'; windowId?: number }
	// Pass sessionId: null to clear the active session mapping without closing tabs.
	// Use DEACTIVATE_SESSION_AND_CLOSE_TABS to close session tabs AND clear the mapping.
	| { type: 'SET_ACTIVE_SESSION'; windowId?: number; sessionId: string | null }
	| { type: 'GET_CURRENT_WINDOW_ID' }
	| { type: 'GET_CURRENT_TAB' }
	| { type: 'GET_ALL_WINDOW_TABS'; windowId?: number; excludeGrouped?: boolean }
	| { type: 'OPEN_TABS'; urls: string[]; windowId: number; sessionId?: string }
	| { type: 'OPEN_TABS_NEW_WINDOW'; urls: string[]; sessionId?: string }
	| { type: 'OPEN_TAB'; url: string; windowId: number }
	| { type: 'OPEN_TAB_NEW_WINDOW'; url: string }
	| { type: 'ADD_TAB_TO_SESSION'; sessionId: string; tab: SessionTab }
	| { type: 'ADD_TABS_TO_SESSION'; sessionId: string; tabs: SessionTab[] }
	| { type: 'REMOVE_TAB_FROM_SESSION'; sessionId: string; tabUrl: string }
	| { type: 'DEACTIVATE_SESSION_AND_CLOSE_TABS'; windowId?: number }
	| { type: 'DELETE_SESSION_AND_CLOSE_TABS'; sessionId: string }
	| { type: 'UPDATE_SESSION_INDICATOR'; windowId?: number }
	| { type: 'OPEN_SEARCH_RESULT_TAB'; url: string; sessionId: string; windowId: number }
	| { type: 'MOVE_TAB_TO_SESSION'; tab: SessionTab; fromSessionId: string; toSessionId: string; windowId: number }
	| { type: 'GET_OPEN_SESSION_IDS' }
	| { type: 'IMPORT_SESSIONS'; sessions: ImportedSession[]; mode: ImportMode }
	| { type: 'CLEAN_EXIT' };

// ---- Per-request response types ----
export interface ResponseMap {
	GET_SESSIONS: Session[];
	SAVE_SESSION: { success: boolean; error?: string };
	DELETE_SESSION: { success: boolean };
	CREATE_SESSION: { success: boolean; session?: Session; error?: string };
	GET_ACTIVE_SESSION: Session | null;
	SET_ACTIVE_SESSION: { success: boolean };
	GET_CURRENT_WINDOW_ID: number;
	GET_CURRENT_TAB: SessionTab | null;
	GET_ALL_WINDOW_TABS: SessionTab[];
	OPEN_TABS: { success: boolean; groupId?: number };
	OPEN_TABS_NEW_WINDOW: { success: boolean; windowId?: number; error?: string };
	OPEN_TAB: { success: boolean };
	OPEN_TAB_NEW_WINDOW: { success: boolean; windowId?: number; error?: string };
	ADD_TAB_TO_SESSION: { success: boolean; error?: string };
	ADD_TABS_TO_SESSION: { success: boolean; addedCount?: number; error?: string };
	REMOVE_TAB_FROM_SESSION: { success: boolean; error?: string };
	DEACTIVATE_SESSION_AND_CLOSE_TABS: { success: boolean; closedCount?: number; sessionName?: string; error?: string };
	DELETE_SESSION_AND_CLOSE_TABS: { success: boolean; closedCount?: number; sessionName?: string; error?: string };
	UPDATE_SESSION_INDICATOR: { success: boolean };
	OPEN_SEARCH_RESULT_TAB: { action: 'focused' | 'opened_in_session' | 'opened_whole_session'; sessionName: string };
	MOVE_TAB_TO_SESSION: { success: boolean; action?: 'focused' | 'opened_in_group' | 'moved_only'; error?: string };
	GET_OPEN_SESSION_IDS: string[];
	IMPORT_SESSIONS: ImportSummary;
	CLEAN_EXIT: { success: boolean };
}

export type ResponseFor<T extends Request['type']> = ResponseMap[T];

// ---- Background → Content pushes ----
export type Push =
	| { type: 'TOGGLE_UI'; selectSessionFor?: 'addAllTabs' | 'addCurrentTab' }
	| { type: 'PROMPT_NEW_SESSION'; addAllTabs?: boolean }
	| { type: 'CLEAN_EXIT' }
	| { type: 'SHOW_TOAST'; message: string; toastType: ToastType }
	| { type: 'SESSIONS_UPDATED' };

// ---- Utility ----
export function assertNever(x: never): never {
	throw new Error(`Unhandled message type: ${JSON.stringify(x)}`);
}

// ---- Typed sendMessage (for use in content script) ----
export function sendMessage<T extends Request['type']>(
	msg: Extract<Request, { type: T }>
): Promise<ResponseFor<T>> {
	// Firefox exposes promise-based `browser.runtime.sendMessage`, and passing a
	// callback there is an argument-type error. Chrome's `chrome.*` takes a
	// callback; the Firefox build aliases `chrome` to `browser`, so detect the
	// promise API via the global `browser` object rather than the alias.
	const hasBrowserNamespace = typeof (globalThis as { browser?: unknown }).browser !== 'undefined';

	if (hasBrowserNamespace) {
		return (chrome.runtime.sendMessage as unknown as (
			message: unknown
		) => Promise<ResponseFor<T> | undefined>)(msg).then(response => {
			if (response === undefined) {
				throw new Error(`No response from background for message type: ${msg.type}`);
			}
			return response;
		});
	}

	return new Promise((resolve, reject) => {
		(chrome.runtime.sendMessage as unknown as (
			message: unknown,
			callback: (response: ResponseFor<T> | undefined) => void
		) => void)(msg, (response: ResponseFor<T> | undefined) => {
			const err = chrome.runtime.lastError;
			if (err != null) {
				reject(new Error(err.message));
			} else if (response === undefined) {
				reject(new Error(`No response from background for message type: ${msg.type}`));
			} else {
				resolve(response);
			}
		});
	});
}
