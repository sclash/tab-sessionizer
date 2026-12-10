import { run as runMigration } from './migration.js';
import { updateIndicator } from './indicator.js';
import { purgeSyncedActiveSessions } from './active-sessions.js';
import { KEYS } from '../shared/storage-keys.js';

export function registerLifecycle(): void {
  // Active-session mappings are window-local and must never be synced.
  void purgeSyncedActiveSessions();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[KEYS.ACTIVE_SESSIONS]?.newValue !== undefined) {
      void chrome.storage.sync.remove(KEYS.ACTIVE_SESSIONS);
    }
  });

  chrome.runtime.onInstalled.addListener(() => {
    void purgeSyncedActiveSessions();
    void runMigration();
  });

  chrome.runtime.onStartup.addListener(() => {
    void (async () => {
      await runMigration();
      // Update indicator for all open windows on startup
      const windows = await chrome.windows.getAll();
      for (const w of windows) {
        if (w.id !== undefined) {
          await updateIndicator(w.id);
        }
      }
    })();
  });
}
