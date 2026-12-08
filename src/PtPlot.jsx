import { useId, useRef, useState } from 'react';

import { PT_FRAME, ptScales, prettyPtTicks } from './ptPlotGeometry.js';

const { left, right, top, base } = PT_FRAME;
const limit = value => Math.max(0, Math.min(1, value));
const ink = 'var(--kelvin-inset-ink)';
const muted = 'var(--kelvin-muted)';
const plotBed = 'M46 18Q46 15 50 15H331Q335 15 335 19V160Q335 164 331 164H50Q46 164 46 160Z';
const footerLip = 'M46 158Q46 164 52 164H329Q335 164 335 158V162Q335 170 328 170H52Q46 170 46 162Z';

// One plotting grammar for teaching estimates and published rows. Data, scales,
// math, and the associated keyboard-operable slider belong to the caller.
export default function PtPlot({ label, first, last, low, high, temp, tempTicks, series, onScrub, band, glide, area = true, axis = 'psig' }) {
  const id = useId();
  const [dragging, setDragging] = useState(false);
  const gesture = useRef(null);
  const { x, y } = ptScales(first, last, low, high);
  const selected = series.find(line => line.active) ?? (series.length === 1 ? series[0] : null);
  const active = selected ?? series[0];
  const px = x(temp);
  const py = active.pressure == null ? base : y(active.pressure);
  const ticks = prettyPtTicks(low, high);
  const plotArea = area && series.length === 1 && !active.path.trim().slice(1).includes('M');
  function scrub(event) {
    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(matrix.inverse());
    onScrub(first + (last - first) * limit((local.x - left) / (right - left)));
  }
  function stop() { gesture.current = null; setDragging(false); }
  return <svg viewBox="0 0 354 206" role="img" aria-label={label}
    className="kelvin-pt-plot block h-auto w-full select-none cursor-ew-resize touch-pan-y tabular-nums"
    onPointerDown={event => {
      if (event.button !== 0 || gesture.current) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: event.pointerType === 'mouse' };
      if (gesture.current.horizontal) { setDragging(true); scrub(event); }
    }} onPointerMove={event => {
      const start = gesture.current;
      if (!start || start.id !== event.pointerId) return;
      const dx = Math.abs(event.clientX - start.x), dy = Math.abs(event.clientY - start.y);
      if (!start.horizontal && dy > 7 && dy > dx) { stop(); return; }
      if (start.horizontal || dx > 7) { start.horizontal = true; setDragging(true); scrub(event); }
    }} onPointerUp={event => {
      const start = gesture.current;
      if (start?.id === event.pointerId && !start.horizontal) scrub(event);
      stop();
    }} onPointerCancel={stop} onLostPointerCapture={stop}>
    <defs>
      <linearGradient id={id + '-field'} x1="0%" y1="100%" x2="100%" y2="0%">
        <stop stopColor={active.color} stopOpacity="0"/>
        <stop offset="100%" stopColor={active.color} stopOpacity=".13"/>
      </linearGradient>
      <linearGradient id={id + '-lip'} x2="0%" y2="100%">
        <stop stopColor={active.color} stopOpacity=".39"/>
        <stop offset="100%" stopColor={active.color} stopOpacity=".04"/>
      </linearGradient>
      <radialGradient id={id + '-glass'} cx="34%" cy="27%" r="74%">
        <stop stopColor="white" stopOpacity=".85"/>
        <stop offset="48%" stopColor="white" stopOpacity=".16"/>
        <stop offset="100%" stopColor="black" stopOpacity=".23"/>
      </radialGradient>
      <linearGradient id={id + '-area'} x2="0%" y2="100%">
        <stop stopColor={active.color} stopOpacity=".28" /><stop offset="100%" stopColor={active.color} stopOpacity=".02" />
      </linearGradient>
      <linearGradient id={id + '-band'} x1="0%" y1="100%" x2="100%" y2="0%">
        <stop stopColor={series[0].color} stopOpacity=".16" /><stop offset="100%" stopColor={series.at(-1).color} stopOpacity=".42" />
      </linearGradient>
      <radialGradient id={id + '-halo'}>
        <stop stopColor={active.color} stopOpacity=".42"/><stop offset="100%" stopColor={active.color} stopOpacity="0"/>
      </radialGradient>
    </defs>
    <g aria-hidden="true" pointerEvents="none">
      <path d={plotBed} fill={'url(#' + id + '-field)'} />
      <path d={footerLip} fill={'url(#' + id + '-lip)'} />
    </g>
    <g fill={ink} fontSize="12">
      <text x={left} y="12">{axis}</text>
      {ticks.map(value => <g key={value} transform={'translate(0 ' + y(value) + ')'}>
        <path d={'M' + left + ' 0H' + right} stroke={muted} strokeOpacity={value === 0 && low < 0 ? '.62' : '.25'} strokeDasharray="2 5" />
        <text x={left - 7} y="4" textAnchor="end">{value}</text>
      </g>)}
      {tempTicks.map(value => <text key={value} x={x(value)} y={base + 19} textAnchor="middle">{value}°</text>)}
      <text x={(left + right) / 2} y="195" textAnchor="middle">Temperature · °F</text>
    </g>
    {plotArea && <path key={active.name} className="kelvin-pt-wash" d={active.path + ' L' + right + ',' + base + ' H' + left + ' Z'} fill={'url(#' + id + '-area)'} />}
    {band && <path className="kelvin-pt-wash" d={band} fill={'url(#' + id + '-band)'} />}
    <path d={'M' + left + ' ' + base + 'H' + right} stroke={muted} opacity=".45" />
    <path d={'M' + px + ' ' + top + 'V' + base} stroke={ink} opacity=".56" strokeDasharray="3 4" />
    {selected?.pressure != null && <path d={'M' + left + ' ' + py + 'H' + px} stroke={ink} opacity=".56" strokeDasharray="3 4" />}
    {series.map(({ name, path, color, dashed }, i) => <path key={name} d={path}
      stroke={color} fill="none" strokeWidth={!selected || series[i] === selected ? 3.4 : 2.4}
      className="kelvin-pt-curve" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '5 4' : undefined} />)}
    {glide != null && active.pressure != null && <g stroke="var(--kelvin-amber-soft-ink)">
      <path d={'M' + px + ' ' + py + 'H' + x(glide)} strokeWidth="2.5" strokeDasharray="3 3"/>
      <circle cx={x(glide)} cy={py} r="4" fill="var(--kelvin-amber-soft-ink)"/>
    </g>}
    {selected?.pressure != null && <circle cx={px} cy={py} r={dragging ? 23 : 16} className="kelvin-pt-halo" fill={'url(#' + id + '-halo)'} />}
    {series.map(({ name, pressure, color }, i) => pressure != null &&
      <g key={name} transform={'translate(' + px + ' ' + y(pressure) + ')'}>
        <circle r={!selected || series[i] === selected ? 6 : 3.5} fill={color}
          stroke={ink} strokeWidth="1.25" />
        <circle r={!selected || series[i] === selected ? 5.35 : 2.85}
          fill={'url(#' + id + '-glass)'} aria-hidden="true" />
      </g>)}
  </svg>;
}
