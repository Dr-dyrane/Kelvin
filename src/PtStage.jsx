import { Snowflake, Sun } from 'lucide-react';
import { StudyDisclosure, StudyPicker } from './StudyControls.jsx';
import { useId, useMemo, useState } from 'react';
import { ESCO_PT_TABLES } from './escoPt2026.js';
import { REFRIGERANTS } from './refrigerants.js';
import { refrigerantIdentity } from './studyIdentity.js';
import { PT_SERIES_TONE, ptStroke } from './ptVisuals.js';

const fluids = ['R-22', 'R-410A', 'R-32', 'R-454B'];
const FLUID_IDENTITIES = Object.fromEntries(REFRIGERANTS.filter(({ ref }) => fluids.includes(ref))
  .map(({ ref, family }) => [ref, refrigerantIdentity(family)]));
const options = [
  ['subcool', 'Subcooling', 'Warm coil', Sun, 'amber'],
  ['superheat', 'Superheat', 'Cold coil', Snowflake, 'blue'],
];
const frame = { left: 57, right: 339, top: 21, base: 184 };
const spring = 'transition motion-reduce:transition-none duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] motion-reduce:active:scale-100';
const round = (v, places = 1) => Number.isFinite(v) ? Number(v.toFixed(places)) : 0;
const fixed = (v) => v == null ? '—' : v.toFixed(1);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const isInside = (v, lo, hi) => v >= lo - 0.000001 && v <= hi + 0.000001;

// Shape-preserving interpolation through the printed anchors. Interpolated
// answers are practice estimates, not extra values transcribed from ESCO.
function monotone(points) {
  const last = points.length - 1;
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangents = points.map((_, i) => i === 0 ? slopes[0] : i === last ? slopes[last - 1]
    : (2 * slopes[i - 1] * slopes[i]) / (slopes[i - 1] + slopes[i]));
  return (value) => {
    const x = clamp(value, points[0][0], points[last][0]);
    const j = points.findIndex(([high]) => high >= x);
    if (j === 0) return points[0][1];
    const [x0, y0] = points[j - 1];
    const [x1, y1] = points[j];
    const width = x1 - x0;
    const t = (x - x0) / width;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * width * tangents[j - 1]
      + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * width * tangents[j];
  };
}

function inverse(fn, pressure, min, max) {
  if (!isInside(pressure, fn(min), fn(max))) return null;
  if (Math.abs(pressure - fn(min)) < 0.000001) return min;
  if (Math.abs(pressure - fn(max)) < 0.000001) return max;
  let low = min;
  let high = max;
  for (let i = 0; i < 24; i += 1) {
    const mid = (low + high) / 2;
    if (fn(mid) < pressure) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

const blendChart = ESCO_PT_TABLES.find((table) => table.columns.includes('R-454B Bubble'));
const warmBlend = blendChart.rows.filter(([temp]) => temp >= 0 && temp <= 75).map((row) => [
  row[0], row[blendChart.columns.indexOf('R-454B Bubble') + 1], row[blendChart.columns.indexOf('R-454B Dew') + 1],
]);

function Choice({ children, T, selected, onClick, tone }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick}
      className={"kelvin-weight-semibold min-w-0 min-h-11 rounded-full px-3 py-1.5 text-xs leading-tight " + spring + " "
        + (selected ? (tone ? T.C[tone].solid : T.chipOn) : T.chip)}>
      {children}
    </button>
  );
}

