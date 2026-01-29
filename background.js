// background.js

let vimiumId = null;

// Storage keys
const STORAGE_KEYS = {
    SESSIONS: "sessions",
    ACTIVE_SESSIONS: "activeSessions"
};

// Find Vimium to handle conflicts
async function findVimium() {
    try {
        const extensions = await chrome.management.getAll();
        const vimium = extensions.find(ext =>
            ext.name.toLowerCase().includes('vimium')
        );
        if (vimium) {
            vimiumId = vimium.id;
            console.log("Found Vimium:", vimiumId);
        }
    } catch (err) {
        console.error("Failed to find Vimium:", err);
    }
}

findVimium();

// ============ STORAGE HELPERS ============

async function getSessions() {
    const result = await chrome.storage.sync.get(STORAGE_KEYS.SESSIONS);
    return result[STORAGE_KEYS.SESSIONS] || [];
}

async function saveSessions(sessions) {
    await chrome.storage.sync.set({ [STORAGE_KEYS.SESSIONS]: sessions });
}

async function getActiveSessions() {
    const result = await chrome.storage.sync.get(STORAGE_KEYS.ACTIVE_SESSIONS);
    return result[STORAGE_KEYS.ACTIVE_SESSIONS] || {};
}

async function saveActiveSessions(activeSessions) {
    await chrome.storage.sync.set({ [STORAGE_KEYS.ACTIVE_SESSIONS]: activeSessions });
}

async function getActiveSessionForWindow(windowId) {
    const activeSessions = await getActiveSessions();
    const sessionId = activeSessions[windowId];
    if (!sessionId) return null;

    const sessions = await getSessions();
    return sessions.find(s => s.id === sessionId) || null;
}

async function setActiveSessionForWindow(windowId, sessionId) {
    const activeSessions = await getActiveSessions();
    if (sessionId) {
        activeSessions[windowId] = sessionId;
    } else {
        delete activeSessions[windowId];
    }
    await saveActiveSessions(activeSessions);
    await updateSessionIndicator(windowId);
}

// ============ SESSION INDICATOR ============

async function updateSessionIndicator(windowId) {
    if (windowId === chrome.windows.WINDOW_ID_NONE) return;

    try {
        const activeSession = await getActiveSessionForWindow(windowId);

        if (!activeSession) {
            await chrome.action.setBadgeText({ text: "" });
            await chrome.action.setTitle({ title: "Tab Sessionizer\nNo active session" });
            return;
        }

        // Get current window's tabs
        const windowTabs = await chrome.tabs.query({ windowId });
        const sessionUrls = new Set(activeSession.tabs.map(t => t.url));

        // Find tabs not in session (exclude chrome:// pages)
        const tabsOutsideSession = windowTabs.filter(t =>
            !t.url.startsWith("chrome://") &&
            !t.url.startsWith("chrome-extension://") &&
            !sessionUrls.has(t.url)
        );

        // NO badge text - only use color indicator
        // Set badge to a small dot or empty based on state
        const badgeColor = tabsOutsideSession.length > 0
            ? "#f59e0b"  // Warning: orange
            : "#22c55e"; // OK: green

        // Use a small dot indicator instead of text
        await chrome.action.setBadgeText({ text: "●" });
        await chrome.action.setBadgeBackgroundColor({ color: badgeColor });

        // Build tooltip with full session info
        let tooltip = `Tab Sessionizer\nSession: ${activeSession.name} (${activeSession.tabs.length} tabs)`;
        if (tabsOutsideSession.length > 0) {
            tooltip += `\n⚠ ${tabsOutsideSession.length} tab(s) not in session`;
        }

        await chrome.action.setTitle({ title: tooltip });
    } catch (err) {
        console.error("Failed to update session indicator:", err);
    }
}

// ============ AUTO-DEACTIVATE SESSION ============

async function checkAndDeactivateSession(windowId) {
    const activeSession = await getActiveSessionForWindow(windowId);
    if (!activeSession) return;

    // Get current window's tabs
    const windowTabs = await chrome.tabs.query({ windowId });
    const windowUrls = new Set(
        windowTabs
            .filter(t => !t.url.startsWith("chrome://") && !t.url.startsWith("chrome-extension://"))
            .map(t => t.url)
    );

    // Check if any session tab is still open
    const hasSessionTabOpen = activeSession.tabs.some(t => windowUrls.has(t.url));

    if (!hasSessionTabOpen) {
        // All session tabs are closed, deactivate session
        await setActiveSessionForWindow(windowId, null);
        console.log(`Auto-deactivated session "${activeSession.name}" - all tabs closed`);
    }
}

