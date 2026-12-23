import { readFileSync } from 'node:fs';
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
      const game = Object.values(ctx.bundle).find(x=>x.type==='chunk' && x.facadeModuleId?.endsWith('/serviceCall/ServiceCall.jsx'));
      const offlineGameAssets=new Set();
      const visit=(file)=>{
        if(offlineGameAssets.has(file))return;offlineGameAssets.add(file);
        const chunk=ctx.bundle[file];
        if(chunk?.type==='chunk'){
          for(const dep of chunk.imports)visit(dep);
          for(const css of chunk.viteMetadata?.importedCss??[])offlineGameAssets.add(css);
        }
      };
      if(game)visit(game.fileName);
      const prefetch=[...offlineGameAssets].filter(f=>!html.includes('/'+f)).map(f=>'<link rel="prefetch" href="/'+f+'" data-kelvin-game-asset>').join('');
      return html.replace('</head>',prefetch+'</head>').replace(/<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="\/assets\/[^"]+\.css")[^>]*>/g, (link) =>
        link.replace(/>$/, ' media="print" data-kelvin-app-style onload="this.media=\'all\'" onerror="this.dataset.failed=\'true\'">'));
    },
  },
};

// The loaded bundle and offline shell report the same release. Don't query
// the network: an older cached bundle should identify itself as older.
const worker = readFileSync(new URL('./public/sw.js', import.meta.url), 'utf8');
const releaseVersion = worker.match(/^const CACHE_NAME = 'kelvin-v41-cache-v([1-9]\d*)';$/m)?.[1];
if (!releaseVersion) throw new Error('Kelvin release number is missing from the shell cache name.');

export default defineConfig({
  define: { __KELVIN_RELEASE__: JSON.stringify(releaseVersion) },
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
        // Keep authored banks as static, content-hashed modules so the growing
        // question inventory doesn't inflate the shared runtime or the first
        // entry chunk. Each module is still preloaded and installed offline.
        if (/\/src\/corePracticeCases\.js$/.test(id)) return 'core-practice';
        if (/\/src\/coreDepthCases\.js$/.test(id)) return 'core-depth-cases';
        if (/\/src\/typeTwoDepthCases\.js$/.test(id)) return 'type-two-depth-cases';
        if (/\/src\/(referencePracticeCases|typePracticeBank|typeTwoStudyCases|universalScenarios|typeThreeGuides)\.js$/.test(id)) return 'type-practice';
        if (/\/src\/typeDepthCases\.js$/.test(id)) return 'type-depth-cases';
        if (/\/src\/(coreFieldCases|typeTwoFieldCases)\.js$/.test(id)) return 'field-practice-cases';
        if (/\/src\/benchTransferCases\.js$/.test(id)) return 'bench-transfer-cases';
        if (/\/src\/airsideHeatPumpCases\.js$/.test(id)) return 'airside-heat-pump-cases';
        if (/\/src\/specialtyControlCases\.js$/.test(id)) return 'specialty-control-cases';
        if (/\/src\/reclaimRecoveryCases\.js$/.test(id)) return 'reclaim-recovery-cases';
        if (/\/src\/equipmentAssuranceCases\.js$/.test(id)) return 'equipment-assurance-cases';
        if (/\/src\/certValveCases\.js$/.test(id)) return 'cert-valve-cases';
        if (/\/src\/lockoutDehumidifierCases\.js$/.test(id)) return 'lockout-dehumidifier-cases';
        if (/\/src\/safetyDigitalCases\.js$/.test(id)) return 'safety-digital-cases';
        if (/\/src\/iceChillerCases\.js$/.test(id)) return 'ice-chiller-cases';
        if (/\/src\/aimScrollCases\.js$/.test(id)) return 'aim-scroll-cases';
        if (/\/src\/specialtyCircuitCases\.js$/.test(id)) return 'specialty-circuit-cases';
        if (/\/src\/specialtyMaintenanceCases\.js$/.test(id)) return 'specialty-maintenance-cases';
        if (/\/src\/specialtyFieldCases\.js$/.test(id)) return 'specialty-field-cases';
        if (/\/src\/typeTransferCases\.js$/.test(id)) return 'type-transfer-cases';
        if (/\/src\/(StoryPlayer|ReelIllustration)\.jsx$/.test(id)) return 'stories';
        // The guided equipment lessons use ordinary static imports. Splitting
        // their illustrations out keeps the entry less crowded while retaining
        // HTML module-preload and first-install offline support.
        if (/\/src\/Type(?:OneLesson|Visual|(?:Two|Three)[A-Z][A-Za-z]+)\.jsx$/.test(id)) return 'equipment-lessons';
      },
    } },
  }
});
