import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react';
import { clampTurn, CUTAWAY_FRAME, CUTAWAY_STOPS, flowArrow, heatCueAt, renderCutaway, TURN_LIMIT } from './coolingCutawayGeometry.js';
import { NavigationGlyph } from './SheetNavigation.jsx';
import { IdentityNote } from './StudyIdentity.jsx';
import { chooseHeatDestination, HEAT_ANSWER, HEAT_CHOICES, nextCoolingStop, previousCoolingStop, START_COOLING_LOOP, waitingForPrediction } from './coolingPrediction.js';

import { db } from './appHooks.js';
import { useCoolingWalkthrough } from './useCoolingWalkthrough.js';
import { BADGES_KEY, earnBadge } from './universalReview.js';
import { START_TRACE, TRACE_BADGE, TRACE_LENGTH, traceEarnsBadge, traceMarkers, tracePart } from './coolingTrace.js';

const turnButton = 'kelvin-choice-press size-11 rounded-full grid place-items-center disabled:opacity-40';
const START_VIEW = -18;

export default function CoolingCutaway({ T, sfx, lens, narrationFocus, guided = false, checkpoint, onCheckpoint }) {
  const [angle, setAngle] = useState(START_VIEW);
  const resume = guided ? checkpoint : null;
  const [loop, setLoop] = useState(() => resume ? { ...START_COOLING_LOOP, stop: resume.stop, choice: resume.choice } : START_COOLING_LOOP);
  const { stop, turn:flowRun, choice } = loop;
  const [trace, setTrace] = useState(null);
  const [earned, setEarned] = useState(false);
  const gesture = useRef(null);
  const traceTitle = useRef(null);
  const traceEntry = useRef(null);
  const returnToModel = useRef(false);
  const tracePrompt = useId();
  const tracing = trace !== null;
  const traced = trace?.count === TRACE_LENGTH;
  const markers = tracing ? traceMarkers(angle) : [];
  const question = useRef(null);
  const result = useRef(null);
  const questionId = useId();
  const explanationId = useId();
  const current = CUTAWAY_STOPS[stop];
  const coach = useCoolingWalkthrough(guided, resume);
  const coachNote = useId();
  const followButton = useRef(null);
  const walkthroughTools = useRef(null);
  function refocusWalkthrough() {
    requestAnimationFrame(() => (followButton.current ?? walkthroughTools.current?.querySelector('button'))?.focus({ preventScroll: true }));
  }
  const predicting = waitingForPrediction(loop);
  const revealing = current.id === 'condenser' && choice !== null;
  const drawing = useMemo(() => renderCutaway(angle), [angle]);
  const lastTraced = trace?.count > 0 ? trace.count - 1 : null;
  const arrow = flowArrow(drawing.routes[stop].vertices);
  const heat = predicting || tracing ? null : heatCueAt(current.id, angle);
  const heatHead = heat ? flowArrow(heat.vertices, .85) : null;

  useEffect(() => {
    const focus = predicting ? question.current : revealing ? result.current : null;
    if (!focus) return;
    focus.focus({ preventScroll:true });
    focus.scrollIntoView({ block:'nearest', behavior:'instant' });
  }, [predicting, revealing]);

  useEffect(() => {
    if (!tracing) {
      if (returnToModel.current) {
        returnToModel.current = false;
        traceEntry.current?.focus();
      }
      return;
    }
    traceTitle.current?.focus({ preventScroll:true });
    traceTitle.current?.scrollIntoView({ block:'nearest', behavior:'instant' });
  }, [tracing, traced]);

  function startTrace(retry = false) {
    sfx.tap();
    coach.leave();
    setEarned(false);
    setTrace(START_TRACE);
    if (retry) setAngle(angle <= 0 ? 24 : -24);
  }
  function selectPart(part) {
    const next = tracePart(trace, part);
    if (next === trace) return;
    (next.tried ? sfx.err : sfx.ok)();
    if (traceEarnsBadge(next)) {
      const badges = db.get(BADGES_KEY, {});
      const updated = earnBadge(badges, TRACE_BADGE);
      if (updated !== badges) {
        db.set(BADGES_KEY, updated);
        setEarned(true);
      }
    }
    setTrace(next);
  }

  function begin(event) {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = { id:event.pointerId, x:event.clientX, y:event.clientY, angle, axis:null };
  }
  function drag(event) {
    const track = gesture.current;
    if (track?.id !== event.pointerId) return;
    const dx = event.clientX - track.x, dy = event.clientY - track.y;
    if (!track.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      track.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (track.axis === 'x') event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    if (track.axis === 'x') setAngle(clampTurn(track.angle + dx * .42));
  }
  function end(event) {
    if (gesture.current?.id === event.pointerId) gesture.current = null;
  }
  function turn(delta) {
    sfx.tap();
    setAngle(value => clampTurn(value + delta));
  }
  function remember(next = loop, active = coach.active, started = coach.started) {
    if (guided) onCheckpoint?.({ stop: next.stop, choice: next.choice, active, started });
  }
  function follow() {
    sfx.tap();
    if (coach.active && !coach.started) { coach.enter(); remember(loop, true, true); return; }
    const next = nextCoolingStop(loop);
    if (next === loop) return;
    if (coach.active) {
      if (current.id === 'meter') { coach.leave(); remember(loop, false, true); return; }
      else coach.narrate(waitingForPrediction(next) ? null : CUTAWAY_STOPS[next.stop].id);
    }
    setLoop(next);
    remember(next);
  }
  function previousPart() {
    const next = previousCoolingStop(loop);
    if (next === loop) return;
    sfx.tap();
    if (coach.active) coach.narrate(waitingForPrediction(next) ? null : CUTAWAY_STOPS[next.stop].id);
    setLoop(next);
    remember(next);
    if (!next.stop) refocusWalkthrough();
  }
  function predict(destination) {
    if (!predicting) return;
    (destination === HEAT_ANSWER ? sfx.ok : sfx.err)();
    const next = chooseHeatDestination(loop, destination);
    setLoop(next);
    remember(next);
    if (coach.active) coach.narrate('condenser');
  }

  const guidedLabel = !coach.started ? 'Follow the loop' : current.id === 'meter' ? 'Finish walkthrough' : 'Next part';
  return <div className="kelvin-cutaway min-w-0 space-y-2">
    {guided && <audio ref={coach.player} preload="none" />}
    {tracing && <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2">
      <h4 ref={traceTitle} id={tracePrompt} tabIndex={-1} className="kelvin-type-label">{traced ? 'Loop complete' : 'Trace the cooling loop'}</h4>
      <span className={`kelvin-type-caption tabular-nums ${T.sub}`}>{trace.count} of {TRACE_LENGTH}</span>
    </div>}
    {tracing && !traced && <p className={`kelvin-type-callout ${T.sub}`}>
      {trace.count === 0 ? 'Tap the dot where the refrigerant picks up room heat.' : 'Tap the next part the refrigerant reaches.'}
    </p>}
    <figure data-study-art-light data-illustration-light={current.tone === 'cool' ? 'cool' : 'warm'} className={`kelvin-cutaway-stage ${T.well}`}>
      <div className={tracing ? 'kelvin-cutaway-trace-map' : undefined}>
      <svg role="img" aria-label={tracing ? 'Cooling loop with four selectable parts' : revealing
          ? 'Heat leaves the outdoor coil while refrigerant stays inside the pipes'
          : 'Cooling cutaway showing the indoor unit, outdoor unit and connecting refrigerant pipes'}
        viewBox={`0 0 ${CUTAWAY_FRAME.join(' ')}`} className="kelvin-cutaway-svg"
        onPointerDown={begin} onPointerMove={drag} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
        onPointerLeave={event => { if (gesture.current?.axis !== 'x') end(event); }}>
        <ellipse className="kelvin-cutaway-shadow" cx="180" cy="164" rx="142" ry="13" />
        {drawing.geometry.map(({ key, points, kind, side, part }) => side
          ? <polygon key={key} points={points} data-material={kind} data-face={side} data-narrated={!tracing && !predicting && part === narrationFocus || undefined} data-part-active={!tracing && part === current.id || undefined} />
          : <polyline key={key} points={points} data-line={kind} data-narrated={!tracing && !predicting && part === narrationFocus || undefined} data-part-active={!tracing && part === current.id || undefined} />)}
        {drawing.pipes.map(({ points, stop:part, tone }, i) => <polyline key={i} points={points} className="kelvin-cutaway-pipe"
          data-tone={tone} data-active={(tracing ? part < trace.count : part === stop) || undefined} />)}
        {lastTraced !== null && !trace.tried && <polyline key={`trace-${trace.count}`}
          points={drawing.routes[lastTraced].points} className="kelvin-cutaway-flow kelvin-cutaway-trace-flow" />}
        {!tracing && !predicting && <polyline key={`flow-${flowRun}`} points={drawing.routes[stop].points} data-tone={current.tone} className="kelvin-cutaway-flow" />}
        {!tracing && arrow && <path d="M-4 -4 4 0 -4 4Z" data-tone={current.tone} className="kelvin-cutaway-arrow"
          transform={`translate(${arrow.x} ${arrow.y}) rotate(${arrow.angle})`} />}
        {heatHead && <g key={`heat-${flowRun}`} className="kelvin-cutaway-heat" data-heat-reveal={revealing || undefined} aria-hidden="true">
          <polyline points={heat.points} />
          <path d="M-5 -5 0 0 -5 5" transform={`translate(${heatHead.x} ${heatHead.y}) rotate(${heatHead.angle})`} />
        </g>}
        {markers.map(({ id,x,y,cx,cy }) => <line key={id} x1={x} y1={y} x2={cx} y2={cy} className="kelvin-cutaway-leader" />)}
      </svg>
      {markers.map(({ id,stop:index,cx,cy }) => {
        const part = CUTAWAY_STOPS[index], named = lens === 'exam' ? part.exam : part.label;
        const found = index < trace.count;
        return <button key={id} type="button" className="kelvin-cutaway-pin kelvin-choice-press"
          aria-label={found ? `${named}, traced` : named} aria-disabled={found || undefined}
          data-found={found || undefined} data-miss={trace.tried === id || undefined}
          style={{ left:`${cx / CUTAWAY_FRAME[0] * 100}%`, top:`${cy / CUTAWAY_FRAME[1] * 100}%` }}
          onClick={() => selectPart(id)}>
          <span aria-hidden="true">{found ? <Check size={15} /> : <span className="kelvin-cutaway-pin-dot" />}</span>
        </button>;
      })}
      </div>
      <figcaption className={`kelvin-cutaway-sides kelvin-type-caption ${T.sub}`}>
        <span>Inside{!tracing && stop === 0 && <strong data-cutaway-heat-caption> · Heat in</strong>}</span>
        <span>Outside{!tracing && revealing && <strong data-cutaway-heat-caption> · Heat out</strong>}</span>
      </figcaption>
    </figure>
    <div className="kelvin-cutaway-controls" role="group" aria-label="Cooling model controls">
      <button type="button" className={`${turnButton} ${T.chip}`} aria-label="Turn left" disabled={angle <= -TURN_LIMIT}
        onClick={() => turn(-22)}><RotateCcw size={17} aria-hidden="true" /></button>
      {tracing ? <button type="button" className={`kelvin-choice-press kelvin-type-label min-h-11 min-w-0 rounded-full px-2 py-1.5 ${T.chip}`}
        onClick={() => { sfx.tap(); returnToModel.current = true; setTrace(null); }}>Back to the model</button>
        : predicting ? <p className={`kelvin-type-caption text-center ${T.sub}`}>{lens === 'exam' ? current.exam : current.label}</p>
        : <button type="button" ref={followButton} onClick={follow} aria-describedby={coach.active ? coachNote : undefined}
          className={`kelvin-choice-press kelvin-type-label flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-full px-2 py-1.5 ${coach.active ? T.primary : T.chip}`}>
        {coach.active ? guidedLabel : 'Follow the loop'} <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
      </button>}
      <button type="button" className={`${turnButton} ${T.chip}`} aria-label="Turn right" disabled={angle >= TURN_LIMIT}
        onClick={() => turn(22)}><RotateCw size={17} aria-hidden="true" /></button>
    </div>
    {coach.active && !tracing && <div className="kelvin-walkthrough-tools">
      <p id={coachNote} className={`kelvin-type-caption ${T.sub}`}>
        {!coach.started ? 'Start at the indoor coil.' : predicting ? 'Your turn: make a prediction.' : `Part ${stop + 1} of ${CUTAWAY_STOPS.length}`}
      </p>
      <button type="button" aria-pressed={coach.voice} className="kelvin-study-tool kelvin-choice-press kelvin-type-caption"
        onClick={() => coach.toggleVoice(coach.started && !predicting ? current.id : null)}>
        {coach.voice ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />} Listen as I go
      </button>
    </div>}
    {!tracing && stop > 0 && <button type="button" onClick={previousPart}
      className="kelvin-study-tool kelvin-choice-press kelvin-type-caption" aria-label="Previous part">
      <NavigationGlyph direction="previous" size={15} />Previous part
    </button>}
    {tracing ? <div className="min-w-0 space-y-2">
      <div role="status">
        {traced ? <IdentityNote T={T} identity={earned ? 'badgeEarned' : 'lessonRemembered'}>
          {earned ? 'Badge earned: Cooling loop' : trace.missed ? 'You found all four. Try a new angle for a clean run.' : 'You traced all four in order.'}
        </IdentityNote> : trace.tried ? <IdentityNote T={T} identity="lessonReview">
          {trace.count === 0 ? 'Look indoors for the coil that takes heat in.' : 'Not quite. Follow the pipe leaving the last part you tapped.'}
        </IdentityNote> : trace.count > 0 ? <p className={`kelvin-type-caption ${T.sub}`}>{CUTAWAY_STOPS[trace.count - 1].note}</p> : null}
      </div>
      {traced && <button type="button" className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-3 ${T.chip}`}
        onClick={() => startTrace(true)}>Try a new angle</button>}
    </div> : predicting ? <section className="min-w-0 space-y-2" aria-labelledby={questionId}>
      <h4 ref={question} id={questionId} tabIndex={-1} className="kelvin-type-label">Where does the heat go now?</h4>
      <div role="group" aria-labelledby={questionId} className="grid grid-cols-2 gap-2">
        {HEAT_CHOICES.map(({ id, label }) => <button key={id} type="button" onClick={() => predict(id)}
          className={`kelvin-choice-press kelvin-type-label min-h-11 min-w-0 rounded-full px-2 py-1.5 ${T.chip}`}>{label}</button>)}
      </div>
    </section> : revealing ? <div className="min-w-0">
      <IdentityNote T={T} identity={choice === HEAT_ANSWER ? 'lessonRemembered' : 'lessonReview'}>
        <span ref={result} tabIndex={-1} aria-describedby={explanationId} className="kelvin-type-label">
          {choice === HEAT_ANSWER ? 'Right, the heat goes outside.' : 'The heat goes outside, not back inside.'}
        </span>
        <span id={explanationId} className="block">The refrigerant stays in the pipes and keeps moving.</span>
      </IdentityNote>
    </div> : <div role="status" className="min-w-0">
      <IdentityNote T={T} identity={stop === 0 ? 'cycle' : stop === 2 ? 'storyHeat' : 'pressure'}>
        <span className="kelvin-type-label">{lens === 'exam' ? current.exam : current.label}</span>
        <span className="block">{current.note}</span>
      </IdentityNote>
    </div>}
    {guided && !tracing && <div ref={walkthroughTools} className="kelvin-walkthrough-tools">
      {coach.active ? <button type="button" className="kelvin-study-tool kelvin-choice-press kelvin-type-caption" onClick={() => {
        coach.leave(); remember(loop, false); refocusWalkthrough();
      }}>Skip walkthrough</button> : <button type="button" className="kelvin-study-tool kelvin-choice-press kelvin-type-caption" onClick={() => {
        sfx.tap(); setAngle(START_VIEW); setLoop(START_COOLING_LOOP); coach.replay();
        remember(START_COOLING_LOOP, true, false); refocusWalkthrough();
      }}>Replay walkthrough</button>}
    </div>}
    {coach.unavailable && <p role="status" className={`kelvin-type-caption ${T.sub}`}>Audio is unavailable. You can keep following the captions.</p>}
    {!coach.active && !tracing && current.id === 'meter' && <button ref={traceEntry} type="button"
      className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-3 ${T.chip}`}
      onClick={() => startTrace()}>Trace it yourself</button>}
  </div>;
}
