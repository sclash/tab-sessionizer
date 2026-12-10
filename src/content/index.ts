import { getVisible as isUiVisible } from './state.js';
import { isFirefox } from '../shared/browser.js';

// Guard against double-injection
const _win = window as unknown as Record<string, unknown>;
if (typeof _win.__TAB_SESSIONIZER_LOADED__ === 'undefined') {
	_win.__TAB_SESSIONIZER_LOADED__ = true;

	// Alt+letter shortcuts are handled in the content script (like Vimium's
	// <a-p>/<a-f>), because Firefox's commands API binds Alt+T to its Tools menu.
	registerAltShortcutHandler();

	// Register keyboard handler immediately (capture phase)
	import('./keyboard/handler.js').then(m => m.registerKeyboardHandler());

	// Register push message listener
	import('./messaging.js').then(m => m.registerPushListener());

	// Handle push messages from background
	import('./messaging.js').then(m => {
		m.onPush((push) => {
			if (push.type === 'TOGGLE_UI') {
				void handleToggleUI(push.selectSessionFor ?? null);
			} else if (push.type === 'CLEAN_EXIT') {
				void cleanExit();
			} else if (push.type === 'PROMPT_NEW_SESSION') {
				void handlePromptNewSession(push.addAllTabs ?? false);
			} else if (push.type === 'SHOW_TOAST') {
				import('./ui/toast.js').then(t => t.showToast(push.message, push.toastType));
			}
		});
	});
}

const ALT_SHORTCUTS: Record<string, 'toggle' | 'new-all' | 'add-current'> = {
	KeyW: 'toggle',
	KeyN: 'new-all',
	KeyT: 'add-current',
	KeyY: 'add-current',
};

/**
 * Content-script Alt+letter handler, mirroring Vimium's approach.
 *
 * Firefox's `commands` API cannot use Alt+T (it opens the Tools menu), but a
 * capturing keydown listener can still claim the event and preventDefault()
 * before Firefox's menu access key runs.
 */
function registerAltShortcutHandler(): void {
	if (!isFirefox()) return;
	window.addEventListener('keydown', (event) => {
		if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (event.isComposing) return;
		// While the UI is open, its own keyboard handler owns the keys — except
		// Alt+W, which must remain a toggle.
		if (isUiVisible() && event.code !== 'KeyW') return;

		const action = ALT_SHORTCUTS[event.code];
		if (action === undefined) return;

		event.preventDefault();
		event.stopPropagation();
		event.stopImmediatePropagation();

		if (action === 'toggle') {
			void handleToggleUI(null);
		} else if (action === 'new-all') {
			void handlePromptNewSession(true);
		} else {
			void handleToggleUI('addCurrentTab');
		}
	}, true);
}

async function cleanExit() {
	const { sendMessage } = await import('./messaging.js');
	await sendMessage({ type: 'CLEAN_EXIT' });
}

