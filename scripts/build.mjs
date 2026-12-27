import { cp, copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import { resolve, relative, sep, join } from 'node:path';
import { build } from 'vite';

const root = process.cwd();
const dist = resolve(root, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const excluded = new Set([
  '.git', '.vercel', 'node_modules', 'dist', 'ui-app', 'scripts',
  'package.json', 'package-lock.json', 'vercel.json',
]);

for (const entry of await readdir(root, { withFileTypes: true })) {
  if (excluded.has(entry.name)) continue;
  await cp(join(root, entry.name), join(dist, entry.name), { recursive: true });
}

await build({ configFile: resolve(root, 'ui-app/vite.config.js') });
await copyFile(
  resolve(dist, 'assets/pms-ui/style.css'),
  resolve(dist, 'assets/pms-ui/pms-ui.css')
);
console.log('Existing static SEO pages copied; uploaded React UI bundle and stylesheet built.');
