import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const localizedJsx = fileURLToPath(new URL('./src/i18n-jsx.js', import.meta.url));

export default defineConfig({
  plugins: [react({ jsxImportSource: 'festival-i18n' })],
  resolve: {
    alias: {
      'festival-i18n/jsx-runtime': localizedJsx,
      'festival-i18n/jsx-dev-runtime': localizedJsx,
    },
  },
  base: './',
});
