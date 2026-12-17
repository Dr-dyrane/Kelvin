import { useId, useState } from 'react';
import { Fan, Gauge } from 'lucide-react';
import { useIconTurn } from './useIconTurn.js';

const parts = [
  {
    name: 'Compressor', x: 85, y: 65, color: '#DC2626', short: 'Squeeze the gas',
    simple: 'Like a bike pump, it squeezes cool, low-pressure vapor from the suction line into hot, high-pressure vapor. The refrigerant is superheated at both ends.',
    state: 'Low side → high side',
    rule: 'The compressor takes in cool, low-pressure superheated vapor from the suction line. It discharges hotter, high-pressure superheated vapor. It is designed to compress vapor, not liquid.',
  },
  {
    name: 'Condenser', x: 270, y: 65, color: '#F59E0B', short: 'Dump heat outside',
    simple: 'The outdoor coil sheds heat. The vapor cools first (desuperheating), then condenses into liquid. Cooling the liquid below its saturation temperature is subcooling.',
    state: 'High side · hot vapor → subcooled liquid',
    rule: 'High-pressure vapor desuperheats, then condenses at saturation. Further heat rejection cools the liquid below saturation temperature. The outlet sends high-pressure subcooled liquid to the metering device in this example.',
  },
  {
    name: 'Metering device', x: 270, y: 191, color: '#15803D', short: 'Release pressure',
    simple: 'High-pressure, subcooled liquid enters the narrow opening. When pressure drops, some liquid boils instantly (flash gas). The remaining liquid cools to the new, lower saturation temperature.',
    state: 'High side → low side · liquid and flash gas leave together',
    rule: 'The metering device (expansion device) drops the pressure of subcooled liquid. Some flashes into vapor; the liquid left behind cools to the saturation temperature at the lower pressure.',
  },
  {
    name: 'Evaporator', x: 85, y: 191, color: '#0066CC', short: 'Pick up room heat',
    simple: 'A cold, low-pressure mix of liquid and vapor enters at saturation. It boils as it picks up room heat. Once the last liquid boils, the vapor can warm further (superheat).',
    state: 'Low side · superheated vapor returns through the suction line',
    rule: 'A saturated liquid–vapor mixture absorbs heat and boils at low pressure. After evaporation is complete, additional heat superheats the vapor. It leaves through the suction line for the compressor.',
  },
];

const lines = [
  { d: 'M110 65H244', tone: 'hot', arrow: 'M177 60l7 5-7 5', label: ['Hot gas', 'Hot vapor', 177, 48] },
  { d: 'M270 91V165', tone: 'liquid', arrow: 'M265 129l5 7 5-7', label: ['Liquid', 'Liquid', 288, 134] },
  { d: 'M244 191H110', tone: 'flash', arrow: 'M177 186l-7 5 7 5', label: ['Bubbly mix', 'Flash gas + liquid', 177, 220] },
  { d: 'M85 165V91', tone: 'cool', arrow: 'M80 123l5-7 5 7', label: ['Cool gas', 'Cool vapor', 68, 134] },
];
const palettes = {
  dark: { hot: '#FB7185', liquid: '#FBBF24', flash: '#34D399', cool: '#60A5FA', ink: '#F5F5F7', quiet: '#D4D4D8', surface: '#16161A' },
  light: { hot: '#BE123C', liquid: '#854D0E', flash: '#047857', cool: '#0059B3', ink: '#111827', quiet: '#374151', surface: '#FFFFFF' },
};

