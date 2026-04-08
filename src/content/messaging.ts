import type { Push } from '../shared/messages.js';
import { sendMessage as _sendMessage } from '../shared/messages.js';

// Re-export the typed sendMessage for use in content script actions
export { _sendMessage as sendMessage };

// Handler for background→content pushes (registered at content script startup)
type PushHandler = (push: Push) => void;
const pushHandlers: PushHandler[] = [];

export function onPush(handler: PushHandler): void {
  pushHandlers.push(handler);
}

export function registerPushListener(): void {
  chrome.runtime.onMessage.addListener((message: Push) => {
    for (const handler of pushHandlers) {
      handler(message);
    }
  });
}
