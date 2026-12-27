import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
export default {
  plugins: {
    tailwindcss: { config: resolve(root, 'tailwind.config.js') },
    autoprefixer: {},
  },
};
