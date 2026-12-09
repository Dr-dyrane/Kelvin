import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The launch mark is inline; emit app CSS as non-render-blocking so it can
// paint even when the stylesheet stalls. main.jsx waits before mounting.
const nonBlockingAppStyles = {
  name: 'kelvin-non-blocking-app-styles',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      if (!ctx.bundle) return html;
      return html.replace(/<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="\/assets\/[^"]+\.css")[^>]*>/g, (link) =>
        link.replace(/>$/, ' media="print" data-kelvin-app-style onload="this.media=\'all\'" onerror="this.dataset.failed=\'true\'">'));
    },
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), nonBlockingAppStyles],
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
        if (/\/src\/(StudyHub|studyReminders)\.jsx$/.test(id)) return 'study-hub';
        if (/\/src\/(StoryPlayer|ReelIllustration)\.jsx$/.test(id)) return 'stories';
        // The guided equipment lessons use ordinary static imports. Splitting
        // their illustrations out keeps the entry less crowded while retaining
        // HTML module-preload and first-install offline support.
        if (/\/src\/Type(?:OneLesson|Visual|(?:Two|Three)[A-Z][A-Za-z]+)\.jsx$/.test(id)) return 'equipment-lessons';
      },
    } },
  }
});
