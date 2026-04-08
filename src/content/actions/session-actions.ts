import { sendMessage } from '../messaging.js';
import * as state from '../state.js';
import { showToast } from '../ui/toast.js';
import { showConfirm } from '../ui/confirm-modal.js';
import { showPrompt } from '../ui/prompt-modal.js';
import { sortSessions } from '../data.js';
import type { Session } from '../../shared/types.js';
import { destroyShadowRoot } from '../ui/shadow-root.js';
import { render } from '../render.js';

// ---- helpers ----

function closeUI(): void {
  destroyShadowRoot();
  state.setVisible(false);
  state.setSelected(0);
  state.setMode('normal');
  state.setView('sessions');
  state.setFocusedSession(null);
  state.setSelectSessionFor(null);
  state.setCommandBuffer('');
}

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
  await sendMessage({ type: 'OPEN_TABS', urls, windowId });

  await sendMessage({ type: 'SET_ACTIVE_SESSION', windowId, sessionId: s.id });

  s.lastUsed = Date.now();
  await sendMessage({ type: 'SAVE_SESSION', session: s });

  showToast(`Opened "${s.name}"`, 'success');
  closeUI();
}

export async function openSessionInNewWindow(session?: Session): Promise<void> {
  const filtered = state.getFiltered();
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  const urls = s.tabs.map(t => t.url);
  const result = await sendMessage({ type: 'OPEN_TABS_NEW_WINDOW', urls });

  if (result.success && result.windowId !== undefined) {
    await sendMessage({
      type: 'SET_ACTIVE_SESSION',
      windowId: result.windowId,
      sessionId: s.id,
    });

    s.lastUsed = Date.now();
    await sendMessage({ type: 'SAVE_SESSION', session: s });

    showToast(`Opened "${s.name}" in new window`, 'success');
  }
  closeUI();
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
    await reloadSessions();

    // Clamp selection
    const newFiltered = state.getFiltered();
    if (state.getSelected() >= newFiltered.length) {
      state.setSelected(Math.max(0, newFiltered.length - 1));
    }
    render();
  });
}

export async function renameSession(session?: Session): Promise<void> {
  const filtered = state.getFiltered();
  const s = session ?? filtered[state.getSelected()];
  if (!s) return;

  showPrompt(`Rename "${s.name}" to:`, s.name, async (newName) => {
    if (!newName || !newName.trim()) {
      showToast('Name cannot be empty', 'error');
      return;
    }

    s.name = newName.trim();
    await sendMessage({ type: 'SAVE_SESSION', session: s });
    showToast(`Renamed to "${newName.trim()}"`, 'success');
    await reloadSessions();
    render();
  });
}

export async function saveNewSession(name: string, addAllTabs: boolean): Promise<void> {
  const windowId = state.getCurrentWindowId();

  let tabs: import('../../shared/types.js').SessionTab[] = [];
  if (addAllTabs && windowId !== null) {
    tabs = await sendMessage({ type: 'GET_ALL_WINDOW_TABS', windowId });
  } else if (!addAllTabs) {
    const tab = await sendMessage({ type: 'GET_CURRENT_TAB' });
    if (tab) tabs = [tab];
  }

  const result = await sendMessage({
    type: 'CREATE_SESSION',
    name: name.trim(),
    tabs,
  });

  if (result.success) {
    showToast(`Created session "${name.trim()}"`, 'success');
    await reloadSessions();
    render();
  } else {
    showToast('Failed to create session', 'error');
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
