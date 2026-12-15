import { useId } from 'react';
import { ServiceMarkDiagram, ShippingMarkDiagram } from './StudyFigures.jsx';
import CoreBenchArt from './CoreBenchArt.jsx';
import { StudyDisclosure } from './StudyControls.jsx';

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
      ['R-123 · B1', 'B: higher toxicity', '1: no flame spread in the test'],
    ],
    takeaway: 'A1 and A2L share the same toxicity class. A1 and B1 share the same flame classification. Read both parts, then use the refrigerant number on the nameplate to identify the gas.',
    source: 'https://handbook.ashrae.org/handbooks/F25/SI/f25_ch29/f25_ch29_si.aspx',
    sourceName: 'ASHRAE refrigerant safety groups',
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
      ['Recycle · Clean it', 'A shop cleans covered refrigerant for another unit at a different site owned by the same company. That is still same-owner reuse, not resale. The rule does not require reclamation for that reuse.'],
      ['Reclaim · Restore and verify', 'If the shop sells that same batch to a different owner, the batch must first be reclaimed by an EPA-certified reclaimer. The reclaimer processes it to the required purity and verifies it.'],
    ],
    takeaway: 'Reusing cleaned refrigerant for the same owner and reselling it to someone else are different cases.',
    source: 'https://www.epa.gov/section608/stationary-refrigeration-refrigerant-reclamation-requirements',
    sourceName: 'EPA · Reuse and resale',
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

function ShippingMarkExample({ T }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h3 id={id} className="kelvin-type-headline">Contents or shipping hazard?</h3>
    <ShippingMarkDiagram T={T} />
    <dl className="kelvin-type-callout space-y-2">
      <div><dt className="kelvin-type-label">Contents label</dt><dd className={T.sub}>An R-134a label identifies the refrigerant collected in that recovery cylinder. It helps the next person keep refrigerants separate.</dd></div>
      <div><dt className="kelvin-type-label">DOT hazard label</dt><dd className={T.sub}>Division 2.2 means nonflammable gas for transport. It doesn’t identify which refrigerant is inside. Division 2.1 is flammable gas.</dd></div>
    </dl>
    <p className={`kelvin-type-callout ${T.sub}`}>The stripe on the manual’s disposable-cylinder example is a warning, not a substitute for either label.</p>
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href="https://www.ecfr.gov/current/title-49/section-173.115" target="_blank" rel="noreferrer">DOT gas hazard divisions</a>
  </section>;
}

export function ShippingMarkRecall({ T }) {
  return <section aria-label="Recall the difference between contents and hazard" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">Two recovery cylinders show Division 2.2, but one contents label is unreadable. Does the shared hazard label prove both contain the same refrigerant?</p>
    <StudyDisclosure T={T} side="bottom" label="Check your cylinder answer">
      <p className="kelvin-type-body">No. Their transport hazard division matches, but the refrigerant identity is still unknown. Don’t combine the contents based on that label.</p>
    </StudyDisclosure>
  </section>;
}

function ServiceMarkExample({ T, lens }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h3 id={id} className="kelvin-type-headline">Read the red marking</h3>
    <ServiceMarkDiagram T={T} />
    <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam'
      ? 'In manual Figure 12, the red marking on the process tube extends at least one inch in each direction from the service connection. It warns of flammable refrigerant.'
      : 'The red paint says the refrigerant can catch fire. In this drawing it reaches at least one inch to the left and one inch to the right of the service connection.'}</p>
    <p className={`kelvin-type-callout ${T.sub}`}>A red mark warns you, but it doesn’t identify the refrigerant or its safety class. Read the equipment nameplate to identify what’s inside. Marking requirements in the field depend on the equipment and refrigerant.</p>
  </section>;
}

export function ServiceMarkRecall({ T }) {
  return <section aria-label="Recall what the red service marking tells you" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">Two units have red at their service connections. One nameplate says R-454B and the other says R-290. Does the matching red color mean the refrigerants have the same safety class?</p>
    <StudyDisclosure T={T} side="bottom" label="Check your marking answer">
      <p className="kelvin-type-body">No. Both markings warn of flammability, but R-454B is A2L and R-290 is A3. The red mark doesn’t distinguish them.</p>
    </StudyDisclosure>
  </section>;
}

