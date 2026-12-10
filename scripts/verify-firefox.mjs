import { readFileSync, existsSync, statSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist-firefox');
const errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

const manifestPath = join(OUT, 'manifest.json');
check(
  existsSync(manifestPath),
  'dist-firefox/manifest.json is missing — run `npm run build:firefox` first',
);

if (existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  check(manifest.manifest_version === 3, 'manifest_version must be 3');
  check(
    Array.isArray(manifest.background?.scripts),
    'background.scripts must be an array — Firefox MV3 does not support background.service_worker',
  );
  check(!manifest.background?.service_worker, 'background.service_worker is Chrome-only');
  check(
    (manifest.permissions ?? []).includes('tabGroups'),
    'missing the "tabGroups" permission required by Firefox 139+',
  );
  check(
    Array.isArray(manifest.content_scripts) && manifest.content_scripts.length > 0,
    'manifest has no content_scripts entry',
  );
  const consent = manifest.browser_specific_settings?.gecko?.data_collection_permissions;
  check(
    consent !== undefined && Array.isArray(consent.required) && consent.required.length > 0,
    'missing browser_specific_settings.gecko.data_collection_permissions.required (AMO requires it)',
  );
  const minVersion = manifest.browser_specific_settings?.gecko?.strict_min_version;
  check(
    minVersion !== undefined && Number.parseFloat(minVersion) >= 140,
    `strict_min_version must be 140 or newer for built-in data consent (got ${String(minVersion)})`,
  );
}

for (const file of ['background.js', 'content.js', 'options.js', 'options.html']) {
  const path = join(OUT, file);
  check(existsSync(path) && statSync(path).size > 0, `${file} is missing or empty`);
}

// The Firefox bundle must use the promise-based `browser` namespace. A `chrome.`
// reference means the Chrome build was copied into dist-firefox by mistake.
for (const file of ['background.js', 'content.js', 'options.js']) {
  const path = join(OUT, file);
  if (!existsSync(path)) continue;
  const source = readFileSync(path, 'utf8');
  check(!/\bchrome\./.test(source), `${file} still references chrome.* — rebuild with \`npm run build:firefox\``);
}

if (errors.length > 0) {
  console.error('Firefox build check failed:');
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}

console.log('Firefox build check passed: dist-firefox is a valid Firefox MV3 package.');