function PartSymbol({ index, ink }) {
  const style = { fill: 'none', stroke: ink, strokeWidth: 2.35, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (index === 0) return <g {...style}><path d="M-13 11H13M-8 11V8m16 3V8M-11 8V1c0-9 5-12 11-12S11-8 11 1v7Z" /><path d="M-13-3h5m16 0h5M-4 0h8m-6 4h4" /></g>;
  if (index === 1) return <g {...style}><path d="M-14-9H9q4 0 4 4t-4 4H-9q-4 0-4 4t4 4h23M-7-12v22M0-12v22m7-22v22" /></g>;
  if (index === 2) return <g {...style}><path d="M-13 9V-9L13 9V-9Z" /><path d="M0-9v-4m-5 0h10" /></g>;
  return <g {...style}><path d="M-13-7H9q4 0 4 4t-4 4H-9q-4 0-4 4t4 4h22M-10-12v3m7-3v3m7-3v3m7-3v3M-8 12v3m7-3v3m7-3v3" /></g>;
}

function Loop({ id, P, selected, select, divided, exam, guide, activation }) {
  return (
    <svg viewBox="0 0 355 263" className="block h-auto w-full min-w-0" aria-labelledby={id + 'loop'} role="group">
      <title id={id + 'loop'}>Vapor-compression loop: compressor, condenser, metering device, evaporator.</title>
      {divided && <g aria-hidden="true">
        <path d="M30 28L326 230H352V16H30Z" fill={P.hot} opacity=".09" />
        <path d="M30 28L326 230H6V28Z" fill={P.cool} opacity=".10" />
        <path d="M30 28L326 230" stroke={P.quiet} strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round" />
        <text x="338" y="15" textAnchor="end" fill={P.hot} fontSize="12" fontWeight="800">High side</text>
        <text x="18" y="253" fill={P.cool} fontSize="12" fontWeight="800">Low side</text>
      </g>}
      {lines.map(({ d, tone, arrow, label }, index) => (
        <g key={tone} aria-hidden="true">
          <path d={d} data-cycle-departure={index === selected ? index : undefined} fill="none" stroke={P[tone]} strokeWidth={index === selected ? 8 : index === 2 ? 6 : 5} strokeOpacity={index === selected ? '.42' : '.27'} strokeLinecap="round" />
          <path d={d} fill="none" stroke={P[tone]} strokeWidth="2.7" strokeDasharray={index === 2 ? '2 5' : index !== 1 ? '6 3' : undefined} strokeLinecap="round" />
          <path d={arrow} fill="none" stroke={P[tone]} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <text x={label[2]} y={label[3]} textAnchor={index === 1 ? 'start' : index === 3 ? 'end' : 'middle'} fill={P[tone]} fontSize="11.5" fontWeight="800">{label[exam ? 1 : 0]}</text>
          {index === 2 && <g fill="none" stroke={P.flash} strokeWidth="2"><circle cx="224" cy="182" r="3.5" /><circle cx="211" cy="175" r="2.5" /><circle cx="204" cy="185" r="2.5" /></g>}
        </g>
      ))}
      {activation > 0 && <path key={activation} d={lines[selected].d} pathLength="1"
        data-cycle-activation={activation} aria-hidden="true" pointerEvents="none"
        className="kelvin-cycle-flow-feedback" stroke={P[lines[selected].tone]}
        fill="none" strokeWidth="4.5" strokeLinecap="round" strokeDasharray=".22 1.22" />}
      {parts.map(({ name, short, x, y, color }, index) => {
        const active = selected === index;
        return (
          <g transform={`translate(${x} ${y})`} key={name} role="button" tabIndex="0" aria-label={exam ? name : short + ' (' + name + ')'} aria-pressed={active}
            onClick={() => select(index)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(index); } }} className="group cursor-pointer outline-none">
            <circle r="32" fill="none" stroke={P.ink} strokeWidth="2" className="opacity-0 group-focus-visible:opacity-100" />
            {active && <circle r="28.5" fill="none" stroke={P[lines[index].tone]} strokeWidth="1.8" opacity=".85" />}
            {divided && (index === 0 || index === 2) && <circle r="31" fill={color} opacity=".2" />}
            <circle r="25" fill={active ? color : P.surface} className="kelvin-motion-mechanism" />
            <circle r="34" fill="transparent" />
            <PartSymbol index={index} ink={active && index !== 1 ? '#FFFFFF' : active ? '#111827' : P.ink} />
            <text x="0" y={index < 2 ? -35 : 42} textAnchor="middle" fill={P.ink} fontSize="12" fontWeight="850">{exam || guide ? name : short}</text>
          </g>
        );
      })}
      <g aria-hidden="true" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M315 80h17m-5-5 5 5-5 5" stroke={P.hot} />
        <path d="M25 179h16m-5-5 5 5-5 5" stroke={P.cool} />
      </g>
      <g aria-hidden="true" fontSize="11.5" fontWeight="800">
        <text x="331" y="100" textAnchor="end" fill={P.hot}>Heat out</text>
        <text x="19" y="164" fill={P.cool}>Heat in</text>
      </g>
    </svg>
  );
}

