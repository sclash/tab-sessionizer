import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { GROUP_COLORS } from './constants.js';
import type { GroupColor, Session } from './types.js';

export const SESSION_YAML_VERSION = 1;

/** A tab as it appears in session.yaml, normalized for import. */
export interface ImportedTab {
  url: string;
  title: string;
  favIconUrl: string;
  index: number;
}

/** A session as it appears in session.yaml, normalized for import. */
export interface ImportedSession {
  id?: string;
  name: string;
  color?: GroupColor;
  createdAt?: number;
  lastUsed?: number;
  tabs: ImportedTab[];
}

export type IssueSeverity = 'warning' | 'error';

export interface YamlIssue {
  path: string;
  message: string;
  severity: IssueSeverity;
}

export interface ParseSessionsResult {
  sessions: ImportedSession[];
  issues: YamlIssue[];
}

/** Raised when the document cannot be read as a session list at all. */
export class SessionYamlError extends Error {
  readonly issues: YamlIssue[];

  constructor(message: string, issues: YamlIssue[] = []) {
    super(message);
    this.name = 'SessionYamlError';
    this.issues = issues;
  }
}

const IMPORTABLE_PROTOCOLS = new Set(['http:', 'https:', 'file:']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Date);
}

function isGroupColor(value: string): value is GroupColor {
  return (GROUP_COLORS as readonly string[]).includes(value);
}

function formatYamlError(err: unknown): string {
  if (err instanceof Error) {
    const linePos = (err as Error & { linePos?: Array<{ line: number; col: number }> }).linePos?.[0];
    if (linePos !== undefined) {
      return `line ${linePos.line}, column ${linePos.col}: ${err.message}`;
    }
    return err.message;
  }
  return String(err);
}

/**
 * Serializes sessions into a human-editable session.yaml document.
 * Timestamps are emitted as ISO-8601 strings so they can be edited by hand.
 */
export function sessionsToYaml(sessions: readonly Session[], exportedAt: Date = new Date()): string {
  const document = {
    version: SESSION_YAML_VERSION,
    exportedAt: exportedAt.toISOString(),
    sessions: sessions.map(session => ({
      id: session.id,
      name: session.name,
      color: session.color,
      createdAt: new Date(session.createdAt).toISOString(),
      lastUsed: new Date(session.lastUsed).toISOString(),
      tabs: session.tabs.map(tab => {
        const entry: Record<string, unknown> = { url: tab.url };
        if (tab.title !== '') entry.title = tab.title;
        if (tab.favIconUrl !== '') entry.favIconUrl = tab.favIconUrl;
        entry.index = tab.index;
        return entry;
      }),
    })),
  };

  const header = [
    '# Tab Sessionizer sessions',
    '# Edit this file, then press "Apply YAML" on the extension settings page.',
    '# Each session needs a name and a list of tabs (a tab is a URL or an object',
    '# with url/title/favIconUrl/index). "title" and "favIconUrl" are optional and',
    '# fall back to values derived from the URL when missing. Removing "id" creates',
    '# a new session; keeping it updates the matching session.',
    '',
  ].join('\n');

  return `${header}${stringifyYaml(document, { lineWidth: 0 })}`;
}

/**
 * Parses session.yaml text into importable sessions.
 * Throws SessionYamlError when the document shape is fundamentally wrong.
 * Bad individual sessions/tabs are reported as errors in `issues` and skipped.
 */
export function parseSessionsYaml(text: string): ParseSessionsResult {
  let document: unknown;
  try {
    document = parseYaml(text, { uniqueKeys: true });
  } catch (err) {
    const issue: YamlIssue = {
      path: 'session.yaml',
      message: formatYamlError(err),
      severity: 'error',
    };
    throw new SessionYamlError(`Invalid YAML: ${issue.message}`, [issue]);
  }
  return normalizeSessionsDocument(document);
}

/**
 * Validates an already-parsed value (e.g. a message payload) as a session list.
 * Used by the background worker to defend against malformed imports.
 */
