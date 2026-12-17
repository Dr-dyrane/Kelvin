import { useId, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import PtPlot from './PtPlot.jsx';
import { StudySection } from './learningUI.jsx';
import { ptLine, ptScales } from './ptPlotGeometry.js';
import { ptStroke } from './ptVisuals.js';
import { TP_ROWS } from './studyPtRows.js';

const points = TP_ROWS.map(([temp, , , pressure]) => [temp, Number(pressure)]);
const first = points[0][0], last = points.at(-1)[0];
const low = 0, high = 250;
const ticks = [0, 15, 30, 45, 60, 75];
const { x, y } = ptScales(first, last, low, high);
const path = ptLine(points, x, y);
const color = ptStroke('R-32');
const start = points.findIndex(([temp]) => temp === 45);

export default function GuidePtCard({ T, onOpenLab }) {
  const id = useId();
  const [row, setRow] = useState(start);
  const [temp, pressure] = points[row];
  const psig = pressure.toFixed(1);
  function scrub(value) {
    // The plot uses a temperature axis; snap it to the same published rows
    // used by the pressure slider. Never present interpolated chart readings.
    setRow(Math.max(0, Math.min(points.length - 1, Math.round((value - first) / 5))));
  }

  return <StudySection T={T} compact aria-labelledby={id} className="min-w-0">
    <h3 id={id} className="kelvin-type-label">R-32 pressure and temperature</h3>
    <dl className="flex flex-wrap gap-x-5 gap-y-2 tabular-nums">
      <div>
        <dt className={`kelvin-type-caption ${T.sub}`}>Gauge pressure</dt>
        <dd className="kelvin-type-reading-title" data-guide-pressure>{psig} psig</dd>
      </div>
      <div>
        <dt className={`kelvin-type-caption ${T.sub}`}>Saturation temperature</dt>
        <dd className="kelvin-type-reading-title" data-guide-saturation>{temp}°F</dd>
      </div>
    </dl>
    <PtPlot label="R-32 pressure and saturation temperature rise together"
      first={first} last={last} low={low} high={high} temp={temp} tempTicks={ticks}
      series={[{ name:'R-32', path, color, pressure, active:true }]} onScrub={scrub} />
    <label htmlFor={id + '-pressure'} className="kelvin-type-caption">Slide to change pressure</label>
    <input id={id + '-pressure'} type="range" min="0" max={points.length - 1} step="1" value={row}
      aria-valuetext={`${psig} psig, ${temp} degrees Fahrenheit saturation temperature`}
      aria-describedby={id + '-meaning'}
      onChange={event => setRow(Number(event.target.value))}
      className="block m-0 h-11 w-full min-w-0 accent-[#0066CC]" />
    <p id={id + '-meaning'} className={`kelvin-type-caption ${T.sub}`}>
      At saturation, liquid and vapor coexist. This is the temperature where R-32 boils or condenses at that pressure, not the pipe temperature a clamp measures.
    </p>
    <p className={`kelvin-type-caption ${T.muted}`}>Study P/T (T/P) chart · ESCO Figure 2</p>
    <button type="button" onClick={onOpenLab}
      className={`kelvin-choice-press kelvin-type-caption flex min-h-11 w-fit max-w-full items-center gap-1.5 rounded-full px-3 ${T.primary}`}>
      Open full Lab <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
    </button>
  </StudySection>;
}
