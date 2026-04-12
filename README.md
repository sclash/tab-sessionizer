# Tab Sessionizer - Chrome Extension



https://github.com/user-attachments/assets/70f5dce8-c7a3-44b8-88f5-a6ac29f4a5b7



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


Google Chrome extensions to create and manage browsers sessions
Sessions is in Sync with the Google Acccount


- `Alt+W` to open/close the UI in `google-chrome` and `firerfox`
- `Esc` to exit `insert` mode and switch to `normal` mode
- `?` in `normal` mode to display shortocuts commands

- `Alt+N` Add all tab to New session
- `Alt+T` Add current tab to new session
- `Alt+Y` Add current tab to current session
- `Ctrl+Shift+Q` Deactivate all sessions in the window and close it

## Note

Some of the keybindings might conflict with some of other extensions asuch as [vimium](https://chromewebstore.google.com/detail/vimium/dbepggeogbaibhgnhhndojpepiihcmeb) 
- In `chrome` the `vimium` is handled specifically as it is another extension that I use
