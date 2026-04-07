import { run as runMigration } from './migration.js';
import { updateIndicator } from './indicator.js';

export function registerLifecycle(): void {
  chrome.runtime.onInstalled.addListener(() => {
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
