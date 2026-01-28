// content.js
(() => {
    if (window.__TAB_SESSIONIZER_LOADED__) return;
    window.__TAB_SESSIONIZER_LOADED__ = true;

    // ============ STATE ============
    let visible = false;
    let root, shadow, overlay;
    let sessions = [];
    let filtered = [];
    let selected = 0;
    let mode = "normal";
    let view = "sessions";
    let focusedSession = null;
    let sortBy = "recent";
    let previousActiveElement = null;
    let hiddenInput = null;
    let helpVisible = false;

    let commandBuffer = "";
    let commandTimeout = null;

    let currentWindowId = null;
    let activeSession = null;
    let selectSessionFor = null;

    // UI elements
    let input, list, modeIndicator, viewIndicator, toast, helpModal, confirmModal;
    let headerTitle, activeSessionBadge;

    // Confirm/Prompt callbacks
    let confirmCallback = null;
    let promptCallback = null;

    // ============ REGISTER KEYBOARD HANDLER IMMEDIATELY ============
    window.addEventListener("keydown", globalKeyHandler, true);

    function globalKeyHandler(e) {
        if (!visible) return;
        if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
        e.stopImmediatePropagation();
        handleKeydown(e);
    }

    // ============ HELPERS ============
    function sendMessage(msg) {
        return new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(msg, (res) => {
                if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
                else resolve(res);
            });
        });
    }

    // ============ MESSAGE LISTENER ============
    chrome.runtime.onMessage.addListener((msg) => {
        switch (msg.type) {
            case "TOGGLE_UI":
                selectSessionFor = msg.selectSessionFor || null;
                toggle();
                break;
            case "PROMPT_NEW_SESSION":
                selectSessionFor = null;
                promptNewSession(msg.addAllTabs);
                break;
            case "SHOW_TOAST":
                if (visible) {
                    showToast(msg.message, msg.toastType);
                }
                break;
        }
    });

    // ============ MAIN FUNCTIONS ============
    async function toggle() {
        if (visible) {
            destroy();
            return;
        }

        previousActiveElement = document.activeElement;
        await loadData();
        render();
        visible = true;
    }

    async function promptNewSession(addAllTabs = false) {
        if (!visible) {
            previousActiveElement = document.activeElement;
            await loadData();
            render();
            visible = true;
        }

        showPrompt("Enter session name:", async (name) => {
            if (!name || !name.trim()) {
                showToast("Session name cannot be empty", "error");
                return;
            }

            let tabs = [];
            if (addAllTabs) {
                tabs = await sendMessage({ type: "GET_ALL_WINDOW_TABS", windowId: currentWindowId });
            }

            const result = await sendMessage({
                type: "CREATE_SESSION",
                name: name.trim(),
                tabs
            });

            if (result.success) {
                showToast(`Created session "${name.trim()}"`, "success");
                await loadData();
                updateList();
            } else {
                showToast("Failed to create session", "error");
            }
        });
    }

    function destroy() {
        input?.blur();
        removeHiddenInput();

        overlay?.remove();
        root?.remove();

        if (commandTimeout) {
            clearTimeout(commandTimeout);
            commandTimeout = null;
        }

        visible = false;
        selected = 0;
        mode = "normal";
        view = "sessions";
        focusedSession = null;
        selectSessionFor = null;
        commandBuffer = "";
        helpVisible = false;

        input = null;
        list = null;
        modeIndicator = null;
        viewIndicator = null;
        toast = null;
        helpModal = null;
        confirmModal = null;
        headerTitle = null;
        activeSessionBadge = null;
        confirmCallback = null;
        promptCallback = null;

        if (previousActiveElement && previousActiveElement !== document.body) {
            try {
                previousActiveElement.focus();
            } catch (e) {}
        } else {
            document.body.focus();
            document.body.blur();
        }
        previousActiveElement = null;
    }

    async function loadData() {
        try {
            sessions = await sendMessage({ type: "GET_SESSIONS" });
            currentWindowId = await sendMessage({ type: "GET_CURRENT_WINDOW_ID" });
            activeSession = await sendMessage({ type: "GET_ACTIVE_SESSION", windowId: currentWindowId });
            applySorting();
            applyFilter();
        } catch (err) {
            console.error("Failed to load data:", err);
            sessions = [];
            filtered = [];
        }
    }

    function applySorting() {
        if (sortBy === "recent") {
            sessions.sort((a, b) => (b.lastUsed || 0) - (a.lastUsed || 0));
        } else {
            sessions.sort((a, b) => a.name.localeCompare(b.name));
        }
    }

    function applyFilter() {
        const q = input?.value?.toLowerCase() || "";

        if (view === "sessions") {
            filtered = sessions.filter(s => s.name.toLowerCase().includes(q));
        } else if (view === "tabs" && focusedSession) {
            filtered = focusedSession.tabs.filter(t =>
                t.title.toLowerCase().includes(q) ||
                t.url.toLowerCase().includes(q)
            );
        } else if (view === "search") {
            filtered = [];
            for (const session of sessions) {
                for (const tab of session.tabs) {
                    if (tab.title.toLowerCase().includes(q) || tab.url.toLowerCase().includes(q)) {
                        filtered.push({
                            ...tab,
                            sessionId: session.id,
                            sessionName: session.name
                        });
                    }
                }
            }
        }

        selected = Math.min(selected, Math.max(0, filtered.length - 1));
        updateList();
    }

    // ============ HIDDEN INPUT FOR NORMAL MODE ============
    function focusHiddenInput() {
        if (!hiddenInput) {
            hiddenInput = document.createElement("input");
            hiddenInput.style.cssText = `
                position: fixed;
                top: -9999px;
                left: -9999px;
                width: 1px;
                height: 1px;
                opacity: 0;
                pointer-events: none;
            `;
            hiddenInput.setAttribute("aria-hidden", "true");
            hiddenInput.tabIndex = -1;
        }

        if (!shadow.contains(hiddenInput)) {
            shadow.appendChild(hiddenInput);
        }
        hiddenInput.focus();
    }

    function removeHiddenInput() {
        if (hiddenInput && hiddenInput.parentNode) {
            hiddenInput.parentNode.removeChild(hiddenInput);
        }
        hiddenInput = null;
    }

    // ============ RENDER ============
    function render() {
        root = document.createElement("div");
        root.id = "tab-sessionizer-root";

        shadow = root.attachShadow({ mode: "closed" });

        overlay = document.createElement("div");
        overlay.id = "tab-sessionizer-overlay";
        overlay.style.cssText = `
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 2147483646;
        `;
        overlay.addEventListener("click", () => destroy());

        shadow.innerHTML = `
            <style>${getStyles()}</style>
            <div class="container">
                <div class="help-modal">
                    <div class="help-title">Keyboard Shortcuts</div>
                    <div class="help-section">
                        <div class="help-section-title">Navigation</div>
                        <div class="help-item"><kbd>j</kbd> <span>Move down</span></div>
                        <div class="help-item"><kbd>k</kbd> <span>Move up</span></div>
                        <div class="help-item"><kbd>gg</kbd> <span>Go to top</span></div>
                        <div class="help-item"><kbd>G</kbd> <span>Go to bottom</span></div>
                    </div>
                    <div class="help-section">
                        <div class="help-section-title">Sessions</div>
                        <div class="help-item"><kbd>Enter</kbd> <span>Open session</span></div>
                        <div class="help-item"><kbd>O</kbd> <span>Open in new window</span></div>
                        <div class="help-item"><kbd>l</kbd> <span>View session tabs</span></div>
                        <div class="help-item"><kbd>h</kbd> <span>Back to sessions</span></div>
                        <div class="help-item"><kbd>D</kbd> <span>Delete session</span></div>
                        <div class="help-item"><kbd>d</kbd> <span>Deactivate & close tabs</span></div>
                        <div class="help-item"><kbd>r</kbd> <span>Rename session</span></div>
                        <div class="help-item"><kbd>s</kbd> <span>Toggle sort</span></div>
                    </div>
                    <div class="help-section">
                        <div class="help-section-title">Tabs</div>
                        <div class="help-item"><kbd>o</kbd> <span>Open tab</span></div>
                        <div class="help-item"><kbd>O</kbd> <span>Open in new window</span></div>
                        <div class="help-item"><kbd>dd</kbd> <span>Remove tab from session</span></div>
                        <div class="help-item"><kbd>ff</kbd> <span>Search all tabs</span></div>
                    </div>
                    <div class="help-section">
                        <div class="help-section-title">Mode</div>
                        <div class="help-item"><kbd>i</kbd> <span>Insert mode (search)</span></div>
                        <div class="help-item"><kbd>Esc</kbd> <span>Normal mode / Close</span></div>
                        <div class="help-item"><kbd>?</kbd> <span>Toggle help</span></div>
                    </div>
                </div>
                <div class="confirm-modal">
                    <div class="confirm-message"></div>
                    <div class="confirm-actions">
                        <span class="confirm-hint">Enter to confirm • Esc to cancel</span>
                    </div>
                </div>
                <div class="prompt-modal">
                    <div class="prompt-message"></div>
                    <input type="text" class="prompt-input" />
                    <div class="prompt-actions">
                        <span class="prompt-hint">Enter to confirm • Esc to cancel</span>
                    </div>
                </div>
                <div class="palette">
                    <div class="header">
                        <div class="header-left">
                            <span class="header-title">Sessions</span>
                            <span class="active-session-badge"></span>
                        </div>
                        <div class="header-right">
                            <span class="view-indicator">SESSIONS</span>
                            <span class="mode-indicator">NORMAL</span>
                        </div>
                    </div>
                    <input placeholder="Search… (? for help, i for insert mode)" />
                    <ul></ul>
                    <div class="toast">
                        <span class="icon"></span>
                        <span class="message"></span>
                    </div>
                    <div class="footer">
                        <span class="sort-indicator"></span>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);
        document.body.appendChild(root);

        // Get UI elements
        input = shadow.querySelector(".palette input");
        list = shadow.querySelector("ul");
        modeIndicator = shadow.querySelector(".mode-indicator");
        viewIndicator = shadow.querySelector(".view-indicator");
        toast = shadow.querySelector(".toast");
        helpModal = shadow.querySelector(".help-modal");
        confirmModal = shadow.querySelector(".confirm-modal");
        headerTitle = shadow.querySelector(".header-title");
        activeSessionBadge = shadow.querySelector(".active-session-badge");

        const palette = shadow.querySelector(".palette");
        palette.addEventListener("click", (e) => e.stopPropagation());

        input.addEventListener("input", () => applyFilter());

        // Initial updates
        updateList();
        updateModeIndicator();
        updateViewIndicator();
        updateActiveSessionBadge();
        updateSortIndicator();

        // Focus hidden input for normal mode
        focusHiddenInput();
    }

    // ============ UPDATE LIST ============
    function updateList() {
        if (!list) return;
        list.innerHTML = "";

        if (filtered.length === 0) {
            const li = document.createElement("li");
            li.className = "empty-message";
            if (view === "sessions") {
                li.textContent = sessions.length === 0 ? "No sessions saved. Press Alt+N to create one." : "No sessions found";
            } else if (view === "tabs") {
                li.textContent = "No tabs in this session";
            } else {
                li.textContent = "No tabs found";
            }
            list.appendChild(li);
            return;
        }

        filtered.forEach((item, i) => {
            const li = document.createElement("li");
            li.className = i === selected ? "active" : "";

            if (view === "sessions") {
                const info = document.createElement("div");
                info.className = "session-info";

                const name = document.createElement("div");
                name.className = "session-name";
                name.textContent = item.name;

                const meta = document.createElement("div");
                meta.className = "session-meta";
                meta.textContent = `${item.tabs.length} tab${item.tabs.length !== 1 ? 's' : ''}`;

                if (activeSession && activeSession.id === item.id) {
                    const activeBadge = document.createElement("span");
                    activeBadge.className = "active-badge";
                    activeBadge.textContent = "ACTIVE";
                    meta.appendChild(activeBadge);
                }

                info.appendChild(name);
                info.appendChild(meta);
                li.appendChild(info);

                if (item.tabs.length > 0) {
                    const preview = document.createElement("div");
                    preview.className = "tab-preview";
                    const previewTabs = item.tabs.slice(0, 3);
                    previewTabs.forEach(tab => {
                        const img = document.createElement("img");
                        img.src = tab.favIconUrl || "";
                        img.alt = "";
                        img.onerror = () => { img.style.display = "none"; };
                        preview.appendChild(img);
                    });
                    if (item.tabs.length > 3) {
                        const more = document.createElement("span");
                        more.className = "more-tabs";
                        more.textContent = `+${item.tabs.length - 3}`;
                        preview.appendChild(more);
                    }
                    li.appendChild(preview);
                }
            } else {
                const img = document.createElement("img");
                img.src = item.favIconUrl || "";
                img.alt = "";
                img.onerror = () => { img.style.display = "none"; };

                const info = document.createElement("div");
                info.className = "tab-info";

                const title = document.createElement("div");
                title.className = "tab-title";
                title.textContent = item.title;

                const url = document.createElement("div");
                url.className = "tab-url";
                try {
                    url.textContent = new URL(item.url).hostname;
                } catch {
                    url.textContent = item.url;
                }

                info.appendChild(title);
                info.appendChild(url);

                li.appendChild(img);
                li.appendChild(info);

                if (view === "search" && item.sessionName) {
                    const sessionTag = document.createElement("span");
                    sessionTag.className = "session-tag";
                    sessionTag.textContent = item.sessionName;
                    li.appendChild(sessionTag);
                }
            }

            li.onclick = () => {
                selected = i;
                updateList();
                handleEnter();
            };

            list.appendChild(li);
        });

        const activeItem = list.querySelector("li.active");
        if (activeItem) {
            activeItem.scrollIntoView({ block: "nearest" });
        }
    }

    // ============ KEYBOARD HANDLING ============
    function handleKeydown(e) {
        const key = e.key;
        const keyLower = key.toLowerCase();

        // Help modal open
        if (helpVisible) {
            if (keyLower === "escape" || key === "?") {
                e.preventDefault();
                toggleHelp();
            }
            return;
        }

        // Confirm modal open
        if (confirmModal && confirmModal.classList.contains("show")) {
            e.preventDefault();
            if (keyLower === "enter") {
                executeConfirm();
            } else if (keyLower === "escape") {
                cancelConfirm();
            }
            return;
        }

        // Prompt modal open
        const promptModal = shadow?.querySelector(".prompt-modal");
        if (promptModal && promptModal.classList.contains("show")) {
            if (keyLower === "escape") {
                e.preventDefault();
                cancelPrompt();
            } else if (keyLower === "enter") {
                e.preventDefault();
                executePrompt();
            }
            return;
        }

        // Insert mode
        if (mode === "insert") {
            if (keyLower === "escape") {
                e.preventDefault();
                mode = "normal";
                input.blur();
                focusHiddenInput();
                updateModeIndicator();
                return;
            }
            if (keyLower === "enter") {
                e.preventDefault();
                handleEnter();
                return;
            }
            if (keyLower === "arrowdown") {
                e.preventDefault();
                move(1);
                return;
            }
            if (keyLower === "arrowup") {
                e.preventDefault();
                move(-1);
                return;
            }
            return;
        }

        // Normal mode
        e.preventDefault();

        if (key === "?") {
            toggleHelp();
            return;
        }

        // Add to command buffer
        commandBuffer += key;
        startCommandTimeout();

        const result = tryExecuteCommand();
        if (result === "executed") {
            resetCommandBuffer();
            return;
        }
        if (result === "pending") {
            return;
        }

        executeSingleKey(key);
        resetCommandBuffer();
    }

    function startCommandTimeout() {
        if (commandTimeout) clearTimeout(commandTimeout);
        commandTimeout = setTimeout(() => {
            if (commandBuffer.length > 0) {
                executeSingleKey(commandBuffer[0]);
            }
            resetCommandBuffer();
        }, 500);
    }

    function resetCommandBuffer() {
        commandBuffer = "";
        if (commandTimeout) {
            clearTimeout(commandTimeout);
            commandTimeout = null;
        }
    }

    function tryExecuteCommand() {
        const buf = commandBuffer;

        if (buf === "gg") {
            selected = 0;
            updateList();
            return "executed";
        }
        if (buf === "g") return "pending";

        if (buf === "dd") {
            if (view === "tabs" && focusedSession) {
                confirmDeleteTab();
            }
            return "executed";
        }
        // Only 'd' alone should NOT be pending - we want it to execute immediately in sessions view
        // But we still need 'dd' for deleting tabs, so 'd' is pending
        if (buf === "d") return "pending";

        if (buf === "ff") {
            enterSearchView();
            return "executed";
        }
        if (buf === "f") return "pending";

        return "none";
    }

    function executeSingleKey(key) {
        const keyLower = key.toLowerCase();

        switch (keyLower) {
            case "j":
            case "arrowdown":
                move(1);
                break;
            case "k":
            case "arrowup":
                move(-1);
                break;
            case "enter":
                handleEnter();
                break;
            case "i":
                mode = "insert";
                input.focus();
                updateModeIndicator();
                break;
            case "escape":
                if (view === "search") {
                    exitSearchView();
                } else if (view === "tabs") {
                    exitTabsView();
                } else {
                    destroy();
                }
                break;
            case "l":
                if (view === "sessions") {
                    enterTabsView();
                }
                break;
            case "h":
                if (view === "tabs") {
                    exitTabsView();
                } else if (view === "search") {
                    exitSearchView();
                }
                break;
            case "r":
                if (view === "sessions") {
                    renameSession();
                }
                break;
            case "s":
                if (view === "sessions") {
                    toggleSort();
                }
                break;
            case "o":
                if (view === "tabs" || view === "search") {
                    openTabInCurrentWindow();
                }
                break;
            case "d":
                // Lowercase 'd' - deactivate session and close tabs
                if (view === "sessions") {
                    deactivateSessionAndCloseTabs();
                }
                break;
        }

        // Case-sensitive keys
        if (key === "G") {
            selected = Math.max(0, filtered.length - 1);
            updateList();
        }
        if (key === "O") {
            if (view === "sessions") {
                openSessionInNewWindow();
            } else if (view === "tabs" || view === "search") {
                openTabInNewWindow();
            }
        }
        if (key === "D") {
            if (view === "sessions") {
                confirmDeleteSession();
            }
        }
    }

    function move(delta) {
        if (!filtered.length) return;
        selected = (selected + delta + filtered.length) % filtered.length;
        updateList();
    }

    // ============ ACTIONS ============
    async function handleEnter() {
        if (filtered.length === 0) return;

        if (selectSessionFor && view === "sessions") {
            const session = filtered[selected];
            if (selectSessionFor === "addCurrentTab") {
                const tab = await sendMessage({ type: "GET_CURRENT_TAB" });
                if (tab) {
                    const result = await sendMessage({
                        type: "ADD_TAB_TO_SESSION",
                        sessionId: session.id,
                        tab
                    });
                    if (result.success) {
                        showToast(`Added tab to "${session.name}"`, "success");
                    } else {
                        showToast(result.error || "Failed to add tab", "error");
                    }
                }
            } else if (selectSessionFor === "addAllTabs") {
                const tabs = await sendMessage({ type: "GET_ALL_WINDOW_TABS", windowId: currentWindowId });
                const result = await sendMessage({
                    type: "ADD_TABS_TO_SESSION",
                    sessionId: session.id,
                    tabs
                });
                if (result.success) {
                    showToast(`Added ${result.addedCount} tab(s) to "${session.name}"`, "success");
                } else {
                    showToast(result.error || "Failed to add tabs", "error");
                }
            }
            selectSessionFor = null;
            await loadData();
            updateList();
            return;
        }

        if (view === "sessions") {
            if (activeSession) {
                showToast(`Window has active session "${activeSession.name}", opening in new window`, "info");
                await openSessionInNewWindow();
            } else {
                await openSessionInCurrentWindow();
            }
        } else if (view === "tabs") {
            await openTabInCurrentWindow();
        } else if (view === "search") {
            const item = filtered[selected];
            if (item && item.sessionId) {
                focusedSession = sessions.find(s => s.id === item.sessionId);
                if (focusedSession) {
                    view = "tabs";
                    selected = focusedSession.tabs.findIndex(t => t.url === item.url);
                    if (selected < 0) selected = 0;
                    input.value = "";
                    applyFilter();
                    updateViewIndicator();
                    updateHeaderTitle();
                }
            }
        }
    }

    async function openSessionInCurrentWindow() {
        const session = filtered[selected];
        if (!session) return;

        const urls = session.tabs.map(t => t.url);
        await sendMessage({
            type: "OPEN_TABS",
            urls,
            windowId: currentWindowId
        });

        await sendMessage({
            type: "SET_ACTIVE_SESSION",
            windowId: currentWindowId,
            sessionId: session.id
        });

        session.lastUsed = Date.now();
        await sendMessage({ type: "SAVE_SESSION", session });

        showToast(`Opened "${session.name}"`, "success");
        destroy();
    }

    async function openSessionInNewWindow() {
        const session = filtered[selected];
        if (!session) return;

        const urls = session.tabs.map(t => t.url);
        const result = await sendMessage({
            type: "OPEN_TABS_NEW_WINDOW",
            urls
        });

        if (result.success) {
            await sendMessage({
                type: "SET_ACTIVE_SESSION",
                windowId: result.windowId,
                sessionId: session.id
            });

            session.lastUsed = Date.now();
            await sendMessage({ type: "SAVE_SESSION", session });

            showToast(`Opened "${session.name}" in new window`, "success");
        }
        destroy();
    }

    async function openTabInCurrentWindow() {
        const tab = filtered[selected];
        if (!tab) return;

        await sendMessage({
            type: "OPEN_TAB",
            url: tab.url,
            windowId: currentWindowId
        });
        destroy();
    }

    async function openTabInNewWindow() {
        const tab = filtered[selected];
        if (!tab) return;

        await sendMessage({
            type: "OPEN_TAB_NEW_WINDOW",
            url: tab.url
        });
        // Only destroy UI, don't open in current window
        destroy();
    }

    // ============ DEACTIVATE SESSION ============
    async function deactivateSessionAndCloseTabs() {
        if (!activeSession) {
            showToast("No active session to deactivate", "error");
            return;
        }

        showConfirm(`Deactivate "${activeSession.name}" and close all session tabs?`, async () => {
            const result = await sendMessage({
                type: "DEACTIVATE_SESSION_AND_CLOSE_TABS",
                windowId: currentWindowId
            });

            if (result.success) {
                showToast(`Deactivated "${result.sessionName}" and closed ${result.closedCount} tab(s)`, "success");
                activeSession = null;
                updateActiveSessionBadge();
                await loadData();
                updateList();
            } else {
                showToast(result.error || "Failed to deactivate session", "error");
            }
        });
    }

    function enterTabsView() {
        const session = filtered[selected];
        if (!session) return;

        focusedSession = session;
        view = "tabs";
        selected = 0;
        input.value = "";
        applyFilter();
        updateViewIndicator();
        updateHeaderTitle();
    }

    function exitTabsView() {
        const previousSessionId = focusedSession?.id;
        view = "sessions";
        focusedSession = null;
        input.value = "";
        applyFilter();
        if (previousSessionId) {
            const idx = filtered.findIndex(s => s.id === previousSessionId);
            if (idx >= 0) selected = idx;
        }
        updateList();
        updateViewIndicator();
        updateHeaderTitle();
    }

    function enterSearchView() {
        view = "search";
        selected = 0;
        input.value = "";
        mode = "insert";
        input.focus();
        applyFilter();
        updateViewIndicator();
        updateHeaderTitle();
        updateModeIndicator();
    }

    function exitSearchView() {
        view = "sessions";
        focusedSession = null;
        selected = 0;
        input.value = "";
        mode = "normal";
        input.blur();
        focusHiddenInput();
        applyFilter();
        updateViewIndicator();
        updateHeaderTitle();
        updateModeIndicator();
    }

    // ============ CONFIRM MODAL ============
    function showConfirm(message, callback) {
        const msgEl = confirmModal.querySelector(".confirm-message");
        msgEl.textContent = message;
        confirmCallback = callback;
        confirmModal.classList.add("show");
    }

    function executeConfirm() {
        confirmModal.classList.remove("show");
        if (confirmCallback) {
            confirmCallback();
            confirmCallback = null;
        }
    }

    function cancelConfirm() {
        confirmModal.classList.remove("show");
        confirmCallback = null;
    }

    function confirmDeleteSession() {
        const session = filtered[selected];
        if (!session) return;

        showConfirm(`Delete session "${session.name}"?`, async () => {
            await sendMessage({ type: "DELETE_SESSION", sessionId: session.id });
            showToast(`Deleted "${session.name}"`, "success");
            await loadData();
            if (selected >= filtered.length) {
                selected = Math.max(0, filtered.length - 1);
            }
            updateList();
        });
    }

    function confirmDeleteTab() {
        const tab = filtered[selected];
        if (!tab || !focusedSession) return;

        showConfirm(`Remove "${tab.title}" from session?`, async () => {
            await sendMessage({
                type: "REMOVE_TAB_FROM_SESSION",
                sessionId: focusedSession.id,
                tabUrl: tab.url
            });
            showToast("Tab removed", "success");

            const updatedSessions = await sendMessage({ type: "GET_SESSIONS" });
            focusedSession = updatedSessions.find(s => s.id === focusedSession.id);

            if (!focusedSession || focusedSession.tabs.length === 0) {
                exitTabsView();
            } else {
                applyFilter();
                if (selected >= filtered.length) {
                    selected = Math.max(0, filtered.length - 1);
                }
                updateList();
            }
        });
    }

    // ============ PROMPT MODAL ============
    function showPrompt(message, callback) {
        const promptModal = shadow.querySelector(".prompt-modal");
        const msgEl = promptModal.querySelector(".prompt-message");
        const inputEl = promptModal.querySelector(".prompt-input");

        msgEl.textContent = message;
        inputEl.value = "";
        promptCallback = callback;
        promptModal.classList.add("show");
        inputEl.focus();
    }

    function executePrompt() {
        const promptModal = shadow.querySelector(".prompt-modal");
        const inputEl = promptModal.querySelector(".prompt-input");
        const value = inputEl.value;

        promptModal.classList.remove("show");
        if (promptCallback) {
            promptCallback(value);
            promptCallback = null;
        }

        focusHiddenInput();
    }

    function cancelPrompt() {
        const promptModal = shadow.querySelector(".prompt-modal");
        promptModal.classList.remove("show");
        promptCallback = null;
        focusHiddenInput();
    }

    function renameSession() {
        const session = filtered[selected];
        if (!session) return;

        showPrompt(`Rename "${session.name}" to:`, async (newName) => {
            if (!newName || !newName.trim()) {
                showToast("Name cannot be empty", "error");
                return;
            }

            session.name = newName.trim();
            await sendMessage({ type: "SAVE_SESSION", session });
            showToast(`Renamed to "${newName.trim()}"`, "success");
            await loadData();
            updateList();
        });
    }

    // ============ SORTING ============
    function toggleSort() {
        sortBy = sortBy === "recent" ? "alpha" : "recent";
        applySorting();
        selected = 0;
        applyFilter();
        updateSortIndicator();
    }

    function updateSortIndicator() {
        const sortIndicator = shadow?.querySelector(".sort-indicator");
        if (sortIndicator) {
            sortIndicator.textContent = sortBy === "recent" ? "Sorted by: Recent" : "Sorted by: A-Z";
        }
    }

    // ============ UI UPDATES ============
    function updateModeIndicator() {
        if (modeIndicator) {
            modeIndicator.textContent = mode.toUpperCase();
            modeIndicator.style.background = mode === "insert" ? "#059669" : "#dc2626";
        }
    }

    function updateViewIndicator() {
        if (viewIndicator) {
            viewIndicator.textContent = view.toUpperCase();
        }
    }

    function updateHeaderTitle() {
        if (headerTitle) {
            if (view === "sessions") {
                headerTitle.textContent = "Sessions";
            } else if (view === "tabs" && focusedSession) {
                headerTitle.textContent = focusedSession.name;
            } else if (view === "search") {
                headerTitle.textContent = "Search All Tabs";
            }
        }
    }

    function updateActiveSessionBadge() {
        if (activeSessionBadge) {
            if (activeSession) {
                activeSessionBadge.textContent = `Active: ${activeSession.name}`;
                activeSessionBadge.style.display = "inline-block";
            } else {
                activeSessionBadge.style.display = "none";
            }
        }
    }

    function toggleHelp() {
        helpVisible = !helpVisible;
        if (helpModal) {
            helpModal.classList.toggle("show", helpVisible);
        }
    }

    function showToast(message, type = "success") {
        if (!toast) return;

        const icon = toast.querySelector(".icon");
        const msg = toast.querySelector(".message");

        if (type === "success") {
            icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
            toast.style.borderColor = "#22c55e";
            icon.style.color = "#22c55e";
        } else if (type === "info") {
            icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
            toast.style.borderColor = "#3b82f6";
            icon.style.color = "#3b82f6";
        } else {
            icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
            toast.style.borderColor = "#ef4444";
            icon.style.color = "#ef4444";
        }

        msg.textContent = message;
        toast.classList.add("show");

        setTimeout(() => {
            if (toast) toast.classList.remove("show");
        }, 2500);
    }

    // ============ STYLES ============
    function getStyles() {
        return `
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            .container {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                z-index: 2147483647;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            }

            .palette {
                background: #1a1a2e;
                border-radius: 12px;
                width: 600px;
                max-height: 500px;
                display: flex;
                flex-direction: column;
                box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                border: 1px solid #2d2d44;
                overflow: hidden;
            }

            .header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 12px 16px;
                border-bottom: 1px solid #2d2d44;
                background: #16162a;
            }

            .header-left {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .header-title {
                font-size: 14px;
                font-weight: 600;
                color: #e2e8f0;
            }

            .active-session-badge {
                font-size: 10px;
                padding: 3px 8px;
                background: #22c55e;
                color: white;
                border-radius: 4px;
                font-weight: 500;
            }

            .header-right {
                display: flex;
                gap: 8px;
            }

            .mode-indicator, .view-indicator {
                font-size: 10px;
                padding: 3px 8px;
                border-radius: 4px;
                font-weight: 600;
                color: white;
            }

            .view-indicator {
                background: #3b82f6;
            }

            input {
                background: #0f0f1a;
                border: none;
                padding: 14px 16px;
                font-size: 14px;
                color: #e2e8f0;
                outline: none;
                border-bottom: 1px solid #2d2d44;
            }

            input::placeholder {
                color: #64748b;
            }

            ul {
                list-style: none;
                overflow-y: auto;
                max-height: 350px;
                padding: 8px;
            }

            li {
                display: flex;
                align-items: center;
                padding: 10px 12px;
                cursor: pointer;
                border-radius: 8px;
                gap: 12px;
                transition: background 0.15s;
            }

            li:hover {
                background: #2d2d44;
            }

            li.active {
                background: #3b82f6;
            }

            li.empty-message {
                color: #64748b;
                justify-content: center;
                cursor: default;
            }

            li.empty-message:hover {
                background: transparent;
            }

            .session-info {
                flex: 1;
                min-width: 0;
            }

            .session-name {
                font-size: 14px;
                font-weight: 500;
                color: #e2e8f0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .session-meta {
                font-size: 12px;
                color: #94a3b8;
                display: flex;
                align-items: center;
                gap: 8px;
                margin-top: 2px;
            }

            .active-badge {
                font-size: 9px;
                padding: 2px 6px;
                background: #22c55e;
                color: white;
                border-radius: 3px;
                font-weight: 600;
            }

            .tab-preview {
                display: flex;
                align-items: center;
                gap: 4px;
            }

            .tab-preview img {
                width: 16px;
                height: 16px;
                border-radius: 3px;
            }

            .more-tabs {
                font-size: 11px;
                color: #94a3b8;
                margin-left: 4px;
            }

            li > img {
                width: 20px;
                height: 20px;
                border-radius: 4px;
                flex-shrink: 0;
            }

            .tab-info {
                flex: 1;
                min-width: 0;
            }

            .tab-title {
                font-size: 14px;
                color: #e2e8f0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .tab-url {
                font-size: 12px;
                color: #64748b;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .session-tag {
                font-size: 10px;
                padding: 3px 8px;
                background: #7c3aed;
                color: white;
                border-radius: 4px;
                flex-shrink: 0;
            }

            .footer {
                padding: 8px 16px;
                border-top: 1px solid #2d2d44;
                background: #16162a;
            }

            .sort-indicator {
                font-size: 11px;
                color: #64748b;
            }

            .toast {
                position: absolute;
                bottom: 60px;
                left: 50%;
                transform: translateX(-50%) translateY(20px);
                background: #1e293b;
                padding: 10px 16px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 8px;
                opacity: 0;
                transition: all 0.3s;
                pointer-events: none;
                border: 1px solid #334155;
            }

            .toast.show {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }

            .toast .icon {
                width: 16px;
                height: 16px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .toast .icon svg {
                width: 100%;
                height: 100%;
            }

            .toast .message {
                font-size: 13px;
                color: #e2e8f0;
            }

            .help-modal {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #1a1a2e;
                border-radius: 12px;
                padding: 20px;
                width: 500px;
                max-height: 400px;
                overflow-y: auto;
                border: 1px solid #2d2d44;
                display: none;
                z-index: 10;
            }

            .help-modal.show {
                display: block;
            }

            .help-title {
                font-size: 16px;
                font-weight: 600;
                color: #e2e8f0;
                margin-bottom: 16px;
                text-align: center;
            }

            .help-section {
                margin-bottom: 16px;
            }

            .help-section-title {
                font-size: 12px;
                font-weight: 600;
                color: #94a3b8;
                margin-bottom: 8px;
                text-transform: uppercase;
            }

            .help-item {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 6px 0;
            }

            .help-item kbd {
                background: #2d2d44;
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 12px;
                font-family: monospace;
                color: #e2e8f0;
                min-width: 32px;
                text-align: center;
            }

            .help-item span {
                font-size: 13px;
                color: #94a3b8;
            }

            .confirm-modal, .prompt-modal {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #1a1a2e;
                border-radius: 12px;
                padding: 24px;
                width: 400px;
                border: 1px solid #2d2d44;
                display: none;
                z-index: 10;
            }

            .confirm-modal.show, .prompt-modal.show {
                display: block;
            }

            .confirm-message, .prompt-message {
                font-size: 14px;
                color: #e2e8f0;
                text-align: center;
                margin-bottom: 20px;
            }

            .confirm-actions, .prompt-actions {
                text-align: center;
            }

            .confirm-hint, .prompt-hint {
                font-size: 12px;
                color: #64748b;
            }

            .prompt-input {
                width: 100%;
                margin-bottom: 16px;
                border-radius: 6px;
                border: 1px solid #2d2d44 !important;
            }
        `;
    }
})();
