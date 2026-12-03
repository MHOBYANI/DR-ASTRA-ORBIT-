import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative paths so the built site works on GoDaddy root or a subfolder.
  base: './',
  plugins: [react()],
  server: {
    watch: {
      ignored: [
        '**/*.pdf',
        '**/*.docx',
        '**/*.pptx',
        '**/*.py',
        '**/*.tmp',
        '**/~$*',
        '**/presentation_assets/**',
        '**/godaddy-upload/**',
      ],
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