export default function PtStage({ T, lens, sfx, tpRows, fig6Rows, chapter, focused = false }) {
  const focusGlide = Number(chapter) === 11;
  const [fluid, setFluid] = useState(focusGlide ? 'R-454B' : 'R-32');
  const [cold, setCold] = useState(focusGlide);
  const [temp, setTemp] = useState(focusGlide ? 0 : 45);
  const [mode, setMode] = useState('superheat');
  const [line, setLine] = useState(focusGlide ? '10' : '55');
  const [dragging, setDragging] = useState(false);
  const key = useId().replace(/:/g, '');
  const blend = fluid === 'R-454B';
  const lowRange = blend && cold;
  const rows = blend ? (lowRange ? fig6Rows : warmBlend) : tpRows;
  const first = rows[0][0];
  const last = rows[rows.length - 1][0];
  const sat = clamp(temp, first, last);
  const subcool = mode === 'subcool';
  const track = subcool ? 'bubble' : 'dew';
  const primaryColumn = blend ? 1 : fluids.indexOf(fluid) + 1;
  const bubble = useMemo(() => monotone(rows.map((row) => [row[0], Number(row[primaryColumn])])), [rows, primaryColumn]);
  const dew = useMemo(() => blend ? monotone(rows.map((row) => [row[0], Number(row[2])])) : bubble, [blend, rows, bubble]);
  const selected = track === 'bubble' ? bubble : dew;
  const other = subcool ? dew : bubble;
  const pressure = selected(sat);
  const counterpart = blend ? inverse(other, pressure, first, last) : null;
  const measured = line.trim() === '' ? null : Number(line);
  const validLine = measured != null && Number.isFinite(measured) && measured >= -100 && measured <= 300;
  const formula = (target) => !validLine || target == null ? null
    : subcool ? round(round(target) - round(measured)) : round(round(measured) - round(target));
  const result = formula(sat);
  const wrong = formula(counterpart);
  const horizontalGlide = counterpart == null ? null : Math.abs(counterpart - sat);
  const lensExam = String(lens).toLowerCase() === 'exam';

  const low = Math.floor(dew(first) / (lowRange ? 10 : 25)) * (lowRange ? 10 : 25);
  const high = Math.ceil(bubble(last) / (lowRange ? 10 : 25)) * (lowRange ? 10 : 25);
  const x = (v) => frame.left + (frame.right - frame.left) * (v - first) / (last - first);
  const y = (v) => frame.base - (frame.base - frame.top) * (v - low) / (high - low);
  function series(fn, reverse = false) {
    return Array.from({ length: 101 }, (_, i) => {
      const f = first + (last - first) * (reverse ? (100 - i) : i) / 100;
      return x(f).toFixed(2) + ',' + y(fn(f)).toFixed(2);
    }).join(' L ');
  }
  const bubbleLine = series(bubble);
  const dewLine = blend ? series(dew) : '';
  const colors = {
    bubble: ptStroke(blend ? 'Bubble' : fluid), dew: ptStroke('Dew'),
    grid: 'var(--kelvin-muted)', ink: 'var(--kelvin-inset-ink)', hint: 'var(--kelvin-amber-soft-ink)',
  };
  const liveColor = blend && !subcool ? colors.dew : colors.bubble;
  const px = x(sat);
  const py = y(pressure);
  const ticks = Array.from({ length: 5 }, (_, i) => round(low + (high - low) * i / 4));
  const tempTicks = lowRange ? [-25, -15, -5, 2, 8] : [0, 15, 30, 45, 60, 75];

  function selectFluid(value) {
    if (value === fluid) return;
    sfx?.tap();
    setFluid(value);
    setCold(false);
    setTemp(45);
    setLine(mode === 'subcool' ? '35' : '55');
  }

  function selectRange(value) {
    if (cold === value) return;
    sfx?.tap();
    setCold(value);
    setTemp(value ? 0 : 45);
    setLine(value ? (subcool ? '-10' : '10') : (subcool ? '35' : '55'));
  }

  function selectMode(value) {
    if (mode === value) return;
    sfx?.tap();
    // Keep the simulated gauge fixed when moving to the other curve.
    // At a plot boundary there may be no counterpart, so keep temperature.
    if (counterpart != null) setTemp(counterpart);
    setMode(value);
  }

  function changeClamp(delta) {
    sfx?.tap();
    setLine(String(round(clamp((validLine ? measured : sat) + delta, -100, 300))));
  }

  function scrubGraph(event) {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const point = event.currentTarget.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(matrix.inverse());
    const value = first + (last - first) * clamp((local.x - frame.left) / (frame.right - frame.left), 0, 1);
    const closest = rows.reduce((best, row) => Math.abs(row[0] - value) < Math.abs(best - value) ? row[0] : best, first);
    setTemp(Math.abs(value - closest) < 0.65 ? closest : round(value));
  }

  const calculation = <>
      <div role="group" aria-label="Choose what to calculate" className={'grid min-w-0 grid-cols-2 gap-1 rounded-[20px] p-1 ' + T.well}>
        {options.map(([value, examTitle, learnTitle, Icon, tone]) => (
          <button key={value} type="button" aria-pressed={mode === value} onClick={() => selectMode(value)}
            className={'kelvin-type-label kelvin-choice-press flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-2xl px-2 py-1.5 ' +
              (mode === value ? T.C[tone].soft : T.muted)}>
            <Icon size={17} className="shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{lensExam ? examTitle : learnTitle}</span>
          </button>
        ))}
      </div>
      <div className="min-w-0 space-y-2 px-1 py-1 tabular-nums">
        {!focused && <dl className="space-y-1">
          <div className="flex flex-wrap justify-between items-baseline gap-x-2 gap-y-0.5">
            <dt className="kelvin-weight-medium text-xs ">{lensExam ? 'Gauge pressure' : 'On the pressure gauge'}</dt>
            <dd className="kelvin-weight-medium text-base ">{fixed(pressure)} psig</dd>
          </div>
          {!lensExam && <div className="flex flex-wrap justify-between items-baseline gap-x-2 gap-y-0.5">
            <dt className="kelvin-weight-medium text-xs ">Temperature from the chart</dt>
            <dd className="kelvin-weight-medium text-base ">{fixed(sat)}°F</dd>
          </div>}
        </dl>}
        <label htmlFor={key + '-pt-line'} className="kelvin-weight-semibold block text-xs ">
          {lensExam ? (subcool ? 'Measured liquid line' : 'Measured suction line') : 'Pipe thermometer'} · °F
        </label>
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" aria-label="Lower line temperature by one degree" onClick={() => changeClamp(-1)}
            className={"kelvin-weight-semibold grid size-11 shrink-0 place-content-center rounded-full text-xl " + T.chip + " " + spring}>−</button>
          <input id={key + '-pt-line'} type="number" inputMode="decimal" min="-100" max="300" step="0.1" value={line}
            onChange={(event) => setLine(event.target.value)} onBlur={() => { if (line.trim() !== '' && Number.isFinite(Number(line))) setLine(String(round(clamp(Number(line), -100, 300)))); }}
            aria-invalid={line.trim() !== '' && !validLine ? true : undefined}
            className={"kelvin-weight-regular h-11 w-0 min-w-0 flex-1 rounded-full px-2 text-center text-base " + T.chip} />
          <button type="button" aria-label="Raise line temperature by one degree" onClick={() => changeClamp(1)}
            className={"kelvin-weight-semibold grid size-11 shrink-0 place-content-center rounded-full text-xl " + T.chip + " " + spring}>+</button>
        </div>
      </div>
      <div className={'rounded-[20px] min-w-0 px-3 py-2.5 ' + (subcool ? T.C.amber.soft : T.C.blue.soft)}>
        <p className="kelvin-type-caption ">{lensExam
          ? (subcool
            ? (blend ? 'Bubble saturation − liquid line' : 'Saturation temperature − liquid line')
            : (blend ? 'Suction line − dew saturation' : 'Suction line − saturation temperature'))
          : (subcool ? 'Liquid below the chart temperature' : 'Vapor above the chart temperature')}</p>
        {validLine
          ? <div className="kelvin-weight-semibold flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm tabular-nums">
            <span>{subcool ? fixed(sat) : fixed(measured)}°F − {subcool ? fixed(measured) : fixed(sat)}°F</span>
            <output key={result} className="kelvin-type-value motion-safe:animate-[pt-value-reveal_280ms_cubic-bezier(0.22,1,0.36,1)_both]" aria-label={mode === 'subcool' ? 'Subcooling result' : 'Superheat result'}>= {fixed(result)}°F</output>
          </div>
          : <p className="kelvin-type-callout ">Enter a line temperature from −100°F to 300°F.</p>}
        {result != null && (
          result < 0
            ? <p className="kelvin-type-caption mt-1 ">{lensExam ? 'A negative result: check your phase, clamp location and readings.' : 'The temperatures went the opposite way. Check the coil and pipe reading.'}</p>
            : !focused && !lensExam && <p className="kelvin-type-caption mt-1 ">{subcool
              ? 'Lower the pipe reading by 1° to add 1° of cooling after it turns to liquid.'
              : 'Raise the pipe reading by 1° to add 1° of warmth after it turns to vapor.'}</p>
        )}
      </div>
      {blend && (
        <p className={"kelvin-type-caption tabular-nums " + T.sub}>
          {lensExam ? <>
            <strong>Why not {subcool ? 'dew' : 'bubble'}?</strong> At this gauge pressure,
            {counterpart == null ? ' the other saturation temperature falls outside this view. Move inward to compare.'
              : ' the ' + (subcool ? 'dew' : 'bubble') + ' curve gives ' + fixed(counterpart) + '°F'
                + (wrong == null ? '.' : ', making the wrong result ' + fixed(wrong) + '°F.')}
          </> : <><strong>Follow the {subcool ? 'liquid' : 'vapor'} edge.</strong> {subcool
            ? 'It shows where the blend finishes turning into liquid.'
            : 'It shows where the blend finishes turning into vapor.'}</>}
        </p>
      )}
      <p className={"kelvin-type-small " + T.muted}>
        {lowRange ? 'ESCO Manual · Figure 6' : blend ? 'ESCO 2026 P/T reference' : 'ESCO Manual · Figure 2'} · Practice estimates between printed rows.
      </p>
  </>;

  return (
    <section aria-label="Live PT and math" className={'min-w-0 w-full max-w-full rounded-[28px] p-3 sm:p-4 space-y-3 ' + T.card}>
      <div>
        {lensExam && <p className={"kelvin-type-small " + T.muted}>Pressure × temperature</p>}
        <h3 className="kelvin-type-headline ">{lensExam ? 'Read the curve' : 'Think pressure cooker'}</h3>
        <p className={"kelvin-type-caption " + T.sub}>
          {lensExam ? 'Find saturation temperature from gauge pressure on the appropriate refrigerant curve.' : 'Like a pressure cooker, higher pressure raises the boiling temperature.'}
        </p>
      </div>
      {focused ? <StudyPicker T={T} label="Refrigerant" identities={FLUID_IDENTITIES} value={fluid} onChange={selectFluid} options={fluids.map((f) => [f, f])} /> : <div role="group" aria-label="Refrigerant" className="flex flex-wrap gap-1.5">
        {fluids.map((label) => <Choice key={label} T={T} tone={PT_SERIES_TONE[label]} selected={fluid === label} onClick={() => selectFluid(label)}>{label}</Choice>)}
      </div>}
      {blend && (
        <div role="group" aria-label="Chart range" className="flex flex-wrap gap-1.5">
          <Choice T={T} selected={!cold} onClick={() => selectRange(false)}>0° to 75°F</Choice>
          <Choice T={T} selected={cold} onClick={() => selectRange(true)}>−25° to 8°F</Choice>
        </div>
      )}
      <div className={'min-w-0 overflow-hidden rounded-[24px] p-2 sm:p-3 ' + T.well}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          {blend
            ? (
              <div className="kelvin-weight-medium flex min-w-0 flex-wrap gap-1.5 text-[11px] ">
                <span className={'rounded-full px-2 py-1 ' + (subcool ? T.C.blue.solid : T.C.blue.soft)}>{lensExam ? 'Bubble · liquid' : 'Liquid edge'}</span>
                <span className={'rounded-full px-2 py-1 ' + (!subcool ? T.C.emerald.solid : T.C.emerald.soft)}>{lensExam ? 'Dew · vapor' : 'Vapor edge'}</span>
              </div>
            ) : <span className={"kelvin-weight-medium rounded-full px-2 py-1 text-[11px] " + T.C.blue.soft}>{lensExam ? 'One saturation curve' : 'Boiling & condensing'}</span>}
          <span className="kelvin-weight-semibold text-[11px] tabular-nums">{fixed(pressure)} psig · {fixed(sat)}°F</span>
        </div>
        <svg viewBox="0 0 354 224" className="block h-auto w-full select-none cursor-ew-resize touch-pan-y"
          aria-hidden="true" onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            scrubGraph(e);
          }} onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) scrubGraph(e);
          }} onPointerUp={() => setDragging(false)} onLostPointerCapture={() => setDragging(false)}>
          <defs>
            <radialGradient id={key + '-pt-reticle'}>
              <stop offset="0%" stopColor={liveColor} stopOpacity="0.37" />
              <stop offset="100%" stopColor={liveColor} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={key + '-pt-glide'} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor={colors.bubble} stopOpacity="0.18" />
              <stop offset="100%" stopColor={colors.dew} stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <g fill={colors.grid} fontSize="12" fontWeight="700" className="tabular-nums">
            {ticks.map((value) => (
              <g key={value} transform={'translate(0 ' + y(value) + ')'}>
                <path d={'M' + frame.left + ' 0 H' + frame.right} stroke={colors.grid} strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="2 5" />
                <text x={frame.left - 8} y="4" textAnchor="end">{value}</text>
              </g>
            ))}
            {tempTicks.map((value) => (
              <g key={value} transform={'translate(' + x(value) + ' 0)'}>
                <text y={frame.base + 16} textAnchor="middle">{value}°</text>
              </g>
            ))}
            <text x="13" y="111" transform="rotate(-90 13 111)" textAnchor="middle">Pressure · psig</text>
            <text x="198" y="220" textAnchor="middle">{lensExam ? 'Saturation temp · °F' : 'Chart temperature · °F'}</text>
          </g>
          <path d={'M' + frame.left + ' ' + frame.top + ' V' + frame.base + ' H' + frame.right} fill="none" stroke={colors.grid} strokeWidth="2" />
          {blend && <path d={'M ' + bubbleLine + ' L ' + series(dew, true) + ' Z'} fill={'url(#' + key + '-pt-glide)'} />}
          <path d={'M ' + bubbleLine} fill="none" stroke={colors.bubble} strokeOpacity="0.17" strokeWidth="9" strokeLinecap="round" />
          <path d={'M ' + bubbleLine} fill="none" stroke={colors.bubble} strokeWidth={subcool || !blend ? 4 : 2.8} className="kelvin-pt-curve" strokeLinecap="round" />
          {blend && <>
            <path d={'M ' + dewLine} fill="none" stroke={colors.dew} strokeOpacity="0.18" strokeWidth="9" strokeLinecap="round" />
            <path d={'M ' + dewLine} fill="none" stroke={colors.dew} strokeWidth={!subcool ? 4 : 2.8} className="kelvin-pt-curve" strokeLinecap="round" />
          </>}
          <path d={'M' + frame.left + ' ' + py + ' H' + px + ' V' + frame.base}
            fill="none" stroke={colors.ink} strokeWidth="2" strokeDasharray="4 5" strokeOpacity={dragging ? '0.9' : '0.68'}
            className="motion-safe:transition-opacity motion-safe:duration-300" />
          {counterpart != null && <>
            <path d={'M' + px + ' ' + py + ' H' + x(counterpart)} stroke={colors.hint} strokeWidth="3" strokeDasharray="3 3" />
            <circle cx={x(counterpart)} cy={py} r="4.7" fill={colors.hint} />
          </>}
          <circle cx={px} cy={py} r={dragging ? 23 : 19} className="kelvin-pt-halo" fill={'url(#' + key + '-pt-reticle)'} />
          <circle cx={px} cy={py} r="6.6" fill={liveColor} stroke="#FFFFFF" strokeWidth="2" />
        </svg>
        <label htmlFor={key + '-pt-range'} className="kelvin-weight-semibold block pt-1 text-[11px] ">
          {lensExam ? 'Drag the curve or scrub here' : 'Slide right. Watch both pressure and temperature rise.'}
        </label>
        <input id={key + '-pt-range'} aria-valuetext={fixed(sat) + ' degrees Fahrenheit, ' + fixed(pressure) + ' psig'}
          type="range" min={first} max={last} step="0.1" value={round(sat)}
          onChange={(event) => setTemp(Number(event.target.value))}
          className="block m-0 h-11 w-full min-w-0 accent-[#0066CC]" />
        {fluid === 'R-32' && (!focused || sat !== 45) && (
          <Choice T={T} selected={sat === 45} onClick={() => { sfx?.tap(); setTemp(45); }}>
            Try 45°F · 133.1 psig
          </Choice>
        )}
        {counterpart != null && (
          <p className={"kelvin-type-caption mt-1.5 tabular-nums " + T.sub}>
            {lensExam
              ? <><strong>{fixed(horizontalGlide)}°F glide:</strong> the two curves give different temperatures at the same pressure.</>
              : <><strong>Same pressure, {fixed(horizontalGlide)}°F apart.</strong> This blend starts and finishes boiling at different temperatures.</>}
          </p>
        )}
      </div>
      {focused
        ? <StudyDisclosure T={T} label="Try pipe temperature math">{calculation}</StudyDisclosure>
        : calculation}
      <style>{'@keyframes pt-value-reveal{from{transform:translateY(3px);opacity:.7}to{transform:translateY(0);opacity:1}}'}</style>
    </section>
  );
}
