// Guard against double-injection
const _win = window as unknown as Record<string, unknown>;
if (typeof _win.__TAB_SESSIONIZER_LOADED__ === 'undefined') {
  _win.__TAB_SESSIONIZER_LOADED__ = true;

  // Register keyboard handler immediately (capture phase)
  import('./keyboard/handler.js').then(m => m.registerKeyboardHandler());

  // Register push message listener
  import('./messaging.js').then(m => m.registerPushListener());

  // Handle push messages from background
  import('./messaging.js').then(m => {
    m.onPush((push) => {
      if (push.type === 'TOGGLE_UI') {
        void handleToggleUI(push.selectSessionFor ?? null);
      } else if (push.type === 'PROMPT_NEW_SESSION') {
        void handlePromptNewSession(push.addAllTabs ?? false);
      } else if (push.type === 'SHOW_TOAST') {
        import('./ui/toast.js').then(t => t.showToast(push.message, push.toastType));
      }
    });
  });
}

async function handleToggleUI(
  selectSessionFor: 'addAllTabs' | 'addCurrentTab' | null,
): Promise<void> {
  const { getVisible, setVisible, setSelectSessionFor } = await import('./state.js');

  if (getVisible()) {
    // Close the UI
    const { destroyShadowRoot } = await import('./ui/shadow-root.js');
    const { destroy } = await import('./actions/navigation.js');
    destroy();
    destroyShadowRoot();
    setVisible(false);
    return;
  }

  // Open the UI
  setSelectSessionFor(selectSessionFor);

  await loadData();

  const { createShadowRoot } = await import('./ui/shadow-root.js');
  const { getTemplate } = await import('./ui/template.js');

  const shadowRoot = createShadowRoot();
  shadowRoot.innerHTML = getTemplate();

  const { render } = await import('./render.js');
  render();

  setVisible(true);
}

async function handlePromptNewSession(addAllTabs: boolean): Promise<void> {
  const { getVisible, setVisible } = await import('./state.js');

  if (!getVisible()) {
    await loadData();

    const { createShadowRoot } = await import('./ui/shadow-root.js');
    const { getTemplate } = await import('./ui/template.js');

    const shadowRoot = createShadowRoot();
    shadowRoot.innerHTML = getTemplate();

    const { render } = await import('./render.js');
    render();

    setVisible(true);
  }

  const { showPrompt } = await import('./ui/prompt-modal.js');
  const { saveNewSession } = await import('./actions/session-actions.js');

  showPrompt('Enter session name:', '', async (name) => {
    if (!name || !name.trim()) {
      const { showToast } = await import('./ui/toast.js');
      showToast('Session name cannot be empty', 'error');
      return;
    }
    await saveNewSession(name.trim(), addAllTabs);
  });
}

async function loadData(): Promise<void> {
  const {
    setSessions, setFiltered, setCurrentWindowId, setActiveSession, getSortBy,
  } = await import('./state.js');
  const { sendMessage } = await import('./messaging.js');
  const { sortSessions } = await import('./data.js');

  try {
    const sessions = await sendMessage({ type: 'GET_SESSIONS' });
    const windowId = await sendMessage({ type: 'GET_CURRENT_WINDOW_ID' });
    const activeSession = await sendMessage({ type: 'GET_ACTIVE_SESSION', windowId });

    const sorted = sortSessions(sessions, getSortBy());
    setSessions(sorted);
    setFiltered(sorted);
    setCurrentWindowId(windowId);
    setActiveSession(activeSession);
  } catch (err) {
    console.error('tab-sessionizer: failed to load data', err);
    setSessions([]);
    setFiltered([]);
  }
}
