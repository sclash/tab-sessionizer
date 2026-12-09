import * as esbuild from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, existsSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '..');

const isProd = process.env.NODE_ENV === 'production';
const isWatch = process.argv.includes('--watch');

const buildOptions = {
  entryPoints: {
    background: join(ROOT, 'src/background/index.ts'),
    content: join(ROOT, 'src/content/index.ts'),
    options: join(ROOT, 'src/options/index.ts'),
  },
  bundle: true,
  format: /** @type {const} */ ('iife'),
  platform: /** @type {const} */ ('browser'),
  target: 'chrome120',
  outdir: join(ROOT, 'dist'),
  sourcemap: !isProd,
  minify: isProd,
  logLevel: /** @type {const} */ ('info'),
};

function copyStatics() {
  mkdirSync(join(ROOT, 'dist'), { recursive: true });
  copyFileSync(join(ROOT, 'manifest.json'), join(ROOT, 'dist/manifest.json'));
  copyFileSync(join(ROOT, 'options.html'), join(ROOT, 'dist/options.html'));
  // Copy icons
  const iconsDir = join(ROOT, 'icons');
  if (existsSync(iconsDir)) {
    mkdirSync(join(ROOT, 'dist/icons'), { recursive: true });
    for (const f of readdirSync(iconsDir)) {
      copyFileSync(join(iconsDir, f), join(ROOT, 'dist/icons', f));
    }
  }
  // Also copy any .png files at root (legacy icon location)
  for (const f of readdirSync(ROOT)) {
    if (f.endsWith('.png')) copyFileSync(join(ROOT, f), join(ROOT, 'dist', f));
  }
}

if (isWatch) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  copyStatics();
  console.log('Watching...');
} else {
  await esbuild.build(buildOptions);
  copyStatics();
}