const GAUGE_PLAIN = ['Blue dial', 'Red dial', 'Middle hose', 'Pipe clips'];
const GAUGE_PLAIN_HEADINGS = ['Read the blue dial', 'Read the red dial', 'Find the middle hose', 'Feel the pipe temperature'];
const GAUGE_TARGETS = ['Blue compound gauge', 'Red high-side gauge', 'Yellow service hose', 'Clamp-on probes'];
const GAUGE_NOTES = [
  { simple: 'The blue compound gauge on the left reads low-side pressure in psig or vacuum in inches of mercury (in. Hg).', exam: 'The compound gauge reads positive pressure in psig and below-atmospheric vacuum in in. Hg. Use a micron gauge for deep-vacuum verification.' },
  { simple: 'The red gauge on the right reads high-side (discharge) pressure. This dial shows 0–800 psig. That is a scale, not a safe operating limit.', exam: 'The high side reads positive pressure. This sample face spans 0–800 psig; use instruments rated for your equipment and refrigerant.' },
  { simple: 'Blue and red hoses connect to the matching service ports. The center port, usually yellow, connects to equipment for recovery, evacuation, or charging.', exam: 'The center service hose can connect to recovery, evacuation, or charging equipment as appropriate. This is an identification diagram, not a hookup procedure.' },
  { simple: 'Digital manifold probes measure pipe temperature, not pressure. Use the suction-line temperature for superheat and the liquid-line temperature for subcooling.', exam: 'Use a suction-line probe with the dew-point saturation temperature for superheat. Use a liquid-line probe with the bubble point for subcooling on zeotropic blends.' },
];

function dialPoint(angle, radius) {
  return [Math.sin(angle * Math.PI / 180) * radius, -Math.cos(angle * Math.PI / 180) * radius];
}

function Dial({ x, color, number, unit, angle, title, figures, selected, activation }) {
  return (
    <g transform={`translate(${x} 76)`}>
      {selected && <circle r="58" fill={color} opacity=".2" />}
      <circle r="53" fill={color} />
      {selected && activation > 0 && <circle key={activation} r="49" fill="none" stroke="#fff" strokeWidth="2"
        className="kelvin-gauge-reading-feedback" data-gauge-feedback="dial" data-gauge-activation={activation} />}
      {Array.from({ length: 13 }, (_, i) => {
        const a = -128 + i * (256 / 12);
        const [x1, y1] = dialPoint(a, i % 3 === 0 ? 37 : 42);
        const [x2, y2] = dialPoint(a, 46);
        return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} stroke="#FFF" opacity={i % 3 === 0 ? '1' : '.72'} strokeWidth={i % 3 === 0 ? 2.5 : 1.5} />;
      })}
      {figures.map(([n, xx, yy]) => <text x={xx} y={yy} key={n} textAnchor="middle" fill="#FFF" fontSize="9.5" fontWeight="750">{n}</text>)}
      <path d="M0 5V-34" stroke="#FFF" strokeWidth="3.2" strokeLinecap="round" data-cycle-needle={x}
        style={{ transform: `rotate(${angle}deg)` }} className="motion-safe:transition-transform motion-safe:duration-[var(--kelvin-motion-mechanism)] motion-safe:ease-[var(--kelvin-ease-settle)]" />
      <circle r="5" fill="#FFF" />
      <text textAnchor="middle" y="26" fill="#FFF" fontSize={String(number).length > 3 ? 11 : 12} fontWeight="900" className="tabular-nums">{number} {unit}</text>
      {selected && <path d="M-16 30H16" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".86" />}
      <text textAnchor="middle" y="43" fill="#FFF" fontSize="9.5" fontWeight="750">{title}</text>
    </g>
  );
}

const CLAMP_HEAT_TRACES = ['M36 243H77', 'M319 243H277'];
// Grow the two probes upward without covering the yellow hose in the middle.
// All three rectangles still belong to a single keyboard control.
const CLAMP_TAP_AREAS = [[24, 215, 118, 62], [213, 215, 118, 62], [142, 246, 71, 31]];

