// IMPORTANT: This file is bundled as an IIFE for the MV3 Service Worker.
// Never use top-level await here. Wrap async init work in:
//   (async () => { ... })();
import { detectVimium } from './vimium.js';
import { registerLifecycle } from './lifecycle.js';
import { registerCommands } from './commands.js';
import { registerMessaging } from './messaging.js';
import { registerTabWatchers } from './tab-watcher.js';

// Register all listeners synchronously at top level (required for MV3 SW restart)
registerLifecycle();
registerCommands();
registerMessaging();
registerTabWatchers();

// Vimium detection is async but non-critical — fire and forget
void detectVimium();
