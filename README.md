# Tab Sessionizer - Chrome Extension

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

Watch mode (rebuilds on file change):
```bash
npm run watch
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


Google Chrome extension to create and manage browser sessions.
Sessions are in sync with the Google Account.


- `Alt+W` to open/close the UI in `google-chrome` and `firefox`
- `Esc` to exit `insert` mode and switch to `normal` mode
- `q` in `normal` mode to close the UI
- `j` / `k` move, `l` / `h` enter and leave a session
- `Enter` opens the selected session; `ff` searches every saved tab
- `?` in `normal` mode to display shortcuts (`j`/`k` move, `i` filters the help window)

- `Alt+N` Add all tabs to a new session
- `Alt+T` Add current tab to a session (press `N` in the picker to create a new one)
- `Alt+Y` Add current tab to a saved session
- Additional commands, such as clean exit, can be assigned at `chrome://extensions/shortcuts`

## Export / import sessions (`session.yaml`)

Open **chrome://extensions → Tab Sessionizer → Details → Extension options**
(or right-click the toolbar icon → Options). The settings page shows every
saved session as a `session.yaml` document that you can edit in place.

- **Download session.yaml** saves the editor content as a file; **Copy YAML**
  puts it on the clipboard.
- **Import from file…** loads an existing `session.yaml` into the editor.
- **Apply YAML** validates the document and writes it back to Chrome Sync
  (`Ctrl/Cmd+S` works too).
- **Merge** (default) updates sessions matched by `id`, falling back to an
  exact `name` match, and adds the rest.
- **Replace** does the same and also deletes saved sessions that are not in
  the file.

Only `http`, `https` and `file` URLs can be imported. Errors and warnings are
listed above the editor, and an import with errors is not applied. `title` and
`favIconUrl` are optional: tabs without them display a readable title derived
from the URL and `<origin>/favicon.ico` respectively.

```yaml
version: 1
sessions:
  - name: Work                 # required
    id: 5f0c…                  # optional — keep it to update an existing session
    color: blue                # optional
    tabs:
      - url: https://example.com/
        title: Example                                # optional — derived from the URL when omitted
      - https://another.example/   # URL-only tabs are allowed
```

## Privacy

Sessions are stored in Chrome Sync; the extension has no analytics or external servers. See [PRIVACY.md](PRIVACY.md) for the full policy.

## Note

Some of the keybindings might conflict with other extensions such as [vimium](https://chromewebstore.google.com/detail/vimium/dbepggeogbaibhgnhhndojpepiihcmeb)
- In `chrome` `vimium` is handled specifically as it is another extension that I use
