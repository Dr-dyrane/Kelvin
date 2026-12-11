import { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import { pulseFeedback } from './practiceFeedback.js';

export const useIso = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const db = {
  get(k, fb) { try { const v = localStorage.getItem(k); return v !== null ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
export function useStore(k, fb) {
  const [v, setV] = useState(() => db.get(k, fb));
  useEffect(() => { db.set(k, v); }, [k, v]);
  return [v, setV];
}
export function useOnlineStatus() {
  const [on, setOn] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  useEffect(() => {
    const a = () => setOn(true), b = () => setOn(false);
    window.addEventListener('online', a); window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); };
  }, []);
  return on;
}
export function useSystemDark() {
  const query = '(prefers-color-scheme: dark)';
  const [d, setD] = useState(() => typeof window !== 'undefined' && Boolean(window.matchMedia?.(query).matches));
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia(query);
    setD(mq.matches);
    const fn = (e) => setD(e.matches);
    mq.addEventListener?.('change', fn);
    return () => mq.removeEventListener?.('change', fn);
  }, []);
  return d;
}
// Deliberately shared: a picker inside a lesson must not unlock the lesson
// backdrop when dismissed, and closing the parent must not reset to y=0.
let scrollLockCount = 0;
let releaseDocumentScroll = null;

export function useGlobalScrollLock(locked) {
  useIso(() => {
    if (!locked || typeof window === 'undefined') return undefined;
    if (scrollLockCount++ === 0) {
      const y = window.scrollY || window.pageYOffset || 0;
      const h = document.documentElement, b = document.body;
      const prev = { ho: h.style.overflow, bo: b.style.overflow, bp: b.style.position, bt: b.style.top, bw: b.style.width };
      h.style.overflow = 'hidden'; b.style.overflow = 'hidden'; b.style.position = 'fixed'; b.style.top = `-${y}px`; b.style.width = '100%';
      releaseDocumentScroll = () => {
        h.style.overflow = prev.ho; b.style.overflow = prev.bo; b.style.position = prev.bp; b.style.top = prev.bt; b.style.width = prev.bw;
        window.scrollTo(0, y);
      };
    }
    return () => {
      if (--scrollLockCount === 0) {
        releaseDocumentScroll?.();
        releaseDocumentScroll = null;
      }
    };
  }, [locked]);
}
export function useAudio(muted) {
  const ctx = useRef(null);
  const lastPulse = useRef(-Infinity);
  const [speaking, setSpeaking] = useState(null);
  const activeSpeech = useRef(null);
  const chime = useCallback((kind, freqs, dur = 0.08, type = 'sine') => {
    if (muted || document.visibilityState === 'hidden') return;
    const now = performance.now();
    // Repeated slider ticks and rapid taps should not restart the motor.
    if ((kind !== 'tap' && kind !== 'key') || now - lastPulse.current >= 65) {
      if (pulseFeedback(kind)) lastPulse.current = now;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx.current) ctx.current = new AC();
      if (ctx.current.state === 'suspended') ctx.current.resume();
      freqs.forEach((f, i) => {
        const o = ctx.current.createOscillator(), g = ctx.current.createGain();
        const t = ctx.current.currentTime + i * 0.04;
        o.type = type; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.025, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(ctx.current.destination); o.start(t); o.stop(t + dur + 0.01);
      });
    } catch {}
  }, [muted]);
  const stopSpeaking = useCallback((id) => {
    if (!activeSpeech.current || (id != null && activeSpeech.current.id !== id)) return;
    activeSpeech.current = null;
    setSpeaking(null);
    window.speechSynthesis?.cancel();
  }, []);
  const canSpeak = typeof window !== 'undefined' && Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
  const speak = useCallback((id, text) => {
    if (!canSpeak) return;
    if (activeSpeech.current?.id === id) { stopSpeaking(id); return; }
    stopSpeaking();
    try {
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.rate = 1.02;
      const done = () => {
        if (activeSpeech.current?.utterance !== utterance) return;
        activeSpeech.current = null;
        setSpeaking(null);
      };
      utterance.onend = done;
      utterance.onerror = done;
      activeSpeech.current = { id, utterance };
      setSpeaking(id);
      try { window.speechSynthesis.speak(utterance); }
      catch { done(); }
    } catch { /* If the device has no working voice, keep the lesson usable. */ }
  }, [canSpeak, stopSpeaking]);
  return useMemo(() => ({
    tap: () => chime('tap', [690], 0.022),
    key: (n) => chime('key', [440 + (Number(n) || 0) * 34], 0.03, 'triangle'),
    pair: () => chime('complete', [587.33, 880], 0.07, 'triangle'),
    ok: () => chime('correct', [523.25, 659.25, 783.99, 1046.5], 0.11, 'triangle'),
    err: () => chime('retry', [220, 172], 0.11),
    speaking, speak, stopSpeaking, canSpeak
  }), [chime, speak, speaking, stopSpeaking, canSpeak]);
}