function LeakLocationExample({ T, lens }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h3 id={id} className="kelvin-type-headline">A clue isn’t a location</h3>
    <p className={`kelvin-type-callout ${T.sub}`}>The vacuum reading keeps rising after the system is isolated. That can point to a leak, but it can’t tell you which joint is leaking. In this example, a compatible detector narrows the search and bubbles at one fitting show the leak’s location.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam'
      ? 'Standing pressure or vacuum decay alone is not a leak inspection under Section 608. Use a location-capable method as specified by the equipment manufacturer.'
      : 'The gauge gives you a clue. A test that can find the exact spot gives you a location. Use only methods and detectors the equipment maker approves for that refrigerant, especially when it can catch fire.'}</p>
    <p className={`kelvin-type-callout ${T.sub}`}>Before a leak pressure test, verify this unit’s low-side limit. If it can’t be read, use the manufacturer’s instructions for the exact model before proceeding.</p>
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href="https://www.epa.gov/section608/epas-refrigerant-management-program-questions-and-answers-section-608-certified" target="_blank" rel="noreferrer">EPA leak inspection guidance</a>
  </section>;
}

export function PressureLimitRecall({ T }) {
  return <section aria-label="Check what to do when the pressure limit is missing" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">The low-side test pressure is unreadable on the equipment label. A nearby unit looks identical. What should you do before continuing?</p>
    <StudyDisclosure T={T} side="bottom" label="Check your pressure-limit answer">
      <p className="kelvin-type-body">Pause and verify the limit in the manufacturer’s instructions for this exact model. A unit that looks the same can have a different limit.</p>
    </StudyDisclosure>
  </section>;
}

export function LeakLocationRecall({ T }) {
  return <section aria-label="Recall what a pressure test tells you" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">A standing pressure test on a rooftop unit suggests a leak. A coworker marks a valve as the source based only on that reading. What evidence is still missing?</p>
    <StudyDisclosure T={T} side="bottom" label="Check your leak answer">
      <p className="kelvin-type-body">A test that locates the leak at that valve. A pressure drop tells you to investigate; it does not identify the leaking part.</p>
    </StudyDisclosure>
  </section>;
}

function RecoveryLabelExample({ T }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h3 id={id} className="kelvin-type-headline">Read past the logo</h3>
    <p className={`kelvin-type-callout ${T.sub}`}>Two newer recovery machines are on the bench. One shows an electrical safety mark. The other has a certification label from AHRI or UL that explicitly names EPA recovery requirements and the appliance category. Only the second label tells you what recovery work the machine was certified for.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>Match the category on the machine’s label to the appliance. The logo alone, or your own Section 608 card, doesn’t establish that match.</p>
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href="https://www.epa.gov/section608/refrigerant-recovery-and-recycling-equipment-certification" target="_blank" rel="noreferrer">EPA recovery equipment labels</a>
  </section>;
}

export function RecoveryLabelRecall({ T }) {
  return <section aria-label="Recall what the label proves" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">A machine’s EPA recovery label lists small appliances. Does that label alone show it is certified to recover refrigerant from a low-pressure chiller?</p>
    <StudyDisclosure T={T} side="bottom" label="Check your equipment answer">
      <p className="kelvin-type-body">No. The label names the appliance category covered by the certification. A small-appliance listing alone doesn’t establish coverage for a low-pressure chiller.</p>
    </StudyDisclosure>
  </section>;
}

function DisposalRecordExample({ T }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h3 id={id} className="kelvin-type-headline">What goes in the disposal record?</h3>
    <p className={`kelvin-type-callout ${T.sub}`}>A technician disposes of a unit with a 12 lb full charge, recovers 8 lb of covered R-22, then sends it to a reclaimer. Keep this disposal record for three years. The rule covers full charges over 5 lb and under 50 lb; use the full charge, not the amount recovered.</p>
    <dl className="kelvin-type-callout space-y-2">
      <div><dt className="kelvin-type-label">At the job</dt><dd className={T.sub}>Company, unit location, recovery date and refrigerant type.</dd></div>
      <div><dt className="kelvin-type-label">At month end</dt><dd className={T.sub}>Include those 8 lb in the monthly total for R-22 from disposed units.</dd></div>
      <div><dt className="kelvin-type-label">At transfer</dt><dd className={T.sub}>Record type and amount sent, who received it, and when.</dd></div>
    </dl>
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href="https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(a)(3)" target="_blank" rel="noreferrer">EPA disposal record rule</a>
  </section>;
}

function VentingExceptionExample({ T, lens }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h3 id={id} className="kelvin-type-headline">A trace is not a free pass</h3>
    <p className={`kelvin-type-callout ${T.sub}`}>During an otherwise compliant, good-faith recovery, a trace escapes when a low-loss fitting is disconnected. That incidental release can qualify as de minimis.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>Deliberately releasing regulated refrigerant is different. A small amount is not an exemption, and the prohibition still applies after recovery.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam'
      ? 'Exempt substitutes are a separate category under 40 CFR 82.154(a)(1). For example, R-600a is listed for household refrigerators and freezers. A listed exemption is not a general safety clearance.'
      : 'EPA exempts some refrigerants in specific equipment. An exemption for R-600a in a household fridge isn’t a blanket exemption for every use, or a statement that it’s safe to release.'}</p>
    <a href="https://www.ecfr.gov/current/title-40/section-82.154#p-82.154(a)" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA venting rule and exceptions</a>
  </section>;
}

