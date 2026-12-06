import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Vite preloads this dependency from HTML, so the service worker
    // caches it alongside the entry and stylesheet for offline study.
    rollupOptions: { output: { manualChunks: { react: ['react', 'react-dom'], 'lesson-copy': ['./src/humanLessons.js', './src/studySupplements.js'] } } }
  }
});
