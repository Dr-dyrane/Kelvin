import { StudyBlockHeading, StudySection } from './learningUI.jsx';
import { Snowflake, Sun } from 'lucide-react';
import PtReferenceBrowser from "./PtReferenceBrowser.jsx";
import { StudyDisclosure, StudyPicker } from './StudyControls.jsx';
import { useId, useMemo, useState } from 'react';
import { ESCO_PT_TABLES } from './escoPt2026.js';
import { REFRIGERANTS } from './refrigerants.js';
import { refrigerantIdentity } from './studyIdentity.js';
import PtPlot from './PtPlot.jsx';
import PtCoilCue from './PtCoilCue.jsx';
import { ptLine, ptScales } from './ptPlotGeometry.js';
import { PT_SERIES_TONE, ptStroke } from './ptVisuals.js';

const fluids = ['R-22', 'R-410A', 'R-32', 'R-454B'];
const FLUID_IDENTITIES = Object.fromEntries(REFRIGERANTS.filter(({ ref }) => fluids.includes(ref))
  .map(({ ref, family }) => [ref, refrigerantIdentity(family)]));
const options = [
  ['subcool', 'Subcooling', 'Warm coil', Sun, 'amber'],
  ['superheat', 'Superheat', 'Cold coil', Snowflake, 'blue'],
];
const spring = 'kelvin-motion-mechanism motion-safe:active:scale-[0.97]';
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
      className={"kelvin-weight-semibold touch-manipulation min-w-0 min-h-11 rounded-full px-3 py-1.5 text-xs leading-tight " + spring + " "
        + (selected ? (tone ? T.C[tone].solid : T.chipOn) : T.chip)}>
      {children}
    </button>
  );
}

