import { sendMessage } from '../messaging.js';
import * as state from '../state.js';
import { showToast } from '../ui/toast.js';
import { showConfirm } from '../ui/confirm-modal.js';
import { showPrompt } from '../ui/prompt-modal.js';
import { sortSessions } from '../data.js';
import type { Session } from '../../shared/types.js';
import { render } from '../render.js';
import { destroy } from './navigation.js';

// ---- exports ----

export async function openSession(): Promise<void> {
  return openSessionInCurrentWindow();
}

export async function openSessionInCurrentWindow(session?: Session): Promise<void> {
  const filtered = state.getFiltered();
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  const windowId = state.getCurrentWindowId();
  if (windowId === null) return;

  const urls = s.tabs.map(t => t.url);
  await sendMessage({ type: 'OPEN_TABS', urls, windowId, sessionId: s.id });

  showToast(`Opened "${s.name}"`, 'success');
  destroy();
}

export async function openSessionInNewWindow(session?: Session): Promise<void> {
  const filtered = state.getFiltered();
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  const urls = s.tabs.map(t => t.url);
  const result = await sendMessage({ type: 'OPEN_TABS_NEW_WINDOW', urls, sessionId: s.id });

  if (result.success && result.windowId !== undefined) {
    s.lastUsed = Date.now();
    await sendMessage({ type: 'SAVE_SESSION', session: s });
    showToast(`Opened "${s.name}" in new window`, 'success');
  }
  destroy();
}

export async function deactivateSessionAndCloseTabs(): Promise<void> {
  const activeSession = state.getActiveSession();
  if (!activeSession) {
    showToast('No active session to deactivate', 'error');
    return;
  }

  showConfirm(
    `Deactivate "${activeSession.name}" and close all session tabs?`,
    async () => {
      const windowId = state.getCurrentWindowId();
      const msg: { type: 'DEACTIVATE_SESSION_AND_CLOSE_TABS'; windowId?: number } = {
        type: 'DEACTIVATE_SESSION_AND_CLOSE_TABS',
      };
      if (windowId !== null) msg.windowId = windowId;
      const result = await sendMessage(msg);

      if (result.success) {
        showToast(
          `Deactivated "${result.sessionName}" and closed ${result.closedCount} tab(s)`,
          'success',
        );
        state.setActiveSession(null);
        await reloadSessions();
      } else {
        showToast(result.error ?? 'Failed to deactivate session', 'error');
      }
    },
  );
}

export async function confirmDeleteSession(session?: Session): Promise<void> {
  const filtered = state.getFiltered();
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  showConfirm(`Delete session "${s.name}"?`, async () => {
    await sendMessage({ type: 'DELETE_SESSION', sessionId: s.id });
    showToast(`Deleted "${s.name}"`, 'success');
    if (state.getActiveSession()?.id === s.id) {
      state.setActiveSession(null);
    }
    await reloadSessions();

    // Clamp selection
    const newFiltered = state.getFiltered();
    if (state.getSelected() >= newFiltered.length) {
      state.setSelected(Math.max(0, newFiltered.length - 1));
    }
    render();
  });
}

export async function deleteSessionAndCloseTabs(session?: Session): Promise<void> {
  const filtered = state.getFiltered();
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  showConfirm(`Delete "${s.name}" and close all its tabs?`, async () => {
    const result = await sendMessage({ type: 'DELETE_SESSION_AND_CLOSE_TABS', sessionId: s.id });
    if (result.success) {
      showToast(
        `Deleted "${result.sessionName ?? s.name}" and closed ${result.closedCount ?? 0} tab(s)`,
        'success',
      );
    } else {
      showToast(result.error ?? 'Failed', 'error');
    }
    await reloadSessions();
    const newFiltered = state.getFiltered();
    if (state.getSelected() >= newFiltered.length) {
      state.setSelected(Math.max(0, newFiltered.length - 1));
    }
    render();
  });
}

