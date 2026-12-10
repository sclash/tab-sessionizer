"use strict";
(() => {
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
  function sessionsToJson(sessions) {
    const document2 = {};
    const usedKeys = /* @__PURE__ */ new Set();
    for (const session of sessions) {
      let key = session.name;
      let suffix = 2;
      while (usedKeys.has(key.toLowerCase())) {
        key = `${session.name} (${suffix})`;
        suffix += 1;
      }
      usedKeys.add(key.toLowerCase());
      document2[key] = session.tabs.map((tab) => tab.url);
    }
    return `${JSON.stringify(document2, null, "	")}
`;
  }
  function parseSessionsJson(text) {
    let document2;
    try {
      document2 = JSON.parse(text);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const issue = {
        path: "session.json",
        message,
        severity: "error"
      };
      throw new SessionJsonError(`Invalid JSON: ${message}`, [issue]);
    }
    if (Array.isArray(document2)) {
      throw new SessionJsonError("Expected a JSON object mapping session names to lists of URLs.");
    }
    return normalizeSessionsDocument(document2);
  }
  function normalizeSessionsDocument(document2) {
    if (Array.isArray(document2)) return normalizeSessionObjects(document2);
    if (!isPlainObject(document2)) {
      throw new SessionJsonError("Expected a JSON object mapping session names to lists of URLs.");
    }
    const issues = [];
    const sessions = [];
    const entries = Object.entries(document2);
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

  // src/options/index.ts
  function el(id) {
    const node = document.getElementById(id);
    if (node === null) throw new Error(`Missing element #${id}`);
    return node;
  }
  var editor = el("editor");
  var stats = el("stats");
  var status = el("status");
  var issuesList = el("issues");
  var modeSelect = el("mode");
  var applyButton = el("apply");
  var downloadButton = el("download");
  var copyButton = el("copy");
  var reloadButton = el("reload");
  var fileInput = el("file");
  var loadedText = "";
  function plural(count, noun) {
    return `${count} ${noun}${count === 1 ? "" : "s"}`;
  }
  function setStatus(message, kind = "info", issues = []) {
    status.textContent = message;
    status.className = `status ${kind}`;
    issuesList.replaceChildren();
    if (issues.length === 0) {
      issuesList.hidden = true;
      return;
    }
    for (const issue of issues) {
      const item = document.createElement("li");
      item.className = issue.severity;
      const path = document.createElement("span");
      path.className = "path";
      path.textContent = issue.path;
      item.append(path, document.createTextNode(issue.message));
      issuesList.append(item);
    }
    issuesList.hidden = false;
  }
  function currentMode() {
    return modeSelect.value === "replace" ? "replace" : "merge";
  }
  function isDirty() {
    return editor.value !== loadedText;
  }
  function renderStats() {
    try {
      const parsed = parseSessionsJson(editor.value);
      const tabCount = parsed.sessions.reduce((sum, session) => sum + session.tabs.length, 0);
      const errorCount = parsed.issues.filter((issue) => issue.severity === "error").length;
      stats.classList.toggle("error", errorCount > 0);
      stats.textContent = [
        plural(parsed.sessions.length, "session"),
        plural(tabCount, "tab"),
        ...errorCount > 0 ? [plural(errorCount, "error")] : []
      ].join(" \xB7 ");
    } catch {
      stats.classList.add("error");
      stats.textContent = "JSON parse error";
    }
  }
  async function load(announce) {
    try {
      const sessions = await sendMessage({ type: "GET_SESSIONS" });
      const tabCount = sessions.reduce((sum, session) => sum + session.tabs.length, 0);
      loadedText = sessionsToJson(sessions);
      editor.value = loadedText;
      renderStats();
      if (announce) {
        setStatus(`Loaded ${plural(sessions.length, "session")} and ${plural(tabCount, "tab")} from sync storage.`);
      }
    } catch (err) {
      setStatus(`Could not load sessions: ${errorMessage(err)}`, "error");
    }
  }
  function errorMessage(err) {
    return err instanceof Error ? err.message : String(err);
  }
  async function apply() {
    let parsed;
    try {
      parsed = parseSessionsJson(editor.value);
    } catch (err) {
      if (err instanceof SessionJsonError) {
        setStatus(err.message, "error", err.issues);
      } else {
        setStatus(`Could not parse session.json: ${errorMessage(err)}`, "error");
      }
      return;
    }
    const parseErrors = parsed.issues.filter((issue) => issue.severity === "error");
    if (parseErrors.length > 0) {
      setStatus(
        `Nothing imported \u2014 fix ${plural(parseErrors.length, "error")} in the JSON first.`,
        "error",
        parsed.issues
      );
      return;
    }
    const mode = currentMode();
    if (mode === "replace") {
      const confirmed = window.confirm(
        `Replace all saved sessions with the ${plural(parsed.sessions.length, "session")} in the editor?

Any saved session that is not listed in the JSON will be deleted.`
      );
      if (!confirmed) {
        setStatus("Import cancelled. Nothing was changed.", "info");
        return;
      }
    }
    applyButton.disabled = true;
    setStatus(`Importing ${plural(parsed.sessions.length, "session")} \u2014 reading page titles\u2026`);
    try {
      const summary = await sendMessage({
        type: "IMPORT_SESSIONS",
        sessions: parsed.sessions,
        mode
      });
      const importIssues = summary.errors.map((message) => ({
        path: "import",
        message,
        severity: "error"
      }));
      const issues = [...parsed.issues, ...importIssues];
      const counts = [
        plural(summary.created, "session") + " created",
        plural(summary.updated, "session") + " updated",
        ...mode === "replace" ? [plural(summary.deleted, "session") + " deleted"] : [],
        ...summary.skipped > 0 ? [plural(summary.skipped, "session") + " skipped"] : []
      ].join(", ");
      if (summary.errors.length > 0) {
        setStatus(`Import finished with errors: ${counts}.`, "error", issues);
      } else {
        const hasWarnings = issues.some((issue) => issue.severity === "warning");
        setStatus(`Import complete: ${counts}.`, hasWarnings ? "warning" : "success", issues);
        await load(false);
      }
    } catch (err) {
      setStatus(`Import failed: ${errorMessage(err)}`, "error");
    } finally {
      applyButton.disabled = false;
    }
  }
  function download() {
    const blob = new Blob([editor.value], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "session.json";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
    setStatus("Downloaded session.json.", "success");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(editor.value);
      setStatus("Copied session.json to the clipboard.", "success");
    } catch {
      editor.focus();
      editor.select();
      const copied = document.execCommand("copy");
      editor.setSelectionRange(0, 0);
      setStatus(copied ? "Copied session.json to the clipboard." : "Could not copy to the clipboard.", copied ? "success" : "error");
    }
  }
  function readFile(file) {
    void (async () => {
      try {
        editor.value = await file.text();
        renderStats();
        setStatus(`Loaded ${file.name}. Review the JSON, then press Apply JSON.`);
      } catch (err) {
        setStatus(`Could not read ${file.name}: ${errorMessage(err)}`, "error");
      }
    })();
  }
  applyButton.addEventListener("click", () => {
    void apply();
  });
  downloadButton.addEventListener("click", download);
  copyButton.addEventListener("click", () => {
    void copy();
  });
  editor.addEventListener("input", renderStats);
  reloadButton.addEventListener("click", () => {
    if (isDirty() && !window.confirm("Discard your edits and reload the saved sessions from sync storage?")) return;
    void load(true);
  });
  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file !== void 0) readFile(file);
    fileInput.value = "";
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      void apply();
    }
  });
  window.addEventListener("beforeunload", (event) => {
    if (!isDirty()) return;
    event.preventDefault();
    event.returnValue = "";
  });
  void load(true);
})();
//# sourceMappingURL=options.js.map
