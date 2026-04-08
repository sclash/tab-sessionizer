import { sendMessage } from '../messaging.js';
import * as state from '../state.js';
import { showToast } from '../ui/toast.js';
import { showConfirm } from '../ui/confirm-modal.js';
import type { Session, SessionTab } from '../../shared/types.js';
import { destroyShadowRoot } from '../ui/shadow-root.js';
import { render } from '../render.js';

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

function getSelectedTab(): SessionTab | undefined {
  const view = state.getView();
  const idx = state.getSelected();
  if (view === 'tabs') {
    return state.getFocusedSession()?.tabs[idx];
  } else if (view === 'search') {
    return state.getSearchResults()[idx] as SessionTab | undefined;
  }
  return undefined;
}

export async function openTab(): Promise<void> {
  return openTabInCurrentWindow();
}

export async function openTabInCurrentWindow(tab?: SessionTab): Promise<void> {
  const t = tab ?? getSelectedTab();
  if (!t) return;

  const windowId = state.getCurrentWindowId();
  if (windowId === null) return;

  await sendMessage({ type: 'OPEN_TAB', url: t.url, windowId });
  closeUI();
}

export async function openTabInNewWindow(tab?: SessionTab): Promise<void> {
  const t = tab ?? getSelectedTab();
  if (!t) return;

  await sendMessage({ type: 'OPEN_TAB_NEW_WINDOW', url: t.url });
  closeUI();
}

export async function confirmDeleteTab(
  tab?: SessionTab,
  session?: Session,
): Promise<void> {
  const t = tab ?? getSelectedTab();
  const focusedSession = session ?? state.getFocusedSession();
  if (!t || !focusedSession) return;

  showConfirm(`Remove "${t.title}" from session?`, async () => {
    await sendMessage({
      type: 'REMOVE_TAB_FROM_SESSION',
      sessionId: focusedSession.id,
      tabUrl: t.url,
    });
    showToast('Tab removed', 'success');

    // Reload the focused session's tabs
    const updatedSessions = await sendMessage({ type: 'GET_SESSIONS' });
    const updatedSession = updatedSessions.find(s => s.id === focusedSession.id) ?? null;
    state.setFocusedSession(updatedSession);

    if (!updatedSession || updatedSession.tabs.length === 0) {
      // Exit tabs view
      const { exitTabsView } = await import('./navigation.js');
      exitTabsView();
    } else {
      // Clamp selection and re-render tabs view
      if (state.getSelected() >= updatedSession.tabs.length) {
        state.setSelected(Math.max(0, updatedSession.tabs.length - 1));
      }
      render();
    }
  });
}

export async function handleEnter(): Promise<void> {
  const view = state.getView();
  if (view === 'sessions') {
    const { openSession } = await import('./session-actions.js');
    await openSession();
  } else if (view === 'tabs' || view === 'search') {
    await openTabInCurrentWindow();
  }
}
