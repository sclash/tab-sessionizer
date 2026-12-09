import type { ImportMode, ImportSummary, Session } from '../shared/types.js';
import type { ImportedSession } from '../shared/session-yaml.js';
import { normalizeSessionsDocument } from '../shared/session-yaml.js';
import { listSessions, writeSession } from './session-store.js';
import { performDeleteSession } from './session-cleanup.js';
import { getActiveSessions } from './active-sessions.js';
import { pickColor, tryGetGroup } from './tab-groups.js';
import { uuid } from '../shared/uuid.js';

/**
 * Imports sessions from a parsed session.yaml document.
 *
 * - merge:   sessions matching an existing id (or, failing that, an existing
 *            name) are updated in place; everything else is created.
 * - replace: same matching, then any existing session not present in the
 *            import is deleted.
 */
export async function importSessions(
  rawSessions: ImportedSession[],
  mode: ImportMode,
): Promise<ImportSummary> {
  const summary: ImportSummary = {
    mode,
    created: 0,
    updated: 0,
    deleted: 0,
    skipped: 0,
    errors: [],
  };

  // Defensive re-validation: message payloads can come from any extension context.
  let inputs: ImportedSession[];
  try {
    const normalized = normalizeSessionsDocument(Array.isArray(rawSessions) ? rawSessions : []);
    inputs = normalized.sessions;
    for (const issue of normalized.issues) {
      if (issue.severity === 'error') {
        summary.errors.push(`${issue.path}: ${issue.message}`);
      }
    }
    if (normalized.issues.some(issue => issue.severity === 'error')) {
      summary.skipped += rawSessions.length > 0 ? rawSessions.length : 1;
      return summary;
    }
  } catch (err) {
    summary.errors.push(err instanceof Error ? err.message : String(err));
    return summary;
  }

  // Replacing with an empty list would silently wipe every session — refuse it.
  // (An explicitly empty document is rejected by the parser anyway.)
  if (mode === 'replace' && inputs.length === 0) {
    summary.errors.push('Refusing to replace all sessions with an empty list.');
    return summary;
  }

  const existing = await listSessions();
  const byId = new Map(existing.map(session => [session.id, session]));
  const byName = new Map<string, Session>();
  for (const session of existing) {
    if (!byName.has(session.name)) byName.set(session.name, session);
  }

  const now = Date.now();
  const usedIds = new Set<string>();
  const written: Session[] = [];

  for (const input of inputs) {
    const idMatch = input.id !== undefined ? byId.get(input.id) : undefined;
    const nameMatch = byName.get(input.name);
    const target = idMatch ?? nameMatch;

    if (target !== undefined && usedIds.has(target.id)) {
      summary.errors.push(`"${input.name}": matches a session that was already imported; skipped.`);
      summary.skipped += 1;
      continue;
    }

    const id = target?.id ?? input.id ?? uuid();
    const session: Session = {
      id,
      name: input.name,
      tabs: input.tabs.map(tab => ({ ...tab })),
      createdAt: target?.createdAt ?? input.createdAt ?? now,
      lastUsed: input.lastUsed ?? target?.lastUsed ?? now,
      color: input.color ?? target?.color ?? pickColor(id),
    };

    // Mark a matched session as claimed before writing: if the write fails
    // (for example on quota), replace mode must not delete the original.
    if (target !== undefined) usedIds.add(target.id);

    const result = await writeSession(session);
    if (!result.ok) {
      summary.errors.push(`"${session.name}": ${result.error?.message ?? 'could not be saved'}`);
      continue;
    }

    usedIds.add(id);
    written.push(session);
    if (target !== undefined) summary.updated += 1;
    else summary.created += 1;
  }

  if (mode === 'replace') {
    for (const session of existing) {
      if (usedIds.has(session.id)) continue;
      try {
        await performDeleteSession(session.id);
        summary.deleted += 1;
      } catch (err) {
        summary.errors.push(`"${session.name}": could not be deleted — ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  await syncGroupTitles(written);

  return summary;
}

/** Keeps live Chrome tab groups in sync with renamed/recolored sessions. */
async function syncGroupTitles(sessions: readonly Session[]): Promise<void> {
  if (sessions.length === 0) return;
  const byId = new Map(sessions.map(session => [session.id, session]));
  const activeSessions = await getActiveSessions();

  for (const entries of Object.values(activeSessions)) {
    for (const entry of entries) {
      const session = byId.get(entry.sessionId);
      if (session === undefined || entry.groupId === undefined) continue;
      const group = await tryGetGroup(entry.groupId);
      if (group === null) continue;
      try {
        await chrome.tabGroups.update(entry.groupId, {
          title: session.name,
          color: session.color,
        });
      } catch { /* group may have been closed */ }
    }
  }
}
