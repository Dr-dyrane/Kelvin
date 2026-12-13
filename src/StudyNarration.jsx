import { useEffect, useRef, useState } from 'react';
import { StudyTool } from './learningUI.jsx';
import scripts from './basicsNarrationScript.json';
import timing from './basicsNarrationTiming.json';
import guideScripts from './guideNarrationScript.json';
import guideTiming from './guideNarrationTiming.json';

let playingElsewhere;

export const coreNarrationId = (id, lens) => `core-${id}-${lens === 'exam' ? 'exam' : 'learn'}`;

export default function StudyNarration({ id, T, onFocus, label = 'Listen', control, onCaption }) {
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
      if (playingElsewhere?.element === element) playingElsewhere = undefined;
      onFocus?.(null);
    };
  }, [onFocus]);

  function sync() {
    if (!starts || !cues) return;
    const t = audio.current?.currentTime ?? 0;
    const index = Math.max(0, starts.findLastIndex(start => start <= t));
    setBeat(index);
    onFocus?.(cues[index]?.focus ?? (id === 'chart' ? index === 0 ? 'pressure' : 'temperature' : null));
  }

  function release() {
    if (playingElsewhere?.element === audio.current) playingElsewhere = undefined;
    onFocus?.(null);
  }

  function fail() {
    pending.current++;
    release();
    setState('unavailable');
  }

  function toggle() {
    const element = audio.current;
    if (!element) return;
    if (state === 'playing' || state === 'loading') {
      pending.current++;
      element.pause();
      release();
      setState('paused');
      return;
    }
    if (playingElsewhere?.element !== element) playingElsewhere?.pause();
    playingElsewhere = { element, pause: () => {
      pending.current++;
      element.pause();
      setState('paused');
      onFocus?.(null);
    } };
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

  const active = state === 'playing' || state === 'loading';
  const text = active ? 'Pause narration' :
    state === 'paused' ? 'Resume narration' : state === 'ended' ? 'Replay narration' :
    state === 'unavailable' ? 'Retry audio' : label;
  const caption = cues && (state === 'playing' || state === 'paused') ? cues[beat]?.text : null;
  useEffect(() => { onCaption?.(caption ?? null); }, [caption, onCaption]);
  useEffect(() => () => { onCaption?.(null); }, [onCaption]);
  return <div className="min-w-0">
    <audio ref={audio} preload="none" src={`/lesson-audio/${id}.mp3`}
      onTimeUpdate={() => { if (state === 'playing') sync(); }}
      onEnded={() => { setState('ended'); release(); }}
      onPause={() => { if (!audio.current?.ended && state === 'playing') { setState('paused'); release(); } }}
      onError={fail} />
    {control ? control({ active, text, toggle }) : <StudyTool identity="audio" onClick={toggle}>{text}</StudyTool>}
    {!onCaption && caption && <p className={`kelvin-type-caption mt-1 ${T.sub}`}>{caption}</p>}
    {state === 'unavailable' && <p role="status" className={control ? 'sr-only' : `kelvin-type-caption ${T.sub}`}>Audio couldn’t play. You can try again or keep reading.</p>}
  </div>;
}