export async function renameSession(session?: Session): Promise<void> {
  const filtered = state.getFiltered();
  const maybeS = session ?? filtered[state.getSelected()];
  if (!maybeS) return;
  const s: Session = maybeS;

  function promptRename(promptMessage: string, defaultValue: string): void {
    showPrompt(promptMessage, defaultValue, async (newName) => {
      if (!newName || !newName.trim()) {
        showToast('Name cannot be empty', 'error');
        return;
      }
      const trimmed = newName.trim();
      const isDuplicate = state.getSessions().some(
        other => other.id !== s.id && other.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (isDuplicate) {
        promptRename(`"${trimmed}" is already in use. Choose a different name:`, trimmed);
        return;
      }
      s.name = trimmed;
      await sendMessage({ type: 'SAVE_SESSION', session: s });
      showToast(`Renamed to "${trimmed}"`, 'success');
      await reloadSessions();
      render();
    });
  }

  promptRename(`Rename "${s.name}" to:`, s.name);
}

export async function saveNewSession(name: string, addAllTabs: boolean): Promise<void> {
  const windowId = state.getCurrentWindowId();

  let tabs: import('../../shared/types.js').SessionTab[] = [];
  if (addAllTabs && windowId !== null) {
    // Exclude tabs already in any active session's Chrome group
    tabs = await sendMessage({ type: 'GET_ALL_WINDOW_TABS', windowId, excludeGrouped: true });
  } else if (!addAllTabs) {
    const tab = await sendMessage({ type: 'GET_CURRENT_TAB' });
    if (tab) tabs = [tab];
  }

  if (tabs.length === 0) {
    showToast('No tabs available to add to the session', 'error');
    return;
  }

  const result = await sendMessage({
    type: 'CREATE_SESSION',
    name: name.trim(),
    tabs,
    ...(windowId !== null ? { windowId } : {}),
  });

  if (result.success) {
    showToast(`Created session "${name.trim()}"`, 'success');
    await reloadSessions();
    // Refresh active session and open IDs so the UI reflects the newly activated session
    if (windowId !== null) {
      const [activeSession, openSessionIds] = await Promise.all([
        sendMessage({ type: 'GET_ACTIVE_SESSION', windowId }),
        sendMessage({ type: 'GET_OPEN_SESSION_IDS' }),
      ]);
      state.setActiveSession(activeSession);
      state.setOpenSessionIds(openSessionIds);
    }
    render();
  } else {
    showToast(result.error ?? 'Failed to create session', 'error');
  }
}

export async function addCurrentTabToSession(session?: Session): Promise<void> {
  const filtered = state.getFiltered();
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  const tab = await sendMessage({ type: 'GET_CURRENT_TAB' });
  if (tab === null) {
    showToast('This page cannot be added to a session', 'error');
    return;
  }

  const result = await sendMessage({ type: 'ADD_TAB_TO_SESSION', sessionId: s.id, tab });
  if (result.success) {
    showToast(`Added tab to "${s.name}"`, 'success');
    await reloadSessions();
    render();
  } else {
    showToast(result.error ?? 'Failed to add tab', 'error');
  }
}

export async function addAllTabsToSession(session?: Session): Promise<void> {
  const filtered = state.getFiltered();
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  const windowId = state.getCurrentWindowId();
  if (windowId === null) return;

  const tabs = await sendMessage({ type: 'GET_ALL_WINDOW_TABS', windowId, excludeGrouped: true });
  const result = await sendMessage({ type: 'ADD_TABS_TO_SESSION', sessionId: s.id, tabs });
  if (result.success) {
    showToast(`Added ${result.addedCount ?? 0} tab(s) to "${s.name}"`, 'success');
    await reloadSessions();
    render();
  } else {
    showToast(result.error ?? 'Failed to add tabs', 'error');
  }
}

export async function reloadSessions(): Promise<void> {
  const sessions = await sendMessage({ type: 'GET_SESSIONS' });
  const sorted = sortSessions(sessions, state.getSortBy());
  state.setSessions(sorted);

  // Recompute filtered based on current view
  const view = state.getView();
  if (view === 'sessions') {
    state.setFiltered(sorted);
  }
  // Tabs/search views keep their own filtered state; navigation.ts manages them
}

export async function toggleSort(): Promise<void> {
  const current = state.getSortBy();
  const next = current === 'recent' ? 'alpha' : 'recent';
  state.setSortBy(next);

  const sorted = sortSessions(state.getSessions(), next);
  state.setSessions(sorted);
  state.setFiltered(sorted);
  state.setSelected(0);
  render();
}
