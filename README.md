# Tab Sessionizer - Browser Extension

[![Tab Sessionizer demo](screenshots/tab-sessionizer-demo.webp)](screenshots/tab-sessionizer-demo.mp4)

*A 40-second keyboard-only tour: open the palette, navigate sessions, inspect tabs, search every saved tab, filter the help window, save a window as a session, and quit. Click the preview for the full-quality MP4.*

## Build

Install dependencies:
```bash
npm install
```

Build for development (with source maps):
```bash
npm run build
```

Build for production:
```bash
NODE_ENV=production npm run build
```

Build the Firefox package:
```bash
npm run build:firefox
```

Watch mode (rebuilds on file change):
```bash
npm run watch
npm run watch:firefox
```

Run tests:
```bash
npm test
```

Type checking:
```bash
npm run typecheck
```

## Loading in Chrome

1. Run `npm run build`
2. Open Chrome → `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" → select the `dist/` folder

![](tab-sessionizer-128.png "Title")

## Loading in Firefox

Recommended one-command dev run (builds, then launches Firefox with the add-on
installed and auto-reloads on changes):

```bash
npm run start:firefox
```

Manual temporary install:

1. Run `npm run build:firefox`
2. Open Firefox → `about:debugging#/runtime/this-firefox`
3. Click "Load Temporary Add-on…" → select **`dist-firefox/manifest.json`**

> Load `dist-firefox/manifest.json`, not the repository-root `manifest.json`
> (that one is the Chrome build) and not `dist/` (Chrome output). Loading the
> wrong one gives an extension that installs but does nothing.
>
> `npm run verify:firefox` checks that `dist-firefox/` is a valid Firefox MV3
> package before you load it.

For a permanent install, zip the contents of `dist-firefox/` and submit to
[addons.mozilla.org](https://addons.mozilla.org/), or load it as an unsigned
add-on in Firefox Developer Edition.

**Firefox version:** requires Firefox 140 or newer. Firefox implements the
same `tabGroups` API as Chrome, so sessions are visually grouped and the
ACTIVE/OPEN badges behave identically. If the `tabGroups` API is unavailable,
the extension falls back to tracking session membership by URL.

**Data consent:** the Firefox build declares `browsingActivity` and
`websiteContent` because saved tab URLs and titles are stored in Firefox Sync.
Firefox shows this in the built-in data collection prompt at install.

**Shortcuts:** `Alt+W` toggles the UI. If your window manager captures `Alt+W`
(a common tiling-WM binding), use `Ctrl+Shift+Space` instead, click the toolbar
icon, or rebind it at `about:addons` → gear → **Manage Extension Shortcuts**.

`Alt+T` and the other `Alt+letter` combinations open Firefox's menus, so the
Firefox build uses `Ctrl+Shift+…` instead:

- `Ctrl+Shift+1` — add all window tabs to a new session
- `Ctrl+Shift+2` — add the current tab to a session
- `Ctrl+Shift+3` — add the current tab to a saved session

The same actions are available inside the palette:

- `n` — new session from the current tab
- `N` — new session from all window tabs
- `a` — add the current tab to the selected session
- `A` — add all window tabs to the selected session

You can rebind any of these at **Manage Extension Shortcuts**.


Browser extension to create and manage browser sessions.
Sessions sync with the browser account (Chrome Sync / Firefox Sync).


- `Alt+W` to open/close the UI in `google-chrome` and `firefox`
  (`Ctrl+Shift+Space` is an alternate Firefox shortcut if `Alt+W` is captured
  by your window manager)
- `Esc` to exit `insert` mode and switch to `normal` mode
- `q` in `normal` mode to close the UI
- `j` / `k` move, `l` / `h` enter and leave a session
- `n` creates a session from the current tab, `N` from all window tabs
- `a` adds the current tab to the selected session, `A` adds all window tabs
  (Firefox uses these instead of `Alt+N/T/Y`, which open its menus)
- `Enter` opens the selected session; `ff` searches every saved tab
- `?` in `normal` mode to display shortcuts (`j`/`k` move, `i` filters the help window)

- `Alt+N` Add all tabs to a new session
- `Alt+T` Add current tab to a session (press `N` in the picker to create a new one)
- `Alt+Y` Add current tab to a saved session
- Additional commands, such as clean exit, can be assigned at `chrome://extensions/shortcuts`

## Export / import sessions (`session.json`)

Open **chrome://extensions → Tab Sessionizer → Details → Extension options**
(or right-click the toolbar icon → Options). The settings page shows every
saved session as a `session.json` document that you can edit in place.

- **Download session.json** saves the editor content as a file; **Copy JSON**
  puts it on the clipboard.
- **Import from file…** loads an existing `session.json` into the editor.
- **Apply JSON** validates the document and writes it back to sync storage
  (`Ctrl/Cmd+S` works too).
- **Merge** (default) updates sessions with the same name and adds the rest.
- **Replace** does the same and also deletes saved sessions that are not in
  the file.

The format is the same as a plain URL backup: session names as keys and a list
of tab URLs as values.

```json
{
  "Work": [
    "https://example.com/",
    "https://another.example/"
  ],
  "Reading": [
    "https://news.ycombinator.com/"
  ]
}
```

Only `http`, `https` and `file` URLs can be imported. Errors and warnings are
listed above the editor, and an import with errors is not applied. Imported
titles are read from each page's real `<title>` (titles already stored for the
same URL are reused); if a page cannot be reached, the display falls back to a
URL-derived label. On Chrome, favicons come from its cached icons (`_favicon`);
Firefox uses `<origin>/favicon.ico`.

## Sync behaviour

Saved sessions, the session index, and the schema version use the browser's
sync storage. On Firefox this requires:

- an add-on ID (`browser_specific_settings.gecko.id`, set to
  `tab-sessionizer@sclash.dev`);
- the user signed in to a Mozilla account;
- **Add-ons** enabled in Firefox's Sync settings (`about:preferences#sync`).

Firefox sync storage allows 100KB total, 8KB per item, and 512 items. Sessions
are chunked by byte size to stay under the per-item limit; if the total quota
is exceeded the extension reports the error instead of failing silently.

Sync is last-write-wins per key, and Firefox syncs about every 10 minutes (or
on **Sync Now**). Editing the same session on two devices at once can overwrite
one side. The extension also discovers sessions from their storage keys, so a
stale session index cannot hide synced sessions.

Active-session and window mappings are machine-local and use `storage.local`;
they are not synced.

## Privacy

Sessions are stored in browser sync storage (Chrome Sync / Firefox Sync); the extension has no analytics or external servers. See [PRIVACY.md](PRIVACY.md) for the full policy.

## Note

Some of the keybindings might conflict with other extensions such as [vimium](https://chromewebstore.google.com/detail/vimium/dbepggeogbaibhgnhhndojpepiihcmeb)
- In `chrome` `vimium` is handled specifically as it is another extension that I use
