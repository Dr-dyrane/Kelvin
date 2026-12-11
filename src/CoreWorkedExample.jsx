import { useId } from 'react';
import CoreBenchArt from './CoreBenchArt.jsx';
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
  ch12: {
    title: 'Humidity counts, too',
    labels: ['What happens'],
    examLabels: ['Moisture exposure'],
    rows: [
      ['Two bottles of the same POE oil', 'The sealed bottle is protected from room air. The open bottle can absorb water from humid air, even without a spill.'],
    ],
    takeaway: 'That’s what hygroscopic means: it takes up moisture from the air.',
    source: 'https://webapps.copeland.com/online-product-information/Publication/LaunchPDF?Index=AEB&PDF=1396#page=15',
    sourceName: 'Copeland · Oil and moisture',
  },
  ch13: {
    title: 'Follow what is still in the system',
    labels: ['What changes', 'What stays'],
    examLabels: ['Gas added', 'Existing refrigerant'],
    rows: [
      ['A system still contains covered refrigerant', 'Adding nitrogen changes the mixture.', 'The covered refrigerant is still there.'],
    ],
    takeaway: 'Calling it test gas does not create a venting exemption. Intentional release of covered refrigerant during service is generally prohibited.',
    source: 'https://www.epa.gov/section608/stationary-refrigeration-prohibition-venting-refrigerants',
    sourceName: 'EPA · Venting rule and exceptions',
  },
  ch14: {
    title: 'What happens to the refrigerant?',
    labels: ['Example'],
    examLabels: ['Example'],
    rows: [
      ['Recover · Collect it', 'Move the refrigerant out of the appliance and into a container. Collection alone does not clean or verify it.'],
      ['Recycle · Clean it', 'Clean the used refrigerant for reuse in equipment belonging to the same owner. Cleaning alone is not reclamation.'],
      ['Reclaim · Restore and verify', 'Used covered refrigerant for resale to a new owner goes to an EPA-certified reclaimer. The reclaimer processes it to the required purity and verifies it.'],
    ],
    takeaway: 'Reusing cleaned refrigerant for the same owner and reselling it to someone else are different cases.',
    source: 'https://www.epa.gov/section608/recovering-recycling-and-reclaiming-refrigerants',
    sourceName: 'EPA · The Three Rs',
  },
  ch15: {
    title: 'Watch what the line does next',
    illustration: true,
    labels: ['What it suggests'],
    examLabels: ['Diagnostic clue'],
    rows: [
      ['Rises, then levels off', 'Moisture may still be present.'],
      ['Keeps rising', 'Check for a possible leak.'],
    ],
    takeaway: 'Both readings rose at first. Look at what happens over time, not one number. A trend is a clue, not proof.',
    source: 'https://resources.fieldpiece.com/wp-content/uploads/2020/11/Opman-SM380VINT-2ALHR008-v26.pdf#page=19',
    sourceName: 'Fieldpiece · Deep vacuum',
  },
  ch16: {
    title: 'Read the label and the scale',
    illustration: true,
    labels: ['Training example'],
    examLabels: ['Training example'],
    rows: [
      ['Nonrefillable cylinder', 'A label that says “do not refill” rules it out for collecting used refrigerant.'],
      ['Approved recovery cylinder', 'Suppose its applicable total weight limit is 42 lb and the full cylinder reads 43 lb. It is 1 lb over the limit, even if the machine sounds normal.'],
    ],
    takeaway: 'Identify the cylinder first. Compare the measured total weight (cylinder plus contents) with the applicable limit for that cylinder. The example weight is not a general limit.',
    source: 'https://www.epa.gov/system/files/documents/2024-09/ria-addendum_management-of-hfcs-and-substitutes.pdf#page=165',
    sourceName: 'EPA · Disposable and refillable cylinders',
  },
};

export const hasWorkedVisual = id => Boolean(EXAMPLES[id]?.illustration);

export default function CoreWorkedExample({ chapterId, lens, T }) {
  const id = useId();
  const example = EXAMPLES[chapterId];
  if (chapterId === 'ch11') return <BlendWorkedExample T={T} lens={lens} />;
  if (!example) return null;
  const labels = lens === 'exam' ? example.examLabels : example.labels;
  return <section className={`kelvin-study-flow rounded-2xl p-3 ${T.sheetCard}`} aria-labelledby={id}>
    <h3 id={id} className="kelvin-type-headline">{example.title}</h3>
    {example.illustration && <CoreBenchArt chapterId={chapterId} revealed />}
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
