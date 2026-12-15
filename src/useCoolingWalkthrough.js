import { useEffect, useRef, useState } from 'react';

const CLIP = { evaporator: 'indoor', compressor: 'compressor', condenser: 'outdoor', meter: 'meter' };

export function useCoolingWalkthrough(enabled, resume) {
  const [active, setActive] = useState(enabled && resume?.active !== false);
  const [started, setStarted] = useState(Boolean(resume?.started));
  const [voice, setVoice] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const player = useRef(null);
  const run = useRef(0);
  function stop() {
    run.current++;
    player.current?.pause();
  }
  useEffect(() => {
    const audio = player.current;
    return () => { run.current++; audio?.pause(); };
  }, []);
  function narrate(part, aloud = voice) {
    stop();
    if (!aloud || !CLIP[part] || !player.current) return;
    const audio = player.current;
    const cue = ++run.current;
    audio.src = '/lesson-audio/walk-' + CLIP[part] + '.mp3';
    setUnavailable(false);
    audio.play().catch(() => {
      if (cue === run.current) setUnavailable(true);
    });
  }
  function toggleVoice(part) {
    const next = !voice;
    setVoice(next);
    setUnavailable(false);
    narrate(part, next);
  }
  function enter() { setStarted(true); narrate('evaporator'); }
  function leave() { stop(); setActive(false); }
  function replay() { stop(); setUnavailable(false); setStarted(false); setActive(true); }

  return { active, started, voice, unavailable, player, enter, leave, replay, narrate, toggleVoice };
}