// ============ TAB EVENT LISTENERS ============

chrome.tabs.onCreated.addListener((tab) => {
    if (tab.windowId) updateSessionIndicator(tab.windowId);
});

chrome.tabs.onRemoved.addListener(async (tabId, info) => {
    // Check if session should be auto-deactivated
    await checkAndDeactivateSession(info.windowId);
    await updateSessionIndicator(info.windowId);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.url && tab.windowId) {
        // Check if session should be auto-deactivated when URL changes
        await checkAndDeactivateSession(tab.windowId);
        await updateSessionIndicator(tab.windowId);
    }
});

chrome.windows.onFocusChanged.addListener((windowId) => {
    if (windowId !== chrome.windows.WINDOW_ID_NONE) {
        updateSessionIndicator(windowId);
    }
});

chrome.windows.onRemoved.addListener(async (windowId) => {
    const activeSessions = await getActiveSessions();
    if (activeSessions[windowId]) {
        delete activeSessions[windowId];
        await saveActiveSessions(activeSessions);
    }
});

// ============ COMMAND HANDLERS ============

chrome.commands.onCommand.addListener(async (command) => {
    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (!tab?.id) return;
    if (!tab.url || tab.url.startsWith("chrome://")) return;

    try {
        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["content.js"]
        });
    } catch (err) {
        console.error("Failed to inject content script:", err);
        return;
    }

    const windowId = tab.windowId;

    switch (command) {
        case "toggle-ui":
            sendToTab(tab.id, { type: "TOGGLE_UI" });
            break;

        case "add-all-to-new-session":
            sendToTab(tab.id, { type: "PROMPT_NEW_SESSION", addAllTabs: true });
            break;

        case "add-all-to-session": {
            const activeSession = await getActiveSessionForWindow(windowId);
            if (activeSession) {
                const windowTabs = await chrome.tabs.query({ windowId });
                const tabsToAdd = windowTabs
                    .filter(t => !t.url.startsWith("chrome://") && !t.url.startsWith("chrome-extension://"))
                    .map(t => ({
                        url: t.url,
                        title: t.title || t.url,
                        favIconUrl: t.favIconUrl || "",
                        index: t.index
                    }));

                const sessions = await getSessions();
                const sessionIndex = sessions.findIndex(s => s.id === activeSession.id);
                if (sessionIndex !== -1) {
                    const existingUrls = new Set(sessions[sessionIndex].tabs.map(t => t.url));
                    const newTabs = tabsToAdd.filter(t => !existingUrls.has(t.url));
                    sessions[sessionIndex].tabs.push(...newTabs);
                    sessions[sessionIndex].lastUsed = Date.now();
                    await saveSessions(sessions);
                    await updateSessionIndicator(windowId);
                    sendToTab(tab.id, { type: "SHOW_TOAST", message: `Added ${newTabs.length} tab(s) to "${activeSession.name}"`, toastType: "success" });
                }
            } else {
                sendToTab(tab.id, { type: "TOGGLE_UI", selectSessionFor: "addAllTabs" });
            }
            break;
        }

        case "add-tab-to-session": {
            const activeSession = await getActiveSessionForWindow(windowId);
            if (activeSession) {
                const tabData = {
                    url: tab.url,
                    title: tab.title || tab.url,
                    favIconUrl: tab.favIconUrl || "",
                    index: tab.index
                };

                const sessions = await getSessions();
                const sessionIndex = sessions.findIndex(s => s.id === activeSession.id);
                if (sessionIndex !== -1) {
                    const existingUrls = new Set(sessions[sessionIndex].tabs.map(t => t.url));
                    if (!existingUrls.has(tabData.url)) {
                        sessions[sessionIndex].tabs.push(tabData);
                        sessions[sessionIndex].lastUsed = Date.now();
                        await saveSessions(sessions);
                        await updateSessionIndicator(windowId);
                        sendToTab(tab.id, { type: "SHOW_TOAST", message: `Added tab to "${activeSession.name}"`, toastType: "success" });
                    } else {
                        sendToTab(tab.id, { type: "SHOW_TOAST", message: "Tab already in session", toastType: "error" });
                    }
                }
            } else {
                sendToTab(tab.id, { type: "TOGGLE_UI", selectSessionFor: "addCurrentTab" });
            }
            break;
        }

        case "add-tab-to-new-session":
            sendToTab(tab.id, { type: "TOGGLE_UI", selectSessionFor: "addCurrentTab" });
            break;
    }
});