export default function PtStage({ T, lens, sfx, tpRows, fig6Rows, chapter, focused = false, readingCheckpoint }) {
  const focusGlide = Number(chapter) === 11;
  const [reading, setReading] = useState(() => readingCheckpoint?.current ?? {
    fluid: focusGlide ? 'R-454B' : 'R-32',
    cold: focusGlide,
    temp: focusGlide ? 0 : 45,
    mode: 'superheat',
    line: focusGlide ? '10' : '55',
  });
  const { fluid, cold, temp, mode, line } = reading;
  function updateReading(patch) {
    // Cache only the Lab's inputs in memory. Lesson and Reel examples keep
    // their starting values, and dragging does not rerender the app shell.
    if (readingCheckpoint) readingCheckpoint.current = { ...(readingCheckpoint.current ?? reading), ...patch };
    setReading(previous => ({ ...previous, ...patch }));
  }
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
  const labLead = focused && chapter == null;

  const low = Math.floor(dew(first) / (lowRange ? 10 : 25)) * (lowRange ? 10 : 25);
  const high = Math.ceil(bubble(last) / (lowRange ? 10 : 25)) * (lowRange ? 10 : 25);
  const { bubbleLine, dewLine, band } = useMemo(() => {
    const { x, y } = ptScales(first, last, low, high);
    const samples = fn => Array.from({ length: 101 }, (_, i) => {
      const f = first + (last - first) * i / 100;
      return [f, fn(f)];
    });
    const bubbleLine = ptLine(samples(bubble), x, y);
    if (!blend) return { bubbleLine, dewLine: '', band: null };
    const dewPoints = samples(dew);
    const dewLine = ptLine(dewPoints, x, y);
    const band = bubbleLine + ptLine(dewPoints.reverse(), x, y).replace(/^M/, ' L') + ' Z';
    return { bubbleLine, dewLine, band };
  }, [first, last, low, high, blend, bubble, dew]);
  const series = [{ name: blend ? 'Bubble' : fluid, path: bubbleLine,
    color: ptStroke(blend ? 'Bubble' : fluid), active: !blend || subcool, pressure: !blend || subcool ? pressure : null }];
  if (blend) series.push({ name: 'Dew', path: dewLine, color: ptStroke('Dew'),
    active: !subcool, dashed: true, pressure: !subcool ? pressure : null });
  const tempTicks = lowRange ? [-25, -15, -5, 2, 8] : [0, 15, 30, 45, 60, 75];

  function selectFluid(value) {
    if (value === fluid) return;
    sfx?.tap();
    updateReading({ fluid: value, cold: false, temp: 45, line: subcool ? '35' : '55' });
  }

  function selectRange(value) {
    if (cold === value) return;
    sfx?.tap();
    updateReading({ cold: value, temp: value ? 0 : 45,
      line: value ? (subcool ? '-10' : '10') : (subcool ? '35' : '55') });
  }

  function selectMode(value) {
    if (mode === value) return;
    sfx?.tap();
    // Keep the simulated gauge fixed when moving to the other curve.
    // At a plot boundary there may be no counterpart, so keep temperature.
    updateReading(counterpart != null ? { mode: value, temp: counterpart } : { mode: value });
  }

  function changeClamp(delta) {
    sfx?.tap();
    updateReading({ line: String(round(clamp((validLine ? measured : sat) + delta, -100, 300))) });
  }

  function scrubGraph(value) {
    const closest = rows.reduce((best, row) => Math.abs(row[0] - value) < Math.abs(best - value) ? row[0] : best, first);
    updateReading({ temp: Math.abs(value - closest) < 0.65 ? closest : round(value) });
  }

  const calculation = <>
      {labLead && <dl aria-label="Current chart readings" className="flex min-w-0 flex-wrap gap-x-5 gap-y-2 px-1 tabular-nums">
        <div className="min-w-0">
          <dt className={`kelvin-type-caption ${T.sub}`}>{fluid} · Gauge pressure</dt>
          <dd className="kelvin-type-label">{fixed(pressure)} psig</dd>
        </div>
        <div className="min-w-0">
          <dt className={`kelvin-type-caption ${T.sub}`}>{lensExam
            ? (blend ? (subcool ? 'Bubble temperature' : 'Dew temperature') : 'Saturation temperature')
            : 'Temperature from the chart'}</dt>
          <dd className="kelvin-type-label">{fixed(sat)}°F</dd>
        </div>
      </dl>}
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
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2">
          <div className="min-w-0 flex-1 basis-32">
            <label htmlFor={key + '-pt-line'} className="kelvin-type-label block">
              {lensExam ? (subcool ? 'Measured liquid line' : 'Measured suction line') : 'Pipe thermometer'} · °F
            </label>
            {!lensExam && <p className={"kelvin-type-caption " + T.sub}>{subcool ? 'After the warm coil' : 'After the cold coil'}</p>}
          </div>
          <span className="block basis-24 shrink-0"><PtCoilCue liquid={subcool} /></span>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" aria-label="Lower line temperature by one degree" onClick={() => changeClamp(-1)}
            className={"kelvin-weight-semibold grid size-11 shrink-0 place-content-center rounded-full text-xl " + T.chip + " " + spring}>−</button>
          <input id={key + '-pt-line'} type="number" inputMode="decimal" min="-100" max="300" step="0.1" value={line}
            onChange={(event) => updateReading({ line: event.target.value })} onBlur={() => { if (line.trim() !== '' && Number.isFinite(Number(line))) updateReading({ line: String(round(clamp(Number(line), -100, 300))) }); }}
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
            <output key={mode} className="kelvin-type-value kelvin-motion-value" aria-label={mode === 'subcool' ? 'Subcooling result' : 'Superheat result'}>= {fixed(result)}°F</output>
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
    <StudySection T={T} compact aria-label="Live PT and math" className={`w-full max-w-full ${labLead ? 'kelvin-lab-pt' : ''}`}>
      {labLead ? <header className="kelvin-copy-heading">
        <h2 className="kelvin-type-reading-title">{lensExam ? 'Read the P/T curve' : 'Pressure and boiling'}</h2>
        <p className={`kelvin-type-caption ${T.sub}`}>
          {lensExam ? 'Use gauge pressure to find saturation temperature.' : 'More pressure raises the boiling point.'}
        </p>
      </header> :
      <StudyBlockHeading T={T} identity="pt" compact heading="h3" titleClass="kelvin-type-reading-title" title={lensExam ? 'Read the curve' : 'Think pressure cooker'}>
        <p className={"kelvin-type-caption " + T.sub}>
          {lensExam ? 'Find saturation temperature from gauge pressure on the appropriate refrigerant curve.' : 'Like a pressure cooker, higher pressure raises the boiling temperature.'}
        </p>
      </StudyBlockHeading>}
      {focused ? <div className="kelvin-pt-first-read kelvin-pt-fluid-picker"><StudyPicker T={T} concise label="Refrigerant" identities={FLUID_IDENTITIES} value={fluid} onChange={selectFluid} options={fluids.map((f) => [f, f])} /></div> : <div role="group" aria-label="Refrigerant" className="flex flex-wrap gap-1.5">
        {fluids.map((label) => <Choice key={label} T={T} tone={PT_SERIES_TONE[label]} selected={fluid === label} onClick={() => selectFluid(label)}>{label}</Choice>)}
      </div>}
      {blend && (
        <div role="group" aria-label="Chart range" className="kelvin-pt-first-read flex flex-wrap gap-1.5">
          <Choice T={T} selected={!cold} onClick={() => selectRange(false)}>0° to 75°F</Choice>
          <Choice T={T} selected={cold} onClick={() => selectRange(true)}>−25° to 8°F</Choice>
        </div>
      )}
      <div className={'kelvin-pt-first-read kelvin-pt-graphic min-w-0 overflow-hidden rounded-[24px] p-2 sm:p-3 ' + T.well}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          {blend
            ? (
              <div className="kelvin-type-small flex min-w-0 flex-wrap gap-1.5">
                <span className={'rounded-full px-2 py-1 ' + (subcool ? T.C.blue.solid : T.C.blue.soft)}>{lensExam ? 'Bubble · solid' : 'Liquid edge · solid'}</span>
                <span className={'rounded-full px-2 py-1 ' + (!subcool ? T.C.emerald.solid : T.C.emerald.soft)}>{lensExam ? 'Dew · dashed' : 'Vapor edge · dashed'}</span>
              </div>
            ) : !labLead && <span className={"kelvin-type-small rounded-full px-2 py-1 " + T.C.blue.soft}>{lensExam ? 'One saturation curve' : 'Boiling & condensing'}</span>}
          <span className="kelvin-type-label kelvin-weight-medium tabular-nums">{fixed(pressure)} psig · {fixed(sat)}°F</span>
        </div>
        <PtPlot label={fluid + ' pressure–temperature practice curve'} first={first} last={last}
          low={low} high={high} temp={sat} tempTicks={tempTicks} series={series}
          band={band} glide={counterpart} onScrub={scrubGraph} />
        <label htmlFor={key + '-pt-range'} className="kelvin-type-caption block pt-1">
          {lensExam ? 'Drag the curve or scrub here' : labLead ? 'Drag the curve or use the slider.' : 'Slide right. Watch both pressure and temperature rise.'}
        </label>
        <input id={key + '-pt-range'} aria-valuetext={fixed(sat) + ' degrees Fahrenheit, ' + fixed(pressure) + ' psig'}
          type="range" min={first} max={last} step="0.1" value={round(sat)}
          onChange={(event) => updateReading({ temp: Number(event.target.value) })}
          className="block m-0 h-11 w-full min-w-0 accent-[#0066CC]" />
        {fluid === 'R-32' && (!focused || sat !== 45) && (
          <Choice T={T} selected={sat === 45} onClick={() => { sfx?.tap(); updateReading({ temp: 45 }); }}>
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
        ? <>
          <StudyDisclosure T={T} label="Try pipe temperature math">{calculation}</StudyDisclosure>
          <PtReferenceBrowser T={T} />
        </>
        : calculation}
    </StudySection>
  );
}
