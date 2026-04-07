import * as esbuild from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const isProd = process.env.NODE_ENV === 'production';
const isWatch = process.argv.includes('--watch');

const buildOptions = {
  entryPoints: {
    background: 'src/background/index.ts',
    content: 'src/content/index.ts',
  },
  bundle: true,
  format: /** @type {const} */ ('iife'),
  platform: /** @type {const} */ ('browser'),
  target: 'chrome120',
  outdir: 'dist',
  sourcemap: !isProd,
  minify: isProd,
  logLevel: /** @type {const} */ ('info'),
};

function copyStatics() {
  mkdirSync('dist', { recursive: true });
  copyFileSync('manifest.json', 'dist/manifest.json');
  // Copy icons
  const iconsDir = 'icons';
  if (existsSync(iconsDir)) {
    mkdirSync('dist/icons', { recursive: true });
    for (const f of readdirSync(iconsDir)) {
      copyFileSync(join(iconsDir, f), join('dist/icons', f));
    }
  }
  // Also copy any .png files at root (legacy icon location)
  for (const f of readdirSync('.')) {
    if (f.endsWith('.png')) copyFileSync(f, join('dist', f));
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