// ============ MESSAGE HANDLERS ============

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    handleMessage(message, sender, sendResponse);
    return true;
});

async function handleMessage(message, sender, sendResponse) {
    try {
        switch (message.type) {
            case "GET_SESSIONS": {
                const sessions = await getSessions();
                sendResponse(sessions);
                break;
            }

            case "SAVE_SESSION": {
                const sessions = await getSessions();
                const existingIndex = sessions.findIndex(s => s.id === message.session.id);
                if (existingIndex !== -1) {
                    sessions[existingIndex] = message.session;
                } else {
                    sessions.push(message.session);
                }
                await saveSessions(sessions);
                sendResponse({ success: true });
                break;
            }

            case "DELETE_SESSION": {
                let sessions = await getSessions();
                sessions = sessions.filter(s => s.id !== message.sessionId);
                await saveSessions(sessions);

                const activeSessions = await getActiveSessions();
                for (const windowId in activeSessions) {
                    if (activeSessions[windowId] === message.sessionId) {
                        delete activeSessions[windowId];
                    }
                }
                await saveActiveSessions(activeSessions);

                sendResponse({ success: true });
                break;
            }

            case "CREATE_SESSION": {
                const sessions = await getSessions();
                const newSession = {
                    id: generateUUID(),
                    name: message.name,
                    tabs: message.tabs || [],
                    createdAt: Date.now(),
                    lastUsed: Date.now()
                };
                sessions.push(newSession);
                await saveSessions(sessions);
                sendResponse({ success: true, session: newSession });
                break;
            }

            case "GET_ACTIVE_SESSION": {
                const windowId = message.windowId || sender.tab?.windowId;
                const session = await getActiveSessionForWindow(windowId);
                sendResponse(session);
                break;
            }

            case "SET_ACTIVE_SESSION": {
                const windowId = message.windowId || sender.tab?.windowId;
                await setActiveSessionForWindow(windowId, message.sessionId);
                sendResponse({ success: true });
                break;
            }

            case "GET_CURRENT_WINDOW_ID": {
                if (sender.tab?.windowId) {
                    sendResponse(sender.tab.windowId);
                } else {
                    const window = await chrome.windows.getCurrent();
                    sendResponse(window.id);
                }
                break;
            }

            case "GET_CURRENT_TAB": {
                const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
                sendResponse(tab ? {
                    url: tab.url,
                    title: tab.title || tab.url,
                    favIconUrl: tab.favIconUrl || "",
                    index: tab.index
                } : null);
                break;
            }

            case "GET_ALL_WINDOW_TABS": {
                const windowId = message.windowId || sender.tab?.windowId;
                const tabs = await chrome.tabs.query({ windowId });
                const tabData = tabs
                    .filter(t => !t.url.startsWith("chrome://") && !t.url.startsWith("chrome-extension://"))
                    .map(t => ({
                        url: t.url,
                        title: t.title || t.url,
                        favIconUrl: t.favIconUrl || "",
                        index: t.index
                    }));
                sendResponse(tabData);
                break;
            }

            case "OPEN_TABS": {
                const urls = message.urls || [];
                for (const url of urls) {
                    await chrome.tabs.create({
                        url,
                        windowId: message.windowId,
                        active: false
                    });
                }
                sendResponse({ success: true });
                break;
            }

            case "OPEN_TABS_NEW_WINDOW": {
                const urls = message.urls || [];
                if (urls.length > 0) {
                    const newWindow = await chrome.windows.create({ url: urls[0], focused: true });
                    for (let i = 1; i < urls.length; i++) {
                        await chrome.tabs.create({
                            url: urls[i],
                            windowId: newWindow.id,
                            active: false
                        });
                    }
                    sendResponse({ success: true, windowId: newWindow.id });
                } else {
                    sendResponse({ success: false, error: "No URLs provided" });
                }
                break;
            }

            case "OPEN_TAB": {
                await chrome.tabs.create({
                    url: message.url,
                    windowId: message.windowId,
                    active: true
                });
                sendResponse({ success: true });
                break;
            }

            case "OPEN_TAB_NEW_WINDOW": {
                const newWindow = await chrome.windows.create({ url: message.url, focused: true });
                sendResponse({ success: true, windowId: newWindow.id });
                break;
            }

            case "ADD_TAB_TO_SESSION": {
                const sessions = await getSessions();
                const sessionIndex = sessions.findIndex(s => s.id === message.sessionId);
                if (sessionIndex !== -1) {
                    const existingUrls = new Set(sessions[sessionIndex].tabs.map(t => t.url));
                    if (!existingUrls.has(message.tab.url)) {
                        sessions[sessionIndex].tabs.push(message.tab);
                        sessions[sessionIndex].lastUsed = Date.now();
                        await saveSessions(sessions);
                        const windowId = sender.tab?.windowId;
                        if (windowId) await updateSessionIndicator(windowId);
                        sendResponse({ success: true });
                    } else {
                        sendResponse({ success: false, error: "Tab already in session" });
                    }
                } else {
                    sendResponse({ success: false, error: "Session not found" });
                }
                break;
            }

            case "ADD_TABS_TO_SESSION": {
                const sessions = await getSessions();
                const sessionIndex = sessions.findIndex(s => s.id === message.sessionId);
                if (sessionIndex !== -1) {
                    const existingUrls = new Set(sessions[sessionIndex].tabs.map(t => t.url));
                    const newTabs = message.tabs.filter(t => !existingUrls.has(t.url));
                    sessions[sessionIndex].tabs.push(...newTabs);
                    sessions[sessionIndex].lastUsed = Date.now();
                    await saveSessions(sessions);
                    const windowId = sender.tab?.windowId;
                    if (windowId) await updateSessionIndicator(windowId);
                    sendResponse({ success: true, addedCount: newTabs.length });
                } else {
                    sendResponse({ success: false, error: "Session not found" });
                }
                break;
            }

            case "REMOVE_TAB_FROM_SESSION": {
                const sessions = await getSessions();
                const sessionIndex = sessions.findIndex(s => s.id === message.sessionId);
                if (sessionIndex !== -1) {
                    sessions[sessionIndex].tabs = sessions[sessionIndex].tabs.filter(t => t.url !== message.tabUrl);
                    sessions[sessionIndex].lastUsed = Date.now();
                    await saveSessions(sessions);
                    const windowId = sender.tab?.windowId;
                    if (windowId) await updateSessionIndicator(windowId);
                    sendResponse({ success: true });
                } else {
                    sendResponse({ success: false, error: "Session not found" });
                }
                break;
            }

            case "DEACTIVATE_SESSION_AND_CLOSE_TABS": {
                const windowId = message.windowId || sender.tab?.windowId;
                const activeSession = await getActiveSessionForWindow(windowId);
                
                if (!activeSession) {
                    sendResponse({ success: false, error: "No active session" });
                    break;
                }

                // Get all tabs in the window
                const windowTabs = await chrome.tabs.query({ windowId });
                const sessionUrls = new Set(activeSession.tabs.map(t => t.url));
                
                // Find tabs that belong to the session
                const tabsToClose = windowTabs.filter(t => 
                    sessionUrls.has(t.url) && 
                    !t.url.startsWith("chrome://") && 
                    !t.url.startsWith("chrome-extension://")
                );

                // Get current tab ID to avoid closing it if it's the UI tab
                // const currentTabId = sender.tab?.id;
                const tabIdsToClose = tabsToClose
                    .map(t => t.id)
                    // .filter(id => id !== currentTabId);

                // Close the tabs
                if (tabIdsToClose.length > 0) {
                    await chrome.tabs.remove(tabIdsToClose);
                }

                // Deactivate the session
                await setActiveSessionForWindow(windowId, null);

                sendResponse({ 
                    success: true, 
                    closedCount: tabIdsToClose.length,
                    sessionName: activeSession.name 
                });
                break;
            }

            case "UPDATE_SESSION_INDICATOR": {
                const windowId = message.windowId || sender.tab?.windowId;
                if (windowId) await updateSessionIndicator(windowId);
                sendResponse({ success: true });
                break;
            }

            default:
                sendResponse({ success: false, error: "Unknown message type" });
        }
    } catch (err) {
        console.error("Message handler error:", err);
        sendResponse({ success: false, error: err.message });
    }
}

function sendToTab(tabId, message) {
    chrome.tabs.sendMessage(tabId, message).catch(err => {
        console.error("Failed to send message to tab:", err);
    });
}

function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Initialize indicator on startup
chrome.runtime.onStartup.addListener(async () => {
    const windows = await chrome.windows.getAll();
    for (const window of windows) {
        await updateSessionIndicator(window.id);
    }
});
