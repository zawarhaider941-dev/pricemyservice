import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';
import { build } from 'vite';

const root = process.cwd();
const dist = resolve(root, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const excluded = new Set(['.git', '.vercel', 'node_modules', 'dist', 'ui-app', 'scripts']);
await cp(root, dist, {
  recursive: true,
  filter: (source) => {
    const rel = relative(root, source);
    if (!rel) return true;
    const first = rel.split(sep)[0];
    return !excluded.has(first) && rel !== 'package.json' && rel !== 'package-lock.json' && rel !== 'vercel.json';
  },
});
await build({ configFile: resolve(root, 'ui-app/vite.config.js') });
console.log('Existing static SEO pages copied; original uploaded React UI bundle built.');
