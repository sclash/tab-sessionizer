"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/content/state.ts
  var state_exports = {};
  __export(state_exports, {
    getActiveSession: () => getActiveSession,
    getCommandBuffer: () => getCommandBuffer,
    getCurrentWindowId: () => getCurrentWindowId,
    getFiltered: () => getFiltered,
    getFilteredTabs: () => getFilteredTabs,
    getFocusedSession: () => getFocusedSession,
    getMode: () => getMode,
    getMovingTab: () => getMovingTab,
    getOpenSessionIds: () => getOpenSessionIds,
    getSearchResults: () => getSearchResults,
    getSelectSessionFor: () => getSelectSessionFor,
    getSelected: () => getSelected,
    getSessions: () => getSessions,
    getSortBy: () => getSortBy,
    getView: () => getView,
    getVisible: () => getVisible,
    setActiveSession: () => setActiveSession,
    setCommandBuffer: () => setCommandBuffer,
    setCurrentWindowId: () => setCurrentWindowId,
    setFiltered: () => setFiltered,
    setFilteredTabs: () => setFilteredTabs,
    setFocusedSession: () => setFocusedSession,
    setMode: () => setMode,
    setMovingTab: () => setMovingTab,
    setOpenSessionIds: () => setOpenSessionIds,
    setSearchResults: () => setSearchResults,
    setSelectSessionFor: () => setSelectSessionFor,
    setSelected: () => setSelected,
    setSessions: () => setSessions,
    setSortBy: () => setSortBy,
    setView: () => setView,
    setVisible: () => setVisible
  });
  var visible, sessions, filtered, filteredTabs, searchResults, selected, mode, view, focusedSession, sortBy, commandBuffer, currentWindowId, activeSession, selectSessionFor, movingTab, openSessionIds, getVisible, getSessions, getFiltered, getFilteredTabs, getSearchResults, getSelected, getMode, getView, getFocusedSession, getSortBy, getCommandBuffer, getCurrentWindowId, getActiveSession, getSelectSessionFor, getMovingTab, getOpenSessionIds, setVisible, setSessions, setFiltered, setFilteredTabs, setSearchResults, setSelected, setMode, setView, setFocusedSession, setSortBy, setCommandBuffer, setCurrentWindowId, setActiveSession, setSelectSessionFor, setMovingTab, setOpenSessionIds;
  var init_state = __esm({
    "src/content/state.ts"() {
      "use strict";
      visible = false;
      sessions = [];
      filtered = [];
      filteredTabs = null;
      searchResults = [];
      selected = 0;
      mode = "normal";
      view = "sessions";
      focusedSession = null;
      sortBy = "recent";
      commandBuffer = "";
      currentWindowId = null;
      activeSession = null;
      selectSessionFor = null;
      movingTab = null;
      openSessionIds = [];
      getVisible = () => visible;
      getSessions = () => sessions;
      getFiltered = () => filtered;
      getFilteredTabs = () => filteredTabs;
      getSearchResults = () => searchResults;
      getSelected = () => selected;
      getMode = () => mode;
      getView = () => view;
      getFocusedSession = () => focusedSession;
      getSortBy = () => sortBy;
      getCommandBuffer = () => commandBuffer;
      getCurrentWindowId = () => currentWindowId;
      getActiveSession = () => activeSession;
      getSelectSessionFor = () => selectSessionFor;
      getMovingTab = () => movingTab;
      getOpenSessionIds = () => openSessionIds;
      setVisible = (v) => {
        visible = v;
      };
      setSessions = (s) => {
        sessions = s;
      };
      setFiltered = (f) => {
        filtered = f;
      };
      setFilteredTabs = (t) => {
        filteredTabs = t;
      };
      setSearchResults = (r) => {
        searchResults = r;
      };
      setSelected = (n) => {
        selected = n;
      };
      setMode = (m) => {
        mode = m;
      };
      setView = (v) => {
        view = v;
      };
      setFocusedSession = (s) => {
        focusedSession = s;
      };
      setSortBy = (s) => {
        sortBy = s;
      };
      setCommandBuffer = (s) => {
        commandBuffer = s;
      };
      setCurrentWindowId = (id) => {
        currentWindowId = id;
      };
      setActiveSession = (s) => {
        activeSession = s;
      };
      setSelectSessionFor = (v) => {
        selectSessionFor = v;
      };
      setMovingTab = (v) => {
        movingTab = v;
      };
      setOpenSessionIds = (ids) => {
        openSessionIds = ids;
      };
    }
  });

  // src/content/ui/shadow-root.ts
  var shadow_root_exports = {};
  __export(shadow_root_exports, {
    createShadowRoot: () => createShadowRoot,
    destroyShadowRoot: () => destroyShadowRoot,
    getOverlayEl: () => getOverlayEl,
    getShadowRoot: () => getShadowRoot,
    setOverlayEl: () => setOverlayEl
  });
  function createShadowRoot() {
    const host = document.createElement("div");
    host.id = "tab-sessionizer-host";
    document.body.appendChild(host);
    shadowRoot = host.attachShadow({ mode: "closed" });
    return shadowRoot;
  }
  function getShadowRoot() {
    return shadowRoot;
  }
  function getOverlayEl() {
    return overlayEl;
  }
  function setOverlayEl(el) {
    overlayEl = el;
  }
  function destroyShadowRoot() {
    const host = document.getElementById("tab-sessionizer-host");
    if (host) host.remove();
    shadowRoot = null;
    overlayEl = null;
  }
  var shadowRoot, overlayEl;
  var init_shadow_root = __esm({
    "src/content/ui/shadow-root.ts"() {
      "use strict";
      shadowRoot = null;
      overlayEl = null;
    }
  });

  // src/shared/messages.ts
  function sendMessage(msg) {
    const hasBrowserNamespace = typeof globalThis.browser !== "undefined";
    if (hasBrowserNamespace) {
      return chrome.runtime.sendMessage(msg).then((response) => {
        if (response === void 0) {
          throw new Error(`No response from background for message type: ${msg.type}`);
        }
        return response;
      });
    }
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(msg, (response) => {
        const err = chrome.runtime.lastError;
        if (err != null) {
          reject(new Error(err.message));
        } else if (response === void 0) {
          reject(new Error(`No response from background for message type: ${msg.type}`));
        } else {
          resolve(response);
        }
      });
    });
  }
  var init_messages = __esm({
    "src/shared/messages.ts"() {
      "use strict";
    }
  });

  // src/content/messaging.ts
  var messaging_exports = {};
  __export(messaging_exports, {
    onPush: () => onPush,
    registerPushListener: () => registerPushListener,
    sendMessage: () => sendMessage
  });
  function onPush(handler) {
    pushHandlers.push(handler);
  }
  function registerPushListener() {
    chrome.runtime.onMessage.addListener((message) => {
      for (const handler of pushHandlers) {
        handler(message);
      }
    });
  }
  var pushHandlers;
  var init_messaging = __esm({
    "src/content/messaging.ts"() {
      "use strict";
      init_messages();
      pushHandlers = [];
    }
  });

  // src/content/ui/styles.ts
  function getStyles() {
    return `
            :host {
                /* theme/Theme.qml \u2014 matte-black palette */
                --bg:              ${palette.bg};
                --bg-alt:          ${palette.bgAlt};
                --fg:              ${palette.fg};
                --fg-muted:        ${palette.fgMuted};
                --fg-dim:          ${palette.fgDim};
                --fg-bright:       ${palette.fgBright};
                --border:          ${palette.border};
                --border-active:   ${palette.borderActive};
                --border-selected: ${palette.borderSelected};
                --warning:         ${palette.warning};
                --critical:        ${palette.critical};
                --bg-critical:     ${palette.bgCritical};
                --overlay:         ${palette.overlay};

                --radius:          7px;
                --radius-sm:       4px;
                --border-width:    1px;

                --pad-xs: 4px;
                --pad-s:  6px;
                --pad-m:  10px;
                --pad-l:  16px;
                --gap-s:  6px;
                --gap-m:  10px;

                --font: "JetBrainsMono Nerd Font", "JetBrains Mono", monospace;
                --font-size: 14px;
                --font-size-small: 11px;
                --dur-fast: 120ms;
                --dur: 220ms;
                --ease: cubic-bezier(0.215, 0.61, 0.355, 1);
            }

            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            .overlay {
                position: fixed;
                inset: 0;
                z-index: 2147483646;
                background: var(--overlay);
                pointer-events: none;
            }

            .container {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                z-index: 2147483647;
                font-family: var(--font);
                font-size: var(--font-size);
                line-height: 1.45;
                color: var(--fg);
                text-align: left;
                -webkit-font-smoothing: antialiased;
            }

            .palette {
                position: relative;
                background: var(--bg);
                border: var(--border-width) solid var(--border-active);
                border-radius: var(--radius);
                width: min(600px, calc(100vw - 32px));
                max-height: min(560px, calc(100vh - 48px));
                display: flex;
                flex-direction: column;
                overflow: hidden;
                animation: palette-in var(--dur-fast) var(--ease);
            }

            /* Keep the palette opaque throughout: if the browser throttles or
               skips the animation, an opacity keyframe would leave the UI
               invisible. Only the 4px slide is animated. */
            @keyframes palette-in {
                from { transform: translateY(4px); }
                to   { transform: translateY(0); }
            }

            /* \u2500\u2500 Header \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: var(--gap-m);
                padding: var(--pad-m) var(--pad-m) var(--pad-s);
                border-bottom: var(--border-width) solid var(--border);
                flex-shrink: 0;
            }

            .header-left {
                display: flex;
                align-items: center;
                gap: var(--gap-s);
                min-width: 0;
            }

            .header-title {
                font-size: var(--font-size-small);
                font-weight: 600;
                color: var(--fg-muted);
                text-transform: uppercase;
                letter-spacing: 1.2px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .active-session-badge {
                display: none;
                font-size: 10px;
                padding: 2px 6px;
                background: transparent;
                color: var(--fg-bright);
                border: var(--border-width) solid var(--border-selected);
                border-radius: var(--radius-sm);
                letter-spacing: 0.4px;
                white-space: nowrap;
                flex-shrink: 0;
            }

            .header-right {
                display: flex;
                align-items: center;
                gap: var(--pad-s);
                flex-shrink: 0;
            }

            .mode-indicator,
            .view-indicator {
                font-size: 10px;
                line-height: 1;
                padding: 4px 7px;
                border: var(--border-width) solid var(--border);
                border-radius: var(--radius-sm);
                font-weight: 600;
                letter-spacing: 1px;
                color: var(--fg-muted);
                background: transparent;
                transition: color var(--dur-fast) var(--ease),
                            background-color var(--dur-fast) var(--ease),
                            border-color var(--dur-fast) var(--ease);
            }

            .view-indicator {
                color: var(--fg-dim);
            }

            .mode-indicator.insert {
                background: var(--fg-bright);
                border-color: var(--fg-bright);
                color: #000000;
            }

            /* \u2500\u2500 Search field \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .search-wrapper {
                position: relative;
                display: flex;
                align-items: center;
                flex-shrink: 0;
                margin: var(--pad-m);
                margin-bottom: var(--pad-s);
                border: var(--border-width) solid var(--border-active);
                border-radius: var(--radius);
                background: transparent;
                transition: border-color var(--dur-fast) var(--ease);
            }

            .search-wrapper:focus-within,
            .search-wrapper:has(input.insert-mode) {
                border-color: var(--border-selected);
            }

            .search-wrapper:has(input.insert-mode) .search-icon {
                color: var(--fg);
            }

            .search-icon {
                position: absolute;
                left: 12px;
                top: 50%;
                transform: translateY(-50%);
                width: 16px;
                text-align: center;
                font-size: 15px;
                line-height: 1;
                color: var(--fg-muted);
                pointer-events: none;
            }

            input {
                flex: 1;
                width: 100%;
                min-width: 0;
                background: transparent;
                border: none;
                padding: 11px 12px;
                font-family: var(--font);
                font-size: var(--font-size);
                line-height: 20px;
                color: var(--fg);
                outline: none;
            }

            .palette > .search-wrapper input,
            .palette > .search-wrapper pre.caret-block {
                padding-left: 36px;
            }

            input::placeholder {
                color: var(--fg-dim);
            }

            input.insert-mode {
                caret-color: transparent;
                color: transparent;
            }

            input.insert-mode::placeholder {
                color: transparent;
            }

            pre.caret-block {
                display: none;
                position: absolute;
                inset: 0;
                padding: 11px 12px;
                font-family: var(--font);
                font-size: var(--font-size);
                line-height: 20px;
                color: var(--fg);
                white-space: pre;
                overflow: hidden;
                pointer-events: none;
                background: transparent;
                margin: 0;
            }

            input.insert-mode ~ pre.caret-block {
                display: block;
            }

            pre.caret-block > span {
                background-color: var(--fg-bright);
                color: #000000;
            }

            /* \u2500\u2500 List \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            ul {
                list-style: none;
                position: relative;
                flex: 1 1 auto;
                min-height: 0;
                max-height: 360px;
                overflow-y: auto;
                overflow-x: hidden;
                padding: var(--pad-s);
                scrollbar-gutter: stable;
            }

            li {
                display: flex;
                align-items: center;
                padding: 8px 10px;
                gap: var(--gap-m);
                cursor: pointer;
                border-radius: var(--radius);
                border: var(--border-width) solid transparent;
                background: transparent;
                transition: background-color var(--dur-fast) var(--ease),
                            border-color var(--dur-fast) var(--ease);
            }

            li:hover {
                background: var(--bg-alt);
            }

            li.active {
                background: var(--bg-alt);
                border-color: var(--border-selected);
            }

            li.empty-message {
                color: var(--fg-dim);
                justify-content: center;
                cursor: default;
                font-size: var(--font-size-small);
                padding: 24px var(--pad-m);
            }

            li.empty-message:hover {
                background: transparent;
                border-color: transparent;
            }

            .session-info,
            .tab-info {
                flex: 1;
                min-width: 0;
            }

            .session-name {
                font-size: var(--font-size);
                font-weight: 500;
                color: var(--fg);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                transition: color var(--dur-fast) var(--ease);
            }

            li.active .session-name {
                color: var(--fg-bright);
            }

            .session-meta {
                display: flex;
                align-items: center;
                gap: var(--gap-s);
                margin-top: 2px;
                font-size: var(--font-size-small);
                color: var(--fg-muted);
                white-space: nowrap;
                overflow: hidden;
            }

            .session-badge {
                display: none;
                font-size: 9px;
                line-height: 1;
                padding: 2px 5px;
                border-radius: 3px;
                border: var(--border-width) solid var(--border);
                font-weight: 600;
                letter-spacing: 0.8px;
                flex-shrink: 0;
            }

            .session-badge.active,
            .session-badge.open {
                display: inline-block;
            }

            .session-badge.active {
                color: var(--fg-bright);
                border-color: var(--border-selected);
            }

            .session-badge.open {
                color: var(--fg-muted);
                border-color: var(--border);
            }

            /* \u2500\u2500 Favicons \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .favicon {
                width: 18px;
                height: 18px;
                border-radius: 4px;
                flex-shrink: 0;
                object-fit: contain;
                border: var(--border-width) solid var(--border);
                background: var(--bg-alt);
            }

            .tab-preview {
                display: flex;
                align-items: center;
                gap: var(--pad-xs);
                flex-shrink: 0;
            }

            .tab-preview img {
                width: 16px;
                height: 16px;
                border-radius: 3px;
                object-fit: contain;
                border: var(--border-width) solid var(--border);
                background: var(--bg-alt);
            }

            .more-tabs {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                margin-left: var(--pad-xs);
            }

            .tab-title {
                font-size: var(--font-size);
                color: var(--fg);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            li.active .tab-title {
                color: var(--fg-bright);
            }

            .tab-url {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                margin-top: 2px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .session-tag {
                font-size: 10px;
                line-height: 1;
                padding: 3px 7px;
                background: transparent;
                color: var(--fg-muted);
                border: var(--border-width) solid var(--border-selected);
                border-radius: var(--radius-sm);
                letter-spacing: 0.4px;
                white-space: nowrap;
                flex-shrink: 0;
                max-width: 140px;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            /* \u2500\u2500 Scrollbar (minimal, inset handle) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            /* 6px track, a 2px pill inset 2px from every edge so it floats
             * off the panel border; no stepper arrows. */
            ul::-webkit-scrollbar,
            .help-body::-webkit-scrollbar {
                width: 6px;
                height: 6px;
            }

            ul::-webkit-scrollbar-track,
            .help-body::-webkit-scrollbar-track {
                background: transparent;
            }

            ul::-webkit-scrollbar-thumb,
            .help-body::-webkit-scrollbar-thumb {
                background-color: var(--border-active);
                background-clip: padding-box;
                border: 2px solid transparent;
                border-radius: 999px;
            }

            /* Native stepper arrows \u2014 quickshell scrollbars have none. */
            ul::-webkit-scrollbar-button,
            .help-body::-webkit-scrollbar-button {
                display: none;
                width: 0;
                height: 0;
            }

            ul::-webkit-scrollbar-corner,
            .help-body::-webkit-scrollbar-corner {
                background: transparent;
            }

            /* \u2500\u2500 Footer \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .footer {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: var(--gap-m);
                padding: var(--pad-s) var(--pad-m);
                border-top: var(--border-width) solid var(--border);
                flex-shrink: 0;
            }

            .footer-hints {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .sort-indicator {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                white-space: nowrap;
                flex-shrink: 0;
            }

            /* \u2500\u2500 Toast \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .toast {
                position: absolute;
                bottom: 52px;
                left: 50%;
                transform: translateX(-50%) translateY(6px);
                max-width: calc(100% - 32px);
                background: var(--bg);
                padding: var(--pad-s) var(--pad-m);
                border-radius: var(--radius);
                display: flex;
                align-items: center;
                gap: var(--gap-s);
                opacity: 0;
                transition: opacity var(--dur) var(--ease),
                            transform var(--dur) var(--ease);
                pointer-events: none;
                border: var(--border-width) solid var(--border-active);
                z-index: 5;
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
                flex-shrink: 0;
                color: var(--fg-muted);
            }

            .toast .icon svg {
                width: 100%;
                height: 100%;
            }

            .toast .message {
                font-size: var(--font-size-small);
                color: var(--fg);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            /* \u2500\u2500 Modals \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .help-modal,
            .confirm-modal,
            .prompt-modal {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: var(--bg);
                border: var(--border-width) solid var(--border-active);
                border-radius: var(--radius);
                display: none;
                z-index: 10;
            }

            .help-modal.show {
                display: flex;
                flex-direction: column;
            }

            .confirm-modal.show,
            .prompt-modal.show {
                display: block;
            }

            .help-modal {
                padding: var(--pad-l);
                width: min(600px, calc(100vw - 32px));
                height: min(560px, calc(100vh - 48px));
                overflow: hidden;
            }

            .help-body {
                position: relative;
                flex: 1 1 auto;
                min-height: 0;
                overflow-y: auto;
                overflow-x: hidden;
                scrollbar-gutter: stable;
                padding-right: 2px;
            }

            .help-modal .search-wrapper {
                margin: 0 0 var(--pad-m);
                flex-shrink: 0;
            }

            .help-modal .search-wrapper input,
            .help-modal .search-wrapper pre.caret-block {
                padding-left: 36px;
            }

            .help-title {
                font-size: var(--font-size-small);
                font-weight: 600;
                color: var(--fg-muted);
                text-transform: uppercase;
                letter-spacing: 1.2px;
                margin-bottom: var(--pad-m);
                text-align: center;
                flex-shrink: 0;
            }

            .help-section {
                margin-bottom: var(--pad-m);
            }

            .help-section:last-child {
                margin-bottom: 0;
            }

            .help-section-title {
                font-size: 10px;
                font-weight: 600;
                color: var(--fg-dim);
                margin-bottom: var(--pad-xs);
                padding-left: var(--pad-s);
                text-transform: uppercase;
                letter-spacing: 1px;
            }

            .help-item {
                display: flex;
                align-items: center;
                gap: var(--gap-m);
                padding: 4px var(--pad-s);
                border: var(--border-width) solid transparent;
                border-radius: var(--radius);
                transition: background-color var(--dur-fast) var(--ease),
                            border-color var(--dur-fast) var(--ease);
            }

            .help-item + .help-item {
                margin-top: 2px;
            }

            .help-item:hover {
                background: var(--bg-alt);
            }

            .help-item.selected {
                background: var(--bg-alt);
                border-color: var(--border-selected);
            }

            .help-item.selected kbd {
                border-color: var(--border-active);
            }

            .help-item.selected span {
                color: var(--fg);
            }

            .help-item kbd {
                background: transparent;
                border: var(--border-width) solid var(--border);
                padding: 2px 6px;
                border-radius: var(--radius-sm);
                font-size: var(--font-size-small);
                font-family: var(--font);
                color: var(--fg-bright);
                min-width: 30px;
                text-align: center;
                flex-shrink: 0;
            }

            .help-item span {
                font-size: 12px;
                color: var(--fg-muted);
            }

            .help-empty {
                min-height: 180px;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 24px var(--pad-m);
                text-align: center;
                font-size: var(--font-size-small);
                color: var(--fg-dim);
            }

            .help-footer {
                padding-top: var(--pad-s);
                margin-top: var(--pad-s);
                border-top: var(--border-width) solid var(--border);
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                text-align: center;
                flex-shrink: 0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            [hidden] {
                display: none !important;
            }

            .confirm-modal,
            .prompt-modal {
                padding: var(--pad-l);
                width: min(400px, calc(100vw - 48px));
            }

            .confirm-message,
            .prompt-message {
                font-size: var(--font-size);
                color: var(--fg);
                text-align: center;
                margin-bottom: var(--pad-l);
            }

            .confirm-actions,
            .prompt-actions {
                text-align: center;
            }

            .confirm-hint,
            .prompt-hint {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
            }

            .prompt-input {
                width: 100%;
                margin-bottom: var(--pad-m);
                border-radius: var(--radius);
                border: var(--border-width) solid var(--border-active) !important;
                padding: 10px 12px;
            }

            .prompt-modal pre.caret-block {
                padding: 11px 13px;
            }

            .prompt-input:focus {
                border-color: var(--border-selected) !important;
            }

            .prompt-modal .search-wrapper {
                margin: 0;
                border: none;
                border-radius: 0;
            }
        `;
  }
  var palette;
  var init_styles = __esm({
    "src/content/ui/styles.ts"() {
      "use strict";
      palette = {
        bg: "#000000",
        bgAlt: "#1e1e1e",
        fg: "#bebebe",
        fgMuted: "#8a8a8d",
        fgDim: "#555555",
        fgBright: "#eaeaea",
        border: "#2a2a2a",
        borderActive: "#3a3a3a",
        borderSelected: "#4a4a4a",
        warning: "#c63d3d",
        critical: "#D35F5F",
        bgCritical: "#631e1e",
        overlay: "rgba(0, 0, 0, 0.6)"
      };
    }
  });

  // src/content/ui/toast.ts
  var toast_exports = {};
  __export(toast_exports, {
    showToast: () => showToast
  });
  function showToast(message, type) {
    const root = getShadowRoot();
    if (!root) return;
    const toast = root.querySelector(".toast");
    if (!toast) return;
    const icon = toast.querySelector(".icon");
    const msg = toast.querySelector(".message");
    if (!icon || !msg) return;
    if (type === "success") {
      icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
      toast.style.borderColor = palette.borderSelected;
      icon.style.color = palette.fgBright;
    } else if (type === "info") {
      icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
      toast.style.borderColor = palette.borderActive;
      icon.style.color = palette.fgMuted;
    } else {
      icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
      toast.style.borderColor = palette.critical;
      icon.style.color = palette.critical;
    }
    msg.textContent = message;
    toast.classList.add("show");
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove("show");
      toastTimeout = null;
    }, 2500);
  }
  var toastTimeout;
  var init_toast = __esm({
    "src/content/ui/toast.ts"() {
      "use strict";
      init_shadow_root();
      init_styles();
      toastTimeout = null;
    }
  });

  // src/content/ui/confirm-modal.ts
  function showConfirm(message, onConfirm, onCancel) {
    const root = getShadowRoot();
    if (!root) return;
    const confirmModal = root.querySelector(".confirm-modal");
    if (!confirmModal) return;
    const msgEl = confirmModal.querySelector(".confirm-message");
    if (msgEl) msgEl.textContent = message;
    confirmCallback = onConfirm;
    confirmModal.classList.add("show");
  }
  function executeConfirm() {
    const root = getShadowRoot();
    if (!root) return;
    const confirmModal = root.querySelector(".confirm-modal");
    if (confirmModal) confirmModal.classList.remove("show");
    if (confirmCallback) {
      confirmCallback();
      confirmCallback = null;
    }
  }
  function cancelConfirm() {
    const root = getShadowRoot();
    if (!root) return;
    const confirmModal = root.querySelector(".confirm-modal");
    if (confirmModal) confirmModal.classList.remove("show");
    confirmCallback = null;
  }
  function isConfirmVisible() {
    const root = getShadowRoot();
    if (!root) return false;
    const confirmModal = root.querySelector(".confirm-modal");
    return confirmModal?.classList.contains("show") ?? false;
  }
  var confirmCallback;
  var init_confirm_modal = __esm({
    "src/content/ui/confirm-modal.ts"() {
      "use strict";
      init_shadow_root();
      confirmCallback = null;
    }
  });

  // src/content/ui/prompt-modal.ts
  var prompt_modal_exports = {};
  __export(prompt_modal_exports, {
    cancelPrompt: () => cancelPrompt,
    executePrompt: () => executePrompt,
    hidePrompt: () => hidePrompt,
    isPromptVisible: () => isPromptVisible,
    resetPromptState: () => resetPromptState,
    showPrompt: () => showPrompt
  });
  function syncCaretBlock(inputEl) {
    const pre = inputEl.closest(".search-wrapper")?.querySelector("pre.caret-block");
    if (!pre) return;
    const pos = inputEl.selectionStart ?? inputEl.value.length;
    const before = inputEl.value.slice(0, pos);
    const cursorChar = inputEl.value[pos] ?? "\xA0";
    const after = inputEl.value.slice(pos + 1);
    const span = document.createElement("span");
    span.textContent = cursorChar;
    pre.replaceChildren(document.createTextNode(before), span, document.createTextNode(after));
  }
  function activatePromptCaret(inputEl) {
    inputEl.classList.add("insert-mode");
    syncCaretBlock(inputEl);
    const handler = () => syncCaretBlock(inputEl);
    inputEl.addEventListener("input", handler);
    inputEl.addEventListener("keyup", handler);
    inputEl.addEventListener("mouseup", handler);
    inputEl.addEventListener("click", handler);
    caretSyncCleanup = () => {
      inputEl.removeEventListener("input", handler);
      inputEl.removeEventListener("keyup", handler);
      inputEl.removeEventListener("mouseup", handler);
      inputEl.removeEventListener("click", handler);
      inputEl.classList.remove("insert-mode");
    };
  }
  function deactivatePromptCaret() {
    caretSyncCleanup?.();
    caretSyncCleanup = null;
  }
  function showPrompt(message, defaultValue, onSubmit, onCancel) {
    const root = getShadowRoot();
    if (!root) return;
    const promptModal = root.querySelector(".prompt-modal");
    if (!promptModal) return;
    const msgEl = promptModal.querySelector(".prompt-message");
    const inputEl = promptModal.querySelector(".prompt-input");
    if (msgEl) msgEl.textContent = message;
    if (inputEl) {
      inputEl.value = defaultValue;
      activatePromptCaret(inputEl);
    }
    promptCallback = onSubmit;
    promptModal.classList.add("show");
  }
  function executePrompt() {
    const root = getShadowRoot();
    if (!root) return;
    const promptModal = root.querySelector(".prompt-modal");
    const inputEl = promptModal?.querySelector(".prompt-input");
    const value = inputEl?.value ?? "";
    if (promptModal) promptModal.classList.remove("show");
    deactivatePromptCaret();
    if (promptCallback) {
      const cb = promptCallback;
      promptCallback = null;
      cb(value);
    }
  }
  function cancelPrompt() {
    const root = getShadowRoot();
    if (!root) return;
    const promptModal = root.querySelector(".prompt-modal");
    if (promptModal) promptModal.classList.remove("show");
    deactivatePromptCaret();
    promptCallback = null;
  }
  function hidePrompt() {
    cancelPrompt();
  }
  function isPromptVisible() {
    const root = getShadowRoot();
    if (!root) return false;
    const promptModal = root.querySelector(".prompt-modal");
    return promptModal?.classList.contains("show") ?? false;
  }
  function resetPromptState() {
    promptCallback = null;
  }
  var promptCallback, caretSyncCleanup;
  var init_prompt_modal = __esm({
    "src/content/ui/prompt-modal.ts"() {
      "use strict";
      init_shadow_root();
      promptCallback = null;
      caretSyncCleanup = null;
    }
  });

  // src/content/data.ts
  var data_exports = {};
  __export(data_exports, {
    filterSessions: () => filterSessions,
    searchAllTabs: () => searchAllTabs,
    sortSessions: () => sortSessions
  });
  function sortSessions(sessions2, mode2) {
    const copy = [...sessions2];
    if (mode2 === "recent") {
      copy.sort((a, b) => b.lastUsed - a.lastUsed);
    } else {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    }
    return copy;
  }
  function filterSessions(sessions2, query) {
    if (query === "") return [...sessions2];
    const q = query.toLowerCase();
    return sessions2.filter((s) => s.name.toLowerCase().includes(q));
  }
  function searchAllTabs(query, sessions2) {
    if (query === "") return [];
    const q = query.toLowerCase();
    const results = [];
    for (const session of sessions2) {
      for (const tab of session.tabs) {
        if (tab.title.toLowerCase().includes(q) || tab.url.toLowerCase().includes(q)) {
          results.push({
            ...tab,
            sessionId: session.id,
            sessionName: session.name
          });
        }
      }
    }
    return results;
  }
  var init_data = __esm({
    "src/content/data.ts"() {
      "use strict";
    }
  });

  // src/shared/tab-display.ts
  function browserFaviconUrl(pageUrl) {
    try {
      const parsed = new URL(pageUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      if (typeof chrome === "undefined" || typeof chrome.runtime?.getURL !== "function") return "";
      if (typeof chrome.runtime.getManifest === "function") {
        const permissions = chrome.runtime.getManifest()?.permissions;
        if (permissions !== void 0 && !permissions.includes("favicon")) return "";
      }
      const url = new URL(chrome.runtime.getURL("/_favicon/"));
      url.searchParams.set("pageUrl", parsed.href);
      url.searchParams.set("size", "32");
      return url.toString();
    } catch {
      return "";
    }
  }
  function siteFaviconUrl(pageUrl) {
    try {
      const parsed = new URL(pageUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      return `${parsed.origin}/favicon.ico`;
    } catch {
      return "";
    }
  }
  function safeDecode(value) {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  function displayTitleFromUrl(pageUrl) {
    try {
      const parsed = new URL(pageUrl);
      if (parsed.protocol === "file:") {
        const filename = parsed.pathname.split("/").filter(Boolean).pop();
        return filename !== void 0 ? safeDecode(filename) : pageUrl;
      }
      const host = parsed.hostname.replace(/^www\./, "");
      const path = safeDecode(parsed.pathname).replace(/\/+$/, "");
      return path === "" ? host : `${host}${path}`;
    } catch {
      return pageUrl;
    }
  }
  var init_tab_display = __esm({
    "src/shared/tab-display.ts"() {
      "use strict";
    }
  });

  // src/content/ui/list.ts
  function reconcile(ul, view2, specs) {
    let state = listStates.get(ul);
    if (!state || state.view !== view2) {
      ul.textContent = "";
      state = { view: view2, nodes: /* @__PURE__ */ new Map() };
      listStates.set(ul, state);
    }
    const next = /* @__PURE__ */ new Map();
    let cursor = ul.firstElementChild;
    for (const spec of specs) {
      let li = state.nodes.get(spec.key);
      if (!li) {
        li = spec.create();
      }
      spec.update(li);
      next.set(spec.key, li);
      if (cursor === li) {
        cursor = cursor.nextElementSibling;
      } else {
        ul.insertBefore(li, cursor);
      }
    }
    while (cursor) {
      const nextCursor = cursor.nextElementSibling;
      cursor.remove();
      cursor = nextCursor;
    }
    state.nodes = next;
  }
  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function setText(node, text) {
    if (node && node.textContent !== text) node.textContent = text;
  }
  function hostnameOf(url) {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  }
  function createFavicon(className) {
    const img = document.createElement("img");
    img.className = className;
    img.alt = "";
    img.draggable = false;
    return img;
  }
  function faviconCandidates(url, pageUrl) {
    const candidates = [url ?? ""];
    if (pageUrl !== void 0) {
      candidates.push(browserFaviconUrl(pageUrl), siteFaviconUrl(pageUrl));
    }
    return [...new Set(candidates.filter((candidate) => candidate !== ""))];
  }
  function setFavicon(img, url, pageUrl) {
    const candidates = faviconCandidates(url, pageUrl);
    const src = candidates[0];
    if (src === void 0) {
      img.removeAttribute("src");
      return;
    }
    if (img.dataset.failed === src) return;
    const current = img.getAttribute("src");
    if (current !== null && candidates.includes(current)) return;
    let attempt = 0;
    img.onerror = () => {
      attempt += 1;
      const next = candidates[attempt];
      if (next !== void 0) {
        img.src = next;
        return;
      }
      img.dataset.failed = src;
      img.removeAttribute("src");
    };
    img.src = src;
  }
  function syncPreview(preview, tabs) {
    const shown = tabs.slice(0, 3);
    const images = Array.from(preview.querySelectorAll("img"));
    shown.forEach((tab, i) => {
      let img = images[i];
      if (!img) {
        img = createFavicon("");
        const moreEl = preview.querySelector(".more-tabs");
        preview.insertBefore(img, moreEl);
      }
      setFavicon(img, tab.favIconUrl, tab.url);
    });
    for (let i = shown.length; i < images.length; i++) {
      images[i]?.remove();
    }
    const overflow = tabs.length > 3 ? `+${tabs.length - 3}` : "";
    let more = preview.querySelector(".more-tabs");
    if (!overflow) {
      more?.remove();
    } else {
      if (!more) {
        more = createEl("span", "more-tabs");
        preview.appendChild(more);
      }
      setText(more, overflow);
    }
  }
  function scrollActiveIntoView(ul) {
    const active = ul.querySelector("li.active");
    if (!active) return;
    const edge = 4;
    const itemTop = active.offsetTop;
    const itemBottom = itemTop + active.offsetHeight;
    const viewTop = ul.scrollTop;
    const viewBottom = viewTop + ul.clientHeight;
    const maxScroll = Math.max(0, ul.scrollHeight - ul.clientHeight);
    if (itemTop < viewTop + edge) {
      ul.scrollTop = Math.max(0, Math.min(itemTop - edge, maxScroll));
    } else if (itemBottom > viewBottom - edge) {
      ul.scrollTop = Math.min(itemBottom - ul.clientHeight + edge, maxScroll);
    }
  }
  function buildSessionListItems(ul, sessions2, selectedIndex, activeSessionId, openSessionIds2, onSelect) {
    if (sessions2.length === 0) {
      reconcile(ul, "sessions", [
        {
          key: "@empty",
          create: () => createEl("li", "empty-message", "No sessions saved. Press Alt+N to create one."),
          update: () => {
          }
        }
      ]);
      return;
    }
    const specs = sessions2.map((item, i) => ({
      key: `s:${item.id}`,
      create: () => {
        const li = createEl("li");
        const info = createEl("div", "session-info");
        info.appendChild(createEl("div", "session-name"));
        const meta = createEl("div", "session-meta");
        meta.appendChild(createEl("span", "session-meta-count"));
        meta.appendChild(createEl("span", "session-badge"));
        info.appendChild(meta);
        li.appendChild(info);
        li.appendChild(createEl("div", "tab-preview"));
        return li;
      },
      update: (li) => {
        li.className = i === selectedIndex ? "active" : "";
        li.onclick = () => onSelect(i);
        setText(li.querySelector(".session-name"), item.name);
        setText(
          li.querySelector(".session-meta-count"),
          `${item.tabs.length} tab${item.tabs.length === 1 ? "" : "s"}`
        );
        const badge = li.querySelector(".session-badge");
        if (badge) {
          if (activeSessionId && activeSessionId === item.id) {
            badge.className = "session-badge active";
            setText(badge, "ACTIVE");
          } else if (openSessionIds2.includes(item.id)) {
            badge.className = "session-badge open";
            setText(badge, "OPEN");
          } else {
            badge.className = "session-badge";
            setText(badge, "");
          }
        }
        const preview = li.querySelector(".tab-preview");
        if (preview) syncPreview(preview, item.tabs);
      }
    }));
    reconcile(ul, "sessions", specs);
    scrollActiveIntoView(ul);
  }
  function buildTabListItems(ul, tabs, selectedIndex, view2, onSelect) {
    if (tabs.length === 0) {
      reconcile(ul, `tabs:${view2}`, [
        {
          key: "@empty",
          create: () => createEl("li", "empty-message", "No tabs in this session"),
          update: () => {
          }
        }
      ]);
      return;
    }
    const specs = tabs.map((item, i) => ({
      key: `t:${i}:${item.url}`,
      create: () => {
        const li = createEl("li");
        li.appendChild(createFavicon("favicon"));
        const info = createEl("div", "tab-info");
        info.appendChild(createEl("div", "tab-title"));
        info.appendChild(createEl("div", "tab-url"));
        li.appendChild(info);
        return li;
      },
      update: (li) => {
        li.className = i === selectedIndex ? "active" : "";
        li.onclick = () => onSelect(i);
        const img = li.querySelector(".favicon");
        if (img) setFavicon(img, item.favIconUrl, item.url);
        const title = item.title.trim();
        setText(li.querySelector(".tab-title"), title !== "" ? item.title : displayTitleFromUrl(item.url));
        setText(li.querySelector(".tab-url"), hostnameOf(item.url));
      }
    }));
    reconcile(ul, `tabs:${view2}`, specs);
    scrollActiveIntoView(ul);
  }
  function buildSearchResultItems(ul, results, selectedIndex, onSelect) {
    if (results.length === 0) {
      reconcile(ul, "search", [
        {
          key: "@empty",
          create: () => createEl("li", "empty-message", "No tabs found"),
          update: () => {
          }
        }
      ]);
      return;
    }
    const specs = results.map((item, i) => ({
      key: `r:${i}:${item.sessionId}:${item.url}`,
      create: () => {
        const li = createEl("li");
        li.appendChild(createFavicon("favicon"));
        const info = createEl("div", "tab-info");
        info.appendChild(createEl("div", "tab-title"));
        info.appendChild(createEl("div", "tab-url"));
        li.appendChild(info);
        li.appendChild(createEl("span", "session-tag"));
        return li;
      },
      update: (li) => {
        li.className = i === selectedIndex ? "active" : "";
        li.onclick = () => onSelect(i);
        const img = li.querySelector(".favicon");
        if (img) setFavicon(img, item.favIconUrl, item.url);
        const title = item.title.trim();
        setText(li.querySelector(".tab-title"), title !== "" ? item.title : displayTitleFromUrl(item.url));
        setText(li.querySelector(".tab-url"), hostnameOf(item.url));
        setText(li.querySelector(".session-tag"), item.sessionName ?? "");
      }
    }));
    reconcile(ul, "search", specs);
    scrollActiveIntoView(ul);
  }
  var listStates;
  var init_list = __esm({
    "src/content/ui/list.ts"() {
      "use strict";
      init_tab_display();
      listStates = /* @__PURE__ */ new WeakMap();
    }
  });

  // src/content/ui/indicators.ts
  function updateModeBadge(mode2) {
    const root = getShadowRoot();
    if (!root) return;
    const modeIndicator = root.querySelector(".mode-indicator");
    if (modeIndicator) {
      modeIndicator.textContent = mode2.toUpperCase();
      modeIndicator.classList.toggle("insert", mode2 === "insert");
    }
  }
  function updateViewBadge(view2) {
    const root = getShadowRoot();
    if (!root) return;
    const viewIndicator = root.querySelector(".view-indicator");
    if (viewIndicator) {
      viewIndicator.textContent = view2.toUpperCase();
    }
  }
  function updateSortBadge(sortBy2) {
    const root = getShadowRoot();
    if (!root) return;
    const sortIndicator = root.querySelector(".sort-indicator");
    if (sortIndicator) {
      sortIndicator.textContent = sortBy2 === "recent" ? "Sorted by: Recent" : "Sorted by: A-Z";
    }
  }
  function updateFooterHints(view2) {
    const root = getShadowRoot();
    if (!root) return;
    const hints = root.querySelector(".footer-hints");
    if (hints) {
      hints.textContent = VIEW_HINTS[view2];
    }
  }
  function updateHeaderTitle(title) {
    const root = getShadowRoot();
    if (!root) return;
    const headerTitle = root.querySelector(".header-title");
    if (headerTitle) {
      headerTitle.textContent = title;
    }
  }
  function updateActiveSessionBadge(sessionName) {
    const root = getShadowRoot();
    if (!root) return;
    const badge = root.querySelector(".active-session-badge");
    if (badge) {
      if (sessionName) {
        badge.textContent = `Active: ${sessionName}`;
        badge.style.display = "inline-block";
      } else {
        badge.style.display = "none";
      }
    }
  }
  var VIEW_HINTS;
  var init_indicators = __esm({
    "src/content/ui/indicators.ts"() {
      "use strict";
      init_shadow_root();
      VIEW_HINTS = {
        sessions: "j/k move \xB7 Enter open \xB7 l tabs \xB7 s sort \xB7 q quit \xB7 ? help",
        tabs: "j/k move \xB7 Enter open \xB7 h back \xB7 q quit \xB7 ? help",
        search: "j/k move \xB7 Enter open \xB7 h back \xB7 q quit \xB7 ? help"
      };
    }
  });

  // src/content/render.ts
  var render_exports = {};
  __export(render_exports, {
    render: () => render
  });
  function render() {
    const root = getShadowRoot();
    if (!root) return;
    const ul = root.querySelector("ul");
    if (!ul) return;
    const view2 = getView();
    const selected2 = getSelected();
    const activeSession2 = getActiveSession();
    const activeSessionId = activeSession2?.id ?? null;
    const openSessionIds2 = getOpenSessionIds();
    if (view2 === "sessions") {
      const filtered2 = getFiltered();
      buildSessionListItems(ul, filtered2, selected2, activeSessionId, openSessionIds2, (i) => {
        setSelected(i);
        render();
      });
      updateHeaderTitle("Sessions");
    } else if (view2 === "tabs") {
      const focusedSession2 = getFocusedSession();
      const tabs = getFilteredTabs() ?? focusedSession2?.tabs ?? [];
      buildTabListItems(ul, tabs, selected2, "tabs", (i) => {
        setSelected(i);
        render();
      });
      updateHeaderTitle(focusedSession2?.name ?? "Tabs");
    } else if (view2 === "search") {
      const results = getSearchResults();
      buildSearchResultItems(ul, results, selected2, (i) => {
        setSelected(i);
        render();
      });
      updateHeaderTitle("Search All Tabs");
    }
    updateViewBadge(view2);
    updateFooterHints(view2);
    updateActiveSessionBadge(activeSession2?.name ?? null);
    updateSortBadge(getSortBy());
  }
  var init_render = __esm({
    "src/content/render.ts"() {
      "use strict";
      init_state();
      init_shadow_root();
      init_list();
      init_indicators();
    }
  });

  // src/content/hidden-input.ts
  var hidden_input_exports = {};
  __export(hidden_input_exports, {
    createHiddenInput: () => createHiddenInput,
    focusHiddenInput: () => focusHiddenInput,
    removeHiddenInput: () => removeHiddenInput
  });
  function createHiddenInput() {
    if (hiddenInput) return;
    hiddenInput = document.createElement("input");
    hiddenInput.type = "text";
    hiddenInput.setAttribute("aria-hidden", "true");
    hiddenInput.tabIndex = -1;
    hiddenInput.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none";
    document.body.appendChild(hiddenInput);
    hiddenInput.focus();
  }
  function focusHiddenInput() {
    hiddenInput?.focus();
  }
  function removeHiddenInput() {
    hiddenInput?.remove();
    hiddenInput = null;
  }
  var hiddenInput;
  var init_hidden_input = __esm({
    "src/content/hidden-input.ts"() {
      "use strict";
      hiddenInput = null;
    }
  });

  // src/content/actions/tab-actions.ts
  function getSelectedTab() {
    const view2 = getView();
    const idx = getSelected();
    if (view2 === "tabs") {
      const ft = getFilteredTabs();
      return ft !== null ? ft[idx] : getFocusedSession()?.tabs[idx];
    } else if (view2 === "search") {
      return getSearchResults()[idx];
    }
    return void 0;
  }
  function getSessionForSelectedTab() {
    const view2 = getView();
    if (view2 === "tabs") {
      return getFocusedSession() ?? void 0;
    } else if (view2 === "search") {
      const result = getSearchResults()[getSelected()];
      if (!result) return void 0;
      return getSessions().find((s) => s.id === result.sessionId);
    }
    return void 0;
  }
  async function openTabInCurrentWindow(tab) {
    const t = tab ?? getSelectedTab();
    if (!t) return;
    const windowId = getCurrentWindowId();
    if (windowId === null) return;
    await sendMessage({ type: "OPEN_TAB", url: t.url, windowId });
    destroy();
  }
  async function openTabInNewWindow(tab) {
    const t = tab ?? getSelectedTab();
    if (!t) return;
    await sendMessage({ type: "OPEN_TAB_NEW_WINDOW", url: t.url });
    destroy();
  }
  async function confirmDeleteTab(tab, session) {
    const t = tab ?? getSelectedTab();
    const ownerSession = session ?? getSessionForSelectedTab();
    if (!t || !ownerSession) return;
    const view2 = getView();
    const title = t.title.trim();
    showConfirm(`Remove "${title !== "" ? t.title : displayTitleFromUrl(t.url)}" from session?`, async () => {
      await sendMessage({
        type: "REMOVE_TAB_FROM_SESSION",
        sessionId: ownerSession.id,
        tabUrl: t.url
      });
      showToast("Tab removed", "success");
      if (view2 === "search") {
        const updatedSessions = await sendMessage({ type: "GET_SESSIONS" });
        const { sortSessions: sortSessions3 } = await Promise.resolve().then(() => (init_data(), data_exports));
        const sorted = sortSessions3(updatedSessions, getSortBy());
        setSessions(sorted);
        setFiltered(sorted);
        const updatedResults = getSearchResults().filter(
          (r) => !(r.url === t.url && r.sessionId === ownerSession.id)
        );
        setSearchResults(updatedResults);
        if (updatedResults.length === 0) {
          const { exitSearchView: exitSearchView2 } = await Promise.resolve().then(() => (init_navigation(), navigation_exports));
          exitSearchView2();
        } else {
          if (getSelected() >= updatedResults.length) {
            setSelected(Math.max(0, updatedResults.length - 1));
          }
          render();
        }
      } else {
        const updatedSessions = await sendMessage({ type: "GET_SESSIONS" });
        const { sortSessions: sortSessions3 } = await Promise.resolve().then(() => (init_data(), data_exports));
        const sorted = sortSessions3(updatedSessions, getSortBy());
        setSessions(sorted);
        setFiltered(sorted);
        const updatedSession = sorted.find((s) => s.id === ownerSession.id) ?? null;
        setFocusedSession(updatedSession);
        if (!updatedSession || updatedSession.tabs.length === 0) {
          const { exitTabsView: exitTabsView2 } = await Promise.resolve().then(() => (init_navigation(), navigation_exports));
          exitTabsView2();
        } else {
          if (getSelected() >= updatedSession.tabs.length) {
            setSelected(Math.max(0, updatedSession.tabs.length - 1));
          }
          render();
        }
      }
    });
  }
  async function moveTab() {
    const view2 = getView();
    const maybeTab = getSelectedTab();
    const maybeOwner = getSessionForSelectedTab();
    if (!maybeTab || !maybeOwner) return;
    const tab = maybeTab;
    const ownerSession = maybeOwner;
    const allSessions = getSessions();
    const otherSessions = allSessions.filter((s) => s.id !== ownerSession.id);
    if (otherSessions.length === 0) {
      let promptMoveToNew2 = function(promptMessage, defaultValue) {
        showPrompt(promptMessage, defaultValue, async (name) => {
          if (!name || !name.trim()) {
            showToast("Session name cannot be empty", "error");
            return;
          }
          const trimmed = name.trim();
          const isDuplicate = getSessions().some(
            (s) => s.name.toLowerCase() === trimmed.toLowerCase()
          );
          if (isDuplicate) {
            promptMoveToNew2(`"${trimmed}" is already in use. Choose a different name:`, trimmed);
            return;
          }
          const windowId = getCurrentWindowId();
          const createResult = await sendMessage({
            type: "CREATE_SESSION",
            name: trimmed,
            tabs: [tab],
            ...windowId !== null ? { windowId } : {}
          });
          if (createResult.success) {
            await sendMessage({
              type: "REMOVE_TAB_FROM_SESSION",
              sessionId: ownerSession.id,
              tabUrl: tab.url
            });
            showToast(`Moved to new session "${trimmed}"`, "success");
          } else {
            showToast("Failed to create session", "error");
          }
          destroy();
        });
      };
      var promptMoveToNew = promptMoveToNew2;
      promptMoveToNew2("No other sessions. Enter name for new session:", "");
      return;
    }
    void view2;
    setMovingTab({ tab, fromSessionId: ownerSession.id });
    setView("sessions");
    setFiltered(otherSessions);
    setSelected(0);
    render();
  }
  async function handleEnter() {
    const view2 = getView();
    if (view2 === "sessions") {
      const movingTab2 = getMovingTab();
      if (movingTab2 !== null) {
        const filtered2 = getFiltered();
        const targetSession = filtered2[getSelected()];
        if (!targetSession) return;
        const windowId = getCurrentWindowId() ?? 0;
        const result = await sendMessage({
          type: "MOVE_TAB_TO_SESSION",
          tab: movingTab2.tab,
          fromSessionId: movingTab2.fromSessionId,
          toSessionId: targetSession.id,
          windowId
        });
        showToast(
          result.success ? `Moved to "${targetSession.name}"` : result.error ?? "Failed to move tab",
          result.success ? "success" : "error"
        );
        destroy();
        return;
      }
      const selectSessionFor2 = getSelectSessionFor();
      if (selectSessionFor2 === "addAllTabs" || selectSessionFor2 === "addCurrentTab") {
        const filtered2 = getFiltered();
        const s = filtered2[getSelected()];
        if (!s) return;
        const windowId = getCurrentWindowId();
        if (selectSessionFor2 === "addAllTabs" && windowId !== null) {
          const tabs = await sendMessage({ type: "GET_ALL_WINDOW_TABS", windowId, excludeGrouped: true });
          const result = await sendMessage({ type: "ADD_TABS_TO_SESSION", sessionId: s.id, tabs });
          showToast(
            result.success ? `Added ${result.addedCount ?? 0} tab(s) to "${s.name}"` : result.error ?? "Failed to add tabs",
            result.success ? "success" : "error"
          );
        } else if (selectSessionFor2 === "addCurrentTab") {
          const tab = await sendMessage({ type: "GET_CURRENT_TAB" });
          if (tab) {
            const result = await sendMessage({ type: "ADD_TAB_TO_SESSION", sessionId: s.id, tab });
            showToast(
              result.success ? `Added tab to "${s.name}"` : result.error ?? "Failed",
              result.success ? "success" : "error"
            );
          }
        }
        destroy();
        return;
      }
      const { openSession: openSession3 } = await Promise.resolve().then(() => (init_session_actions(), session_actions_exports));
      await openSession3();
    } else if (view2 === "tabs") {
      const t = getSelectedTab();
      const session = getFocusedSession();
      if (!t || !session) return;
      const windowId = getCurrentWindowId();
      if (windowId === null) return;
      await sendMessage({
        type: "OPEN_SEARCH_RESULT_TAB",
        url: t.url,
        sessionId: session.id,
        windowId
      });
      destroy();
    } else if (view2 === "search") {
      const results = getSearchResults();
      const result = results[getSelected()];
      if (!result) return;
      const windowId = getCurrentWindowId();
      if (windowId === null) return;
      await sendMessage({
        type: "OPEN_SEARCH_RESULT_TAB",
        url: result.url,
        sessionId: result.sessionId,
        windowId
      });
      destroy();
    }
  }
  async function openSessionFromSearchResult() {
    const results = getSearchResults();
    const result = results[getSelected()];
    if (!result) return;
    const sessions2 = getSessions();
    const session = sessions2.find((s) => s.id === result.sessionId);
    if (!session) return;
    const urls = session.tabs.map((t) => t.url);
    await sendMessage({ type: "OPEN_TABS_NEW_WINDOW", urls, sessionId: session.id });
    destroy();
  }
  var init_tab_actions = __esm({
    "src/content/actions/tab-actions.ts"() {
      "use strict";
      init_messaging();
      init_state();
      init_toast();
      init_confirm_modal();
      init_prompt_modal();
      init_tab_display();
      init_render();
      init_navigation();
    }
  });

  // src/content/ui/help-modal.ts
  function visibleItems(root) {
    return Array.from(root.querySelectorAll(".help-item")).filter(
      (item) => !item.hidden
    );
  }
  function scrollSelectionIntoView(root, item) {
    const body = root.querySelector(".help-body");
    if (!body) return;
    const edge = 4;
    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    const viewTop = body.scrollTop;
    const viewBottom = viewTop + body.clientHeight;
    const maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
    if (itemTop < viewTop + edge) {
      body.scrollTop = Math.max(0, Math.min(itemTop - edge, maxScroll));
    } else if (itemBottom > viewBottom - edge) {
      body.scrollTop = Math.min(itemBottom - body.clientHeight + edge, maxScroll);
    }
  }
  function paintSelection() {
    const root = getShadowRoot();
    if (!root) return;
    const items = visibleItems(root);
    if (items.length === 0) {
      helpSelected = 0;
      return;
    }
    helpSelected = Math.max(0, Math.min(items.length - 1, helpSelected));
    items.forEach((item, i) => item.classList.toggle("selected", i === helpSelected));
    const current = items[helpSelected];
    if (current) scrollSelectionIntoView(root, current);
  }
  function applyFilter() {
    const root = getShadowRoot();
    if (!root) return;
    const input = root.querySelector(".help-search");
    const query = (input?.value ?? "").trim().toLowerCase();
    root.querySelectorAll(".help-item").forEach((item) => {
      const text = (item.textContent ?? "").toLowerCase();
      item.hidden = query !== "" && !text.includes(query);
    });
    root.querySelectorAll(".help-section").forEach((section) => {
      const hasVisibleItem = Array.from(
        section.querySelectorAll(".help-item")
      ).some((item) => !item.hidden);
      section.hidden = !hasVisibleItem;
    });
    const anyVisible = Array.from(
      root.querySelectorAll(".help-item")
    ).some((item) => !item.hidden);
    const empty = root.querySelector(".help-empty");
    if (empty) empty.hidden = anyVisible;
    helpSelected = 0;
    paintSelection();
  }
  function updateCaretBlock() {
    const root = getShadowRoot();
    if (!root) return;
    const input = root.querySelector(".help-search");
    const pre = root.querySelector(".help-modal pre.caret-block");
    if (!input || !pre) return;
    const span = document.createElement("span");
    span.textContent = "\xA0";
    pre.replaceChildren(document.createTextNode(input.value), span);
  }
  function activateHelpInsert() {
    const root = getShadowRoot();
    if (!root) return;
    const input = root.querySelector(".help-search");
    if (!input) return;
    input.classList.add("insert-mode");
    setMode("insert");
    updateModeBadge("insert");
    updateCaretBlock();
  }
  function exitHelpInsert() {
    const root = getShadowRoot();
    root?.querySelector(".help-search")?.classList.remove("insert-mode");
    setMode("normal");
    updateModeBadge("normal");
  }
  function handleHelpNormalKey(key) {
    const keyLower = key.toLowerCase();
    if (keyLower === "escape" || key === "?") {
      hideHelp();
      return;
    }
    switch (keyLower) {
      case "i":
        activateHelpInsert();
        break;
      case "j":
      case "arrowdown":
        moveHelpSelection(1);
        break;
      case "k":
      case "arrowup":
        moveHelpSelection(-1);
        break;
    }
  }
  function handleHelpInsertKey(key) {
    if (key === "Escape") {
      exitHelpInsert();
      return;
    }
    if (key === "Enter") {
      exitHelpInsert();
      return;
    }
    if (key === "ArrowDown") {
      moveHelpSelection(1);
      return;
    }
    if (key === "ArrowUp") {
      moveHelpSelection(-1);
      return;
    }
    const root = getShadowRoot();
    const input = root?.querySelector(".help-search");
    if (!input) return;
    if (key === "Backspace") {
      input.value = input.value.slice(0, -1);
    } else if (key === "Delete") {
      input.value = "";
    } else if (key.length === 1) {
      input.value += key;
    } else {
      return;
    }
    updateCaretBlock();
    applyFilter();
  }
  function moveHelpSelection(delta) {
    const root = getShadowRoot();
    if (!root) return;
    const items = visibleItems(root);
    if (items.length === 0) return;
    helpSelected = Math.max(0, Math.min(items.length - 1, helpSelected + delta));
    paintSelection();
  }
  function showHelp() {
    helpVisible = true;
    helpSelected = 0;
    const root = getShadowRoot();
    if (!root) return;
    const helpModal = root.querySelector(".help-modal");
    if (!helpModal) return;
    const input = root.querySelector(".help-search");
    if (input) {
      input.value = "";
      input.classList.remove("insert-mode");
    }
    applyFilter();
    helpModal.classList.add("show");
  }
  function hideHelp() {
    helpVisible = false;
    const root = getShadowRoot();
    if (root) {
      root.querySelector(".help-modal")?.classList.remove("show");
      const input = root.querySelector(".help-search");
      if (input) {
        input.value = "";
        input.classList.remove("insert-mode");
      }
      applyFilter();
    }
    setMode("normal");
    updateModeBadge("normal");
  }
  function toggleHelp() {
    if (helpVisible) {
      hideHelp();
    } else {
      showHelp();
    }
  }
  function isHelpVisible() {
    return helpVisible;
  }
  function resetHelpState() {
    helpVisible = false;
    helpSelected = 0;
  }
  var helpVisible, helpSelected;
  var init_help_modal = __esm({
    "src/content/ui/help-modal.ts"() {
      "use strict";
      init_shadow_root();
      init_state();
      init_indicators();
      helpVisible = false;
      helpSelected = 0;
    }
  });

  // src/content/keyboard/insert-mode.ts
  function activateInsertMode() {
    const root = getShadowRoot();
    const input = root?.querySelector(".search-input");
    if (input) input.classList.add("insert-mode");
    updateCaretBlock2("");
  }
  function deactivateInsertMode() {
    const root = getShadowRoot();
    const input = root?.querySelector(".search-input");
    if (input) input.classList.remove("insert-mode");
  }
  function updateCaretBlock2(text) {
    const root = getShadowRoot();
    const pre = root?.querySelector(".palette pre.caret-block");
    if (!pre) return;
    const textNode = document.createTextNode(text);
    const span = document.createElement("span");
    span.textContent = text.length > 0 ? "\xA0" : "\xA0";
    pre.replaceChildren(textNode, span);
  }
  function handleInsertKey(key) {
    if (isHelpVisible()) {
      handleHelpInsertKey(key);
      return;
    }
    if (key === "Escape") {
      setMode("normal");
      updateModeBadge("normal");
      deactivateInsertMode();
      focusHiddenInput();
      return;
    }
    if (key === "Enter") {
      void handleEnter();
      return;
    }
    if (key === "ArrowDown") {
      move(1);
      return;
    }
    if (key === "ArrowUp") {
      move(-1);
      return;
    }
    const root = getShadowRoot();
    const searchInput = root?.querySelector(".search-input");
    if (!searchInput) return;
    if (key === "Backspace") {
      searchInput.value = searchInput.value.slice(0, -1);
    } else if (key === "Delete") {
      searchInput.value = "";
    } else if (key.length === 1) {
      searchInput.value += key;
    } else {
      return;
    }
    updateCaretBlock2(searchInput.value);
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  }
  var init_insert_mode = __esm({
    "src/content/keyboard/insert-mode.ts"() {
      "use strict";
      init_state();
      init_indicators();
      init_shadow_root();
      init_hidden_input();
      init_navigation();
      init_tab_actions();
      init_help_modal();
    }
  });

  // src/content/actions/navigation.ts
  var navigation_exports = {};
  __export(navigation_exports, {
    destroy: () => destroy,
    enterSearchView: () => enterSearchView,
    enterTabsView: () => enterTabsView,
    exitSearchView: () => exitSearchView,
    exitTabsView: () => exitTabsView,
    move: () => move
  });
  function clearSearchInput() {
    const root = getShadowRoot();
    const input = root?.querySelector(".search-input");
    if (input) input.value = "";
  }
  function enterTabsView(session) {
    const filtered2 = getFiltered();
    const s = session ?? filtered2[getSelected()];
    if (!s) return;
    setFocusedSession(s);
    setView("tabs");
    setFilteredTabs(null);
    setSelected(0);
    clearSearchInput();
    render();
  }
  function exitTabsView() {
    const previousSessionId = getFocusedSession()?.id;
    setView("sessions");
    setFocusedSession(null);
    setFilteredTabs(null);
    setSelected(0);
    clearSearchInput();
    if (previousSessionId) {
      const filtered2 = getFiltered();
      const idx = filtered2.findIndex((s) => s.id === previousSessionId);
      if (idx >= 0) setSelected(idx);
    }
    render();
  }
  function enterSearchView() {
    setView("search");
    setSelected(0);
    setMode("insert");
    clearSearchInput();
    activateInsertMode();
    updateModeBadge("insert");
    const results = searchAllTabs("", getSessions());
    setSearchResults(results);
    render();
  }
  function exitSearchView() {
    setView("sessions");
    setSearchResults([]);
    setFocusedSession(null);
    setSelected(0);
    setMode("normal");
    deactivateInsertMode();
    updateModeBadge("normal");
    clearSearchInput();
    render();
  }
  function move(delta) {
    const view2 = getView();
    let length;
    if (view2 === "sessions") {
      length = getFiltered().length;
    } else if (view2 === "tabs") {
      const ft = getFilteredTabs();
      length = ft !== null ? ft.length : getFocusedSession()?.tabs.length ?? 0;
    } else {
      length = getSearchResults().length;
    }
    if (length === 0) return;
    const current = getSelected();
    const next = Math.max(0, Math.min(length - 1, current + delta));
    setSelected(next);
    render();
  }
  function destroy() {
    destroyShadowRoot();
    removeHiddenInput();
    resetHelpState();
    setVisible(false);
    setSelected(0);
    setMode("normal");
    setView("sessions");
    setFocusedSession(null);
    setFilteredTabs(null);
    setSelectSessionFor(null);
    setMovingTab(null);
    setCommandBuffer("");
    setSearchResults([]);
  }
  var init_navigation = __esm({
    "src/content/actions/navigation.ts"() {
      "use strict";
      init_state();
      init_data();
      init_shadow_root();
      init_render();
      init_hidden_input();
      init_insert_mode();
      init_indicators();
      init_help_modal();
    }
  });

  // src/content/actions/session-actions.ts
  var session_actions_exports = {};
  __export(session_actions_exports, {
    addAllTabsToSession: () => addAllTabsToSession,
    addCurrentTabToSession: () => addCurrentTabToSession,
    confirmDeleteSession: () => confirmDeleteSession,
    deactivateSessionAndCloseTabs: () => deactivateSessionAndCloseTabs,
    deleteSessionAndCloseTabs: () => deleteSessionAndCloseTabs,
    openSession: () => openSession,
    openSessionInCurrentWindow: () => openSessionInCurrentWindow,
    openSessionInNewWindow: () => openSessionInNewWindow,
    reloadSessions: () => reloadSessions,
    renameSession: () => renameSession,
    saveNewSession: () => saveNewSession,
    toggleSort: () => toggleSort
  });
  async function openSession() {
    return openSessionInCurrentWindow();
  }
  async function openSessionInCurrentWindow(session) {
    const filtered2 = getFiltered();
    const s = session ?? filtered2[getSelected()];
    if (!s) return;
    const windowId = getCurrentWindowId();
    if (windowId === null) return;
    const urls = s.tabs.map((t) => t.url);
    await sendMessage({ type: "OPEN_TABS", urls, windowId, sessionId: s.id });
    showToast(`Opened "${s.name}"`, "success");
    destroy();
  }
  async function openSessionInNewWindow(session) {
    const filtered2 = getFiltered();
    const s = session ?? filtered2[getSelected()];
    if (!s) return;
    const urls = s.tabs.map((t) => t.url);
    const result = await sendMessage({ type: "OPEN_TABS_NEW_WINDOW", urls, sessionId: s.id });
    if (result.success && result.windowId !== void 0) {
      s.lastUsed = Date.now();
      await sendMessage({ type: "SAVE_SESSION", session: s });
      showToast(`Opened "${s.name}" in new window`, "success");
    }
    destroy();
  }
  async function deactivateSessionAndCloseTabs() {
    const activeSession2 = getActiveSession();
    if (!activeSession2) {
      showToast("No active session to deactivate", "error");
      return;
    }
    showConfirm(
      `Deactivate "${activeSession2.name}" and close all session tabs?`,
      async () => {
        const windowId = getCurrentWindowId();
        const msg = {
          type: "DEACTIVATE_SESSION_AND_CLOSE_TABS"
        };
        if (windowId !== null) msg.windowId = windowId;
        const result = await sendMessage(msg);
        if (result.success) {
          showToast(
            `Deactivated "${result.sessionName}" and closed ${result.closedCount} tab(s)`,
            "success"
          );
          setActiveSession(null);
          await reloadSessions();
        } else {
          showToast(result.error ?? "Failed to deactivate session", "error");
        }
      }
    );
  }
  async function confirmDeleteSession(session) {
    const filtered2 = getFiltered();
    const s = session ?? filtered2[getSelected()];
    if (!s) return;
    showConfirm(`Delete session "${s.name}"?`, async () => {
      await sendMessage({ type: "DELETE_SESSION", sessionId: s.id });
      showToast(`Deleted "${s.name}"`, "success");
      if (getActiveSession()?.id === s.id) {
        setActiveSession(null);
      }
      await reloadSessions();
      const newFiltered = getFiltered();
      if (getSelected() >= newFiltered.length) {
        setSelected(Math.max(0, newFiltered.length - 1));
      }
      render();
    });
  }
  async function deleteSessionAndCloseTabs(session) {
    const filtered2 = getFiltered();
    const s = session ?? filtered2[getSelected()];
    if (!s) return;
    showConfirm(`Delete "${s.name}" and close all its tabs?`, async () => {
      const result = await sendMessage({ type: "DELETE_SESSION_AND_CLOSE_TABS", sessionId: s.id });
      if (result.success) {
        showToast(
          `Deleted "${result.sessionName ?? s.name}" and closed ${result.closedCount ?? 0} tab(s)`,
          "success"
        );
      } else {
        showToast(result.error ?? "Failed", "error");
      }
      await reloadSessions();
      const newFiltered = getFiltered();
      if (getSelected() >= newFiltered.length) {
        setSelected(Math.max(0, newFiltered.length - 1));
      }
      render();
    });
  }
  async function renameSession(session) {
    const filtered2 = getFiltered();
    const maybeS = session ?? filtered2[getSelected()];
    if (!maybeS) return;
    const s = maybeS;
    function promptRename(promptMessage, defaultValue) {
      showPrompt(promptMessage, defaultValue, async (newName) => {
        if (!newName || !newName.trim()) {
          showToast("Name cannot be empty", "error");
          return;
        }
        const trimmed = newName.trim();
        const isDuplicate = getSessions().some(
          (other) => other.id !== s.id && other.name.toLowerCase() === trimmed.toLowerCase()
        );
        if (isDuplicate) {
          promptRename(`"${trimmed}" is already in use. Choose a different name:`, trimmed);
          return;
        }
        s.name = trimmed;
        await sendMessage({ type: "SAVE_SESSION", session: s });
        showToast(`Renamed to "${trimmed}"`, "success");
        await reloadSessions();
        render();
      });
    }
    promptRename(`Rename "${s.name}" to:`, s.name);
  }
  async function saveNewSession(name, addAllTabs) {
    const windowId = getCurrentWindowId();
    let tabs = [];
    if (addAllTabs && windowId !== null) {
      tabs = await sendMessage({ type: "GET_ALL_WINDOW_TABS", windowId, excludeGrouped: true });
    } else if (!addAllTabs) {
      const tab = await sendMessage({ type: "GET_CURRENT_TAB" });
      if (tab) tabs = [tab];
    }
    if (tabs.length === 0) {
      showToast("No tabs available to add to the session", "error");
      return;
    }
    const result = await sendMessage({
      type: "CREATE_SESSION",
      name: name.trim(),
      tabs,
      ...windowId !== null ? { windowId } : {}
    });
    if (result.success) {
      showToast(`Created session "${name.trim()}"`, "success");
      await reloadSessions();
      if (windowId !== null) {
        const [activeSession2, openSessionIds2] = await Promise.all([
          sendMessage({ type: "GET_ACTIVE_SESSION", windowId }),
          sendMessage({ type: "GET_OPEN_SESSION_IDS" })
        ]);
        setActiveSession(activeSession2);
        setOpenSessionIds(openSessionIds2);
      }
      render();
    } else {
      showToast(result.error ?? "Failed to create session", "error");
    }
  }
  async function addCurrentTabToSession(session) {
    const filtered2 = getFiltered();
    const s = session ?? filtered2[getSelected()];
    if (!s) return;
    const tab = await sendMessage({ type: "GET_CURRENT_TAB" });
    if (tab === null) {
      showToast("This page cannot be added to a session", "error");
      return;
    }
    const result = await sendMessage({ type: "ADD_TAB_TO_SESSION", sessionId: s.id, tab });
    if (result.success) {
      showToast(`Added tab to "${s.name}"`, "success");
      await reloadSessions();
      render();
    } else {
      showToast(result.error ?? "Failed to add tab", "error");
    }
  }
  async function addAllTabsToSession(session) {
    const filtered2 = getFiltered();
    const s = session ?? filtered2[getSelected()];
    if (!s) return;
    const windowId = getCurrentWindowId();
    if (windowId === null) return;
    const tabs = await sendMessage({ type: "GET_ALL_WINDOW_TABS", windowId, excludeGrouped: true });
    const result = await sendMessage({ type: "ADD_TABS_TO_SESSION", sessionId: s.id, tabs });
    if (result.success) {
      showToast(`Added ${result.addedCount ?? 0} tab(s) to "${s.name}"`, "success");
      await reloadSessions();
      render();
    } else {
      showToast(result.error ?? "Failed to add tabs", "error");
    }
  }
  async function reloadSessions() {
    const sessions2 = await sendMessage({ type: "GET_SESSIONS" });
    const sorted = sortSessions(sessions2, getSortBy());
    setSessions(sorted);
    const view2 = getView();
    if (view2 === "sessions") {
      setFiltered(sorted);
    }
  }
  async function toggleSort() {
    const current = getSortBy();
    const next = current === "recent" ? "alpha" : "recent";
    setSortBy(next);
    const sorted = sortSessions(getSessions(), next);
    setSessions(sorted);
    setFiltered(sorted);
    setSelected(0);
    render();
  }
  var init_session_actions = __esm({
    "src/content/actions/session-actions.ts"() {
      "use strict";
      init_messaging();
      init_state();
      init_toast();
      init_confirm_modal();
      init_prompt_modal();
      init_data();
      init_render();
      init_navigation();
    }
  });

  // src/content/keyboard/command-buffer.ts
  function feed(state, key) {
    const expectedRepeat = state.pendingKey;
    if (expectedRepeat !== null && key === expectedRepeat) {
      const command = DOUBLE_KEY_COMMANDS[expectedRepeat];
      if (command !== void 0) {
        return {
          next: { buffer: "", pendingKey: null },
          result: { kind: "command", name: command }
        };
      }
    }
    if (key in DOUBLE_KEY_COMMANDS) {
      return {
        next: { buffer: key, pendingKey: key },
        result: { kind: "none" }
      };
    }
    return {
      next: { buffer: "", pendingKey: null },
      result: { kind: "none" }
    };
  }
  var DOUBLE_KEY_COMMANDS;
  var init_command_buffer = __esm({
    "src/content/keyboard/command-buffer.ts"() {
      "use strict";
      DOUBLE_KEY_COMMANDS = {
        g: "gg",
        d: "dd",
        f: "ff"
      };
    }
  });

  // src/content/keyboard/normal-mode.ts
  function resetBuffer() {
    bufferState = { buffer: "", pendingKey: null };
    if (commandTimeout !== null) {
      clearTimeout(commandTimeout);
      commandTimeout = null;
    }
  }
  function startCommandTimeout(key) {
    if (commandTimeout !== null) clearTimeout(commandTimeout);
    commandTimeout = setTimeout(() => {
      executeSingleKey(key);
      resetBuffer();
    }, 500);
  }
  function executeSingleKey(key) {
    const view2 = getView();
    const filtered2 = getFiltered();
    if (key === "O") {
      if (view2 === "sessions") {
        void openSessionInNewWindow();
      } else if (view2 === "tabs") {
        void openTabInNewWindow();
      } else if (view2 === "search") {
        void openSessionFromSearchResult();
      }
      return;
    }
    if (key === "D") {
      if (view2 === "sessions") {
        void confirmDeleteSession();
      }
      return;
    }
    if (key === "N") {
      if (view2 === "sessions") {
        promptNewSessionForAllTabs();
      }
      return;
    }
    if (key === "A") {
      if (view2 === "sessions") {
        void addAllTabsToSession();
      }
      return;
    }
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
        void handleEnter();
        break;
      case "i":
        setMode("insert");
        updateModeBadge("insert");
        activateInsertMode();
        break;
      case "escape":
        if (view2 === "search") {
          exitSearchView();
        } else if (view2 === "tabs") {
          exitTabsView();
        } else {
          destroy();
        }
        break;
      case "l":
        if (view2 === "sessions") {
          enterTabsView();
        }
        break;
      case "h":
        if (view2 === "tabs") {
          exitTabsView();
        } else if (view2 === "search") {
          exitSearchView();
        }
        break;
      case "r":
        if (view2 === "sessions") {
          void renameSession();
        }
        break;
      case "s":
        if (view2 === "sessions") {
          void toggleSort();
        }
        break;
      case "o":
        if (key === "o" && (view2 === "tabs" || view2 === "search")) {
          void openTabInCurrentWindow();
        }
        break;
      case "d":
        if (key === "d" && view2 === "sessions") {
          void deactivateSessionAndCloseTabs();
        }
        break;
      case "m":
        if (view2 === "tabs" || view2 === "search") {
          void moveTab();
        }
        break;
      case "a":
        if (view2 === "sessions") {
          void addCurrentTabToSession();
        }
        break;
      case "n":
        if (view2 === "sessions") {
          void promptNewSessionForCurrentTab();
        }
        break;
    }
  }
  async function handleNormalKey(key, _shiftKey) {
    if (isConfirmVisible()) {
      const kl = key.toLowerCase();
      if (kl === "enter") {
        executeConfirm();
      } else if (kl === "escape") {
        cancelConfirm();
      }
      return true;
    }
    if (isPromptVisible()) {
      const kl = key.toLowerCase();
      if (kl === "escape") {
        cancelPrompt();
      } else if (kl === "enter") {
        executePrompt();
      }
      return true;
    }
    if (key.toLowerCase() === "q") {
      resetBuffer();
      destroy();
      return true;
    }
    if (isHelpVisible()) {
      handleHelpNormalKey(key);
      return true;
    }
    if (key === "?") {
      toggleHelp();
      return true;
    }
    const { next, result } = feed(bufferState, key);
    bufferState = next;
    if (result.kind === "command") {
      resetBuffer();
      switch (result.name) {
        case "gg":
          setSelected(0);
          break;
        case "dd":
          if (getView() === "sessions") {
            void deleteSessionAndCloseTabs();
          } else if (getView() === "tabs" || getView() === "search") {
            void confirmDeleteTab();
          }
          break;
        case "ff":
          enterSearchView();
          break;
      }
      return true;
    }
    if (next.pendingKey !== null) {
      startCommandTimeout(key);
      return true;
    }
    resetBuffer();
    executeSingleKey(key);
    return true;
  }
  var bufferState, commandTimeout;
  var init_normal_mode = __esm({
    "src/content/keyboard/normal-mode.ts"() {
      "use strict";
      init_state();
      init_session_actions();
      init_tab_actions();
      init_navigation();
      init_help_modal();
      init_confirm_modal();
      init_prompt_modal();
      init_indicators();
      init_insert_mode();
      init_content();
      init_command_buffer();
      bufferState = { buffer: "", pendingKey: null };
      commandTimeout = null;
    }
  });

  // src/content/keyboard/handler.ts
  var handler_exports = {};
  __export(handler_exports, {
    registerKeyboardHandler: () => registerKeyboardHandler,
    unregisterKeyboardHandler: () => unregisterKeyboardHandler
  });
  function forwardKeyToInput(key, selector) {
    const root = getShadowRoot();
    const input = root?.querySelector(selector);
    if (!input) return;
    if (key === "Backspace") {
      input.value = input.value.slice(0, -1);
    } else if (key === "Delete") {
      input.value = "";
    } else if (key.length === 1) {
      input.value += key;
    } else {
      return;
    }
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function handleKeydown(e) {
    if (!getVisible()) return;
    if (MODIFIER_KEYS.has(e.key)) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey) return;
    e.stopImmediatePropagation();
    e.stopPropagation();
    e.preventDefault();
    const mode2 = getMode();
    if (isPromptVisible()) {
      const kl = e.key.toLowerCase();
      if (kl === "escape" || kl === "enter") {
        void handleNormalKey(e.key, e.shiftKey);
      } else {
        forwardKeyToInput(e.key, ".prompt-input");
      }
      return;
    }
    if (isConfirmVisible()) {
      const kl = e.key.toLowerCase();
      if (kl === "escape" || kl === "enter") {
        void handleNormalKey(e.key, e.shiftKey);
      }
      return;
    }
    if (mode2 === "insert") {
      handleInsertKey(e.key);
      return;
    }
    void handleNormalKey(e.key, e.shiftKey);
  }
  function registerKeyboardHandler() {
    window.addEventListener("keydown", handleKeydown, true);
  }
  function unregisterKeyboardHandler() {
    window.removeEventListener("keydown", handleKeydown, true);
  }
  var MODIFIER_KEYS;
  var init_handler = __esm({
    "src/content/keyboard/handler.ts"() {
      "use strict";
      init_state();
      init_shadow_root();
      init_normal_mode();
      init_insert_mode();
      init_prompt_modal();
      init_confirm_modal();
      MODIFIER_KEYS = /* @__PURE__ */ new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);
    }
  });

  // src/shared/browser.ts
  function isFirefox() {
    return typeof globalThis.browser !== "undefined";
  }
  var init_browser = __esm({
    "src/shared/browser.ts"() {
      "use strict";
    }
  });

  // src/content/ui/template.ts
  var template_exports = {};
  __export(template_exports, {
    getTemplate: () => getTemplate
  });
  function getTemplate() {
    return `
            <style>${getStyles()}</style>
            <div class="overlay"></div>
            <div class="container">
                <div class="help-modal">
                    <div class="help-title">Keyboard Shortcuts</div>
                    <div class="search-wrapper help-search-wrapper">
                        <span class="search-icon" aria-hidden="true">\uF002</span>
                        <input class="help-search" placeholder="Filter shortcuts\u2026 (i to type)" />
                        <pre class="caret-block" aria-hidden="true"><span></span></pre>
                    </div>
                    <div class="help-body">
                        <div class="help-section">
                            <div class="help-section-title">Base Commands</div>
                            <div class="help-item"><kbd>Alt+W</kbd> <span>Open/Close the UI</span></div>
                            ${isFirefox() ? '<div class="help-item"><kbd>Ctrl+Shift+Space</kbd> <span>Open/Close the UI (alternate)</span></div>' : ""}
                            ${isFirefox() ? "" : '<div class="help-item"><kbd>Alt+N</kbd> <span>Add all open tabs to new session</span></div><div class="help-item"><kbd>Alt+T</kbd> <span>Add tab to session (then N if you want to create a new session)</span></div><div class="help-item"><kbd>Alt+Y</kbd> <span>Add tab to a saved session</span></div>'}
                        </div>
                        <div class="help-section">
                            <div class="help-section-title">Navigation</div>
                            <div class="help-item"><kbd>j</kbd> <span>Move down</span></div>
                            <div class="help-item"><kbd>k</kbd> <span>Move up</span></div>
                        </div>
                        <div class="help-section">
                            <div class="help-section-title">Sessions</div>
                            <div class="help-item"><kbd>Enter</kbd> <span>Open session</span></div>
                            <div class="help-item"><kbd>O</kbd> <span>Open in new window</span></div>
                            <div class="help-item"><kbd>l</kbd> <span>View session tabs</span></div>
                            <div class="help-item"><kbd>h</kbd> <span>Back to sessions</span></div>
                            <div class="help-item"><kbd>D</kbd> <span>Delete session and keep the Tabs open</span></div>
                            <div class="help-item"><kbd>dd</kbd> <span>Delete and Deactivate session &amp; close tabs</span></div>
                            <div class="help-item"><kbd>d</kbd> <span>Deactivate &amp; close tabs</span></div>
                            <div class="help-item"><kbd>r</kbd> <span>Rename session</span></div>
                            <div class="help-item"><kbd>s</kbd> <span>Toggle sort</span></div>
                            <div class="help-item"><kbd>n</kbd> <span>New session from current tab</span></div>
                            <div class="help-item"><kbd>N</kbd> <span>New session from all window tabs</span></div>
                            <div class="help-item"><kbd>a</kbd> <span>Add current tab to session</span></div>
                            <div class="help-item"><kbd>A</kbd> <span>Add all window tabs to session</span></div>
                        </div>
                        <div class="help-section">
                            <div class="help-section-title">Tabs</div>
                            <div class="help-item"><kbd>o</kbd> <span>Open tab</span></div>
                            <div class="help-item"><kbd>O</kbd> <span>Open in new window</span></div>
                            <div class="help-item"><kbd>dd</kbd> <span>Remove tab from session</span></div>
                            <div class="help-item"><kbd>m</kbd> <span>Move tab to session</span></div>
                            <div class="help-item"><kbd>ff</kbd> <span>Search all tabs</span></div>
                        </div>
                        <div class="help-section">
                            <div class="help-section-title">Mode</div>
                            <div class="help-item"><kbd>i</kbd> <span>Insert mode (search)</span></div>
                            <div class="help-item"><kbd>Esc</kbd> <span>Normal mode / Close</span></div>
                            <div class="help-item"><kbd>?</kbd> <span>Toggle help</span></div>
                            <div class="help-item"><kbd>q</kbd> <span>Close the UI</span></div>
                        </div>
                        <div class="help-empty" hidden>No shortcuts found</div>
                    </div>
                    <div class="help-footer">j/k move \xB7 i filter \xB7 q close \xB7 Esc back</div>
                </div>
                <div class="confirm-modal">
                    <div class="confirm-message"></div>
                    <div class="confirm-actions">
                        <span class="confirm-hint">Enter to confirm \u2022 Esc to cancel</span>
                    </div>
                </div>
                <div class="prompt-modal">
                    <div class="prompt-message"></div>
                    <div class="search-wrapper">
                        <input type="text" class="prompt-input" />
                        <pre class="caret-block" aria-hidden="true"><span></span></pre>
                    </div>
                    <div class="prompt-actions">
                        <span class="prompt-hint">Enter to confirm \u2022 Esc to cancel</span>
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
                    <div class="search-wrapper">
                        <span class="search-icon" aria-hidden="true">\uF002</span>
                        <input class="search-input" placeholder="Search\u2026 (? for help, i for insert mode)" />
                        <pre class="caret-block" aria-hidden="true"><span></span></pre>
                    </div>
                    <ul></ul>
                    <div class="toast">
                        <span class="icon"></span>
                        <span class="message"></span>
                    </div>
                    <div class="footer">
                        <span class="footer-hints">j/k move \xB7 Enter open \xB7 l tabs \xB7 n new \xB7 s sort \xB7 q quit \xB7 ? help</span>
                        <span class="sort-indicator"></span>
                    </div>
                </div>
            </div>
        `;
  }
  var init_template = __esm({
    "src/content/ui/template.ts"() {
      "use strict";
      init_styles();
      init_browser();
    }
  });

  // src/content/index.ts
  async function cleanExit() {
    const { sendMessage: sendMessage2 } = await Promise.resolve().then(() => (init_messaging(), messaging_exports));
    await sendMessage2({ type: "CLEAN_EXIT" });
  }
  async function handleToggleUI(selectSessionFor2) {
    const { getVisible: getVisible2, setVisible: setVisible2, setSelectSessionFor: setSelectSessionFor2 } = await Promise.resolve().then(() => (init_state(), state_exports));
    if (getVisible2()) {
      const { destroy: destroy2 } = await Promise.resolve().then(() => (init_navigation(), navigation_exports));
      destroy2();
      return;
    }
    setSelectSessionFor2(selectSessionFor2);
    await loadData();
    if (selectSessionFor2 === "addCurrentTab") {
      const { getSessions: getSessions2 } = await Promise.resolve().then(() => (init_state(), state_exports));
      if (getSessions2().length === 0) {
        await promptNewSessionForCurrentTab();
        return;
      }
    }
    const { createShadowRoot: createShadowRoot2 } = await Promise.resolve().then(() => (init_shadow_root(), shadow_root_exports));
    const { getTemplate: getTemplate2 } = await Promise.resolve().then(() => (init_template(), template_exports));
    const shadowRoot2 = createShadowRoot2();
    shadowRoot2.innerHTML = getTemplate2();
    const inputEl = shadowRoot2.querySelector(".search-input");
    if (inputEl) {
      inputEl.addEventListener("input", () => {
        Promise.resolve().then(() => (init_state(), state_exports)).then((s) => {
          Promise.resolve().then(() => (init_data(), data_exports)).then((d) => {
            Promise.resolve().then(() => (init_render(), render_exports)).then((r) => {
              const q = inputEl.value;
              const view2 = s.getView();
              if (view2 === "search") {
                const results = d.searchAllTabs(q, s.getSessions());
                s.setSearchResults(results);
                s.setSelected(0);
              } else if (view2 === "tabs") {
                const focusedSession2 = s.getFocusedSession();
                const allTabs = focusedSession2?.tabs ?? [];
                if (q.trim()) {
                  const ql = q.toLowerCase();
                  s.setFilteredTabs(allTabs.filter(
                    (t) => t.title.toLowerCase().includes(ql) || t.url.toLowerCase().includes(ql)
                  ));
                } else {
                  s.setFilteredTabs(null);
                }
                s.setSelected(0);
              } else {
                const filtered2 = d.filterSessions(s.getSessions(), q);
                s.setFiltered(filtered2);
                s.setSelected(0);
              }
              r.render();
            });
          });
        });
      });
    }
    const { render: render2 } = await Promise.resolve().then(() => (init_render(), render_exports));
    render2();
    const { createHiddenInput: createHiddenInput2 } = await Promise.resolve().then(() => (init_hidden_input(), hidden_input_exports));
    createHiddenInput2();
    setVisible2(true);
  }
  async function handlePromptNewSession(addAllTabs) {
    const { getVisible: getVisible2, setVisible: setVisible2 } = await Promise.resolve().then(() => (init_state(), state_exports));
    if (!getVisible2()) {
      await loadData();
      const { createShadowRoot: createShadowRoot2 } = await Promise.resolve().then(() => (init_shadow_root(), shadow_root_exports));
      const { getTemplate: getTemplate2 } = await Promise.resolve().then(() => (init_template(), template_exports));
      const shadowRoot2 = createShadowRoot2();
      shadowRoot2.innerHTML = getTemplate2();
      const { render: render2 } = await Promise.resolve().then(() => (init_render(), render_exports));
      render2();
      setVisible2(true);
    }
    const { showPrompt: showPrompt2 } = await Promise.resolve().then(() => (init_prompt_modal(), prompt_modal_exports));
    const { saveNewSession: saveNewSession2 } = await Promise.resolve().then(() => (init_session_actions(), session_actions_exports));
    const { getSessions: getSessions2 } = await Promise.resolve().then(() => (init_state(), state_exports));
    function promptForName(promptMessage, defaultValue) {
      showPrompt2(promptMessage, defaultValue, async (name) => {
        if (!name || !name.trim()) {
          const { showToast: showToast2 } = await Promise.resolve().then(() => (init_toast(), toast_exports));
          showToast2("Session name cannot be empty", "error");
          return;
        }
        const trimmed = name.trim();
        const isDuplicate = getSessions2().some(
          (s) => s.name.toLowerCase() === trimmed.toLowerCase()
        );
        if (isDuplicate) {
          promptForName(`"${trimmed}" is already in use. Choose a different name:`, trimmed);
          return;
        }
        await saveNewSession2(trimmed, addAllTabs);
      });
    }
    promptForName("Enter session name:", "");
  }
  function promptNewSessionForAllTabs() {
    void handlePromptNewSession(true);
  }
  async function promptNewSessionForCurrentTab() {
    const { getVisible: getVisible2, setVisible: setVisible2 } = await Promise.resolve().then(() => (init_state(), state_exports));
    if (!getVisible2()) {
      const { createShadowRoot: createShadowRoot2 } = await Promise.resolve().then(() => (init_shadow_root(), shadow_root_exports));
      const { getTemplate: getTemplate2 } = await Promise.resolve().then(() => (init_template(), template_exports));
      const shadowRoot2 = createShadowRoot2();
      shadowRoot2.innerHTML = getTemplate2();
      const { render: render2 } = await Promise.resolve().then(() => (init_render(), render_exports));
      render2();
      const { createHiddenInput: createHiddenInput2 } = await Promise.resolve().then(() => (init_hidden_input(), hidden_input_exports));
      createHiddenInput2();
      setVisible2(true);
    }
    const { showPrompt: showPrompt2 } = await Promise.resolve().then(() => (init_prompt_modal(), prompt_modal_exports));
    const { saveNewSession: saveNewSession2 } = await Promise.resolve().then(() => (init_session_actions(), session_actions_exports));
    const { getSessions: getSessions2 } = await Promise.resolve().then(() => (init_state(), state_exports));
    const { destroy: destroy2 } = await Promise.resolve().then(() => (init_navigation(), navigation_exports));
    function promptForName(promptMessage, defaultValue) {
      showPrompt2(promptMessage, defaultValue, async (name) => {
        if (!name || !name.trim()) {
          const { showToast: showToast2 } = await Promise.resolve().then(() => (init_toast(), toast_exports));
          showToast2("Session name cannot be empty", "error");
          return;
        }
        const trimmed = name.trim();
        const isDuplicate = getSessions2().some((s) => s.name.toLowerCase() === trimmed.toLowerCase());
        if (isDuplicate) {
          promptForName(`"${trimmed}" is already in use. Choose a different name:`, trimmed);
          return;
        }
        await saveNewSession2(trimmed, false);
        destroy2();
      });
    }
    promptForName("Enter session name:", "");
  }
  async function loadData() {
    const {
      setSessions: setSessions2,
      setFiltered: setFiltered2,
      setCurrentWindowId: setCurrentWindowId2,
      setActiveSession: setActiveSession2,
      setOpenSessionIds: setOpenSessionIds2,
      getSortBy: getSortBy2
    } = await Promise.resolve().then(() => (init_state(), state_exports));
    const { sendMessage: sendMessage2 } = await Promise.resolve().then(() => (init_messaging(), messaging_exports));
    const { sortSessions: sortSessions3 } = await Promise.resolve().then(() => (init_data(), data_exports));
    try {
      const sessions2 = await sendMessage2({ type: "GET_SESSIONS" });
      const windowId = await sendMessage2({ type: "GET_CURRENT_WINDOW_ID" });
      const [activeSession2, openSessionIds2] = await Promise.all([
        sendMessage2({ type: "GET_ACTIVE_SESSION", windowId }),
        sendMessage2({ type: "GET_OPEN_SESSION_IDS" })
      ]);
      const sorted = sortSessions3(sessions2, getSortBy2());
      setSessions2(sorted);
      setFiltered2(sorted);
      setCurrentWindowId2(windowId);
      setActiveSession2(activeSession2);
      setOpenSessionIds2(openSessionIds2);
    } catch (err) {
      console.error("tab-sessionizer: failed to load data", err);
      setSessions2([]);
      setFiltered2([]);
    }
  }
  var _win;
  var init_content = __esm({
    "src/content/index.ts"() {
      _win = window;
      if (typeof _win.__TAB_SESSIONIZER_LOADED__ === "undefined") {
        _win.__TAB_SESSIONIZER_LOADED__ = true;
        Promise.resolve().then(() => (init_handler(), handler_exports)).then((m) => m.registerKeyboardHandler());
        Promise.resolve().then(() => (init_messaging(), messaging_exports)).then((m) => m.registerPushListener());
        Promise.resolve().then(() => (init_messaging(), messaging_exports)).then((m) => {
          m.onPush((push) => {
            if (push.type === "TOGGLE_UI") {
              void handleToggleUI(push.selectSessionFor ?? null);
            } else if (push.type === "CLEAN_EXIT") {
              void cleanExit();
            } else if (push.type === "PROMPT_NEW_SESSION") {
              void handlePromptNewSession(push.addAllTabs ?? false);
            } else if (push.type === "SHOW_TOAST") {
              Promise.resolve().then(() => (init_toast(), toast_exports)).then((t) => t.showToast(push.message, push.toastType));
            }
          });
        });
      }
    }
  });
  init_content();
})();
//# sourceMappingURL=content.js.map
