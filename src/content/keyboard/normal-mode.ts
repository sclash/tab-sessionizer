import {
  getView, getFiltered, getSelected, setSelected, setMode,
} from '../state.js';
import {
  openSession, openSessionInNewWindow, confirmDeleteSession,
  deleteSessionAndCloseTabs, renameSession, deactivateSessionAndCloseTabs, toggleSort,
  addCurrentTabToSession, addAllTabsToSession,
} from '../actions/session-actions.js';
import {
  openTabInCurrentWindow, openTabInNewWindow,
  confirmDeleteTab, handleEnter, openSessionFromSearchResult, moveTab,
} from '../actions/tab-actions.js';
import {
  enterTabsView, exitTabsView, enterSearchView, exitSearchView,
  move, destroy,
} from '../actions/navigation.js';
import { toggleHelp, isHelpVisible, handleHelpNormalKey } from '../ui/help-modal.js';
import { isConfirmVisible, executeConfirm, cancelConfirm } from '../ui/confirm-modal.js';
import { isPromptVisible, executePrompt, cancelPrompt } from '../ui/prompt-modal.js';
import { updateModeBadge } from '../ui/indicators.js';
import { activateInsertMode } from './insert-mode.js';
import { promptNewSessionForCurrentTab, promptNewSessionForAllTabs } from '../index.js';
import { feed, timeout, type BufferState } from './command-buffer.js';

let bufferState: BufferState = { buffer: '', pendingKey: null };
let commandTimeout: ReturnType<typeof setTimeout> | null = null;

function resetBuffer(): void {
  bufferState = { buffer: '', pendingKey: null };
  if (commandTimeout !== null) {
    clearTimeout(commandTimeout);
    commandTimeout = null;
  }
}

function startCommandTimeout(key: string): void {
  if (commandTimeout !== null) clearTimeout(commandTimeout);
  commandTimeout = setTimeout(() => {
    // On timeout, execute the pending single key as a standalone action
    executeSingleKey(key);
    resetBuffer();
  }, 500);
}

function executeSingleKey(key: string): void {
  const view = getView();
  const filtered = getFiltered();

  // Case-sensitive uppercase keys
  if (key === 'O') {
    if (view === 'sessions') {
      void openSessionInNewWindow();
    } else if (view === 'tabs') {
      void openTabInNewWindow();
    } else if (view === 'search') {
      void openSessionFromSearchResult();
    }
    return;
  }
  if (key === 'D') {
    if (view === 'sessions') {
      void confirmDeleteSession();
    }
    return;
  }
  if (key === 'N') {
    if (view === 'sessions') {
      promptNewSessionForAllTabs();
    }
    return;
  }
  if (key === 'A') {
    if (view === 'sessions') {
      void addAllTabsToSession();
    }
    return;
  }

  // Lowercase keys
  const keyLower = key.toLowerCase();
  switch (keyLower) {
    case 'j':
    case 'arrowdown':
      move(1);
      break;
    case 'k':
    case 'arrowup':
      move(-1);
      break;
    case 'enter':
      void handleEnter();
      break;
    case 'i':
      setMode('insert');
      updateModeBadge('insert');
      activateInsertMode();
      break;
    case 'escape':
      if (view === 'search') {
        exitSearchView();
      } else if (view === 'tabs') {
        exitTabsView();
      } else {
        destroy();
      }
      break;
    case 'l':
      if (view === 'sessions') {
        enterTabsView();
      }
      break;
    case 'h':
      if (view === 'tabs') {
        exitTabsView();
      } else if (view === 'search') {
        exitSearchView();
      }
      break;
    case 'r':
      if (view === 'sessions') {
        void renameSession();
      }
      break;
    case 's':
      if (view === 'sessions') {
        void toggleSort();
      }
      break;
    case 'o':
      // Only lowercase 'o' — uppercase 'O' handled above
      if (key === 'o' && (view === 'tabs' || view === 'search')) {
        void openTabInCurrentWindow();
      }
      break;
    case 'd':
      // Only lowercase 'd' — deactivate in sessions view
      if (key === 'd' && view === 'sessions') {
        void deactivateSessionAndCloseTabs();
      }
      break;
    case 'm':
      if (view === 'tabs' || view === 'search') {
        void moveTab();
      }
      break;
    case 'a':
      if (view === 'sessions') {
        void addCurrentTabToSession();
      }
      break;
    case 'n':
      if (view === 'sessions') {
        void promptNewSessionForCurrentTab();
      }
      break;
  }
}

/**
 * Handle a keydown event in normal mode.
 * Returns true if the key was handled (caller should preventDefault).
 */
export async function handleNormalKey(key: string, _shiftKey: boolean): Promise<boolean> {
  // Confirm modal takes priority
  if (isConfirmVisible()) {
    const kl = key.toLowerCase();
    if (kl === 'enter') {
      executeConfirm();
    } else if (kl === 'escape') {
      cancelConfirm();
    }
    return true;
  }

  // Prompt modal takes priority
  if (isPromptVisible()) {
    const kl = key.toLowerCase();
    if (kl === 'escape') {
      cancelPrompt();
    } else if (kl === 'enter') {
      executePrompt();
    }
    return true;
  }

  // 'q' closes the UI from any normal-mode view, including the help window.
  if (key.toLowerCase() === 'q') {
    resetBuffer();
    destroy();
    return true;
  }

  // Help window has its own vim navigation/filter loop.
  if (isHelpVisible()) {
    handleHelpNormalKey(key);
    return true;
  }

  // '?' always toggles help in normal mode
  if (key === '?') {
    toggleHelp();
    return true;
  }

  // Feed key into command buffer
  const { next, result } = feed(bufferState, key);
  bufferState = next;

  if (result.kind === 'command') {
    // Double-key command resolved
    resetBuffer();
    switch (result.name) {
      case 'gg':
        setSelected(0);
        break;
      case 'dd':
        if (getView() === 'sessions') {
          void deleteSessionAndCloseTabs();
        } else if (getView() === 'tabs' || getView() === 'search') {
          void confirmDeleteTab();
        }
        break;
      case 'ff':
        enterSearchView();
        break;
    }
    return true;
  }

  if (next.pendingKey !== null) {
    // Waiting for second key — start timeout
    startCommandTimeout(key);
    return true;
  }

  // Not a buffered key — execute immediately
  resetBuffer();
  executeSingleKey(key);
  return true;
}
