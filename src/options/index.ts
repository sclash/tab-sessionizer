import { sendMessage } from '../shared/messages.js';
import type { ParseIssue } from '../shared/session-json.js';
import { parseSessionsJson, SessionJsonError, sessionsToJson } from '../shared/session-json.js';
import type { ImportMode } from '../shared/types.js';

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (node === null) throw new Error(`Missing element #${id}`);
  return node as T;
}

const editor = el<HTMLTextAreaElement>('editor');
const stats = el<HTMLSpanElement>('stats');
const status = el<HTMLDivElement>('status');
const issuesList = el<HTMLUListElement>('issues');
const modeSelect = el<HTMLSelectElement>('mode');
const applyButton = el<HTMLButtonElement>('apply');
const downloadButton = el<HTMLButtonElement>('download');
const copyButton = el<HTMLButtonElement>('copy');
const reloadButton = el<HTMLButtonElement>('reload');
const fileInput = el<HTMLInputElement>('file');

let loadedText = '';

type StatusKind = 'info' | 'success' | 'warning' | 'error';

function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

function setStatus(message: string, kind: StatusKind = 'info', issues: readonly ParseIssue[] = []): void {
  status.textContent = message;
  status.className = `status ${kind}`;

  issuesList.replaceChildren();
  if (issues.length === 0) {
    issuesList.hidden = true;
    return;
  }

  for (const issue of issues) {
    const item = document.createElement('li');
    item.className = issue.severity;
    const path = document.createElement('span');
    path.className = 'path';
    path.textContent = issue.path;
    item.append(path, document.createTextNode(issue.message));
    issuesList.append(item);
  }
  issuesList.hidden = false;
}

function currentMode(): ImportMode {
  return modeSelect.value === 'replace' ? 'replace' : 'merge';
}

function isDirty(): boolean {
  return editor.value !== loadedText;
}

function renderStats(): void {
  try {
    const parsed = parseSessionsJson(editor.value);
    const tabCount = parsed.sessions.reduce((sum, session) => sum + session.tabs.length, 0);
    const errorCount = parsed.issues.filter(issue => issue.severity === 'error').length;
    stats.classList.toggle('error', errorCount > 0);
    stats.textContent = [
      plural(parsed.sessions.length, 'session'),
      plural(tabCount, 'tab'),
      ...(errorCount > 0 ? [plural(errorCount, 'error')] : []),
    ].join(' \u00b7 ');
  } catch {
    stats.classList.add('error');
    stats.textContent = 'JSON parse error';
  }
}

/** Fetches sessions from the background and resets the editor to canonical JSON. */
async function load(announce: boolean): Promise<void> {
  try {
    const sessions = await sendMessage({ type: 'GET_SESSIONS' });
    const tabCount = sessions.reduce((sum, session) => sum + session.tabs.length, 0);
    loadedText = sessionsToJson(sessions);
    editor.value = loadedText;
    renderStats();
    if (announce) {
      setStatus(`Loaded ${plural(sessions.length, 'session')} and ${plural(tabCount, 'tab')} from sync storage.`);
    }
  } catch (err) {
    setStatus(`Could not load sessions: ${errorMessage(err)}`, 'error');
  }
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function apply(): Promise<void> {
  let parsed: ReturnType<typeof parseSessionsJson>;
  try {
    parsed = parseSessionsJson(editor.value);
  } catch (err) {
    if (err instanceof SessionJsonError) {
      setStatus(err.message, 'error', err.issues);
    } else {
      setStatus(`Could not parse session.json: ${errorMessage(err)}`, 'error');
    }
    return;
  }

  const parseErrors = parsed.issues.filter(issue => issue.severity === 'error');
  if (parseErrors.length > 0) {
    setStatus(
      `Nothing imported — fix ${plural(parseErrors.length, 'error')} in the JSON first.`,
      'error',
      parsed.issues,
    );
    return;
  }

  const mode = currentMode();

  if (mode === 'replace') {
    const confirmed = window.confirm(
      `Replace all saved sessions with the ${plural(parsed.sessions.length, 'session')} in the editor?\n\n` +
      'Any saved session that is not listed in the JSON will be deleted.',
    );
    if (!confirmed) {
      setStatus('Import cancelled. Nothing was changed.', 'info');
      return;
    }
  }

  applyButton.disabled = true;
  setStatus(`Importing ${plural(parsed.sessions.length, 'session')} \u2014 reading page titles\u2026`);

  try {
    const summary = await sendMessage({
      type: 'IMPORT_SESSIONS',
      sessions: parsed.sessions,
      mode,
    });

    const importIssues: ParseIssue[] = summary.errors.map(message => ({
      path: 'import',
      message,
      severity: 'error',
    }));
    const issues = [...parsed.issues, ...importIssues];

    const counts = [
      plural(summary.created, 'session') + ' created',
      plural(summary.updated, 'session') + ' updated',
      ...(mode === 'replace' ? [plural(summary.deleted, 'session') + ' deleted'] : []),
      ...(summary.skipped > 0 ? [plural(summary.skipped, 'session') + ' skipped'] : []),
    ].join(', ');

    if (summary.errors.length > 0) {
      setStatus(`Import finished with errors: ${counts}.`, 'error', issues);
    } else {
      const hasWarnings = issues.some(issue => issue.severity === 'warning');
      setStatus(`Import complete: ${counts}.`, hasWarnings ? 'warning' : 'success', issues);
      await load(false);
    }
  } catch (err) {
    setStatus(`Import failed: ${errorMessage(err)}`, 'error');
  } finally {
    applyButton.disabled = false;
  }
}

function download(): void {
  const blob = new Blob([editor.value], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'session.json';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  setStatus('Downloaded session.json.', 'success');
}

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(editor.value);
    setStatus('Copied session.json to the clipboard.', 'success');
  } catch {
    editor.focus();
    editor.select();
    const copied = document.execCommand('copy');
    editor.setSelectionRange(0, 0);
    setStatus(copied ? 'Copied session.json to the clipboard.' : 'Could not copy to the clipboard.', copied ? 'success' : 'error');
  }
}

function readFile(file: File): void {
  void (async () => {
    try {
      editor.value = await file.text();
      renderStats();
      setStatus(`Loaded ${file.name}. Review the JSON, then press Apply JSON.`);
    } catch (err) {
      setStatus(`Could not read ${file.name}: ${errorMessage(err)}`, 'error');
    }
  })();
}

applyButton.addEventListener('click', () => { void apply(); });
downloadButton.addEventListener('click', download);
copyButton.addEventListener('click', () => { void copy(); });
editor.addEventListener('input', renderStats);

reloadButton.addEventListener('click', () => {
  if (isDirty() && !window.confirm('Discard your edits and reload the saved sessions from sync storage?')) return;
  void load(true);
});

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  if (file !== undefined) readFile(file);
  fileInput.value = '';
});

document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    void apply();
  }
});

window.addEventListener('beforeunload', event => {
  if (!isDirty()) return;
  event.preventDefault();
  event.returnValue = '';
});

void load(true);
