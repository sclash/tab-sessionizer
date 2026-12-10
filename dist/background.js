"use strict";
(() => {
  // src/shared/storage-keys.ts
  var SCHEMA_VERSION = 2;
  var KEYS = {
    SCHEMA_VERSION: "schema_version",
    SESSION_INDEX: "session_index",
    ACTIVE_SESSIONS: "activeSessions",
    SESSIONS_LEGACY: "sessions",
    // v1 format — migration only
    MIGRATION_IN_PROGRESS: "migration_in_progress",
    sessionKey: (id) => `session:${id}`,
    sessionChunkKey: (id, i) => `session:${id}:tabs:${i}`
  };

  // src/shared/constants.ts
  var GROUP_COLORS = [
    "grey",
    "blue",
    "red",
    "yellow",
    "green",
    "pink",
    "purple",
    "cyan",
    "orange"
  ];
  var SYNC_QUOTA_BYTES_PER_ITEM = 8192;

  // src/shared/session-tab.ts
  var MAX_TITLE_LENGTH = 512;
  var MAX_FAVICON_URL_LENGTH = 2048;
  function sanitizeSessionTab(tab) {
    const faviconIsInlineData = tab.favIconUrl.startsWith("data:");
    const faviconIsTooLong = tab.favIconUrl.length > MAX_FAVICON_URL_LENGTH;
    return {
      ...tab,
      title: tab.title.slice(0, MAX_TITLE_LENGTH),
      favIconUrl: faviconIsInlineData || faviconIsTooLong ? "" : tab.favIconUrl
    };
  }

  // src/background/session-index.ts
  async function getSessionIndex() {
    const data = await chrome.storage.sync.get(KEYS.SESSION_INDEX);
    const existing = data[KEYS.SESSION_INDEX];
    return existing ?? { sessionIds: [], schemaVersion: 2 };
  }
  async function saveSessionIndex(index) {
    await chrome.storage.sync.set({ [KEYS.SESSION_INDEX]: index });
  }
  async function addToIndex(sessionId) {
    const index = await getSessionIndex();
    if (!index.sessionIds.includes(sessionId)) {
      index.sessionIds.push(sessionId);
      await saveSessionIndex(index);
    }
  }
  async function removeFromIndex(sessionId) {
    const index = await getSessionIndex();
    index.sessionIds = index.sessionIds.filter((id) => id !== sessionId);
    await saveSessionIndex(index);
  }

  // src/background/session-store.ts
  function isChunked(value) {
    return typeof value === "object" && value !== null && "_chunked" in value;
  }
  function estimateBytes(obj) {
    return new TextEncoder().encode(JSON.stringify(obj)).length;
  }
  async function syncSet(items) {
    try {
      await chrome.storage.sync.set(items);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/quota/i.test(msg)) {
        return {
          ok: false,
          kind: "quota",
          error: new Error(
            "Sync storage quota exceeded (8KB per item / 100KB total). Remove old sessions or split the session into smaller ones."
          )
        };
      }
      if (msg.includes("MAX_WRITE_OPERATIONS")) return { ok: false, kind: "rate", error: err instanceof Error ? err : new Error(msg) };
      return { ok: false, kind: "unknown", error: err instanceof Error ? err : new Error(msg) };
    }
  }
  var SYNC_ITEM_HEADROOM = 256;
  var MAX_ITEM_BYTES = SYNC_QUOTA_BYTES_PER_ITEM - SYNC_ITEM_HEADROOM;
  function compactTabForStorage(tab) {
    if (estimateBytes(tab) + 1 <= MAX_ITEM_BYTES) return tab;
    const trimmed = { ...tab, title: tab.title.slice(0, 128), favIconUrl: "" };
    if (estimateBytes(trimmed) + 1 <= MAX_ITEM_BYTES) return trimmed;
    return null;
  }
  function buildTabChunks(tabs) {
    const chunks = [];
    let current = [];
    let currentBytes = 2;
    let skipped = 0;
    for (const tab of tabs) {
      const compact = compactTabForStorage(tab);
      if (compact === null) {
        skipped += 1;
        continue;
      }
      const tabBytes = estimateBytes(compact) + 1;
      if (current.length > 0 && currentBytes + tabBytes > MAX_ITEM_BYTES) {
        chunks.push(current);
        current = [];
        currentBytes = 2;
      }
      current.push(compact);
      currentBytes += tabBytes;
    }
    if (current.length > 0) chunks.push(current);
    return { chunks, skipped };
  }
  async function writeSession(session) {
    const mainKey = KEYS.sessionKey(session.id);
    const tabs = session.tabs.map(sanitizeSessionTab);
    const normalized = { ...session, tabs };
    const bytes = estimateBytes(normalized) + estimateBytes(mainKey);
    if (bytes <= MAX_ITEM_BYTES) {
      const result2 = await syncSet({ [mainKey]: normalized });
      if (result2.ok) await addToIndex(session.id);
      return result2;
    }
    const { chunks, skipped } = buildTabChunks(tabs);
    if (skipped > 0) {
      console.warn(`writeSession: skipped ${skipped} tab(s) that are too large for sync storage`);
    }
    if (chunks.length === 0 && tabs.length > 0) {
      return {
        ok: false,
        kind: "per_item",
        error: new Error("Session tabs are too large for sync storage (8KB per item).")
      };
    }
    const meta = {
      id: session.id,
      name: session.name,
      createdAt: session.createdAt,
      lastUsed: session.lastUsed,
      color: session.color,
      tabCount: tabs.length - skipped,
      chunkCount: chunks.length,
      _chunked: true
    };
    const items = { [mainKey]: meta };
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      if (chunk !== void 0) {
        items[KEYS.sessionChunkKey(session.id, i)] = chunk;
      }
    }
    const result = await syncSet(items);
    if (result.ok) await addToIndex(session.id);
    return result;
  }
  async function readSession(id) {
    const mainKey = KEYS.sessionKey(id);
    const data = await chrome.storage.sync.get(mainKey);
    const value = data[mainKey];
    if (value === void 0) return null;
    if (isChunked(value)) {
      const chunkKeys = Array.from(
        { length: value.chunkCount },
        (_, i) => KEYS.sessionChunkKey(id, i)
      );
      const chunkData = await chrome.storage.sync.get(chunkKeys);
      const tabs = [];
      for (const key of chunkKeys) {
        const chunk = chunkData[key];
        if (chunk) tabs.push(...chunk);
      }
      return {
        id: value.id,
        name: value.name,
        tabs,
        createdAt: value.createdAt,
        lastUsed: value.lastUsed,
        color: value.color
      };
    }
    return value;
  }
  async function listSessions() {
    const index = await getSessionIndex();
    const sessions = [];
    for (const id of index.sessionIds) {
      const session = await readSession(id);
      if (session !== null) sessions.push(session);
    }
    return sessions;
  }
  async function deleteSession(id) {
    try {
      const mainKey = KEYS.sessionKey(id);
      const data = await chrome.storage.sync.get(mainKey);
      const value = data[mainKey];
      const keysToRemove = [mainKey];
      if (isChunked(value)) {
        for (let i = 0; i < value.chunkCount; i++) {
          keysToRemove.push(KEYS.sessionChunkKey(id, i));
        }
      }
      await chrome.storage.sync.remove(keysToRemove);
      await removeFromIndex(id);
      return { ok: true };
    } catch (err) {
      return { ok: false, kind: "unknown", error: err instanceof Error ? err : new Error(String(err)) };
    }
  }
  async function addTabIfNew(sessionId, tab) {
    const session = await readSession(sessionId);
    if (session === null) {
      return { ok: false, kind: "unknown", error: new Error(`Session ${sessionId} not found`) };
    }
    if (session.tabs.some((t) => t.url === tab.url)) {
      return { ok: true };
    }
    const updated = { ...session, tabs: [...session.tabs, tab] };
    return writeSession(updated);
  }

  // src/background/migration.ts
  function pickColorForMigration(sessionId) {
    const colors = ["grey", "blue", "red", "yellow", "green", "pink", "purple", "cyan", "orange"];
    let h = 0;
    for (const c of sessionId) h = h * 31 + c.charCodeAt(0) >>> 0;
    return colors[h % colors.length];
  }
  async function run() {
    const lockData = await chrome.storage.local.get(KEYS.MIGRATION_IN_PROGRESS);
    if (lockData[KEYS.MIGRATION_IN_PROGRESS] === true) {
      return;
    }
    await chrome.storage.local.set({ [KEYS.MIGRATION_IN_PROGRESS]: true });
    try {
      const versionData = await chrome.storage.sync.get(KEYS.SCHEMA_VERSION);
      const currentVersion = versionData[KEYS.SCHEMA_VERSION];
      if (currentVersion === SCHEMA_VERSION) return;
      const legacyData = await chrome.storage.sync.get(KEYS.SESSIONS_LEGACY);
      const legacySessions = legacyData[KEYS.SESSIONS_LEGACY];
      if (!legacySessions || legacySessions.length === 0) {
        await chrome.storage.sync.set({ [KEYS.SCHEMA_VERSION]: SCHEMA_VERSION });
        return;
      }
      await chrome.storage.local.set({
        sessions_backup_v1: legacySessions,
        backup_at: Date.now()
      });
      const sessionsToMigrate = legacySessions.map((s) => ({
        ...s,
        color: s.color ?? pickColorForMigration(s.id)
      }));
      for (const session of sessionsToMigrate) {
        const result = await writeSession(session);
        if (!result.ok) {
          console.error(`Migration: failed to write session ${session.id}:`, result.error);
          return;
        }
      }
      const firstSession = sessionsToMigrate[0];
      if (firstSession !== void 0) {
        const verifyData = await chrome.storage.sync.get(KEYS.sessionKey(firstSession.id));
        if (verifyData[KEYS.sessionKey(firstSession.id)] === void 0) {
          console.error("Migration: verification failed \u2014 aborting");
          return;
        }
      }
      await chrome.storage.sync.remove(KEYS.SESSIONS_LEGACY);
      await chrome.storage.sync.set({ [KEYS.SCHEMA_VERSION]: SCHEMA_VERSION });
    } finally {
      await chrome.storage.local.remove(KEYS.MIGRATION_IN_PROGRESS);
    }
  }

  // src/background/active-sessions.ts
  async function getActiveSessions() {
    const data = await chrome.storage.sync.get(KEYS.ACTIVE_SESSIONS);
    const raw = data[KEYS.ACTIVE_SESSIONS] ?? {};
    const result = {};
    for (const [key, value] of Object.entries(raw)) {
      const winId = Number(key);
      if (Array.isArray(value)) {
        result[winId] = value;
      } else if (value && typeof value === "object" && "sessionId" in value) {
        result[winId] = [value];
      }
    }
    return result;
  }
  async function saveActiveSessions(sessions) {
    await chrome.storage.sync.set({ [KEYS.ACTIVE_SESSIONS]: sessions });
  }
  async function getActiveSessionEntry(windowId) {
    const sessions = await getActiveSessions();
    return sessions[windowId]?.[0] ?? null;
  }
  async function findActiveSessionEntry(windowId, sessionId) {
    const sessions = await getActiveSessions();
    return sessions[windowId]?.find((e) => e.sessionId === sessionId) ?? null;
  }
  async function setActiveSessionEntry(windowId, entry) {
    const sessions = await getActiveSessions();
    if (entry === null) {
      delete sessions[windowId];
    } else {
      const entries = sessions[windowId] ?? [];
      const idx = entries.findIndex((e) => e.sessionId === entry.sessionId);
      if (idx >= 0) {
        entries[idx] = entry;
      } else {
        entries.unshift(entry);
      }
      sessions[windowId] = entries;
    }
    await saveActiveSessions(sessions);
  }
  async function removeActiveSessionEntry(windowId, sessionId) {
    const sessions = await getActiveSessions();
    const entries = sessions[windowId] ?? [];
    const filtered = entries.filter((e) => e.sessionId !== sessionId);
    if (filtered.length === 0) {
      delete sessions[windowId];
    } else {
      sessions[windowId] = filtered;
    }
    await saveActiveSessions(sessions);
  }
  async function isUrlInActiveSession(windowId, url) {
    if (url === void 0) return false;
    const sessions = await getActiveSessions();
    for (const entry of sessions[windowId] ?? []) {
      const session = await readSession(entry.sessionId);
      if (session?.tabs.some((t) => t.url === url)) return true;
    }
    return false;
  }

  // src/shared/url-filter.ts
  var PRIVILEGED_PREFIXES = [
    "chrome://",
    "chrome-extension://",
    "moz-extension://",
    "resource://",
    "about:",
    "edge://",
    "devtools://",
    "view-source:"
  ];
  function isPrivilegedUrl(url) {
    if (url === void 0) return true;
    return PRIVILEGED_PREFIXES.some((prefix) => url.startsWith(prefix));
  }

  // src/background/indicator.ts
  async function updateIndicator(windowId) {
    if (windowId === chrome.windows.WINDOW_ID_NONE) return;
    try {
      const entry = await getActiveSessionEntry(windowId);
      if (entry === null) {
        await chrome.action.setBadgeText({ text: "" });
        await chrome.action.setTitle({ title: "Tab Sessionizer\nNo active session" });
        return;
      }
      const session = await readSession(entry.sessionId);
      if (session === null) {
        await chrome.action.setBadgeText({ text: "" });
        return;
      }
      const tabs = await chrome.tabs.query({ windowId });
      const sessionUrls = new Set(session.tabs.map((t) => t.url));
      const tabsOutsideSession = tabs.filter(
        (t) => !isPrivilegedUrl(t.url) && !sessionUrls.has(t.url ?? "")
      );
      const badgeColor = tabsOutsideSession.length > 0 ? "#f59e0b" : "#22c55e";
      await chrome.action.setBadgeText({ text: "\u25CF" });
      await chrome.action.setBadgeBackgroundColor({ color: badgeColor });
      let tooltip = `Tab Sessionizer
Session: ${session.name} (${session.tabs.length} tabs)`;
      if (tabsOutsideSession.length > 0) {
        tooltip += `
\u26A0 ${tabsOutsideSession.length} tab(s) not in session`;
      }
      await chrome.action.setTitle({ title: tooltip });
    } catch (err) {
      console.error("Failed to update session indicator:", err);
    }
  }

  // src/background/lifecycle.ts
  function registerLifecycle() {
    chrome.runtime.onInstalled.addListener(() => {
      void run();
    });
    chrome.runtime.onStartup.addListener(() => {
      void (async () => {
        await run();
        const windows = await chrome.windows.getAll();
        for (const w of windows) {
          if (w.id !== void 0) {
            await updateIndicator(w.id);
          }
        }
      })();
    });
  }

  // src/shared/browser.ts
  function supportsTabGroups() {
    const api = chrome;
    if (typeof api.tabGroups === "undefined" || typeof api.tabs?.group !== "function") {
      return false;
    }
    if (typeof chrome.runtime.getManifest === "function") {
      const permissions = chrome.runtime.getManifest().permissions;
      if (permissions !== void 0 && !permissions.includes("tabGroups")) return false;
    }
    return true;
  }

  // src/background/commands.ts
  async function injectContentScript(tabId) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ["content.js"]
      });
      return true;
    } catch (err) {
      console.error("Failed to inject content script:", err);
      return false;
    }
  }
  function sendToTab(tabId, message) {
    chrome.tabs.sendMessage(tabId, message).catch((err) => {
      console.error("Failed to send message to tab:", err);
    });
  }
  async function toggleUiForTab(tab) {
    if (!tab.id || !tab.url || isPrivilegedUrl(tab.url)) return;
    const injected = await injectContentScript(tab.id);
    if (!injected) return;
    sendToTab(tab.id, { type: "TOGGLE_UI" });
  }
  function registerCommands() {
    chrome.action.onClicked.addListener((tab) => {
      void toggleUiForTab(tab);
    });
    chrome.commands.onCommand.addListener((command) => {
      void (async () => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab?.id) return;
        if (!tab.url || isPrivilegedUrl(tab.url)) return;
        const injected = await injectContentScript(tab.id);
        if (!injected) return;
        const tabId = tab.id;
        switch (command) {
          case "toggle-ui":
          case "toggle-ui-alt":
            sendToTab(tabId, { type: "TOGGLE_UI" });
            break;
          case "add-all-to-new-session":
            sendToTab(tabId, { type: "PROMPT_NEW_SESSION", addAllTabs: true });
            break;
          case "clean-exit": {
            const windowId = tab.windowId;
            if (supportsTabGroups()) {
              const windowTabs = await chrome.tabs.query({ windowId });
              const groupedIds = windowTabs.filter((t) => typeof t.groupId === "number" && t.groupId !== -1).map((t) => t.id).filter((id) => id !== void 0);
              if (groupedIds.length > 0) {
                try {
                  await chrome.tabs.ungroup(groupedIds);
                } catch {
                }
              }
            }
            try {
              await chrome.windows.remove(windowId);
            } catch {
            }
            break;
          }
          case "add-tab-to-session": {
            let alreadyActive;
            if (supportsTabGroups()) {
              const activeSessions = await getActiveSessions();
              const activeGroupIds = new Set(
                Object.values(activeSessions).flat().map((e) => e.groupId).filter((id) => id !== void 0)
              );
              alreadyActive = tab.groupId !== void 0 && tab.groupId !== -1 && activeGroupIds.has(tab.groupId);
            } else {
              alreadyActive = await isUrlInActiveSession(tab.windowId, tab.url);
            }
            if (alreadyActive) {
              sendToTab(tabId, {
                type: "SHOW_TOAST",
                message: "Tab is already part of an active session",
                toastType: "error"
              });
              break;
            }
            sendToTab(tabId, { type: "TOGGLE_UI", selectSessionFor: "addCurrentTab" });
            break;
          }
          case "add-tab-to-new-session":
            sendToTab(tabId, { type: "TOGGLE_UI", selectSessionFor: "addCurrentTab" });
            break;
        }
      })();
    });
  }

  // src/shared/messages.ts
  function assertNever(x) {
    throw new Error(`Unhandled message type: ${JSON.stringify(x)}`);
  }

  // src/background/tab-groups.ts
  function pickColor(sessionId) {
    let h = 0;
    for (const c of sessionId) h = h * 31 + c.charCodeAt(0) >>> 0;
    return GROUP_COLORS[h % GROUP_COLORS.length];
  }
  async function createGroupForTabs(windowId, tabIds, session) {
    if (tabIds.length === 0 || !supportsTabGroups()) return null;
    try {
      const groupId = await chrome.tabs.group({
        createProperties: { windowId },
        tabIds
      });
      await chrome.tabGroups.update(groupId, {
        title: session.name,
        color: session.color
      });
      return groupId;
    } catch (err) {
      console.warn("createGroupForTabs failed:", err);
      return null;
    }
  }
  async function tryGetGroup(groupId) {
    if (!supportsTabGroups()) return null;
    try {
      return await chrome.tabGroups.get(groupId);
    } catch {
      return null;
    }
  }
  async function addTabToGroup(groupId, tabId) {
    if (!supportsTabGroups()) return false;
    const group = await tryGetGroup(groupId);
    if (group === null) return false;
    try {
      await chrome.tabs.group({ groupId, tabIds: [tabId] });
      return true;
    } catch (err) {
      console.warn("addTabToGroup failed:", err);
      return false;
    }
  }
  async function openSessionTabs(session, windowId) {
    const urls = session.tabs.map((t) => t.url).filter((url) => !isPrivilegedUrl(url));
    if (urls.length === 0) return { tabIds: [], groupId: null };
    const createdTabs = await Promise.all(
      urls.map(
        (url, i) => chrome.tabs.create({ windowId, url, active: i === 0 })
      )
    );
    const tabIds = createdTabs.map((t) => t.id).filter((id) => id !== void 0);
    const groupId = await createGroupForTabs(windowId, tabIds, session);
    return { tabIds, groupId };
  }
  async function openSessionInNewWindow(session) {
    const urls = session.tabs.map((t) => t.url).filter((url) => !isPrivilegedUrl(url));
    if (urls.length === 0) return { windowId: null, groupId: null };
    const w = await chrome.windows.create({ url: urls });
    if (!w || w.id === void 0) return { windowId: null, groupId: null };
    const tabs = await chrome.tabs.query({ windowId: w.id });
    const tabIds = tabs.map((t) => t.id).filter((id) => id !== void 0);
    const groupId = await createGroupForTabs(w.id, tabIds, session);
    return { windowId: w.id, groupId };
  }

  // src/background/session-cleanup.ts
  async function performDeleteSession(sessionId) {
    const sessionToDelete = await readSession(sessionId);
    await deleteSession(sessionId);
    const activeSessions = await getActiveSessions();
    let changed = false;
    for (const windowIdStr of Object.keys(activeSessions)) {
      const winId = Number(windowIdStr);
      const entries = activeSessions[winId] ?? [];
      const matchingEntry = entries.find((e) => e.sessionId === sessionId);
      if (matchingEntry !== void 0) {
        if (matchingEntry.groupId !== void 0) {
          const group = await tryGetGroup(matchingEntry.groupId);
          if (group !== null) {
            const groupTabs = await chrome.tabs.query({ groupId: matchingEntry.groupId });
            const tabIds = groupTabs.map((t) => t.id).filter((id) => id !== void 0);
            if (tabIds.length > 0) {
              try {
                await chrome.tabs.ungroup(tabIds);
              } catch {
              }
            }
          }
        }
        const remaining = entries.filter((e) => e.sessionId !== sessionId);
        if (remaining.length === 0) {
          delete activeSessions[winId];
        } else {
          activeSessions[winId] = remaining;
        }
        changed = true;
      }
    }
    if (changed) await saveActiveSessions(activeSessions);
    if (sessionToDelete) {
      try {
        const namedGroups = await chrome.tabGroups.query({ title: sessionToDelete.name });
        for (const group of namedGroups) {
          const groupTabs = await chrome.tabs.query({ groupId: group.id });
          const tabIds = groupTabs.map((t) => t.id).filter((id) => id !== void 0);
          if (tabIds.length > 0) {
            try {
              await chrome.tabs.ungroup(tabIds);
            } catch {
            }
          }
        }
      } catch {
      }
    }
  }

  // src/shared/session-json.ts
  var SessionJsonError = class extends Error {
    issues;
    constructor(message, issues = []) {
      super(message);
      this.name = "SessionJsonError";
      this.issues = issues;
    }
  };
  var IMPORTABLE_PROTOCOLS = /* @__PURE__ */ new Set(["http:", "https:", "file:"]);
  function isPlainObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function normalizeSessionsDocument(document) {
    if (Array.isArray(document)) return normalizeSessionObjects(document);
    if (!isPlainObject(document)) {
      throw new SessionJsonError("Expected a JSON object mapping session names to lists of URLs.");
    }
    const issues = [];
    const sessions = [];
    const entries = Object.entries(document);
    if (entries.length === 0) {
      issues.push({ path: "root", message: "No sessions found in the file.", severity: "error" });
    }
    entries.forEach(([rawName, rawTabs], sessionIndex) => {
      const name = rawName.trim();
      if (name === "") {
        issues.push({ path: `sessions[${sessionIndex}]`, message: "Session name cannot be empty.", severity: "error" });
        return;
      }
      if (!Array.isArray(rawTabs)) {
        issues.push({ path: name, message: "Session value must be a list of URLs.", severity: "error" });
        return;
      }
      const tabs = normalizeTabs(rawTabs, name, issues);
      sessions.push({ name, tabs });
    });
    return { sessions, issues };
  }
  function normalizeSessionObjects(items) {
    const issues = [];
    const sessions = [];
    if (items.length === 0) {
      issues.push({ path: "root", message: "No sessions found in the file.", severity: "error" });
    }
    items.forEach((raw, sessionIndex) => {
      const path = `sessions[${sessionIndex}]`;
      if (!isPlainObject(raw)) {
        issues.push({ path, message: "Session must be an object with a name and tabs.", severity: "error" });
        return;
      }
      const name = typeof raw.name === "string" ? raw.name.trim() : "";
      if (name === "") {
        issues.push({ path: `${path}.name`, message: 'Session needs a non-empty "name".', severity: "error" });
        return;
      }
      if (!Array.isArray(raw.tabs)) {
        issues.push({ path: `${path}.tabs`, message: 'Session needs a "tabs" list.', severity: "error" });
        return;
      }
      sessions.push({ name, tabs: normalizeTabs(raw.tabs, name, issues) });
    });
    return { sessions, issues };
  }
  function normalizeTabs(rawTabs, pathPrefix, issues) {
    const tabs = [];
    const seenUrls = /* @__PURE__ */ new Set();
    rawTabs.forEach((raw, tabIndex) => {
      const path = `${pathPrefix}[${tabIndex}]`;
      const tab = normalizeTab(raw, path, issues);
      if (tab === null) return;
      if (seenUrls.has(tab.url)) {
        issues.push({ path, message: `Duplicate tab URL "${tab.url}" skipped.`, severity: "warning" });
        return;
      }
      seenUrls.add(tab.url);
      tabs.push({ ...tab, index: tabs.length });
    });
    return tabs;
  }
  function normalizeTab(raw, path, issues) {
    const rawUrl = typeof raw === "string" ? raw : isPlainObject(raw) && typeof raw.url === "string" ? raw.url : void 0;
    if (rawUrl === void 0 || rawUrl.trim() === "") {
      issues.push({ path, message: "Tab must be a non-empty URL string.", severity: "error" });
      return null;
    }
    const url = rawUrl.trim();
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch {
      issues.push({ path, message: `"${url}" is not a valid URL.`, severity: "error" });
      return null;
    }
    if (!IMPORTABLE_PROTOCOLS.has(parsedUrl.protocol)) {
      issues.push({
        path,
        message: `"${url}" uses ${parsedUrl.protocol} \u2014 only http, https and file tabs can be imported.`,
        severity: "error"
      });
      return null;
    }
    const rawTitle = isPlainObject(raw) && typeof raw.title === "string" ? raw.title.trim() : "";
    return {
      url,
      // Titles supplied by structured payloads are kept; URL-only backups get
      // their real title filled in by the background import resolver.
      title: rawTitle,
      favIconUrl: "",
      index: 0
    };
  }

  // src/background/title-resolver.ts
  var DEFAULT_CONCURRENCY = 6;
  var DEFAULT_TIMEOUT_MS = 8e3;
  var DEFAULT_BUDGET_MS = 25e3;
  var MAX_BODY_BYTES = 256 * 1024;
  var MAX_TITLE_LENGTH2 = 300;
  var HTML_CONTENT_TYPE = /^(?:text\/html|application\/xhtml\+xml|text\/xhtml)\b/i;
  async function resolvePageTitles(urls, options = {}) {
    const titles = /* @__PURE__ */ new Map();
    const fetchFn = options.fetchFn ?? (typeof fetch === "function" ? fetch : void 0);
    if (fetchFn === void 0) return titles;
    const unique = [...new Set(urls)].filter(isHttpUrl);
    if (unique.length === 0) return titles;
    const concurrency = clamp(options.concurrency ?? DEFAULT_CONCURRENCY, 1, 12);
    const perRequestTimeout = Math.max(1, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    const budgetMs = Math.max(1, options.budgetMs ?? DEFAULT_BUDGET_MS);
    const deadline = Date.now() + budgetMs;
    let next = 0;
    const worker = async () => {
      while (true) {
        const index = next;
        next += 1;
        if (index >= unique.length) return;
        const remaining = deadline - Date.now();
        if (remaining <= 0) return;
        const url = unique[index];
        const title = await fetchPageTitle(fetchFn, url, Math.min(perRequestTimeout, remaining));
        if (title !== "") titles.set(url, title);
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(concurrency, unique.length) }, () => worker())
    );
    return titles;
  }
  async function fetchPageTitle(fetchFn, url, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchFn(url, {
        signal: controller.signal,
        redirect: "follow",
        credentials: "omit",
        headers: { accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8" }
      });
      if (!response.ok) return "";
      const contentType = response.headers.get("content-type") ?? "";
      if (contentType !== "" && !HTML_CONTENT_TYPE.test(contentType)) return "";
      const html = await readHtml(response, contentType);
      return extractHtmlTitle(html);
    } catch {
      return "";
    } finally {
      clearTimeout(timer);
    }
  }
  async function readHtml(response, contentType) {
    const body = response.body;
    if (body === null) return "";
    const reader = body.getReader();
    const chunks = [];
    let total = 0;
    let streamDone = false;
    try {
      while (total < MAX_BODY_BYTES) {
        const { done, value } = await reader.read();
        if (done) {
          streamDone = true;
          break;
        }
        if (value === void 0 || value.byteLength === 0) continue;
        const remaining = MAX_BODY_BYTES - total;
        const chunk = value.byteLength > remaining ? value.subarray(0, remaining) : value;
        chunks.push(chunk);
        total += chunk.byteLength;
        if (hasHeadEnded(chunk)) break;
      }
    } finally {
      if (!streamDone) {
        await reader.cancel().catch(() => void 0);
      }
    }
    return decodeHtmlBytes(concatBytes(chunks, total), contentType);
  }
  function concatBytes(chunks, total) {
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return bytes;
  }
  function hasHeadEnded(chunk) {
    for (let i = 0; i < chunk.length; i++) {
      if (chunk[i] !== 60) continue;
      if (asciiEqualsAt(chunk, i, "</title") || asciiEqualsAt(chunk, i, "</head") || asciiEqualsAt(chunk, i, "<body")) {
        return true;
      }
    }
    return false;
  }
  function asciiEqualsAt(bytes, index, token) {
    if (index + token.length > bytes.length) return false;
    for (let i = 0; i < token.length; i++) {
      let byte = bytes[index + i];
      if (byte >= 65 && byte <= 90) byte += 32;
      if (byte !== token.charCodeAt(i)) return false;
    }
    return true;
  }
  function decodeHtmlBytes(bytes, contentType) {
    const charset = charsetFromContentType(contentType) ?? sniffCharset(bytes);
    const encodings = charset === null ? ["utf-8"] : [charset, "utf-8"];
    for (const encoding of encodings) {
      try {
        return new TextDecoder(encoding).decode(bytes);
      } catch {
      }
    }
    return new TextDecoder("utf-8").decode(bytes);
  }
  function charsetFromContentType(contentType) {
    const match = /charset\s*=\s*["']?([^;"'\s]+)/i.exec(contentType);
    return match?.[1] ?? null;
  }
  function sniffCharset(bytes) {
    const head = new TextDecoder("latin1").decode(bytes.subarray(0, 4096));
    const metaCharset = /<meta\s+charset\s*=\s*["']?\s*([^"'\s/>;]+)/i.exec(head);
    if (metaCharset?.[1] !== void 0) return metaCharset[1];
    const httpEquiv = /<meta[^>]+content\s*=\s*["'][^"']*charset\s*=\s*([^"'\s;]+)/i.exec(head);
    return httpEquiv?.[1] ?? null;
  }
  function extractHtmlTitle(html) {
    const match = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(html);
    if (match === null) return "";
    const title = normalizeTitle(decodeHtmlEntities(match[1] ?? ""));
    return title;
  }
  function normalizeTitle(raw) {
    const title = raw.replace(/\s+/g, " ").trim();
    if (title.length <= MAX_TITLE_LENGTH2) return title;
    return `${title.slice(0, MAX_TITLE_LENGTH2 - 1)}\u2026`;
  }
  var NAMED_ENTITIES = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: "\xA0",
    ensp: "\u2002",
    emsp: "\u2003",
    thinsp: "\u2009",
    ndash: "\u2013",
    mdash: "\u2014",
    hellip: "\u2026",
    lsquo: "\u2018",
    rsquo: "\u2019",
    sbquo: "\u201A",
    ldquo: "\u201C",
    rdquo: "\u201D",
    bdquo: "\u201E",
    laquo: "\xAB",
    raquo: "\xBB",
    lsaquo: "\u2039",
    rsaquo: "\u203A",
    copy: "\xA9",
    reg: "\xAE",
    trade: "\u2122",
    deg: "\xB0",
    plusmn: "\xB1",
    times: "\xD7",
    divide: "\xF7",
    frac12: "\xBD",
    frac14: "\xBC",
    frac34: "\xBE",
    sup2: "\xB2",
    sup3: "\xB3",
    micro: "\xB5",
    para: "\xB6",
    sect: "\xA7",
    middot: "\xB7",
    bull: "\u2022",
    dagger: "\u2020",
    Dagger: "\u2021",
    permil: "\u2030",
    euro: "\u20AC",
    pound: "\xA3",
    yen: "\xA5",
    cent: "\xA2",
    curren: "\xA4",
    brvbar: "\xA6",
    uml: "\xA8",
    ordf: "\xAA",
    ordm: "\xBA",
    not: "\xAC",
    shy: "\xAD",
    macr: "\xAF",
    acute: "\xB4",
    cedil: "\xB8",
    iexcl: "\xA1",
    iquest: "\xBF",
    agrave: "\xE0",
    aacute: "\xE1",
    acirc: "\xE2",
    atilde: "\xE3",
    auml: "\xE4",
    aring: "\xE5",
    aelig: "\xE6",
    ccedil: "\xE7",
    egrave: "\xE8",
    eacute: "\xE9",
    ecirc: "\xEA",
    euml: "\xEB",
    igrave: "\xEC",
    iacute: "\xED",
    icirc: "\xEE",
    iuml: "\xEF",
    ntilde: "\xF1",
    ograve: "\xF2",
    oacute: "\xF3",
    ocirc: "\xF4",
    otilde: "\xF5",
    ouml: "\xF6",
    oslash: "\xF8",
    ugrave: "\xF9",
    uacute: "\xFA",
    ucirc: "\xFB",
    uuml: "\xFC",
    yacute: "\xFD",
    yuml: "\xFF",
    szlig: "\xDF"
  };
  function decodeHtmlEntities(text) {
    if (!text.includes("&")) return text;
    return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]+);?/gi, (match, entity) => {
      if (entity.startsWith("#")) {
        const hex = entity[1]?.toLowerCase() === "x";
        const digits = hex ? entity.slice(2) : entity.slice(1);
        const codePoint = Number.parseInt(digits, hex ? 16 : 10);
        if (codePoint > 0 && codePoint <= 1114111 && (codePoint < 55296 || codePoint > 57343)) {
          return String.fromCodePoint(codePoint);
        }
        return match;
      }
      return NAMED_ENTITIES[entity] ?? match;
    });
  }
  function isHttpUrl(url) {
    try {
      const { protocol } = new URL(url);
      return protocol === "http:" || protocol === "https:";
    } catch {
      return false;
    }
  }
  function clamp(value, min, max) {
    if (!Number.isFinite(value)) return min;
    return Math.min(max, Math.max(min, Math.trunc(value)));
  }

  // src/shared/uuid.ts
  function uuid() {
    return crypto.randomUUID();
  }

  // src/background/import-export.ts
  async function importSessions(rawSessions, mode) {
    const summary = {
      mode,
      created: 0,
      updated: 0,
      deleted: 0,
      skipped: 0,
      errors: []
    };
    let inputs;
    try {
      const normalized = normalizeSessionsDocument(rawSessions);
      inputs = normalized.sessions;
      for (const issue of normalized.issues) {
        if (issue.severity === "error") {
          summary.errors.push(`${issue.path}: ${issue.message}`);
        }
      }
      if (normalized.issues.some((issue) => issue.severity === "error")) {
        summary.skipped += Array.isArray(rawSessions) ? rawSessions.length : 1;
        return summary;
      }
    } catch (err) {
      summary.errors.push(err instanceof Error ? err.message : String(err));
      return summary;
    }
    if (mode === "replace" && inputs.length === 0) {
      summary.errors.push("Refusing to replace all sessions with an empty list.");
      return summary;
    }
    const existing = await listSessions();
    const byName = /* @__PURE__ */ new Map();
    for (const session of existing) {
      if (!byName.has(session.name)) byName.set(session.name, session);
    }
    const knownTitles = /* @__PURE__ */ new Map();
    for (const session of existing) {
      for (const tab of session.tabs) {
        const title = tab.title.trim();
        if (title !== "" && !knownTitles.has(tab.url)) knownTitles.set(tab.url, title);
      }
    }
    const unresolvedUrls = [];
    const queuedUrls = /* @__PURE__ */ new Set();
    for (const input of inputs) {
      for (const tab of input.tabs) {
        if (tab.title.trim() !== "" || knownTitles.has(tab.url) || queuedUrls.has(tab.url)) continue;
        queuedUrls.add(tab.url);
        unresolvedUrls.push(tab.url);
      }
    }
    const fetchedTitles = await resolvePageTitles(unresolvedUrls);
    const now = Date.now();
    const usedIds = /* @__PURE__ */ new Set();
    const written = [];
    for (const input of inputs) {
      const target = byName.get(input.name);
      if (target !== void 0 && usedIds.has(target.id)) {
        summary.errors.push(`"${input.name}": matches a session that was already imported; skipped.`);
        summary.skipped += 1;
        continue;
      }
      const id = target?.id ?? uuid();
      const session = {
        id,
        name: input.name,
        tabs: input.tabs.map((tab) => ({
          ...tab,
          title: tab.title.trim() !== "" ? tab.title : knownTitles.get(tab.url) ?? fetchedTitles.get(tab.url) ?? ""
        })),
        createdAt: target?.createdAt ?? now,
        lastUsed: target?.lastUsed ?? now,
        color: target?.color ?? pickColor(id)
      };
      if (target !== void 0) usedIds.add(target.id);
      const result = await writeSession(session);
      if (!result.ok) {
        summary.errors.push(`"${session.name}": ${result.error?.message ?? "could not be saved"}`);
        continue;
      }
      usedIds.add(id);
      written.push(session);
      if (target !== void 0) summary.updated += 1;
      else summary.created += 1;
    }
    if (mode === "replace") {
      for (const session of existing) {
        if (usedIds.has(session.id)) continue;
        try {
          await performDeleteSession(session.id);
          summary.deleted += 1;
        } catch (err) {
          summary.errors.push(`"${session.name}": could not be deleted \u2014 ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }
    await syncGroupTitles(written);
    return summary;
  }
  async function syncGroupTitles(sessions) {
    if (sessions.length === 0) return;
    const byId = new Map(sessions.map((session) => [session.id, session]));
    const activeSessions = await getActiveSessions();
    for (const entries of Object.values(activeSessions)) {
      for (const entry of entries) {
        const session = byId.get(entry.sessionId);
        if (session === void 0 || entry.groupId === void 0) continue;
        const group = await tryGetGroup(entry.groupId);
        if (group === null) continue;
        try {
          await chrome.tabGroups.update(entry.groupId, {
            title: session.name,
            color: session.color
          });
        } catch {
        }
      }
    }
  }

  // src/background/messaging.ts
  function registerMessaging() {
    chrome.runtime.onMessage.addListener(
      (message, sender, sendResponse) => {
        void (async () => {
          try {
            const response = await handleMessage(message, sender);
            sendResponse(response);
          } catch (err) {
            console.error("Background message handler error:", err);
            sendResponse({ success: false, error: err instanceof Error ? err.message : String(err) });
          }
        })();
        return true;
      }
    );
  }
  async function handleMessage(message, sender) {
    switch (message.type) {
      case "GET_SESSIONS":
        return listSessions();
      case "SAVE_SESSION": {
        const sessions = await listSessions();
        const existingIndex = sessions.findIndex((s) => s.id === message.session.id);
        if (existingIndex !== -1) {
          sessions[existingIndex] = message.session;
        } else {
          sessions.push(message.session);
        }
        await writeSession(message.session);
        const allActiveSessions = await getActiveSessions();
        for (const entries of Object.values(allActiveSessions)) {
          const entry = entries.find((e) => e.sessionId === message.session.id);
          if (entry?.groupId !== void 0) {
            const group = await tryGetGroup(entry.groupId);
            if (group !== null) {
              try {
                await chrome.tabGroups.update(entry.groupId, { title: message.session.name });
              } catch {
              }
            }
          }
        }
        return { success: true };
      }
      case "DELETE_SESSION": {
        await performDeleteSession(message.sessionId);
        return { success: true };
      }
      case "CREATE_SESSION": {
        const now = Date.now();
        const id = uuid();
        const session = {
          id,
          name: message.name,
          tabs: message.tabs ?? [],
          createdAt: now,
          lastUsed: now,
          color: pickColor(id)
        };
        const result = await writeSession(session);
        if (!result.ok) return { success: false, error: result.error?.message };
        if (message.windowId !== void 0) {
          const windowId = message.windowId;
          const windowTabs = await chrome.tabs.query({ windowId });
          const sessionUrls = new Set(session.tabs.map((t) => t.url));
          const matchingTabIds = windowTabs.filter((t) => t.url && sessionUrls.has(t.url) && !isPrivilegedUrl(t.url)).map((t) => t.id).filter((id2) => id2 !== void 0);
          let groupId;
          if (matchingTabIds.length > 0) {
            try {
              groupId = await chrome.tabs.group({
                createProperties: { windowId },
                tabIds: matchingTabIds
              });
              await chrome.tabGroups.update(groupId, { title: session.name, color: session.color });
            } catch {
              groupId = void 0;
            }
          }
          await setActiveSessionEntry(windowId, {
            sessionId: session.id,
            ...groupId !== void 0 ? { groupId } : {}
          });
          await updateIndicator(windowId);
        }
        return { success: true, session };
      }
      case "GET_ACTIVE_SESSION": {
        const windowId = message.windowId ?? sender.tab?.windowId;
        if (windowId === void 0) return null;
        const allEntries = await getActiveSessions();
        const windowEntries = allEntries[windowId] ?? [];
        if (windowEntries.length === 0) return null;
        const [focusedTab] = await chrome.tabs.query({ active: true, windowId });
        if (focusedTab?.groupId !== void 0 && focusedTab.groupId !== -1) {
          const match = windowEntries.find((e) => e.groupId === focusedTab.groupId);
          if (match !== void 0) return readSession(match.sessionId);
        }
        if (!supportsTabGroups() && focusedTab?.url !== void 0) {
          for (const entry of windowEntries) {
            const session = await readSession(entry.sessionId);
            if (session?.tabs.some((t) => t.url === focusedTab.url)) return session;
          }
        }
        const first = windowEntries[0];
        return first !== void 0 ? readSession(first.sessionId) : null;
      }
      case "SET_ACTIVE_SESSION": {
        const windowId = message.windowId ?? sender.tab?.windowId;
        if (windowId === void 0) return { success: false };
        if (message.sessionId === null) {
          await setActiveSessionEntry(windowId, null);
        } else {
          await setActiveSessionEntry(windowId, { sessionId: message.sessionId });
        }
        await updateIndicator(windowId);
        return { success: true };
      }
      case "GET_CURRENT_WINDOW_ID": {
        if (sender.tab?.windowId !== void 0) {
          return sender.tab.windowId;
        }
        const win = await chrome.windows.getCurrent();
        return win.id ?? -1;
      }
      case "GET_CURRENT_TAB": {
        const senderTab = sender.tab;
        let tab;
        if (senderTab?.id !== void 0) {
          try {
            tab = await chrome.tabs.get(senderTab.id);
          } catch {
            tab = senderTab;
          }
        } else {
          [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        }
        if (!tab) return null;
        return tab.url && !isPrivilegedUrl(tab.url) ? sanitizeSessionTab({
          url: tab.url,
          title: tab.title ?? "",
          favIconUrl: tab.favIconUrl ?? "",
          index: tab.index
        }) : null;
      }
      case "GET_ALL_WINDOW_TABS": {
        const windowId = message.windowId ?? sender.tab?.windowId;
        if (windowId === void 0) return [];
        const tabs = await chrome.tabs.query({ windowId });
        let filtered = tabs.filter((t) => t.url && !isPrivilegedUrl(t.url));
        if (message.excludeGrouped) {
          if (supportsTabGroups()) {
            const activeSessions = await getActiveSessions();
            const activeGroupIds = new Set(
              Object.values(activeSessions).flat().map((e) => e.groupId).filter((id) => id !== void 0)
            );
            if (activeGroupIds.size > 0) {
              filtered = filtered.filter((t) => t.groupId === void 0 || !activeGroupIds.has(t.groupId));
            }
          } else {
            const activeSessions = await getActiveSessions();
            const activeUrls = /* @__PURE__ */ new Set();
            for (const entry of activeSessions[windowId] ?? []) {
              const session = await readSession(entry.sessionId);
              for (const tab of session?.tabs ?? []) activeUrls.add(tab.url);
            }
            if (activeUrls.size > 0) {
              filtered = filtered.filter((t) => !activeUrls.has(t.url));
            }
          }
        }
        return filtered.map((t) => sanitizeSessionTab({
          url: t.url,
          title: t.title ?? "",
          favIconUrl: t.favIconUrl ?? "",
          index: t.index
        }));
      }
      case "OPEN_TABS": {
        const windowId = message.windowId;
        if (message.sessionId !== void 0) {
          const existingEntry = await findActiveSessionEntry(windowId, message.sessionId);
          if (existingEntry !== null && existingEntry.groupId !== void 0) {
            const group = await tryGetGroup(existingEntry.groupId);
            if (group !== null) {
              const groupTabs = await chrome.tabs.query({ windowId, groupId: existingEntry.groupId });
              const firstTab = groupTabs[0];
              if (firstTab?.id !== void 0) {
                await chrome.tabs.update(firstTab.id, { active: true });
              }
              return { success: true, groupId: existingEntry.groupId };
            }
            await removeActiveSessionEntry(windowId, message.sessionId);
          } else if (existingEntry !== null && !supportsTabGroups()) {
            const existingSession = await readSession(message.sessionId);
            const windowTabs = await chrome.tabs.query({ windowId });
            const openTab = existingSession?.tabs.map((t) => windowTabs.find((wt) => wt.url === t.url)).find((t) => t?.id !== void 0);
            if (openTab?.id !== void 0) {
              await chrome.tabs.update(openTab.id, { active: true });
              return { success: true };
            }
          }
          const session = await readSession(message.sessionId);
          if (session !== null) {
            const { groupId } = await openSessionTabs(session, windowId);
            await setActiveSessionEntry(windowId, {
              sessionId: session.id,
              ...groupId !== null ? { groupId } : {}
            });
            session.lastUsed = Date.now();
            await writeSession(session);
            await updateIndicator(windowId);
            return { success: true, ...groupId !== null ? { groupId } : {} };
          }
        }
        const urls = message.urls ?? [];
        for (const url of urls) {
          await chrome.tabs.create({ url, windowId, active: false });
        }
        return { success: true };
      }
      case "OPEN_TABS_NEW_WINDOW": {
        if (message.sessionId !== void 0) {
          const session = await readSession(message.sessionId);
          if (session !== null) {
            const { windowId: newWindowId2, groupId } = await openSessionInNewWindow(session);
            if (newWindowId2 !== null) {
              await setActiveSessionEntry(newWindowId2, {
                sessionId: session.id,
                ...groupId !== null ? { groupId } : {}
              });
              session.lastUsed = Date.now();
              await writeSession(session);
              await updateIndicator(newWindowId2);
            }
            return { success: newWindowId2 !== null, windowId: newWindowId2 ?? void 0 };
          }
        }
        const urls = message.urls ?? [];
        if (urls.length === 0) {
          return { success: false, error: "No URLs provided" };
        }
        const newWindow = await chrome.windows.create({ url: urls[0], focused: true });
        const newWindowId = newWindow?.id;
        for (let i = 1; i < urls.length; i++) {
          await chrome.tabs.create({ url: urls[i], windowId: newWindowId, active: false });
        }
        return { success: true, windowId: newWindowId };
      }
      case "OPEN_TAB": {
        await chrome.tabs.create({ url: message.url, windowId: message.windowId, active: true });
        return { success: true };
      }
      case "OPEN_TAB_NEW_WINDOW": {
        const newWindow = await chrome.windows.create({ url: message.url, focused: true });
        return { success: true, windowId: newWindow?.id };
      }
      case "ADD_TAB_TO_SESSION": {
        const sessions = await listSessions();
        const session = sessions.find((s) => s.id === message.sessionId);
        if (session === void 0) {
          return { success: false, error: "Session not found" };
        }
        const existingUrls = new Set(session.tabs.map((t) => t.url));
        if (existingUrls.has(message.tab.url)) {
          return { success: false, error: "Tab already in session" };
        }
        session.tabs = [...session.tabs, message.tab];
        session.lastUsed = Date.now();
        await writeSession(session);
        const windowId = sender.tab?.windowId;
        if (windowId !== void 0) {
          await updateIndicator(windowId);
          const entry = await findActiveSessionEntry(windowId, message.sessionId);
          if (entry?.groupId !== void 0 && sender.tab?.id !== void 0) {
            const group = await tryGetGroup(entry.groupId);
            if (group !== null) {
              try {
                await addTabToGroup(entry.groupId, sender.tab.id);
              } catch {
              }
            }
          }
        }
        return { success: true };
      }
      case "ADD_TABS_TO_SESSION": {
        const sessions = await listSessions();
        const session = sessions.find((s) => s.id === message.sessionId);
        if (session === void 0) {
          return { success: false, error: "Session not found" };
        }
        const existingUrls = new Set(session.tabs.map((t) => t.url));
        const newTabs = message.tabs.filter((t) => !existingUrls.has(t.url));
        session.tabs = [...session.tabs, ...newTabs];
        session.lastUsed = Date.now();
        await writeSession(session);
        const windowId = sender.tab?.windowId;
        if (windowId !== void 0) {
          await updateIndicator(windowId);
          const entry = await findActiveSessionEntry(windowId, message.sessionId);
          if (entry?.groupId !== void 0 && newTabs.length > 0) {
            const group = await tryGetGroup(entry.groupId);
            if (group !== null) {
              const newTabUrls = new Set(newTabs.map((t) => t.url));
              const windowTabs = await chrome.tabs.query({ windowId });
              const newTabIds = windowTabs.filter((t) => t.url && newTabUrls.has(t.url)).map((t) => t.id).filter((id) => id !== void 0);
              for (const tabId of newTabIds) {
                try {
                  await addTabToGroup(entry.groupId, tabId);
                } catch {
                }
              }
            }
          }
        }
        return { success: true, addedCount: newTabs.length };
      }
      case "REMOVE_TAB_FROM_SESSION": {
        const sessions = await listSessions();
        const session = sessions.find((s) => s.id === message.sessionId);
        if (session === void 0) {
          return { success: false, error: "Session not found" };
        }
        session.tabs = session.tabs.filter((t) => t.url !== message.tabUrl);
        if (session.tabs.length === 0) {
          await performDeleteSession(session.id);
          const windowId2 = sender.tab?.windowId;
          if (windowId2 !== void 0) await updateIndicator(windowId2);
          return { success: true };
        }
        session.lastUsed = Date.now();
        await writeSession(session);
        const windowId = sender.tab?.windowId;
        if (windowId !== void 0) {
          await updateIndicator(windowId);
          const entry = await findActiveSessionEntry(windowId, message.sessionId);
          if (entry?.groupId !== void 0) {
            const group = await tryGetGroup(entry.groupId);
            if (group !== null) {
              const windowTabs = await chrome.tabs.query({ windowId, groupId: entry.groupId });
              const matchingTab = windowTabs.find((t) => t.url === message.tabUrl);
              if (matchingTab?.id !== void 0) {
                try {
                  await chrome.tabs.ungroup([matchingTab.id]);
                } catch {
                }
              }
            }
          }
        }
        return { success: true };
      }
      case "DELETE_SESSION_AND_CLOSE_TABS": {
        const session = await readSession(message.sessionId);
        if (!session) return { success: false, error: "Session not found" };
        const sessionName = session.name;
        const sessionUrls = new Set(session.tabs.map((t) => t.url));
        const allActiveSessions = await getActiveSessions();
        let totalClosed = 0;
        for (const [winIdStr, entries] of Object.entries(allActiveSessions)) {
          const winId = Number(winIdStr);
          const entry = entries.find((e) => e.sessionId === message.sessionId);
          if (!entry) continue;
          let tabIdsToClose;
          if (entry.groupId !== void 0) {
            const group = await tryGetGroup(entry.groupId);
            if (group !== null) {
              const groupTabs = await chrome.tabs.query({ windowId: winId, groupId: entry.groupId });
              tabIdsToClose = groupTabs.map((t) => t.id).filter((id) => id !== void 0);
            } else {
              tabIdsToClose = [];
            }
          } else {
            const windowTabs = await chrome.tabs.query({ windowId: winId });
            tabIdsToClose = windowTabs.filter((t) => t.url && sessionUrls.has(t.url) && !isPrivilegedUrl(t.url)).map((t) => t.id).filter((id) => id !== void 0);
          }
          if (tabIdsToClose.length > 0) {
            await chrome.tabs.remove(tabIdsToClose);
            totalClosed += tabIdsToClose.length;
          }
        }
        await performDeleteSession(message.sessionId);
        return { success: true, closedCount: totalClosed, sessionName };
      }
      case "DEACTIVATE_SESSION_AND_CLOSE_TABS": {
        const windowId = message.windowId ?? sender.tab?.windowId;
        if (windowId === void 0) return { success: false, error: "No window ID" };
        const entry = await getActiveSessionEntry(windowId);
        if (entry === null) return { success: false, error: "No active session" };
        const session = await readSession(entry.sessionId);
        const sessionName = session?.name;
        let tabIdsToClose = [];
        if (entry.groupId !== void 0) {
          const group = await tryGetGroup(entry.groupId);
          if (group !== null) {
            const groupTabs = await chrome.tabs.query({ windowId, groupId: entry.groupId });
            tabIdsToClose = groupTabs.map((t) => t.id).filter((id) => id !== void 0);
          }
        } else {
          const sessionUrls = new Set(session?.tabs.map((t) => t.url) ?? []);
          const windowTabs = await chrome.tabs.query({ windowId });
          tabIdsToClose = windowTabs.filter((t) => t.url && sessionUrls.has(t.url) && !isPrivilegedUrl(t.url)).map((t) => t.id).filter((id) => id !== void 0);
        }
        if (tabIdsToClose.length > 0) {
          await chrome.tabs.remove(tabIdsToClose);
        }
        await removeActiveSessionEntry(windowId, entry.sessionId);
        await updateIndicator(windowId);
        return { success: true, closedCount: tabIdsToClose.length, sessionName };
      }
      case "UPDATE_SESSION_INDICATOR": {
        const windowId = message.windowId ?? sender.tab?.windowId;
        if (windowId !== void 0) await updateIndicator(windowId);
        return { success: true };
      }
      case "OPEN_SEARCH_RESULT_TAB": {
        const { url, sessionId, windowId } = message;
        const session = await readSession(sessionId);
        if (session === null) return { action: "focused", sessionName: "" };
        const existingEntry = await findActiveSessionEntry(windowId, sessionId);
        if (existingEntry === null) {
          const { groupId } = await openSessionTabs(session, windowId);
          await setActiveSessionEntry(windowId, {
            sessionId: session.id,
            ...groupId !== null ? { groupId } : {}
          });
          session.lastUsed = Date.now();
          await writeSession(session);
          await updateIndicator(windowId);
          return { action: "opened_whole_session", sessionName: session.name };
        }
        const windowTabs = await chrome.tabs.query({ windowId });
        const openTab = windowTabs.find((t) => t.url === url);
        if (openTab?.id !== void 0) {
          await chrome.tabs.update(openTab.id, { active: true });
          return { action: "focused", sessionName: session.name };
        }
        const newTab = await chrome.tabs.create({ url, windowId, active: true });
        if (newTab.id !== void 0 && existingEntry.groupId !== void 0) {
          const group = await tryGetGroup(existingEntry.groupId);
          if (group !== null) {
            try {
              await addTabToGroup(existingEntry.groupId, newTab.id);
            } catch {
            }
          }
        }
        await addTabIfNew(sessionId, sanitizeSessionTab({
          url,
          title: session.tabs.find((t) => t.url === url)?.title ?? "",
          favIconUrl: session.tabs.find((t) => t.url === url)?.favIconUrl ?? "",
          index: newTab.index
        }));
        return { action: "opened_in_session", sessionName: session.name };
      }
      case "MOVE_TAB_TO_SESSION": {
        const { tab, fromSessionId, toSessionId, windowId } = message;
        const sourceSession = await readSession(fromSessionId);
        if (sourceSession) {
          sourceSession.tabs = sourceSession.tabs.filter((t) => t.url !== tab.url);
          if (sourceSession.tabs.length === 0) {
            await performDeleteSession(sourceSession.id);
          } else {
            sourceSession.lastUsed = Date.now();
            await writeSession(sourceSession);
          }
        }
        const targetSession = await readSession(toSessionId);
        if (!targetSession) return { success: false, error: "Target session not found" };
        if (!targetSession.tabs.some((t) => t.url === tab.url)) {
          targetSession.tabs = [...targetSession.tabs, tab];
          targetSession.lastUsed = Date.now();
          await writeSession(targetSession);
        }
        const sourceEntry = await findActiveSessionEntry(windowId, fromSessionId);
        if (sourceEntry?.groupId !== void 0) {
          const srcGroup = await tryGetGroup(sourceEntry.groupId);
          if (srcGroup !== null) {
            const srcTabs = await chrome.tabs.query({ windowId, groupId: sourceEntry.groupId });
            const physicalTab = srcTabs.find((t) => t.url === tab.url);
            if (physicalTab?.id !== void 0) {
              try {
                await chrome.tabs.ungroup([physicalTab.id]);
              } catch {
              }
            }
          }
        }
        const targetEntry = await findActiveSessionEntry(windowId, toSessionId);
        let action = "moved_only";
        if (targetEntry !== null) {
          const windowTabs = await chrome.tabs.query({ windowId });
          const existingTab = windowTabs.find((t) => t.url === tab.url);
          if (existingTab?.id !== void 0) {
            if (targetEntry.groupId !== void 0) {
              const tgtGroup = await tryGetGroup(targetEntry.groupId);
              if (tgtGroup !== null) {
                try {
                  await addTabToGroup(targetEntry.groupId, existingTab.id);
                } catch {
                }
              }
            }
            await chrome.tabs.update(existingTab.id, { active: true });
            action = "focused";
          } else {
            const newTab = await chrome.tabs.create({ url: tab.url, windowId, active: true });
            if (newTab.id !== void 0 && targetEntry.groupId !== void 0) {
              const tgtGroup = await tryGetGroup(targetEntry.groupId);
              if (tgtGroup !== null) {
                try {
                  await addTabToGroup(targetEntry.groupId, newTab.id);
                } catch {
                }
              }
            }
            action = "opened_in_group";
          }
        }
        await updateIndicator(windowId);
        return { success: true, action };
      }
      case "GET_OPEN_SESSION_IDS": {
        if (!supportsTabGroups()) {
          const tabs = await chrome.tabs.query({});
          const openUrls = new Set(
            tabs.map((t) => t.url).filter((url) => url !== void 0)
          );
          const activeSessions = await getActiveSessions();
          const ids2 = [];
          for (const entries of Object.values(activeSessions)) {
            for (const entry of entries) {
              if (ids2.includes(entry.sessionId)) continue;
              const session = await readSession(entry.sessionId);
              if (session?.tabs.some((t) => openUrls.has(t.url))) ids2.push(entry.sessionId);
            }
          }
          return ids2;
        }
        let liveGroupIds;
        try {
          const groups = await chrome.tabGroups.query({});
          liveGroupIds = new Set(groups.map((g) => g.id));
        } catch {
          liveGroupIds = /* @__PURE__ */ new Set();
        }
        const allSessions = await getActiveSessions();
        const ids = [];
        for (const entries of Object.values(allSessions)) {
          for (const entry of entries) {
            if (entry.groupId !== void 0 && liveGroupIds.has(entry.groupId)) {
              if (!ids.includes(entry.sessionId)) ids.push(entry.sessionId);
            }
          }
        }
        return ids;
      }
      case "IMPORT_SESSIONS":
        return importSessions(message.sessions, message.mode);
      case "CLEAN_EXIT": {
        const windowId = sender.tab?.windowId;
        if (windowId === void 0) return { success: false };
        const windowTabs = await chrome.tabs.query({ windowId });
        if (supportsTabGroups()) {
          const groupedIds = windowTabs.filter((t) => typeof t.groupId === "number" && t.groupId !== -1).map((t) => t.id).filter((id) => id !== void 0);
          if (groupedIds.length > 0) {
            try {
              await chrome.tabs.ungroup(groupedIds);
            } catch {
            }
          }
        }
        try {
          await chrome.windows.remove(windowId);
        } catch {
        }
        return { success: true };
      }
      default:
        return assertNever(message);
    }
  }

  // src/background/deactivation.ts
  async function checkAndDeactivateSession(windowId) {
    const allSessions = await getActiveSessions();
    const entries = allSessions[windowId] ?? [];
    if (entries.length === 0) return;
    const tabs = await chrome.tabs.query({ windowId });
    const openUrls = new Set(
      tabs.filter((t) => !isPrivilegedUrl(t.url)).map((t) => t.url)
    );
    const surviving = [];
    for (const entry of entries) {
      const session = await readSession(entry.sessionId);
      if (session !== null) {
        const anyTabOpen = session.tabs.some((t) => openUrls.has(t.url));
        if (anyTabOpen) surviving.push(entry);
      }
    }
    if (surviving.length !== entries.length) {
      if (surviving.length === 0) {
        delete allSessions[windowId];
      } else {
        allSessions[windowId] = surviving;
      }
      await saveActiveSessions(allSessions);
      await updateIndicator(windowId);
    }
  }

  // src/background/tab-watcher.ts
  function registerTabWatchers() {
    chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
      void checkAndDeactivateSession(removeInfo.windowId);
      void updateIndicator(removeInfo.windowId);
    });
    if (supportsTabGroups()) {
      chrome.tabGroups.onRemoved.addListener((group) => {
        void (async () => {
          const allSessions = await getActiveSessions();
          const entries = allSessions[group.windowId] ?? [];
          const idx = entries.findIndex((e) => e.groupId === group.id);
          if (idx >= 0) {
            entries[idx] = { sessionId: entries[idx].sessionId };
            allSessions[group.windowId] = entries;
            await saveActiveSessions(allSessions);
          }
        })();
      });
      chrome.tabGroups.onMoved.addListener((group) => {
        void (async () => {
          const allSessions = await getActiveSessions();
          for (const [winIdStr, entries] of Object.entries(allSessions)) {
            const winId = Number(winIdStr);
            if (winId === group.windowId) continue;
            const entryIdx = entries.findIndex((e) => e.groupId === group.id);
            if (entryIdx < 0) continue;
            const entry = entries[entryIdx];
            const remaining = entries.filter((_, i) => i !== entryIdx);
            if (remaining.length === 0) {
              delete allSessions[winId];
            } else {
              allSessions[winId] = remaining;
            }
            const newEntries = allSessions[group.windowId] ?? [];
            newEntries.unshift({ sessionId: entry.sessionId, groupId: group.id });
            allSessions[group.windowId] = newEntries;
            await saveActiveSessions(allSessions);
            break;
          }
        })();
      });
    }
    chrome.windows.onRemoved.addListener((windowId) => {
      void (async () => {
        const allSessions = await getActiveSessions();
        if (windowId in allSessions) {
          delete allSessions[windowId];
          await saveActiveSessions(allSessions);
        }
      })();
    });
    chrome.windows.onFocusChanged.addListener((windowId) => {
      if (windowId === chrome.windows.WINDOW_ID_NONE) return;
      void updateIndicator(windowId);
    });
  }

  // src/background/index.ts
  registerLifecycle();
  registerCommands();
  registerMessaging();
  registerTabWatchers();
})();
//# sourceMappingURL=background.js.map
