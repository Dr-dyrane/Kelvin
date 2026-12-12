import { NavigationButton, NavigationGlyph } from './SheetNavigation.jsx';
import { motionExitDelay } from './motionTiming.js';
import { useIconTurn } from './useIconTurn.js';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Eye, Pause, Play, X } from 'lucide-react';
import { useIso } from './appHooks.js';
import { usePhaseReveal } from './usePhaseReveal.js';
import { renderStem } from './questionText.jsx';
import StudyIllustration from './StudyIllustration.jsx';
import { IdentityGlyph } from './StudyIdentity.jsx';
import { storyIdentity } from './studyIdentity.js';

const CARD_TIME = 8500;
const EXIT_FALLBACK = 190;
const interactive = 'button, a, input, textarea, select, [contenteditable]';

function useStoryPlayback(index, playing, onAdvance, holding) {
  const fill = useRef(null);
  const elapsed = useRef(0);
  useIso(() => { elapsed.current = 0; }, [index]);
  useIso(() => {
    const target = fill.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const paint = () => {
      const fraction = Math.max(0, Math.min(1, elapsed.current / CARD_TIME));
      // A still segment represents the current card under Reduce Motion.
      const nextScale = preference.matches ? '1 1' : (playing || holding || fraction > 0 ? fraction : 1) + ' 1';
      if (target && target.style.scale !== nextScale) target.style.scale = nextScale;
    };
    paint();
    preference.addEventListener?.('change', paint);
    if (!playing) return () => preference.removeEventListener?.('change', paint);
    const started = performance.now() - elapsed.current;
    let frame = 0;
    const tick = now => {
      elapsed.current = Math.max(0, Math.min(CARD_TIME, now - started));
      paint();
      if (elapsed.current < CARD_TIME) frame = requestAnimationFrame(tick);
      else onAdvance();
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener?.('change', paint);
    };
  }, [index, onAdvance, playing, holding]);
  return [fill, () => { if (elapsed.current >= CARD_TIME) elapsed.current = 0; }];
}

