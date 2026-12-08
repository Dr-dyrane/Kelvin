import { useId } from 'react';
import CoreBenchScenes from './CoreBenchScenes.jsx';
import { CORE_BENCH_SCENES } from './coreBenchScenes.js';

export const CORE_BENCH_CUES = Object.freeze({
  ...CORE_BENCH_SCENES,
  ch5: { title: 'Follow the heat', action: 'Show where heat goes' },
  ch7: { title: 'Read the tools', action: 'Show both readings' },
});

function HeatLoop({ revealed }) {
  return <>
    <path d="M104 10v73" stroke="currentColor" opacity=".24" strokeDasharray="3 4" />
    <path d="M48 29h21q9 0 9 8t-9 8H49q-9 0-9 8t9 8h21m68-32h21q9 0 9 8t-9 8h-20q-9 0-9 8t9 8h21"
      stroke="currentColor" />
    <path d="M48 29V18h90v11m22 32v12H70V61" opacity=".48" stroke="currentColor" />
    {revealed && <g className="kelvin-mission-reveal">
      <path d="M17 44h14m-5-5 5 5-5 5" stroke="var(--kelvin-blue-data)" />
      <path d="M178 44h20m-5-5 5 5-5 5" stroke="var(--kelvin-amber-soft-ink)" />
    </g>}
  </>;
}

function Tools({ revealed }) {
  return <>
    <circle cx="52" cy="37" r="21" stroke="currentColor" />
    <path d="M39 44a14 14 0 1 1 27 0m-14-7 9-8m-9 29v12H26" stroke="currentColor" />
    <path d="M116 38h78m-78 14h78" stroke="currentColor" opacity=".5" />
    <path d="M162 41a14 14 0 1 0-13 18v13m13-19a14 14 0 0 1-7 5" stroke="currentColor" />
    {revealed && <g className="kelvin-mission-reveal">
      <path d="M39 44a14 14 0 1 1 27 0m-14-7 9-8" stroke="var(--kelvin-blue-data)" />
      <path d="M162 41a14 14 0 1 0-13 18v13m13-19a14 14 0 0 1-7 5" stroke="var(--kelvin-amber-soft-ink)" />
    </g>}
  </>;
}

export default function CoreBenchArt({ chapterId, revealed = false }) {
  const id = useId();
  const cue = CORE_BENCH_SCENES[chapterId];
  if (cue) return <CoreBenchScenes chapterId={chapterId} cue={cue} revealed={revealed} />;
  const heat = chapterId === 'ch5';
  const description = heat
    ? (revealed ? 'Heat enters the indoor coil and leaves the outdoor coil.' : 'Two coils in one loop, across an indoor–outdoor divider.')
    : (revealed ? 'The dial reads pressure; the separate clamp reads pipe temperature.' : 'A round gauge and a clamp attached to a pipe.');
  return <figure className="kelvin-mission-preview kelvin-core-bench grid justify-items-center rounded-[23px] px-2 py-2">
    <svg role="img" aria-labelledby={id} viewBox="8 4 194 80"
      className="kelvin-study-vignette kelvin-study-vignette--compact" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <title id={id}>{description}</title>
      {heat ? <HeatLoop revealed={revealed} /> : <Tools revealed={revealed} />}
    </svg>
    <figcaption className="kelvin-type-caption kelvin-core-bench-labels">
      <span>{heat ? 'Indoors' : revealed ? 'Gauge · Pressure' : 'Gauge'}</span>
      <span>{heat ? 'Outdoors' : revealed ? 'Clamp · Pipe temperature' : 'Pipe clamp'}</span>
    </figcaption>
  </figure>;
}
