import * as esbuild from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, existsSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '..');

const isProd = process.env.NODE_ENV === 'production';
const isWatch = process.argv.includes('--watch');
const isFirefox = process.argv.includes('--firefox');

const outDir = join(ROOT, isFirefox ? 'dist-firefox' : 'dist');

const buildOptions = {
  entryPoints: {
    background: join(ROOT, 'src/background/index.ts'),
    content: join(ROOT, 'src/content/index.ts'),
    options: join(ROOT, 'src/options/index.ts'),
  },
  bundle: true,
  format: /** @type {const} */ ('iife'),
  platform: /** @type {const} */ ('browser'),
  target: isFirefox ? 'firefox115' : 'chrome120',
  // Firefox's `chrome` namespace is callback-based; `browser` is promise-based.
  // All source awaits the promise API, so alias the identifier for that build.
  define: isFirefox ? { chrome: 'browser' } : {},
  outdir: outDir,
  sourcemap: !isProd,
  minify: isProd,
  logLevel: /** @type {const} */ ('info'),
};

function copyStatics() {
  mkdirSync(outDir, { recursive: true });
  copyFileSync(
    join(ROOT, isFirefox ? 'manifest.firefox.json' : 'manifest.json'),
    join(outDir, 'manifest.json'),
  );
  copyFileSync(join(ROOT, 'options.html'), join(outDir, 'options.html'));
  // Copy icons
  const iconsDir = join(ROOT, 'icons');
  if (existsSync(iconsDir)) {
    mkdirSync(join(outDir, 'icons'), { recursive: true });
    for (const f of readdirSync(iconsDir)) {
      copyFileSync(join(iconsDir, f), join(outDir, 'icons', f));
    }
  }
  // Also copy any .png files at root (legacy icon location)
  for (const f of readdirSync(ROOT)) {
    if (f.endsWith('.png')) copyFileSync(join(ROOT, f), join(outDir, f));
  }
}

if (isWatch) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  copyStatics();
  console.log(`Watching ${isFirefox ? 'Firefox' : 'Chrome'} build...`);
} else {
  await esbuild.build(buildOptions);
  copyStatics();
  console.log(`Built ${isFirefox ? 'Firefox' : 'Chrome'} extension in ${outDir}`);
}