export function VentingExceptionRecall({ T }) {
  return <section aria-label="Recall the limits on venting" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">A coworker says it’s fine to release a little R-22 from a recovery cylinder because the recovery is finished. What’s wrong with that reasoning?</p>
    <StudyDisclosure T={T} side="bottom" label="Check your venting answer">
      <p className="kelvin-type-body">The prohibition still applies after recovery. Knowingly releasing R-22 from the cylinder is not an incidental release from a good-faith recovery.</p>
    </StudyDisclosure>
  </section>;
}

export function FocusedOilExample({ T, lens }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-title kelvin-weight-medium">Humidity counts, too</h2>
    <ul className={`grid gap-2 rounded-xl p-3 kelvin-type-caption ${T.well}`}>
      <li><strong>Sealed POE:</strong> Protected from humid air.</li>
      <li><strong>Open POE:</strong> Can absorb moisture from air.</li>
    </ul>
    <p className={`kelvin-type-caption ${T.sub}`}>{lens === 'exam'
      ? 'POE oil is hygroscopic: it can absorb moisture from air even with no spill.'
      : 'Hygroscopic means it takes up moisture from air, even with no spill.'}</p>
    <a href="https://webapps.copeland.com/online-product-information/Publication/LaunchPDF?Index=AEB&PDF=1396#page=15"
      target="_blank" rel="noreferrer" className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Copeland · Oil and moisture</a>
  </section>;
}

export function PressureGroupExample({ T, lens }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-title kelvin-weight-medium">Pressure groups</h2>
    <p className={`kelvin-type-caption ${T.sub}`}>{lens === 'exam'
      ? 'For a low-pressure appliance, liquid-phase saturation pressure at 104°F is below 45 psia.'
      : 'The absolute reading must be below 45 psia at 104°F (liquid saturation).'}</p>
    <div className={`kelvin-copy-group rounded-xl p-3 tabular-nums ${T.well}`}>
      <p className="kelvin-type-caption">30.2 psig + 14.7 psi (local air pressure)</p>
      <p className="kelvin-type-label">= 44.9 psia · Below 45</p>
    </div>
    <p className={`kelvin-type-caption ${T.sub}`}>This example meets the definition even though it’s above 30 psig. The manual’s gauge rule is a shortcut, not the federal cutoff.</p>
    <a href="https://www.ecfr.gov/current/title-40/section-82.152" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Federal appliance definitions</a>
  </section>;
}

export function PressureGroupRecall({ T }) {
  return <section aria-label="Recall the pressure cutoff" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">At 104°F, the liquid saturation pressure is exactly 45 psia. Does it meet the federal low-pressure definition?</p>
    <StudyDisclosure T={T} side="bottom" label="Check the pressure cutoff">
      <p className="kelvin-type-body">No. The definition says below 45 psia. Exactly 45 is not below the cutoff.</p>
    </StudyDisclosure>
  </section>;
}

export function FocusedOzoneComparison({ T, lens }) {
  const id = useId();
  const example = EXAMPLES.ch9;
  return <section aria-labelledby={id} className="kelvin-study-flow">
    <h2 id={id} className="kelvin-type-title kelvin-weight-medium">Ozone vs. warming</h2>
    <ul aria-label="Worked comparison" className={`grid gap-3 rounded-xl p-3 ${T.well}`}>
      {example.rows.map(([gas, ozone, warming]) => <li key={gas} className="grid grid-cols-[76px_minmax(0,1fr)] items-start gap-2">
        <p className="kelvin-type-label">{gas}</p>
        <p className={`kelvin-type-caption ${T.sub}`}><span>{ozone}</span>. <span>{warming}</span>.</p>
      </li>)}
    </ul>
    {lens === 'exam' && <p className={`kelvin-type-caption ${T.sub}`}>ODP measures ozone depletion potential. GWP measures global warming potential.</p>}
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href={example.source} target="_blank" rel="noreferrer">{example.sourceName}</a>
  </section>;
}