export default function StoryPlayer({ deck, chapters, opener, onClose, onChapter, tap, contrast }) {
  const [index, setIndex] = useState(0);
  const [check, setCheck] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [trackingTouch, setTrackingTouch] = useState(false);
  const [closing, setClosing] = useState(false);
  const max = deck.items.length - 1;
  const [title, note, number, art, retrieval] = deck.items[index];
  const chapter = chapters[number - 1];
  const dialog = useRef(null);
  const header = useRef(null);
  const scroller = useRef(null);
  const face = useRef(null);
  const quizButton = useRef(null);
  const restoreCheckFocus = useRef(false);
  const gesture = useRef(null);
  const contacts = useRef(new Set());
  const pending = useRef(null);
  const exitTimer = useRef(null);
  const previousTurn = useIconTurn();
  const nextTurn = useIconTurn();
  const nameId = useId();
  const answerId = useId();
  const label = deck.label;
  const advance = useCallback(() => {
    if (index < max) setIndex(index + 1);
    else setPlaying(false); // Hold the last card instead of closing on the learner.
  }, [index, max]);
  const [fill, resetFinishedTimer] = useStoryPlayback(index, playing && !trackingTouch && !check && !closing, advance, playing && trackingTouch);
  usePhaseReveal(face, index + ':' + check, { changeOnly: true, depth: index * 2 + Number(check) });
  useIso(() => { if (scroller.current) scroller.current.scrollTop = 0; }, [index, check]);

  useIso(() => {
    if (!restoreCheckFocus.current) return;
    restoreCheckFocus.current = false;
    quizButton.current?.focus({ preventScroll: true });
  }, [index, check]);

  function finishExit() {
    const action = pending.current;
    if (!action) return;
    pending.current = null;
    clearTimeout(exitTimer.current);
    action();
  }

  function leave(action = onClose) {
    if (pending.current) return;
    tap();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { action(); return; }
    const delay = motionExitDelay(dialog.current, '--kelvin-motion-sheet-exit', EXIT_FALLBACK);
    if (!delay) { action(); return; }
    pending.current = action;
    const el = dialog.current;
    if (el) {
      const current = getComputedStyle(el);
      el.style.setProperty('--kelvin-story-exit-from-transform', current.transform);
      el.style.setProperty('--kelvin-story-exit-from-opacity', current.opacity);
    }
    setClosing(true);
    exitTimer.current = setTimeout(finishExit, delay);
  }

  useIso(() => {
    const el = dialog.current;
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    const previousColor = meta?.getAttribute('content');
    root.dataset.kelvinStory = 'open';
    const edge = getComputedStyle(root).getPropertyValue('--kelvin-story-edge').trim();
    if (edge) meta?.setAttribute('content', edge);
    el.showModal();
    header.current?.focus({ preventScroll: true });
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const settle = event => { if (event.matches) finishExit(); };
    preference.addEventListener?.('change', settle);
    return () => {
      clearTimeout(exitTimer.current);
      pending.current = null;
      preference.removeEventListener?.('change', settle);
      if (el.open) el.close();
      delete root.dataset.kelvinStory;
      if (edge && meta?.getAttribute('content') === edge && previousColor != null) meta.setAttribute('content', previousColor);
      queueMicrotask(() => {
        if (opener?.isConnected && !opener.closest('[inert]') && !document.querySelector('dialog[open], [data-kelvin-overlay]')) {
          opener.focus({ preventScroll: true });
        }
      });
    };
  }, [opener]);

  useEffect(() => {
    const pauseInBackground = () => {
      if (!document.hidden) return;
      gesture.current = null;
      contacts.current.clear();
      setTrackingTouch(false);
      setPlaying(false);
    };
    document.addEventListener('visibilitychange', pauseInBackground);
    return () => document.removeEventListener('visibilitychange', pauseInBackground);
  }, []);

  function move(delta, closeAtEnd = false) {
    if (pending.current || (delta < 0 && index === 0)) return;
    if (index === max && delta > 0) { if (closeAtEnd) leave(); return; }
    tap();
    const [moving, other] = delta < 0 ? [previousTurn, nextTurn] : [nextTurn, previousTurn];
    other.cancel();
    moving.play(delta);
    setCheck(false);
    setRevealed(false);
    // The question controls disappear on a card change. Keep keyboard
    // focus inside the story even when navigation came from an arrow key.
    if (check && (face.current?.contains(document.activeElement) || document.activeElement === quizButton.current)) restoreCheckFocus.current = true;
    setIndex(index + delta);
  }

  function toggleCheck() {
    restoreCheckFocus.current = true;
    tap();
    setPlaying(false);
    setCheck(!check);
    setRevealed(false);
  }

  function onPointerDown(event) {
    if (pending.current || !event.isPrimary || event.pointerType !== 'touch' || event.target.closest(interactive)) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  // A native pan or pinch cancels pointer tracking before the fingers lift.
  // Keep playback tied to physical contacts without consuming the gesture.
  function onTouchStart(event) {
    if (event.touches.length > 1) gesture.current = null;
    if (pending.current || (!contacts.current.size && event.target.closest(interactive))) return;
    for (const touch of Array.from(event.changedTouches)) contacts.current.add(touch.identifier);
    setTrackingTouch(contacts.current.size > 0);
  }

  function onTouchFinish(event) {
    for (const touch of Array.from(event.changedTouches)) contacts.current.delete(touch.identifier);
    setTrackingTouch(contacts.current.size > 0);
  }

  function clearGesture(event) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return null;
    gesture.current = null;
    return start;
  }

  function onPointerUp(event) {
    const start = clearGesture(event);
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > 1.45 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }

  const stopIfClosing = event => {
    if (pending.current) { event.preventDefault(); event.stopPropagation(); }
  };

  return createPortal(
    <dialog ref={dialog} aria-labelledby={nameId} className="kelvin-story" data-deck={deck.id}
      data-contrast={contrast || undefined} data-closing={closing || undefined}
      onClickCapture={stopIfClosing} onKeyDownCapture={stopIfClosing}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget && event.animationName === 'kelvin-story-exit') finishExit();
      }}
      onCancel={event => { event.preventDefault(); leave(); }}
      onKeyDown={event => {
        if (event.key === 'Escape' && check) {
          event.preventDefault();
          toggleCheck();
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <header className="kelvin-story-header">
        <div className="kelvin-story-segments" aria-hidden="true">
          {deck.items.map((_, i) => <span key={i} data-visited={i <= index || undefined}>
            {i === index && <i ref={fill} key={index} />}
          </span>)}
        </div>
        <div className="kelvin-story-toolbar">
          {check && <NavigationButton buttonRef={quizButton} label="Back to card" onClick={toggleCheck} />}
          <h2 id={nameId} ref={header} tabIndex={-1} className="kelvin-type-sheet-title">{label}</h2>
          <output className="kelvin-story-position kelvin-type-caption tabular-nums"
            aria-label={`Card ${index + 1} of ${max + 1}`}>{index + 1}/{max + 1}</output>
          {!check && <button ref={quizButton} type="button" onClick={toggleCheck}
            className="kelvin-story-control kelvin-motion-touch kelvin-type-label kelvin-story-check">Quick check</button>}
          <button type="button" aria-label={playing ? 'Pause story' : 'Play story'} disabled={check}
            className="kelvin-story-control kelvin-story-orb kelvin-glass-clear kelvin-motion-touch" onClick={() => { tap(); if (!playing) resetFinishedTimer(); setPlaying(!playing); }}>
            {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>
          <button type="button" aria-label="Close story" onClick={() => leave()}
            className="kelvin-story-control kelvin-story-orb kelvin-glass-clear kelvin-motion-touch"><X size={19} aria-hidden="true" /></button>
        </div>
      </header>
      <div ref={scroller} className="kelvin-story-scroll" onPointerDown={onPointerDown}
        onPointerUp={onPointerUp} onPointerCancel={clearGesture} onLostPointerCapture={clearGesture}
        onTouchStartCapture={onTouchStart} onTouchEndCapture={onTouchFinish} onTouchCancelCapture={onTouchFinish}>
        <div ref={face} className="kelvin-story-face kelvin-study-flow">
          {!check ? <>
            {art ? <div className="kelvin-story-art"><StudyIllustration id={art} /></div>
              : <div className="kelvin-story-emblem" aria-hidden="true"><IdentityGlyph identity={storyIdentity(deck.id)} size={42} strokeWidth={1.55} /></div>}
            <header className="kelvin-copy-group">
              <div className="kelvin-copy-heading">
                <span className="kelvin-story-chapter kelvin-type-caption">Chapter {number}</span>
                <h3 className="kelvin-type-display kelvin-weight-medium">{title}</h3>
              </div>
              <p className="kelvin-story-note kelvin-type-body">{note}</p>
            </header>
          </> : <section className="kelvin-story-question" aria-labelledby={answerId + '-title'}>
            <h3 id={answerId + '-title'} className="kelvin-type-question">{renderStem(retrieval?.prompt ?? chapter.qStem, true)}</h3>
            <button type="button" className="kelvin-story-control kelvin-motion-touch kelvin-type-label"
              aria-expanded={revealed} aria-controls={answerId} onClick={() => { tap(); setRevealed(!revealed); }}>
              <Eye size={16} aria-hidden="true" />{revealed ? 'Hide answer' : 'Reveal answer'}
            </button>
            <div id={answerId} aria-live="polite">
              {revealed && <p className="kelvin-story-answer kelvin-motion-answer kelvin-type-body">{retrieval?.answer ?? chapter.qOpts[0]}</p>}
            </div>
          </section>}
        </div>
      </div>
      <footer className="kelvin-story-footer">
        <button type="button" onClick={() => move(-1)} disabled={index === 0}
          aria-label="Previous card" className="kelvin-story-control kelvin-story-orb kelvin-glass-clear kelvin-motion-touch">
          <span ref={previousTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><NavigationGlyph direction="previous" size={21} /></span>
        </button>
        <button type="button" onClick={() => leave(() => onChapter(chapter.id))}
          className="kelvin-story-control kelvin-story-open kelvin-motion-touch kelvin-type-label">Open Chapter {number}</button>
        <button type="button" onClick={() => move(1, true)} aria-label={index === max ? 'Finish story' : 'Next card'}
          className="kelvin-story-control kelvin-story-orb kelvin-glass-clear kelvin-motion-touch">
          <span ref={nextTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><NavigationGlyph direction={index === max ? "done" : "next"} size={20} /></span>
        </button>
      </footer>
    </dialog>, document.body
  );
}
