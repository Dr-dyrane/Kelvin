import { useEffect, useRef, useState } from 'react';
import { StudyTool } from './learningUI.jsx';
import scripts from './basicsNarrationScript.json';
import timing from './basicsNarrationTiming.json';
import guideScripts from './guideNarrationScript.json';
import guideTiming from './guideNarrationTiming.json';

export default function StudyNarration({ id, T, sfx, onFocus, label = 'Listen' }) {
  const audio = useRef(null);
  const pending = useRef(0);
  const [state, setState] = useState('ready');
  const [beat, setBeat] = useState(0);
  const cues = scripts[id] ?? guideScripts[id];
  const starts = timing[id] ?? guideTiming[id];
  useEffect(() => {
    const element = audio.current;
    return () => {
      pending.current++;
      element?.pause();
      onFocus?.(null);
    };
  }, [onFocus]);

  function sync() {
    const t = audio.current?.currentTime ?? 0;
    const index = Math.max(0, starts.findLastIndex(start => start <= t));
    setBeat(index);
    onFocus?.(cues[index]?.focus ?? (id === 'chart' ? index === 0 ? 'pressure' : 'temperature' : null));
  }

  function fail() {
    pending.current++;
    onFocus?.(null);
    setState('unavailable');
  }

  function toggle() {
    const element = audio.current;
    if (!element) return;
    if (state === 'playing' || state === 'loading') {
      pending.current++;
      element.pause();
      onFocus?.(null);
      setState('paused');
      return;
    }
    sfx?.stopSpeaking?.();
    if (state === 'unavailable') element.load();
    const attempt = ++pending.current;
    setState('loading');
    element.play().then(() => {
      if (attempt !== pending.current) return;
      setState('playing');
      sync();
    }, () => {
      if (attempt === pending.current) fail();
    });
  }

  return <div className="min-w-0">
    <audio ref={audio} preload="none" src={`/lesson-audio/${id}.mp3`}
      onTimeUpdate={() => { if (state === 'playing') sync(); }}
      onEnded={() => { setState('ended'); onFocus?.(null); }}
      onPause={() => { if (!audio.current?.ended && state === 'playing') { setState('paused'); onFocus?.(null); } }}
      onError={fail} />
    <StudyTool identity="audio" onClick={toggle}>
      {state === 'playing' || state === 'loading' ? 'Pause narration' :
        state === 'paused' ? 'Resume narration' : state === 'ended' ? 'Replay narration' : label}
    </StudyTool>
    {(state === 'playing' || state === 'paused') && <p className={`kelvin-type-caption mt-1 ${T.sub}`}>{cues[beat]?.text}</p>}
    {state === 'unavailable' && <p role="status" className={`kelvin-type-caption ${T.sub}`}>Audio couldn’t play. You can try again or keep reading.</p>}
  </div>;
}
