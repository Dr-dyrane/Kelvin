import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Keep the shared runtime and study modules statically preloaded so
    // the service worker caches them with the rest of the offline shell.
    rollupOptions: { output: {
      onlyExplicitManualChunks: true,
      manualChunks(id) {
        if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
        if (/\/src\/(humanLessons|studySupplements)\.js$/.test(id)) return 'lesson-copy';
        if (/\/src\/(PtReferenceBrowser\.jsx|ptReferenceSeries\.js)$/.test(id)) return 'reference-explorer';
        if (/\/src\/(CoreBenchScenes\.jsx|coreBenchScenes\.js)$/.test(id)) return 'core-art';
        if (/\/src\/(StoryPlayer|ReelIllustration)\.jsx$/.test(id)) return 'stories';
      },
    } },
  }
});
