import { useId } from 'react';
import BlendWorkedExample from './BlendWorkedExample.jsx';

const EXAMPLES = {
  ch9: {
    title: 'Two gases, two different effects',
    labels: ['Ozone layer', 'Warming'],
    examLabels: ['Ozone depletion potential (ODP)', 'Global warming potential (GWP)'],
    rows: [
      ['R-12', 'Depletes ozone', 'Traps heat'],
      ['R-134a', 'Does not deplete ozone', 'Still traps heat'],
    ],
    takeaway: 'R-134a leaves the ozone layer alone but still warms the planet. Neither rating tells you the other.',
    source: 'https://www.epa.gov/mvac/acceptable-refrigerants-and-their-impacts',
    sourceName: 'EPA refrigerant comparison',
  },
  ch10: {
    title: 'Read the code, not the color',
    labels: ['Health hazard', 'Flame behavior'],
    examLabels: ['Toxicity class', 'Flammability class'],
    rows: [
      ['R-134a · A1', 'A: lower toxicity', '1: no flame spread in the test'],
      ['R-32 · A2L', 'A: lower toxicity', '2L: flame can spread slowly'],
    ],
    takeaway: 'Both labels start with A. The different endings tell you how flame behaves. Use the equipment nameplate to identify the refrigerant, not the color or the safety class alone.',
    source: 'https://handbook.ashrae.org/handbooks/R26/IP/r26_ch01/R26_ch01_ip.aspx',
    sourceName: 'ASHRAE refrigerant safety groups',
  },
};

export default function CoreWorkedExample({ chapterId, lens, T }) {
  const id = useId();
  const example = EXAMPLES[chapterId];
  if (chapterId === 'ch11') return <BlendWorkedExample T={T} lens={lens} />;
  if (!example) return null;
  const labels = lens === 'exam' ? example.examLabels : example.labels;
  return <section className={`kelvin-study-flow rounded-2xl p-3 ${T.sheetCard}`} aria-labelledby={id}>
    <h3 id={id} className="kelvin-type-headline">{example.title}</h3>
    <ul className="space-y-2" aria-label="Worked comparison">
      {example.rows.map(([gas, ...facts]) => <li key={gas} className={`rounded-xl p-3 ${T.well}`}>
        <p className="kelvin-type-label">{gas}</p>
        <dl className={`kelvin-type-callout mt-1 space-y-1 ${T.sub}`}>
          {facts.map((fact, index) => <div key={labels[index]}>
            <dt className="inline">{labels[index]}: </dt><dd className="inline">{fact}</dd>
          </div>)}
        </dl>
      </li>)}
    </ul>
    <p className={`kelvin-type-callout ${T.sub}`}>{example.takeaway}</p>
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href={example.source} target="_blank" rel="noreferrer">{example.sourceName}</a>
  </section>;
}
