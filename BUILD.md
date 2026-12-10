# Building Tab Sessionizer for Firefox

This document describes how to reproduce the Firefox package submitted to
addons.mozilla.org (AMO) from the source archive.

## Build environment

- OS: Linux x86_64 (built on NixOS 26.05). The commands also work on macOS and
  Windows with the same Node.js version.
- Node.js: **20 or newer** (`engines.node`). The submitted build was produced
  with **Node.js 24.22.3**.
- npm: **10 or newer**. The submitted build was produced with **npm 11.19.1**.
- All other build tools are installed from `package-lock.json` by `npm ci`:
  - esbuild **0.28.0** (TypeScript bundling)
  - typescript **6.0.2** (type checking only, `--noEmit`)
  - web-ext **8.10.0** (packaging for AMO)
  - vitest **4.1.3** (tests)

Install Node.js from <https://nodejs.org/> or with a version manager such as
nvm. npm is included with Node.js.

## Exact build steps

```bash
npm ci
npm run package:firefox
```

Output:

```
web-ext-artifacts/tab_sessionizer-1.1.2.zip
```

`npm run package:firefox` runs:

1. `npm run build:firefox`, which runs `node scripts/build.mjs --firefox`.
2. `web-ext build -s dist-firefox -a web-ext-artifacts --overwrite-dest`.

`scripts/build.mjs` performs all technical steps:

- bundles the three TypeScript entry points with esbuild:
  - `src/background/index.ts` → `dist-firefox/background.js`
  - `src/content/index.ts` → `dist-firefox/content.js`
  - `src/options/index.ts` → `dist-firefox/options.js`
- copies `manifest.firefox.json` to `dist-firefox/manifest.json`
- copies `options.html` and the icon PNGs into `dist-firefox/`

The submitted build was **not minified** (`NODE_ENV` was not set to
`production`). Setting `NODE_ENV=production` would minify the bundles, but that
is not how the submitted ZIP was produced.

## Verification

```bash
npm run typecheck
npm test
npm run verify:firefox
npm run lint:firefox
```

## Source layout

- `src/background/` — background event page (sessions, commands, tab groups)
- `src/content/` — keyboard-driven overlay injected into pages
- `src/options/` — session.json import/export page
- `src/shared/` — shared types, messages, storage keys, browser capabilities
- `scripts/build.mjs` — Firefox/Chrome build script
- `scripts/verify-firefox.mjs` — validates the Firefox package
- `manifest.firefox.json` — Firefox MV3 manifest
- `manifest.json` — Chrome MV3 manifest (not used by the Firefox build)
- `options.html` — options/import page markup
- `src/content/ui/styles.ts` — overlay CSS, returned as a string

## Notes for reviewers

- The Firefox build uses `manifest.firefox.json`, not `manifest.json`.
- The source archive contains the original TypeScript sources, static HTML,
  icons, tests, and build scripts. No transpiled or minified JavaScript is
  included in the source archive.
- The extension stores sessions in `browser.storage.sync`; active-window state
  is stored locally.
- Build commit: `6a01b05` (plus this documentation commit).
