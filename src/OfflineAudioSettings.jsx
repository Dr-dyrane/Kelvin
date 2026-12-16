import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, Download } from 'lucide-react';
import { useOnlineStatus } from './appHooks.js';
import PracticeProgress from './PracticeProgress.jsx';
import { StudyBlockHeading, StudySection } from './learningUI.jsx';
import { AUDIO_CACHE, AUDIO_PACK, fillAudioPack, savedAudio } from './offlineAudioPack.js';

let download;
const listeners = new Set();
const total = AUDIO_PACK.length;
function tell(status) {
  for (const listener of listeners) listener(status);
}

function startDownload() {
  if (download) return;
  tell({ phase: 'saving' });
  download = (async () => {
    try {
      const cache = await caches.open(AUDIO_CACHE);
      const count = await fillAudioPack(cache, async path => {
        const abort = new AbortController();
        const timer = setTimeout(() => abort.abort(), 8000);
        try {
          const response = await fetch(path + '?pack=1', { signal: abort.signal });
          // Consume the full response within the timeout before handing it to Cache Storage.
          if (response.status !== 200 || !/^audio\//i.test(response.headers.get('Content-Type') || '')) return response;
          const bytes = await response.arrayBuffer();
          if (!bytes.byteLength) throw new Error('Empty audio');
          return new Response(bytes, { headers: { 'Content-Type': response.headers.get('Content-Type') } });
        } finally { clearTimeout(timer); }
      }, count => tell({ phase: 'saving', count }));
      tell({ phase: count === total ? 'saved' : 'retry', count });
    } catch { tell({ phase: 'unavailable' }); }
    finally { download = undefined; }
  })();
}

export default function OfflineAudioSettings({ T }) {
  const online = useOnlineStatus();
  const [status, setStatus] = useState({ phase: 'checking', count: 0 });
  useEffect(() => {
    let current = true;
    const update = state => { if (current) setStatus(previous => ({ ...previous, ...state })); };
    listeners.add(update);
    function inspect() {
      if (download) { update({ phase: 'saving' }); return; }
      if (!globalThis.caches || !navigator.serviceWorker) { update({ phase: 'unavailable' }); return; }
      if (!navigator.serviceWorker.controller) { update({ phase: 'preparing' }); return; }
      caches.open(AUDIO_CACHE).then(cache => savedAudio(cache)).then(saved => {
        if (!download) update({ phase: saved.length === total ? 'saved' : 'ready', count: saved.length });
      }).catch(() => update({ phase: 'unavailable' }));
    }
    inspect();
    navigator.serviceWorker?.addEventListener('controllerchange', inspect);
    return () => {
      current = false;
      listeners.delete(update);
      navigator.serviceWorker?.removeEventListener('controllerchange', inspect);
    };
  }, []);
  const { phase, count } = status;
  const feedbackRef = useRef(null);
  const downloadRef = useRef(null);
  useLayoutEffect(() => {
    const feedback = feedbackRef.current;
    // Only follow this task if the learner is still focused on its feedback.
    if (document.activeElement !== feedback) return;
    const next = phase === 'retry' && online ? downloadRef.current : feedback;
    if (!next) return;
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [phase, online]);

  const begin = () => {
    // The button is replaced by progress; give its focus a stable home first.
    feedbackRef.current?.focus({ preventScroll: true });
    startDownload();
  };
  const message = phase === 'saved' ? 'All narration is saved on this device.'
    : phase === 'saving' ? `Saving audio: ${count} of ${total}`
    : phase === 'retry' ? 'Download interrupted. Try again to save the rest.'
    : phase === 'unavailable' ? 'Offline downloads aren’t available here.'
    : !online ? 'Connect to the internet to download audio.'
    : phase === 'checking' || phase === 'preparing' ? 'Getting offline audio ready…' : '';
  return <StudySection T={T} compact>
    <StudyBlockHeading T={T} identity="download" title="Listen offline" compact quiet>
      <p className={`kelvin-type-body ${T.sub}`}>Save the Guide, Basics, and Core lesson and Reel audio for this device. About 2.6 MB.</p>
    </StudyBlockHeading>
    <div ref={feedbackRef} tabIndex={-1} data-audio-download-focus aria-label="Audio download status"
      className={message ? 'grid gap-2' : 'sr-only'}>
      {phase === 'saving' && <PracticeProgress label="Audio download" total={total} value={count} />}
      {message && <p className={`kelvin-type-caption flex items-center gap-1.5 ${T.sub}`} role="status" aria-live={phase === 'saving' ? 'off' : 'polite'}>
        {phase === 'saved' && <Check size={17} aria-hidden="true" />}{message}
      </p>}
    </div>
    {(phase === 'ready' || phase === 'retry') && <button ref={downloadRef} type="button" disabled={!online} onClick={begin}
      className={`kelvin-choice-press kelvin-type-label min-h-11 w-fit max-w-full rounded-full px-4 flex items-center gap-2 disabled:opacity-50 ${T.primary}`}>
      <Download size={16} className="shrink-0" aria-hidden="true" />
      {phase === 'retry' ? 'Retry download' : 'Download audio'}
    </button>}
  </StudySection>;
}
