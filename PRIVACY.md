# Privacy Policy — Tab Sessionizer

**Effective date:** December 6, 2026

Tab Sessionizer is a Chrome extension that saves, restores, and searches browser tab sessions from a keyboard-driven overlay. This policy explains what data the extension handles, how it is used, and how you can remove it.

## Data the extension handles

When you save a session, the extension reads the tabs in the current window through Chrome's `tabs` API and stores:

- the URL, title, favicon URL, and position of each saved tab;
- the session name you enter, plus creation/usage timestamps and a tab-group color;
- the IDs of sessions currently active in a window, together with their Chrome tab-group IDs.

During a JSON import, the extension makes a direct network request to each imported `http` or `https` URL to read that page's `<title>`, so imported tabs show their real name instead of the URL. These requests omit cookies, the page content is discarded after the title is read, and only the resulting title is stored.

This data is stored with `chrome.storage.sync` (Chrome Sync) so sessions can follow your signed-in Chrome profile, and with `chrome.storage.local` for a one-time migration backup of data from older versions of the extension. The developer does not operate a server and does not receive this data.

The extension injects a small in-page overlay to display the session UI. While the UI is open, the overlay listens for the extension's keyboard shortcuts. It does not read, collect, or modify page text, form data, cookies, or network requests.

## How the data is used

The data is used only to provide the extension's single purpose: saving, organizing, restoring, and searching tab sessions, and grouping the tabs that belong to an active session.

The extension does **not** use your data for advertising, profiling, analytics, or any purpose unrelated to session management.

## Sharing

The developer does **not** sell, rent, or share your data with third parties. No analytics, tracking, or advertising services are included.

Chrome Sync is a Google service, and data stored through it is handled by Google under Google's privacy terms. The developer has no access to your Chrome Sync account or the data stored there.

## Retention and deletion

Sessions remain available until you delete them in the extension. Deleting a session removes it from the extension's session index. Uninstalling the extension removes its local extension storage.

Data stored in Chrome Sync may remain in your Google account after deletion from the extension. You can delete sessions in the extension UI or manage synced Chrome data through your Google account settings.

## Security

Data is stored using Chrome's extension storage APIs. The extension does not transmit data to the developer. Transmissions performed by Chrome Sync are handled by Google.

## Limited Use disclosure

Tab Sessionizer's use of user data complies with the Chrome Web Store User Data Policy, including the Limited Use requirements:

- Data is used only to provide or improve the extension's single purpose.
- Data is not sold or transferred to third parties.
- Data is not used or transferred for personalized advertising.
- No human reads user data, except as required by law, for security, or with the user's explicit consent.

## Changes

If this policy changes, the updated version will be published at this URL with a new effective date.

## Contact

Questions about this policy or the extension's data handling:

<https://github.com/sclash/tab-sessionizer/issues>