export function FocusedSafetyComparison({ T, lens, page }) {
  const id = useId();
  const example = EXAMPLES.ch10;
  const sameLetter = page === 1;
  const rows = [example.rows[0], example.rows[sameLetter ? 1 : 2]];
  return <section aria-labelledby={id} className="kelvin-study-flow">
    <h2 id={id} className="kelvin-type-title kelvin-weight-medium">{sameLetter ? 'A1 vs. A2L' : 'A1 vs. B1'}</h2>
    <ul aria-label="Worked comparison" className={`grid gap-3 rounded-xl p-3 ${T.well}`}>
      {rows.map(([gas, toxicity, flame]) => <li key={gas} className="kelvin-type-caption">
        <span className="kelvin-weight-medium">{gas}</span>{' · '}
        <span className={T.sub}>{sameLetter ? flame : toxicity}</span>
      </li>)}
    </ul>
    <p className={`kelvin-type-caption ${T.sub}`}>{sameLetter
      ? 'Same toxicity class. Different flammability.'
      : 'Same flammability class. Different toxicity.'}</p>
    {lens === 'exam' && <p className={`kelvin-type-caption ${T.sub}`}>The letter is the toxicity class. The number or number-and-letter group is the flammability class.</p>}
    {page === 2 && <>
      <p className={`kelvin-type-caption ${T.sub}`}>Use the nameplate to identify which refrigerant the equipment takes.</p>
      <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
        href={example.source} target="_blank" rel="noreferrer">{example.sourceName}</a>
    </>}
  </section>;
}

export function OzoneReactionExample({ T, lens, focused = false }) {
  const id = useId();
  const exam = lens === 'exam';
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    {focused ? <h2 id={id} className="kelvin-type-title kelvin-weight-medium">Why chlorine can act again</h2>
      : <h3 id={id} className="kelvin-type-headline">Why chlorine can act again</h3>}
    <ol className={`grid gap-2 list-decimal ps-5 ${focused ? 'kelvin-type-caption' : 'kelvin-type-callout'} ${T.sub}`}>
      <li>{exam ? 'Cl + O₃ → ClO + O₂. Chlorine takes one oxygen atom from ozone.'
        : focused ? 'Chlorine takes an atom from ozone and leaves an oxygen pair.' : 'Chlorine takes one atom from ozone, leaving an ordinary oxygen pair.'}</li>
      <li>{exam ? 'ClO + O → Cl + O₂. A free oxygen atom regenerates chlorine.'
        : focused ? 'A free oxygen atom frees the chlorine to react again.' : 'A free oxygen atom takes that atom back. The same chlorine is free to react again.'}</li>
    </ol>
    <p className={`kelvin-type-caption ${T.sub}`}>Less ozone means more harmful ultraviolet light reaches Earth. That’s different from warming.</p>
  </section>;
}

export function OzoneReactionRecall({ T }) {
  return <section aria-label="Recall the chlorine cycle" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">A chlorine atom has already reacted with ozone. What has to happen before that same atom can react with another ozone molecule?</p>
    <StudyDisclosure T={T} side="bottom" label="Check your chlorine answer">
      <p className="kelvin-type-body">It has to be freed again. In this example, a free oxygen atom reacts with chlorine monoxide, producing ordinary oxygen and releasing the same chlorine atom.</p>
    </StudyDisclosure>
  </section>;
}

export default function CoreWorkedExample({ chapterId, lens, T }) {
  const id = useId();
  const example = EXAMPLES[chapterId];
  if (!example) return null;
  const labels = lens === 'exam' ? example.examLabels : example.labels;
  return <>
  <section className={`kelvin-study-flow rounded-2xl p-3 ${T.sheetCard}`} aria-labelledby={id}>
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
    {chapterId === 'ch14' && <section aria-label="Try a different job" className="kelvin-copy-group min-w-0">
      <p className="kelvin-type-callout">The service company is the same at both sites, but the buildings have different owners. Can the shop sell the cleaned batch to the second owner without reclamation?</p>
      <StudyDisclosure T={T} side="bottom" label="See the answer">
        <p className="kelvin-type-body">No. The equipment owner changed even though the service company did not. Used covered refrigerant for resale to the second owner must be reclaimed first.</p>
      </StudyDisclosure>
    </section>}
  </section>
  {chapterId === 'ch9' && <OzoneReactionExample T={T} lens={lens} />}
  {chapterId === 'ch13' && <VentingExceptionExample T={T} lens={lens} />}
  {chapterId === 'ch14' && <RecoveryLabelExample T={T} />}
  {chapterId === 'ch14' && <DisposalRecordExample T={T} />}
  {chapterId === 'ch15' && <ServiceMarkExample T={T} lens={lens} />}
  {chapterId === 'ch15' && <LeakLocationExample T={T} lens={lens} />}
  {chapterId === 'ch16' && <ShippingMarkExample T={T} />}
  </>;
}
