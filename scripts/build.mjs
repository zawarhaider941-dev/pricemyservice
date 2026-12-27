import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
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
  const source = join(root, entry.name);
  const destination = join(dist, entry.name);
  await cp(source, destination, { recursive: true });
}

await build({ configFile: resolve(root, 'ui-app/vite.config.js') });
console.log('Existing static SEO pages copied; original uploaded React UI bundle built.');
