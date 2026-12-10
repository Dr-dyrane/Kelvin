import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, RotateCw } from 'lucide-react';
import { clampTurn, CUTAWAY_FRAME, CUTAWAY_STOPS, flowArrow, heatCueAt, renderCutaway, TURN_LIMIT } from './coolingCutawayGeometry.js';
import { IdentityNote } from './StudyIdentity.jsx';
import { chooseHeatDestination, HEAT_ANSWER, HEAT_CHOICES, nextCoolingStop, START_COOLING_LOOP, waitingForPrediction } from './coolingPrediction.js';

const turnButton = 'kelvin-choice-press size-11 rounded-full grid place-items-center disabled:opacity-40';
const START_VIEW = -18;

export default function CoolingCutaway({ T, sfx, lens }) {
  const [angle, setAngle] = useState(START_VIEW);
  const [loop, setLoop] = useState(START_COOLING_LOOP);
  const { stop, turn:flowRun, choice } = loop;
  const gesture = useRef(null);
  const question = useRef(null);
  const result = useRef(null);
  const questionId = useId();
  const explanationId = useId();
  const current = CUTAWAY_STOPS[stop];
  const predicting = waitingForPrediction(loop);
  const revealing = current.id === 'condenser' && choice !== null;
  const drawing = useMemo(() => renderCutaway(angle), [angle]);
  const arrow = flowArrow(drawing.routes[stop].vertices);
  const heat = predicting ? null : heatCueAt(current.id, angle);
  const heatHead = heat ? flowArrow(heat.vertices, .85) : null;

  useEffect(() => {
    const focus = predicting ? question.current : revealing ? result.current : null;
    if (!focus) return;
    focus.focus({ preventScroll:true });
    focus.scrollIntoView({ block:'nearest', behavior:'instant' });
  }, [predicting, revealing]);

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
  function follow() {
    sfx.tap();
    setLoop(nextCoolingStop);
  }
  function predict(destination) {
    if (!predicting) return;
    (destination === HEAT_ANSWER ? sfx.ok : sfx.err)();
    setLoop(previous => chooseHeatDestination(previous, destination));
  }

  return <div className="kelvin-cutaway min-w-0 space-y-2">
    <figure className={`kelvin-cutaway-stage ${T.well}`}>
      <svg role="img" aria-label={revealing
          ? 'Heat leaves the outdoor coil while refrigerant stays inside the pipes'
          : 'Cooling cutaway showing the indoor unit, outdoor unit and connecting refrigerant pipes'}
        viewBox={`0 0 ${CUTAWAY_FRAME.join(' ')}`} className="kelvin-cutaway-svg"
        onPointerDown={begin} onPointerMove={drag} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
        onPointerLeave={event => { if (gesture.current?.axis !== 'x') end(event); }}>
        <ellipse className="kelvin-cutaway-shadow" cx="180" cy="164" rx="142" ry="13" />
        {drawing.geometry.map(({ key, points, kind, side, part }) => side
          ? <polygon key={key} points={points} data-material={kind} data-face={side} data-part-active={part === current.id || undefined} />
          : <polyline key={key} points={points} data-line={kind} data-part-active={part === current.id || undefined} />)}
        {drawing.pipes.map(({ points, stop:part, tone }, i) => <polyline key={i} points={points} className="kelvin-cutaway-pipe"
          data-tone={tone} data-active={part === stop || undefined} />)}
        {!predicting && <polyline key={`flow-${flowRun}`} points={drawing.routes[stop].points} data-tone={current.tone} className="kelvin-cutaway-flow" />}
        {arrow && <path d="M-4 -4 4 0 -4 4Z" data-tone={current.tone} className="kelvin-cutaway-arrow"
          transform={`translate(${arrow.x} ${arrow.y}) rotate(${arrow.angle})`} />}
        {heatHead && <g key={`heat-${flowRun}`} className="kelvin-cutaway-heat" data-heat-reveal={revealing || undefined} aria-hidden="true">
          <polyline points={heat.points} />
          <path d="M-5 -5 0 0 -5 5" transform={`translate(${heatHead.x} ${heatHead.y}) rotate(${heatHead.angle})`} />
        </g>}
      </svg>
      <figcaption className={`kelvin-cutaway-sides kelvin-type-caption ${T.sub}`}>
        <span>Inside</span><span>Outside</span>
      </figcaption>
    </figure>
    <div className="kelvin-cutaway-controls" role="group" aria-label="Cooling model controls">
      <button type="button" className={`${turnButton} ${T.chip}`} aria-label="Turn left" disabled={angle <= -TURN_LIMIT}
        onClick={() => turn(-22)}><RotateCcw size={17} aria-hidden="true" /></button>
      {predicting ? <p className={`kelvin-type-caption text-center ${T.sub}`}>{lens === 'exam' ? current.exam : current.label}</p>
        : <button type="button" onClick={follow} className={`kelvin-choice-press kelvin-type-label flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-full px-2 py-1.5 ${T.chip}`}>
        Follow the loop <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
      </button>}
      <button type="button" className={`${turnButton} ${T.chip}`} aria-label="Turn right" disabled={angle >= TURN_LIMIT}
        onClick={() => turn(22)}><RotateCw size={17} aria-hidden="true" /></button>
    </div>
    {predicting ? <section className="min-w-0 space-y-2" aria-labelledby={questionId}>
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
  </div>;
}
