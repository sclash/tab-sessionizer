import { sendMessage } from '../messaging.js';
import * as state from '../state.js';
import { showToast } from '../ui/toast.js';
import { showConfirm } from '../ui/confirm-modal.js';
import { showPrompt } from '../ui/prompt-modal.js';
import type { Session, SessionTab } from '../../shared/types.js';
import { displayTitleFromUrl } from '../../shared/tab-display.js';
import { render } from '../render.js';
import { destroy } from './navigation.js';

function getSelectedTab(): SessionTab | undefined {
  const view = state.getView();
  const idx = state.getSelected();
  if (view === 'tabs') {
    const ft = state.getFilteredTabs();
    return ft !== null ? ft[idx] : state.getFocusedSession()?.tabs[idx];
  } else if (view === 'search') {
    return state.getSearchResults()[idx] as SessionTab | undefined;
  }
  return undefined;
}

/** Returns the session the currently selected tab belongs to. */
function getSessionForSelectedTab(): Session | undefined {
  const view = state.getView();
  if (view === 'tabs') {
    return state.getFocusedSession() ?? undefined;
  } else if (view === 'search') {
    const result = state.getSearchResults()[state.getSelected()];
    if (!result) return undefined;
    return state.getSessions().find(s => s.id === result.sessionId);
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
  destroy();
}

export async function openTabInNewWindow(tab?: SessionTab): Promise<void> {
  const t = tab ?? getSelectedTab();
  if (!t) return;

  await sendMessage({ type: 'OPEN_TAB_NEW_WINDOW', url: t.url });
  destroy();
}

export async function confirmDeleteTab(
  tab?: SessionTab,
  session?: Session,
): Promise<void> {
  const t = tab ?? getSelectedTab();
  const ownerSession = session ?? getSessionForSelectedTab();
  if (!t || !ownerSession) return;

  const view = state.getView();

  const title = t.title.trim();
  showConfirm(`Remove "${title !== '' ? t.title : displayTitleFromUrl(t.url)}" from session?`, async () => {
    await sendMessage({
      type: 'REMOVE_TAB_FROM_SESSION',
      sessionId: ownerSession.id,
      tabUrl: t.url,
    });
    showToast('Tab removed', 'success');

    if (view === 'search') {
      // Reload sessions state and filter the deleted tab from search results
      const updatedSessions = await sendMessage({ type: 'GET_SESSIONS' });
      const { sortSessions } = await import('../data.js');
      const sorted = sortSessions(updatedSessions, state.getSortBy());
      state.setSessions(sorted);
      state.setFiltered(sorted);

      const updatedResults = state.getSearchResults().filter(
        r => !(r.url === t.url && r.sessionId === ownerSession.id)
      );
      state.setSearchResults(updatedResults);

      if (updatedResults.length === 0) {
        const { exitSearchView } = await import('./navigation.js');
        exitSearchView();
      } else {
        if (state.getSelected() >= updatedResults.length) {
          state.setSelected(Math.max(0, updatedResults.length - 1));
        }
        render();
      }
    } else {
      // Tabs view: reload focused session
      const updatedSessions = await sendMessage({ type: 'GET_SESSIONS' });
      const { sortSessions } = await import('../data.js');
      const sorted = sortSessions(updatedSessions, state.getSortBy());
      state.setSessions(sorted);
      state.setFiltered(sorted);
      const updatedSession = sorted.find(s => s.id === ownerSession.id) ?? null;
      state.setFocusedSession(updatedSession);

      if (!updatedSession || updatedSession.tabs.length === 0) {
        const { exitTabsView } = await import('./navigation.js');
        exitTabsView();
      } else {
        if (state.getSelected() >= updatedSession.tabs.length) {
          state.setSelected(Math.max(0, updatedSession.tabs.length - 1));
        }
        render();
      }
    }
  });
}

export async function moveTab(): Promise<void> {
  const view = state.getView();
  const maybeTab = getSelectedTab();
  const maybeOwner = getSessionForSelectedTab();
  if (!maybeTab || !maybeOwner) return;
  const tab: SessionTab = maybeTab;
  const ownerSession: Session = maybeOwner;

  const allSessions = state.getSessions();
  const otherSessions = allSessions.filter(s => s.id !== ownerSession.id);

  if (otherSessions.length === 0) {
    // No other sessions — prompt to create one
    function promptMoveToNew(promptMessage: string, defaultValue: string): void {
      showPrompt(promptMessage, defaultValue, async (name) => {
        if (!name || !name.trim()) {
          showToast('Session name cannot be empty', 'error');
          return;
        }
        const trimmed = name.trim();
        const isDuplicate = state.getSessions().some(
          s => s.name.toLowerCase() === trimmed.toLowerCase()
        );
        if (isDuplicate) {
          promptMoveToNew(`"${trimmed}" is already in use. Choose a different name:`, trimmed);
          return;
        }
        const windowId = state.getCurrentWindowId();
        const createResult = await sendMessage({
          type: 'CREATE_SESSION',
          name: trimmed,
          tabs: [tab],
          ...(windowId !== null ? { windowId } : {}),
        });
        if (createResult.success) {
          await sendMessage({
            type: 'REMOVE_TAB_FROM_SESSION',
            sessionId: ownerSession.id,
            tabUrl: tab.url,
          });
          showToast(`Moved to new session "${trimmed}"`, 'success');
        } else {
          showToast('Failed to create session', 'error');
        }
        destroy();
      });
    }
    promptMoveToNew('No other sessions. Enter name for new session:', '');
    return;
  }

  // Show session picker: switch to sessions view showing only other sessions
  void view; // view captured above, movingTab carries context
  state.setMovingTab({ tab, fromSessionId: ownerSession.id });
  state.setView('sessions');
  state.setFiltered(otherSessions);
  state.setSelected(0);
  render();
}

export async function handleEnter(): Promise<void> {
  const view = state.getView();

  if (view === 'sessions') {
    // Move-tab mode: pick the target session
    const movingTab = state.getMovingTab();
    if (movingTab !== null) {
      const filtered = state.getFiltered();
      const targetSession = filtered[state.getSelected()] as Session | undefined;
      if (!targetSession) return;
      const windowId = state.getCurrentWindowId() ?? 0;
      const result = await sendMessage({
        type: 'MOVE_TAB_TO_SESSION',
        tab: movingTab.tab,
        fromSessionId: movingTab.fromSessionId,
        toSessionId: targetSession.id,
        windowId,
      });
      showToast(
        result.success ? `Moved to "${targetSession.name}"` : (result.error ?? 'Failed to move tab'),
        result.success ? 'success' : 'error',
      );
      destroy();
      return;
    }

    const selectSessionFor = state.getSelectSessionFor();

    if (selectSessionFor === 'addAllTabs' || selectSessionFor === 'addCurrentTab') {
      const filtered = state.getFiltered();
      const s = filtered[state.getSelected()] as Session | undefined;
      if (!s) return;

      const windowId = state.getCurrentWindowId();

      if (selectSessionFor === 'addAllTabs' && windowId !== null) {
        const tabs = await sendMessage({ type: 'GET_ALL_WINDOW_TABS', windowId, excludeGrouped: true });
        const result = await sendMessage({ type: 'ADD_TABS_TO_SESSION', sessionId: s.id, tabs });
        showToast(
          result.success
            ? `Added ${result.addedCount ?? 0} tab(s) to "${s.name}"`
            : (result.error ?? 'Failed to add tabs'),
          result.success ? 'success' : 'error',
        );
      } else if (selectSessionFor === 'addCurrentTab') {
        const tab = await sendMessage({ type: 'GET_CURRENT_TAB' });
        if (tab) {
          const result = await sendMessage({ type: 'ADD_TAB_TO_SESSION', sessionId: s.id, tab });
          showToast(
            result.success ? `Added tab to "${s.name}"` : (result.error ?? 'Failed'),
            result.success ? 'success' : 'error',
          );
        }
      }
      destroy();
      return;
    }

    // Normal Enter: open the session
    const { openSession } = await import('./session-actions.js');
    await openSession();
  } else if (view === 'tabs') {
    const t = getSelectedTab();
    const session = state.getFocusedSession();
    if (!t || !session) return;
    const windowId = state.getCurrentWindowId();
    if (windowId === null) return;
    await sendMessage({
      type: 'OPEN_SEARCH_RESULT_TAB',
      url: t.url,
      sessionId: session.id,
      windowId,
    });
    destroy();
  } else if (view === 'search') {
    const results = state.getSearchResults();
    const result = results[state.getSelected()];
    if (!result) return;
    const windowId = state.getCurrentWindowId();
    if (windowId === null) return;
    await sendMessage({
      type: 'OPEN_SEARCH_RESULT_TAB',
      url: result.url,
      sessionId: result.sessionId,
      windowId,
    });
    destroy();
  }
}

export async function openSessionFromSearchResult(): Promise<void> {
  const results = state.getSearchResults();
  const result = results[state.getSelected()];
  if (!result) return;
  const sessions = state.getSessions();
  const session = sessions.find(s => s.id === result.sessionId);
  if (!session) return;
  const urls = session.tabs.map(t => t.url);
  await sendMessage({ type: 'OPEN_TABS_NEW_WINDOW', urls, sessionId: session.id });
  destroy();
}
