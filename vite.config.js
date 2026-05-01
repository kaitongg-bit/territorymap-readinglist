import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { takeawaysApiPlugin } from './takeaways-api-plugin.js';

/** GitHub Pages project site: set VITE_BASE_PATH=/repo-name/ when building (see GitHub workflow). */
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), takeawaysApiPlugin()],
});
