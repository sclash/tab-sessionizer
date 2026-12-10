# Privacy Policy — Tab Sessionizer

**Effective date:** December 6, 2026

Tab Sessionizer is a browser extension for Chrome and Firefox that saves, restores, and searches browser tab sessions from a keyboard-driven overlay. This policy explains what data the extension handles, how it is used, and how you can remove it.

## Data the extension handles

When you save a session, the extension reads the tabs in the current window through the browser's `tabs` API and stores:

- the URL, title, favicon URL, and position of each saved tab;
- the session name you enter, plus creation/usage timestamps and a tab-group color;
- the IDs of sessions currently active in a window, together with their tab-group IDs on browsers that support tab groups. This active-window state is stored locally and is not synced.

During a JSON import, the extension makes a direct network request to each imported `http` or `https` URL to read that page's `<title>`, so imported tabs show their real name instead of the URL. These requests omit cookies, the page content is discarded after the title is read, and only the resulting title is stored.

Saved sessions, the session index, and the schema version are stored with the browser's sync storage (`chrome.storage.sync` / `browser.storage.sync`; Chrome Sync or Firefox Sync) so sessions can follow your signed-in browser profile. Saved sessions contain tab URLs and titles, which is why the Firefox build declares `browsingActivity` and `websiteContent` in its data collection permissions. Active-window state and a one-time migration backup use `chrome.storage.local`. The developer does not operate a server and does not receive this data.

The extension injects a small in-page overlay to display the session UI. While the UI is open, the overlay listens for the extension's keyboard shortcuts. It does not read, collect, or modify page text, form data, cookies, or network requests.

## How the data is used

The data is used only to provide the extension's single purpose: saving, organizing, restoring, and searching tab sessions, and grouping the tabs that belong to an active session.

The extension does **not** use your data for advertising, profiling, analytics, or any purpose unrelated to session management.

## Sharing

The developer does **not** sell, rent, or share your data with third parties. No analytics, tracking, or advertising services are included.

Chrome Sync is a Google service and Firefox Sync is a Mozilla service. Data stored through either service is handled by that provider under its privacy terms. The developer has no access to your sync account or the data stored there.

## Retention and deletion

Sessions remain available until you delete them in the extension. Deleting a session removes it from the extension's session index. Uninstalling the extension removes its local extension storage.

Data stored in a sync service may remain in your account after deletion from the extension. You can delete sessions in the extension UI or manage synced browser data through your account settings.

## Security

Data is stored using the browser's extension storage APIs. The extension does not transmit data to the developer. Transmissions performed by Chrome Sync or Firefox Sync are handled by the respective provider.

## Limited Use disclosure

Tab Sessionizer's use of user data complies with the Chrome Web Store User Data Policy and the Firefox Add-on Policies, including their Limited Use requirements:

- Data is used only to provide or improve the extension's single purpose.
- Data is not sold or transferred to third parties.
- Data is not used or transferred for personalized advertising.
- No human reads user data, except as required by law, for security, or with the user's explicit consent.

## Changes

If this policy changes, the updated version will be published at this URL with a new effective date.

## Contact

Questions about this policy or the extension's data handling:

<https://github.com/sclash/tab-sessionizer/issues>
