import { useMemo, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, RotateCw } from 'lucide-react';
import { clampTurn, CUTAWAY_FRAME, CUTAWAY_STOPS, flowArrow, heatCueAt, renderCutaway, TURN_LIMIT } from './coolingCutawayGeometry.js';
import { IdentityNote } from './StudyIdentity.jsx';

const turnButton = 'kelvin-choice-press size-11 rounded-full grid place-items-center disabled:opacity-40';
const START_VIEW = -18;

export default function CoolingCutaway({ T, sfx, lens }) {
  const [angle, setAngle] = useState(START_VIEW);
  const [stop, setStop] = useState(0);
  const [action, setAction] = useState(0);
  const gesture = useRef(null);
  const current = CUTAWAY_STOPS[stop];
  const drawing = useMemo(() => renderCutaway(angle), [angle]);
  const arrow = flowArrow(drawing.routes[stop].vertices);
  const heat = heatCueAt(current.id, angle);
  const heatHead = heat ? flowArrow(heat.vertices, .85) : null;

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
    setStop(previous => (previous + 1) % CUTAWAY_STOPS.length);
    setAction(previous => previous + 1);
  }

  return <div className="kelvin-cutaway min-w-0 space-y-2">
    <figure className={`kelvin-cutaway-stage ${T.well}`}>
      <svg role="img" aria-label="Cooling cutaway showing the indoor unit, outdoor unit and connecting refrigerant pipes"
        viewBox={`0 0 ${CUTAWAY_FRAME.join(' ')}`} className="kelvin-cutaway-svg"
        onPointerDown={begin} onPointerMove={drag} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
        onPointerLeave={event => { if (gesture.current?.axis !== 'x') end(event); }}>
        <ellipse className="kelvin-cutaway-shadow" cx="180" cy="164" rx="142" ry="13" />
        {drawing.geometry.map(({ key, points, kind, side, part }) => side
          ? <polygon key={key} points={points} data-material={kind} data-face={side} data-part-active={part === current.id || undefined} />
          : <polyline key={key} points={points} data-line={kind} data-part-active={part === current.id || undefined} />)}
        {drawing.pipes.map(({ points, stop:part, tone }, i) => <polyline key={i} points={points} className="kelvin-cutaway-pipe"
          data-tone={tone} data-active={part === stop || undefined} />)}
        <polyline key={action} points={drawing.routes[stop].points} data-tone={current.tone} className="kelvin-cutaway-flow" />
        {arrow && <path d="M-4 -4 4 0 -4 4Z" data-tone={current.tone} className="kelvin-cutaway-arrow"
          transform={`translate(${arrow.x} ${arrow.y}) rotate(${arrow.angle})`} />}
        {heatHead && <g className="kelvin-cutaway-heat" aria-hidden="true">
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
      <button type="button" onClick={follow} className={`kelvin-choice-press kelvin-type-label flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-full px-2 py-1.5 ${T.chip}`}>
        Follow the loop <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
      </button>
      <button type="button" className={`${turnButton} ${T.chip}`} aria-label="Turn right" disabled={angle >= TURN_LIMIT}
        onClick={() => turn(22)}><RotateCw size={17} aria-hidden="true" /></button>
    </div>
    <div role="status" className="min-w-0">
      <IdentityNote T={T} identity={stop === 0 ? 'cycle' : stop === 2 ? 'storyHeat' : 'pressure'}>
        <span className="kelvin-type-label">{lens === 'exam' ? current.exam : current.label}</span>
        <span className="block">{current.note}</span>
      </IdentityNote>
    </div>
  </div>;
}