export function normalizeSessionsDocument(document: unknown): ParseSessionsResult {
  const issues: YamlIssue[] = [];
  const sessions: ImportedSession[] = [];

  if (document === null || document === undefined) {
    throw new SessionYamlError('The file is empty. Expected a "sessions" list.', issues);
  }

  let rawSessions: unknown[];
  if (Array.isArray(document)) {
    rawSessions = document;
  } else if (isPlainObject(document)) {
    const version = document.version;
    if (version !== undefined && version !== SESSION_YAML_VERSION && version !== String(SESSION_YAML_VERSION)) {
      issues.push({
        path: 'version',
        message: `Unsupported version ${String(version)}; expected ${SESSION_YAML_VERSION}. Trying anyway.`,
        severity: 'warning',
      });
    }
    const raw = document.sessions;
    if (!Array.isArray(raw)) {
      throw new SessionYamlError('Expected a top-level "sessions" list.', issues);
    }
    rawSessions = raw;
  } else {
    throw new SessionYamlError('Expected a YAML mapping with a "sessions" list, or a list of sessions.', issues);
  }

  const seenIds = new Set<string>();

  rawSessions.forEach((rawSession, sessionIndex) => {
    const path = `sessions[${sessionIndex}]`;
    if (!isPlainObject(rawSession)) {
      issues.push({ path, message: 'Session must be a mapping.', severity: 'error' });
      return;
    }

    const rawName = rawSession.name;
    if (typeof rawName !== 'string' || rawName.trim() === '') {
      issues.push({ path: `${path}.name`, message: 'Session needs a non-empty "name".', severity: 'error' });
      return;
    }
    const name = rawName.trim();

    let id: string | undefined;
    const rawId = rawSession.id;
    if (rawId !== undefined && rawId !== null) {
      if (typeof rawId !== 'string' || rawId.trim() === '') {
        issues.push({ path: `${path}.id`, message: '"id" must be a string; it will be generated.', severity: 'warning' });
      } else if (seenIds.has(rawId.trim())) {
        issues.push({
          path: `${path}.id`,
          message: `Duplicate session id "${rawId.trim()}"; a new id will be generated.`,
          severity: 'warning',
        });
      } else {
        id = rawId.trim();
        seenIds.add(id);
      }
    }

    let color: GroupColor | undefined;
    const rawColor = rawSession.color;
    if (rawColor !== undefined && rawColor !== null) {
      const candidate = typeof rawColor === 'string' ? rawColor.trim().toLowerCase() : '';
      if (isGroupColor(candidate)) {
        color = candidate;
      } else {
        issues.push({
          path: `${path}.color`,
          message: `Unknown color "${String(rawColor)}"; expected one of ${GROUP_COLORS.join(', ')}. A color will be assigned automatically.`,
          severity: 'warning',
        });
      }
    }

    const createdAt = readTimestamp(rawSession.createdAt, `${path}.createdAt`, issues);
    const lastUsed = readTimestamp(rawSession.lastUsed, `${path}.lastUsed`, issues);

    const tabs: ImportedTab[] = [];
    const seenUrls = new Set<string>();
    const rawTabs = rawSession.tabs;

    if (rawTabs === undefined || rawTabs === null) {
      issues.push({ path: `${path}.tabs`, message: 'Session has no "tabs" list; importing it as an empty session.', severity: 'warning' });
    } else if (!Array.isArray(rawTabs)) {
      issues.push({ path: `${path}.tabs`, message: '"tabs" must be a list.', severity: 'error' });
      return;
    } else {
      rawTabs.forEach((rawTab, tabIndex) => {
        const tabPath = `${path}.tabs[${tabIndex}]`;
        const tab = normalizeTab(rawTab, tabPath, tabIndex, issues);
        if (tab === null) return;
        if (seenUrls.has(tab.url)) {
          issues.push({ path: tabPath, message: `Duplicate tab URL "${tab.url}" skipped.`, severity: 'warning' });
          return;
        }
        seenUrls.add(tab.url);
        tabs.push(tab);
      });
    }

    const session: ImportedSession = { name, tabs };
    if (id !== undefined) session.id = id;
    if (color !== undefined) session.color = color;
    if (createdAt !== undefined) session.createdAt = createdAt;
    if (lastUsed !== undefined) session.lastUsed = lastUsed;
    sessions.push(session);
  });

  if (sessions.length === 0 && !issues.some(issue => issue.severity === 'error')) {
    issues.push({ path: 'sessions', message: 'No sessions found in the file.', severity: 'error' });
  }

  return { sessions, issues };
}

function normalizeTab(
  raw: unknown,
  path: string,
  fallbackIndex: number,
  issues: YamlIssue[],
): ImportedTab | null {
  let rawUrl: unknown;
  let rawTitle: unknown;
  let rawFavIconUrl: unknown;
  let rawIndex: unknown;

  if (typeof raw === 'string') {
    rawUrl = raw;
  } else if (isPlainObject(raw)) {
    rawUrl = raw.url;
    rawTitle = raw.title;
    rawFavIconUrl = raw.favIconUrl;
    rawIndex = raw.index;
  } else {
    issues.push({ path, message: 'Tab must be a URL string or a mapping with a "url".', severity: 'error' });
    return null;
  }

  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    issues.push({ path, message: 'Tab needs a non-empty "url".', severity: 'error' });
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

  if (rawTitle !== undefined && rawTitle !== null && typeof rawTitle !== 'string') {
    issues.push({ path: `${path}.title`, message: '"title" must be a string; it will be derived from the URL.', severity: 'warning' });
  }
  if (rawFavIconUrl !== undefined && rawFavIconUrl !== null && typeof rawFavIconUrl !== 'string') {
    issues.push({ path: `${path}.favIconUrl`, message: '"favIconUrl" must be a string; ignoring it.', severity: 'warning' });
  }

  let index = fallbackIndex;
  if (rawIndex !== undefined && rawIndex !== null) {
    if (typeof rawIndex === 'number' && Number.isFinite(rawIndex) && rawIndex >= 0) {
      index = Math.trunc(rawIndex);
    } else {
      issues.push({ path: `${path}.index`, message: '"index" must be a non-negative number; using list position.', severity: 'warning' });
    }
  }

  return {
    url,
    title: typeof rawTitle === 'string' ? rawTitle.trim() : '',
    favIconUrl: typeof rawFavIconUrl === 'string' ? rawFavIconUrl : '',
    index,
  };
}

function readTimestamp(
  value: unknown,
  path: string,
  issues: YamlIssue[],
): number | undefined {
  if (value === undefined || value === null) return undefined;

  if (typeof value === 'number') {
    if (Number.isFinite(value) && value > 0) return Math.trunc(value);
    issues.push({ path, message: 'Timestamp must be a positive number of milliseconds.', severity: 'warning' });
    return undefined;
  }

  if (value instanceof Date) {
    const ms = value.getTime();
    if (Number.isFinite(ms)) return ms;
    issues.push({ path, message: 'Invalid date.', severity: 'warning' });
    return undefined;
  }

  if (typeof value === 'string') {
    const ms = Date.parse(value);
    if (Number.isFinite(ms) && ms > 0) return ms;
    issues.push({ path, message: `"${value}" is not a valid ISO date.`, severity: 'warning' });
    return undefined;
  }

  issues.push({ path, message: 'Timestamp must be an ISO date or milliseconds since epoch.', severity: 'warning' });
  return undefined;
}