function Manifold({ id, P, selected, select, vacuum, exam, guide, sample, activation }) {
  const scenarioPressure = Number(sample?.pressure ?? 118);
  const sampleNeedle = Number.isFinite(scenarioPressure)
    ? -65 + (Math.max(0, Math.min(500, scenarioPressure)) / 500) * 193 : -19.452;
  const keyTargets = [
    [29, 20, 120, 118],
    [206, 20, 120, 118],
    [152, 159, 53, guide ? 60 : 87],
    [24, guide ? 219 : 225, 307, guide ? 58 : 41],
  ];
  return (
    <svg viewBox="0 0 355 277" className="block w-full h-auto min-w-0" aria-labelledby={id + 'gauge'} role="group">
      <title id={id + 'gauge'}>Illustrative manifold with blue compound gauge, red high-side gauge, yellow service hose, and clamp-on temperature probes.</title>
      <g aria-hidden="true">
        <path d="M89 132v20m177-20v20" stroke={P.ink} strokeWidth="8" />
        <path d="M116 173 C77 177 111 222 60 222H37" fill="none" stroke="#0066CC" strokeWidth="6" strokeLinecap="round" />
        <path d="M239 173 C278 177 244 222 295 222H318" fill="none" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
        <path d="M177 176v42c0 12 7 14 16 14" fill="none" stroke={P.liquid} strokeWidth="7" strokeLinecap="round" />
        <rect x="73" y="144" width="209" height="32" rx="13" fill={P.surface} />
        <circle cx="91" cy="160" r="12" fill="#0066CC" /><circle cx="264" cy="160" r="12" fill="#DC2626" />
        <path d="M85 160h12m161 0h12" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
        <text x="177" y="163.5" fill={P.ink} fontSize="11" fontWeight="800" textAnchor="middle">{exam ? 'Manifold' : 'Gauge set'}</text>
        <Dial x={89} color="#0066CC" angle={vacuum ? -96.5 : sampleNeedle} number={vacuum ? '15' : sample?.pressure ?? '118'} unit={vacuum ? 'in. Hg' : 'psig'} title={exam ? 'Blue compound' : 'Low side'}
          figures={[["30 Hg",-31,16],[0,-29,-13],[250,15,-24],[500,31,15]]} selected={selected === 0} activation={activation} />
        <Dial x={266} color="#DC2626" angle={-26.24} number="318" unit="psig" title="0–800 psig"
          figures={[[0,-35,15],[200,-22,-22],[400,0,-31],[600,22,-22],[800,34,15]]} selected={selected === 1} activation={activation} />
        <rect x="139" y="190" width="77" height="25" rx="12.5" fill="#F59E0B" opacity={selected === 2 ? 1 : 0} />
        <text x="177" y="207" fill={selected === 2 ? '#111827' : P.liquid} textAnchor="middle" fontSize="11.5" fontWeight="850" paintOrder="stroke" stroke={selected === 2 ? 'none' : P.surface} strokeWidth="3.5">{exam ? 'Service hose' : 'Middle hose'}</text>
        <path d="M36 243h94m95 0h94" stroke={P.quiet} strokeWidth="3.5" strokeLinecap="round" />
        {selected === 3 && <path d="M36 243h94m95 0h94" fill="none" stroke={P.ink} opacity=".19" strokeWidth="10" strokeLinecap="round" />}
        {selected === 3 && activation > 0 && <g key={activation} data-gauge-feedback="clamps" data-gauge-activation={activation}>
          {CLAMP_HEAT_TRACES.map((d, i) => <path key={d} d={d} pathLength="1"
            className="kelvin-cycle-flow-feedback" fill="none" stroke={i === 0 ? P.cool : P.hot}
            strokeWidth="4" strokeDasharray=".22 1.22" strokeLinecap="round" />)}
        </g>}
        <rect x="57" y="230" width="42" height="24" rx="10" fill={selected === 3 ? '#0066CC' : P.surface} />
        <rect x="257" y="230" width="42" height="24" rx="10" fill={selected === 3 ? '#DC2626' : P.surface} />
        <path d="M67 240h22m-11-5v10m188-5h22m-11-5v10" stroke={selected === 3 ? '#FFF' : P.ink} strokeWidth="2.5" strokeLinecap="round" />
        <text x="177" y="263" textAnchor="middle" fill={P.ink} fontSize="11.5" fontWeight="850">{exam ? 'Clamp-on temperature probes' : 'Pipe temperature clips'}</text>
      </g>
      {keyTargets.map(([x, y, w, h], index) => <g key={GAUGE_TARGETS[index]} role="button" tabIndex="0"
        aria-label={exam ? GAUGE_TARGETS[index] : GAUGE_PLAIN[index] + ' (' + GAUGE_TARGETS[index] + ')'} aria-pressed={index === selected} className="group cursor-pointer outline-none"
        onClick={() => select(index)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(index); } }}>
        {(index === 3 && !guide ? CLAMP_TAP_AREAS : [[x, y, w, h]]).map(([left, top, wide, high]) =>
          <rect key={left} data-manifold-tap-area="" x={left} y={top} width={wide} height={high} fill="transparent" />)}
        {index < 2 ? <circle cx={index === 0 ? 89 : 266} cy="76" r="56" fill="none" stroke={P.ink} strokeWidth="2"
          className="pointer-events-none opacity-0 group-focus-visible:opacity-100" />
          : <rect x={x + 2} y={index === 2 ? 185 : 225} width={w - 4} height={index === 2 ? 38 : 29} rx="15" fill="none"
            stroke={P.ink} strokeWidth="2" className="pointer-events-none opacity-0 group-focus-visible:opacity-100" />}
      </g>)}
    </svg>
  );
}

