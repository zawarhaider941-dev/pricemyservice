import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
export default {
  content: [resolve(root, 'src/**/*.{js,jsx,ts,tsx}')],
  corePlugins: { preflight: false },
  theme: { extend: {} },
  plugins: [],
};