async function handleToggleUI(
	selectSessionFor: 'addAllTabs' | 'addCurrentTab' | null,
): Promise<void> {
	const { getVisible, setVisible, setSelectSessionFor } = await import('./state.js');

	if (getVisible()) {
		// Close the UI — destroy() handles shadow root teardown
		const { destroy } = await import('./actions/navigation.js');
		destroy();
		return;
	}

	// Open the UI
	setSelectSessionFor(selectSessionFor);

	await loadData();

	// If Alt+T is pressed with no sessions, skip the list and prompt for a new session name
	if (selectSessionFor === 'addCurrentTab') {
		const { getSessions } = await import('./state.js');
		if (getSessions().length === 0) {
			await promptNewSessionForCurrentTab();
			return;
		}
	}

	const { createShadowRoot } = await import('./ui/shadow-root.js');
	const { getTemplate } = await import('./ui/template.js');

	const shadowRoot = createShadowRoot();
	shadowRoot.innerHTML = getTemplate();

	// Wire up the search input for live filtering
	const inputEl = shadowRoot.querySelector<HTMLInputElement>('.search-input');
	if (inputEl) {
		inputEl.addEventListener('input', () => {
			import('./state.js').then(s => {
				import('./data.js').then(d => {
					import('./render.js').then(r => {
						const q = inputEl.value;
						const view = s.getView();
						if (view === 'search') {
							const results = d.searchAllTabs(q, s.getSessions());
							s.setSearchResults(results);
							s.setSelected(0);
						} else if (view === 'tabs') {
							const focusedSession = s.getFocusedSession();
							const allTabs = focusedSession?.tabs ?? [];
							if (q.trim()) {
								const ql = q.toLowerCase();
								s.setFilteredTabs(allTabs.filter(t =>
									t.title.toLowerCase().includes(ql) || t.url.toLowerCase().includes(ql)
								));
							} else {
								s.setFilteredTabs(null);
							}
							s.setSelected(0);
						} else {
							const filtered = d.filterSessions(s.getSessions(), q);
							s.setFiltered(filtered);
							s.setSelected(0);
						}
						r.render();
					});
				});
			});
		});
	}

	const { render } = await import('./render.js');
	render();

	const { createHiddenInput } = await import('./hidden-input.js');
	createHiddenInput();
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
	const { getSessions } = await import('./state.js');

	function promptForName(promptMessage: string, defaultValue: string): void {
		showPrompt(promptMessage, defaultValue, async (name) => {
			if (!name || !name.trim()) {
				const { showToast } = await import('./ui/toast.js');
				showToast('Session name cannot be empty', 'error');
				return;
			}
			const trimmed = name.trim();
			const isDuplicate = getSessions().some(
				s => s.name.toLowerCase() === trimmed.toLowerCase()
			);
			if (isDuplicate) {
				promptForName(`"${trimmed}" is already in use. Choose a different name:`, trimmed);
				return;
			}
			await saveNewSession(trimmed, addAllTabs);
		});
	}

	promptForName('Enter session name:', '');
}

export function promptNewSessionForAllTabs(): void {
	void handlePromptNewSession(true);
}

export async function promptNewSessionForCurrentTab(): Promise<void> {
	const { getVisible, setVisible } = await import('./state.js');
	if (!getVisible()) {
		const { createShadowRoot } = await import('./ui/shadow-root.js');
		const { getTemplate } = await import('./ui/template.js');
		const shadowRoot = createShadowRoot();
		shadowRoot.innerHTML = getTemplate();
		const { render } = await import('./render.js');
		render();
		const { createHiddenInput } = await import('./hidden-input.js');
		createHiddenInput();
		setVisible(true);
	}

	const { showPrompt } = await import('./ui/prompt-modal.js');
	const { saveNewSession } = await import('./actions/session-actions.js');
	const { getSessions } = await import('./state.js');
	const { destroy } = await import('./actions/navigation.js');

	function promptForName(promptMessage: string, defaultValue: string): void {
		showPrompt(promptMessage, defaultValue, async (name) => {
			if (!name || !name.trim()) {
				const { showToast } = await import('./ui/toast.js');
				showToast('Session name cannot be empty', 'error');
				return;
			}
			const trimmed = name.trim();
			const isDuplicate = getSessions().some(s => s.name.toLowerCase() === trimmed.toLowerCase());
			if (isDuplicate) {
				promptForName(`"${trimmed}" is already in use. Choose a different name:`, trimmed);
				return;
			}
			await saveNewSession(trimmed, false);
			destroy();
		});
	}

	promptForName('Enter session name:', '');
}

async function loadData(): Promise<void> {
	const {
		setSessions, setFiltered, setCurrentWindowId, setActiveSession, setOpenSessionIds, getSortBy,
	} = await import('./state.js');
	const { sendMessage } = await import('./messaging.js');
	const { sortSessions } = await import('./data.js');

	try {
		const sessions = await sendMessage({ type: 'GET_SESSIONS' });
		const windowId = await sendMessage({ type: 'GET_CURRENT_WINDOW_ID' });
		const [activeSession, openSessionIds] = await Promise.all([
			sendMessage({ type: 'GET_ACTIVE_SESSION', windowId }),
			sendMessage({ type: 'GET_OPEN_SESSION_IDS' }),
		]);

		const sorted = sortSessions(sessions, getSortBy());
		setSessions(sorted);
		setFiltered(sorted);
		setCurrentWindowId(windowId);
		setActiveSession(activeSession);
		setOpenSessionIds(openSessionIds);
	} catch (err) {
		console.error('tab-sessionizer: failed to load data', err);
		setSessions([]);
		setFiltered([]);
	}
}