export default function CycleStage({ T, lens = 'simple', sfx, chapter, guide = false, fixedView = guide, sample, surface }) {
  const id = useId();
  const chapterView = chapter === 7 ? 'gauge' : 'loop';
  const [interactiveView, setView] = useState(chapterView);
  // A guided topic selects the visual. A previous interactive toggle must
  // never spill over into the text of a different topic.
  const view = fixedView ? chapterView : interactiveView;
  const [divided, setDivided] = useState(false);
  const [part, setPart] = useState(0);
  const [activation, setActivation] = useState(0);
  const [gauge, setGauge] = useState(0);
  const [gaugeActivation, setGaugeActivation] = useState(0);
  const [vacuum, setVacuum] = useState(false);
  const fanTurn = useIconTurn();
  const gaugeTurn = useIconTurn();
  const current = parts[part];
  const [focusX, focusY] = view === 'loop'
    ? [current.x / 355 * 100, current.y / 263 * 100]
    : [[25, 33], [75, 33], [50, 74], [50, 85]][gauge];

  const exam = lens === 'exam';
  const P = T.dark ? palettes.dark : palettes.light;
  const showDivide = guide || divided;
  const guideTitle = view === 'loop' ? (exam ? current.name : current.short)
    : (exam ? GAUGE_TARGETS[gauge] : GAUGE_PLAIN_HEADINGS[gauge]);
  const guideNote = view === 'loop' ? (exam ? current.rule : current.simple) : GAUGE_NOTES[gauge][exam ? 'exam' : 'simple'];
  const exampleNote = !sample || view === 'loop' ? null
    : !vacuum && gauge === 0 ? `In this example, the low side reads ${sample.pressure} psig.`
      : gauge === 3 ? `The clamp reads ${sample.pipe}°F here, not the chart’s ${sample.saturation}°F.` : null;
  const session = (fn) => { sfx?.tap?.(); fn(); };
  const selectPart = (index) => session(() => { setPart(index); setActivation(n => n + 1); });
  const selectGauge = (index) => session(() => { setGauge(index); setGaugeActivation(n => n + 1); });
  const baseControl = "min-w-0 min-h-11 px-3 py-2 rounded-full text-xs kelvin-weight-semibold kelvin-motion-control motion-safe:active:scale-[0.97]";
  const unframed = surface === 'sheet' || surface === 'canvas';
  const control = unframed ? 'kelvin-choice-press min-w-0 min-h-11 justify-center rounded-full px-2 py-2 kelvin-type-label' : baseControl;
  const note = (
    <div aria-live="polite" className={unframed ? 'kelvin-copy-group' : 'px-3 pb-3 pt-1 space-y-1'}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className={unframed ? 'kelvin-type-reading-title' : 'kelvin-type-label'}>{guideTitle}</h3>

      </div>
      <p className={`${unframed ? 'kelvin-type-body' : 'kelvin-type-caption'} ${T.sub}`}>{guideNote}</p>
      {exampleNote && <p className={`kelvin-type-caption ${T.muted}`}>{exampleNote}</p>}
      {view === 'loop' && <p className={`kelvin-type-small ${T.muted}`}>{current.state}</p>}
    </div>
  );
  const intro = !fixedView && !exam && <p className={`kelvin-cycle-intro kelvin-type-callout ${T.sub}`}>{view === 'loop'
        ? (unframed ? 'Cooling carries room heat outside.' : 'Think of refrigerant as a heat shuttle: it picks up room heat and drops it outside.')
        : (unframed ? 'Dials read pressure. Clips read pipe temperature.' : 'The dials read pressure inside the pipes; the clips feel temperature on the outside.')}</p>;
  return (
    <section aria-label="Live cycle and gauge manifold" className={unframed ? `kelvin-study-flow w-full ${surface === 'canvas' ? 'kelvin-lab-cycle' : 'kelvin-lesson-cycle'}`
      : `min-w-0 w-full space-y-3 rounded-[28px] p-3 sm:p-4 ${guide ? T.sheetCard : T.card}`}>
      {surface !== 'sheet' && intro}
      {!fixedView && <div className={unframed ? 'grid grid-cols-2 gap-2' : 'flex flex-wrap gap-2'}>
        <button type="button" aria-pressed={view === 'loop'} onClick={() => {
          if (view !== 'loop') { gaugeTurn.cancel(); fanTurn.play(-1, true); session(() => { setActivation(0); setView('loop'); }); }
        }} className={`${control} inline-flex items-center gap-1.5 ${view === 'loop' ? T.C.blue.solid : T.chip}`}>
          <span ref={fanTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><Fan size={15} /></span>
          <span>{unframed ? (exam ? 'Loop' : 'Heat flow') : (exam ? 'Refrigerant loop' : 'Follow the heat')}</span>
        </button>
        <button type="button" aria-pressed={view === 'gauge'} onClick={() => {
          if (view !== 'gauge') { fanTurn.cancel(); gaugeTurn.play(); session(() => { setGaugeActivation(0); setView('gauge'); }); }
        }} className={`${control} inline-flex items-center gap-1.5 ${view === 'gauge' ? T.C.blue.solid : T.chip}`}>
          <span ref={gaugeTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><Gauge size={15} /></span>
          <span>{unframed ? (exam ? 'Manifold' : 'Gauges') : (exam ? 'Gauge manifold' : 'Read the gauges')}</span>
        </button>
      </div>}
      <div data-study-art-light={unframed || undefined} data-illustration-light={view === 'loop' && part < 2 || view === 'gauge' && gauge === 1 ? 'warm' : 'cool'}
        style={{ '--kelvin-light-x': focusX + '%', '--kelvin-light-y': focusY + '%' }}
        className={`min-w-0 rounded-[22px] overflow-hidden ${T.well}`}>
        {view === 'loop' ? (
          <Loop id={id} P={P} selected={part} select={selectPart} divided={showDivide} exam={exam} guide={guide} activation={activation} />
        ) : (
          <Manifold id={id} P={P} selected={gauge} select={selectGauge} vacuum={vacuum} exam={exam} guide={guide} sample={sample} activation={gaugeActivation} />
        )}
        {!unframed && note}
      </div>
      {surface === 'sheet' && intro}
      {unframed && note}
      <div className="flex flex-wrap items-center gap-2">
        {view === 'loop' && !guide && <button type="button" aria-pressed={divided} onClick={() => session(() => setDivided(!divided))}
          className={`${control} ${divided ? T.C.blue.solid : T.chip}`}>{exam ? 'Pressure dividing line' : 'Show high & low sides'}</button>}
        {view === 'gauge' && <button type="button" aria-pressed={vacuum} onClick={() => session(() => { setVacuum(!vacuum); setGauge(0); setGaugeActivation(n => n + 1); })}
          className={`${control} ${vacuum ? T.C.blue.solid : T.chip}`}>Blue gauge: {vacuum ? 'vacuum (in. Hg)' : 'pressure (psig)'}</button>}
        <p className={`min-w-0 kelvin-type-small ${T.muted}`}>{view === 'loop' ? 'Tap a part to follow the refrigerant.' : 'Tap the gauges, hoses, or clips. Readings are examples.'}</p>
      </div>
    </section>
  );
}
