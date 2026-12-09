import type { Session } from './types.js';

/** A tab as it appears in session.json, normalized for import. */
export interface ImportedTab {
  url: string;
  title: string;
  favIconUrl: string;
  index: number;
}

/** A session as it appears in session.json; metadata is regenerated on import. */
export interface ImportedSession {
  name: string;
  tabs: ImportedTab[];
}

export type IssueSeverity = 'warning' | 'error';

export interface ParseIssue {
  path: string;
  message: string;
  severity: IssueSeverity;
}

export interface ParseSessionsResult {
  sessions: ImportedSession[];
  issues: ParseIssue[];
}

/** Raised when the document cannot be read as a session map at all. */
export class SessionJsonError extends Error {
  readonly issues: ParseIssue[];

  constructor(message: string, issues: ParseIssue[] = []) {
    super(message);
    this.name = 'SessionJsonError';
    this.issues = issues;
  }
}

const IMPORTABLE_PROTOCOLS = new Set(['http:', 'https:', 'file:']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Serializes sessions to the compact backup format:
 *
 *   {
 *     "Work": ["https://example.com/", "https://another.example/"]
 *   }
 *
 * Duplicate session names get a numeric suffix so no session is lost.
 */
export function sessionsToJson(sessions: readonly Session[]): string {
  const document: Record<string, string[]> = {};
  const usedKeys = new Set<string>();

  for (const session of sessions) {
    let key = session.name;
    let suffix = 2;
    while (usedKeys.has(key.toLowerCase())) {
      key = `${session.name} (${suffix})`;
      suffix += 1;
    }
    usedKeys.add(key.toLowerCase());
    document[key] = session.tabs.map(tab => tab.url);
  }

  return `${JSON.stringify(document, null, '\t')}\n`;
}

/** Parses session.json text into importable sessions. */
export function parseSessionsJson(text: string): ParseSessionsResult {
  let document: unknown;
  try {
    document = JSON.parse(text);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const issue: ParseIssue = {
      path: 'session.json',
      message,
      severity: 'error',
    };
    throw new SessionJsonError(`Invalid JSON: ${message}`, [issue]);
  }

  if (Array.isArray(document)) {
    throw new SessionJsonError('Expected a JSON object mapping session names to lists of URLs.');
  }

  return normalizeSessionsDocument(document);
}

/**
 * Validates an already-parsed value (e.g. a message payload) as a session map.
 * Accepts either the exported JSON shape (name -> URL list) or an internal list
 * of `{ name, tabs }` objects. Used by the background worker to defend against
 * malformed imports.
 */
export function normalizeSessionsDocument(document: unknown): ParseSessionsResult {
  if (Array.isArray(document)) return normalizeSessionObjects(document);
  if (!isPlainObject(document)) {
    throw new SessionJsonError('Expected a JSON object mapping session names to lists of URLs.');
  }

  const issues: ParseIssue[] = [];
  const sessions: ImportedSession[] = [];
  const entries = Object.entries(document);

  if (entries.length === 0) {
    issues.push({ path: 'root', message: 'No sessions found in the file.', severity: 'error' });
  }

  entries.forEach(([rawName, rawTabs], sessionIndex) => {
    const name = rawName.trim();
    if (name === '') {
      issues.push({ path: `sessions[${sessionIndex}]`, message: 'Session name cannot be empty.', severity: 'error' });
      return;
    }

    if (!Array.isArray(rawTabs)) {
      issues.push({ path: name, message: 'Session value must be a list of URLs.', severity: 'error' });
      return;
    }

    const tabs = normalizeTabs(rawTabs, name, issues);
    sessions.push({ name, tabs });
  });

  return { sessions, issues };
}

function normalizeSessionObjects(items: unknown[]): ParseSessionsResult {
  const issues: ParseIssue[] = [];
  const sessions: ImportedSession[] = [];

  if (items.length === 0) {
    issues.push({ path: 'root', message: 'No sessions found in the file.', severity: 'error' });
  }

  items.forEach((raw, sessionIndex) => {
    const path = `sessions[${sessionIndex}]`;
    if (!isPlainObject(raw)) {
      issues.push({ path, message: 'Session must be an object with a name and tabs.', severity: 'error' });
      return;
    }
    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    if (name === '') {
      issues.push({ path: `${path}.name`, message: 'Session needs a non-empty "name".', severity: 'error' });
      return;
    }
    if (!Array.isArray(raw.tabs)) {
      issues.push({ path: `${path}.tabs`, message: 'Session needs a "tabs" list.', severity: 'error' });
      return;
    }
    sessions.push({ name, tabs: normalizeTabs(raw.tabs, name, issues) });
  });

  return { sessions, issues };
}

function normalizeTabs(rawTabs: unknown[], pathPrefix: string, issues: ParseIssue[]): ImportedTab[] {
  const tabs: ImportedTab[] = [];
  const seenUrls = new Set<string>();

  rawTabs.forEach((raw, tabIndex) => {
    const path = `${pathPrefix}[${tabIndex}]`;
    const tab = normalizeTab(raw, path, issues);
    if (tab === null) return;
    if (seenUrls.has(tab.url)) {
      issues.push({ path, message: `Duplicate tab URL "${tab.url}" skipped.`, severity: 'warning' });
      return;
    }
    seenUrls.add(tab.url);
    tabs.push({ ...tab, index: tabs.length });
  });

  return tabs;
}

function normalizeTab(raw: unknown, path: string, issues: ParseIssue[]): ImportedTab | null {
  const rawUrl = typeof raw === 'string'
    ? raw
    : isPlainObject(raw) && typeof raw.url === 'string'
      ? raw.url
      : undefined;

  if (rawUrl === undefined || rawUrl.trim() === '') {
    issues.push({ path, message: 'Tab must be a non-empty URL string.', severity: 'error' });
    return null;
  }

  const url = rawUrl.trim();
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    issues.push({ path, message: `"${url}" is not a valid URL.`, severity: 'error' });
    return null;
  }
  if (!IMPORTABLE_PROTOCOLS.has(parsedUrl.protocol)) {
    issues.push({
      path,
      message: `"${url}" uses ${parsedUrl.protocol} — only http, https and file tabs can be imported.`,
      severity: 'error',
    });
    return null;
  }

  const rawTitle = isPlainObject(raw) && typeof raw.title === 'string'
    ? raw.title.trim()
    : '';

  return {
    url,
    // Titles supplied by structured payloads are kept; URL-only backups get
    // their real title filled in by the background import resolver.
    title: rawTitle,
    favIconUrl: '',
    index: 0,
  };
}
