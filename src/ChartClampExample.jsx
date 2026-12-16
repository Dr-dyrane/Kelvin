import { useState } from 'react';
import { ChartNoAxesCombined, Thermometer } from 'lucide-react';
import { CHART_CLAMP_READINGS } from './courseMissions.js';

const markers = [
  { key: 'chart', label: 'P/T chart', icon: ChartNoAxesCombined, x: 44, color: 'var(--kelvin-blue-data)' },
  { key: 'clamp', label: 'Pipe clamp', icon: Thermometer, x: 196, color: 'var(--kelvin-red-cue)' },
];
const details = {
  clamp: 'The clamp touches the suction line. This reading is the actual pipe temperature, not a value from the chart.',
};

export default function ChartClampExample({ T, example, readings = CHART_CLAMP_READINGS, refrigerant = 'R-32', headingId, compactResult = false }) {
  const [active, setActive] = useState(null);
  const equation = `${readings.clamp}°F − ${readings.chart}°F = ${readings.clamp - readings.chart}°F`;
  const result = example?.result ?? `${equation} of superheat`;
  const chartDetail = refrigerant
    ? `The gauge gives you pressure. Look up that pressure for ${refrigerant} to get the saturation temperature.`
    : 'Use the refrigerant’s vapor saturation temperature for the pressure at the same point as the clamp. For a blend, use the dew value.';
  return <>
    {headingId && <h2 id={headingId} className="kelvin-type-headline tabular-nums">{result}</h2>}
    <div className="kelvin-copy-group">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Compare the two readings">
        {markers.map(({ key, label, icon: Icon }) => <button key={key} type="button"
          className={`kelvin-choice-press kelvin-type-caption min-h-11 min-w-0 rounded-xl px-1.5 py-2 text-center ${active === key ? T.C.blue.soft : T.chip}`}
          aria-pressed={active === key} onClick={() => setActive(key)}>
          <span className="flex flex-wrap items-center justify-center gap-x-1.5">
            <Icon size={16} aria-hidden="true" /><span>{key === 'chart' && refrigerant ? refrigerant + ' chart' : label}</span>
          </span>
          <span className="block kelvin-type-label tabular-nums">{readings[key]}°F</span>
        </button>)}
      </div>
      <svg viewBox="0 0 240 38" className="mx-auto block w-full max-w-[19rem]" aria-hidden="true"
        focusable="false" fill="none" strokeLinecap="round">
        <path d="M14 25H226" stroke="currentColor" strokeOpacity=".28" strokeWidth="2" />
        <path d="M44 25H196 M44 13V6H196V13" stroke="currentColor" strokeOpacity=".63" strokeWidth="2" />
        {markers.map(({ key, x, color }) => <g key={key} data-reading-point={key} data-active={active === key}>
          <circle cx={x} cy="25" r="6" fill={color} stroke="currentColor" strokeWidth="1.5" />
          {active === key && <circle cx={x} cy="25" r="10" stroke="currentColor" strokeWidth="2" />}
        </g>)}
      </svg>
    </div>
    {!headingId && (compactResult && !example?.result
      ? <p className="kelvin-type-callout kelvin-weight-medium tabular-nums text-center">{equation}<span className="sr-only"> of superheat</span></p>
      : <p className={`kelvin-type-callout kelvin-weight-medium rounded-xl px-3 py-2 tabular-nums ${T.well}`}>{result}</p>)}
    <p aria-live="polite" aria-atomic="true" className={`kelvin-type-callout ${T.sub}`}>
      {active ? (active === 'chart' ? chartDetail : details.clamp) : 'Tap a reading to see where it comes from. The gap between the readings is superheat.'}
    </p>
  </>;
}
