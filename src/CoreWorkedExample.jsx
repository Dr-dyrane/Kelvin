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

export function FocusedCylinderExample({ T, lens, page }) {
  if (page === 2) return <ShippingMarkExample T={T} />;
  return <>
    <CoreWorkedExample chapterId="ch16" lens={lens} T={T}
      lead="1 lb over the example limit" leadHeading />
    <StudyDisclosure T={T} side="bottom" label="Before filling a recovery cylinder">
      <p className="kelvin-type-body">Verify that the cylinder is approved, labeled, secured, free of damage or corrosion, and in qualification. Yellow and gray are a recognition cue, not proof. Requalification depends on its specification or special permit and service; don't assume a universal five-year interval.</p>
      <p className="kelvin-type-body">A suitable float, electronic cutoff, or gross weight check can track fill; tilting the machine cannot. Leave expansion space. Compare gross weight with the approved limit for this cylinder and refrigerant, not 80% of an arbitrary weight. Never use a disposable cylinder for recovery or heat a cylinder with a flame.</p>
      <a href="https://www.ecfr.gov/current/title-49/section-180.209" target="_blank" rel="noreferrer" className="kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4">DOT cylinder requalification</a>
    </StudyDisclosure>
    <StudyDisclosure T={T} side="bottom" label="Why trapped liquid pressure rises">
      <p className="kelvin-type-body">Liquid refrigerant expands as it warms. In a rigid space already full of liquid, it has almost nowhere to go, so pressure can rise sharply even without a pump.</p>
      <p className={`kelvin-type-caption ${T.sub}`}>In a training sketch of an isolated section full of liquid CO₂ (R-744), a warmer room can raise pressure. That is not the same as reading saturation pressure with both liquid and vapor present.</p>
      <a href="https://www.copeland.com/en-us/news/co2-as-a-refrigerant-five-potential-hazards-of-r-744" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Copeland: Trapped liquid CO₂</a>
    </StudyDisclosure>
  </>;
}

function ShippingMarkExample({ T }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-title kelvin-weight-medium">Hazard isn’t contents</h2>
    <ShippingMarkDiagram T={T} />
    <dl className="kelvin-type-callout space-y-2">
      <div><dt className="kelvin-type-label">Contents label</dt><dd className={T.sub}>An R-134a label identifies the refrigerant collected in that recovery cylinder. It helps the next person keep refrigerants separate.</dd></div>
      <div><dt className="kelvin-type-label">DOT hazard label</dt><dd className={T.sub}>Division 2.2 means nonflammable gas for transport. It doesn’t identify which refrigerant is inside. Division 2.1 is flammable gas.</dd></div>
    </dl>
    <p className={`kelvin-type-callout ${T.sub}`}>The stripe on the manual’s disposable-cylinder example is a warning, not a substitute for either label.</p>
    <p className="kelvin-type-caption">For the manual’s Division 2.2 example, the shipping paper identifies the gas and records the number of cylinders. Check the actual material, approved packaging and applicable shipping description before transport.</p>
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

export function FocusedServiceExample({ T, lens, page }) {
  if (page === 2) return <LeakLocationExample T={T} lens={lens} />;
  if (page === 3) return <ServiceMarkExample T={T} lens={lens} />;
  return <>
    <CoreWorkedExample chapterId="ch15" lens={lens} T={T} lead="A vacuum trend is a clue, not proof." leadHeading />
    <StudyDisclosure T={T} side="bottom" label="Where to read the vacuum">
      <p className="kelvin-type-body">Recover refrigerant to the applicable EPA level before using a vacuum pump to remove air and moisture. Moisture left behind can contribute to acid formation and damage.</p>
      <p className="kelvin-type-body">Read the micron gauge on the system side, away from the pump. A low number at the pump can hide a higher pressure in the system. Isolate the system from the pump and check whether the reading holds at the manufacturer’s specified target and time.</p>
      <p className="kelvin-type-body">A larger or wetter system can take longer. Temperature, pump capacity and hose restrictions matter too. Short, wide, vacuum-rated hoses can reduce restriction; the equipment instructions govern setup and any approved warming.</p>
    </StudyDisclosure>
  </>;
}

function ServiceMarkExample({ T, lens }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-headline">Red warns of flammability</h2>
    <p className="kelvin-type-callout">Read the equipment nameplate for refrigerant identity.</p>
    <ServiceMarkDiagram T={T} />
    <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam'
      ? 'In manual Figure 12, the red marking on the process tube extends at least one inch in each direction from the service connection. It warns of flammable refrigerant.'
      : 'The red paint says the refrigerant can catch fire. In this drawing it reaches at least one inch to the left and one inch to the right of the service connection.'}</p>
    <p className={`kelvin-type-callout ${T.sub}`}>The red mark does not identify a safety class. Marking requirements in the field depend on the equipment and refrigerant.</p>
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
    <h2 id={id} className="kelvin-type-headline">A rise doesn’t locate the leak</h2>
    <p className={`kelvin-type-callout ${T.sub}`}>After isolation, the reading keeps rising, which can suggest a leak. In this example, a compatible detector narrows the search and bubbles at one fitting show the leak’s location.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam'
      ? 'Standing pressure or vacuum decay alone is not a leak inspection under Section 608. Use a location-capable method as specified by the equipment manufacturer.'
      : 'The gauge gives you a clue. A test that can find the exact spot gives you a location. Use only methods and detectors the equipment maker approves for that refrigerant, especially when it can catch fire.'}</p>
    <p className={`kelvin-type-callout ${T.sub}`}>A P/T chart gives saturation pressure, not a safe test limit. Verify the limit for the side being tested on the equipment label and in the manufacturer’s instructions. If the label is unreadable, use the exact model’s instructions before proceeding.</p>
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href="https://www.epa.gov/section608/epas-refrigerant-management-program-questions-and-answers-section-608-certified" target="_blank" rel="noreferrer">EPA leak inspection guidance</a>
    <StudyDisclosure T={T} side="bottom" label="Test before evacuation">
      <p className="kelvin-type-body">Use the maker’s leak-test method, detector and dry nitrogen procedure. A trace of refrigerant is not automatic permission to vent; recover covered refrigerant as required. Do not add odorant to a flammable refrigerant circuit.</p>
      <p className="kelvin-type-body">After the repair, verify it before recharging. Replace the filter-drier when the service instructions call for it. Pressure testing checks for leaks; deep evacuation removes noncondensables and moisture. Use the specified vacuum target and hold time, not a universal 500-micron rule.</p>
    </StudyDisclosure>
    <StudyDisclosure T={T} side="bottom" label="Check safety before testing">
      <ul className="grid gap-2 kelvin-type-body">
        <li>Never pressure-test with oxygen or compressed air. Follow the exact model's limit and use dry nitrogen with the specified regulator and relief protection. Do not bypass a relief device; replace a corroded one.</li>
        <li>Use refrigerant-compatible recovery equipment, the specified grounding and ventilation, and the gloves and eye protection called for in the safety data and instructions. Keep away from ignition sources and hot work while a charge remains.</li>
        <li>A1 indicates lower toxicity and no flame propagation under its test, not safe air. Refrigerant can displace oxygen; if there is a major release in an enclosed area, leave and follow the site emergency plan. Re-entry and breathing apparatus are for trained responders.</li>
        <li>Read the product SDS for exposure and heat-related hazards. R-1234yf is A2L; R-290, R-600a and R-441A are A3. Don't assume the same controls or seal compatibility from the family name.</li>
      </ul>
    </StudyDisclosure>
    <StudyDisclosure T={T} side="bottom" label="Find chemical safety information">
      <p className="kelvin-type-body">Once you know which product you have, use Section 8 of its Safety Data Sheet (SDS) to find exposure limits, ways to control exposure, and recommended protective measures.</p>
      <p className={`kelvin-type-caption ${T.sub}`}>For example, check the SDS to learn what it recommends for eye protection. The nameplate identifies the refrigerant; a P/T chart relates pressure to temperature. Neither gives that recommendation.</p>
      <a href="https://www.osha.gov/sites/default/files/publications/OSHA3514.pdf#page=4" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>OSHA guide to SDS Section 8</a>
    </StudyDisclosure>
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

export function FocusedRecoveryExample({ T, page }) {
  if (page === 2) return <RecoveryLabelExample T={T} />;
  if (page === 3) return <DisposalRecordExample T={T} />;
  return <section aria-label="Recover, recycle, reclaim" className="kelvin-study-flow min-w-0">
    <h2 className="kelvin-type-headline">Same owner: recycle. Resale: reclaim.</h2>
    <dl className="kelvin-copy-group kelvin-type-callout">
      <div><dt className="kelvin-weight-medium">Recover</dt><dd className={T.sub}>Collect it. This alone doesn’t clean it.</dd></div>
      <div><dt className="kelvin-weight-medium">Recycle</dt><dd className={T.sub}>Clean it for the same owner’s equipment, even at another site.</dd></div>
      <div><dt className="kelvin-weight-medium">Reclaim</dt><dd className={T.sub}>Before resale, an EPA-certified reclaimer restores and verifies purity.</dd></div>
    </dl>
    <StudyDisclosure T={T} side="bottom" label="What each process proves">
      <p className="kelvin-type-body"><strong>Recover:</strong> Transfer refrigerant into a suitable recovery container. Identify the refrigerant before choosing the cylinder. Keep known mixtures apart from identified single refrigerants and blends; mixing makes reclamation more difficult.</p>
      <p className="kelvin-type-body">Recovery can take longer in cold conditions or through a restrictive hose. Long, narrow hoses increase pressure drop. Follow the recovery machine’s hose and operating limits.</p>
      <p className="kelvin-type-body"><strong>Recycle:</strong> Oil separation and filtration can reduce moisture, acidity and particles. Cleaning alone does not verify purity. AHRI 740 concerns recovery and recycling equipment performance.</p>
      <p className="kelvin-type-body"><strong>Reclaim:</strong> An EPA-certified reclaimer reprocesses the refrigerant and verifies the applicable Appendix A purity requirements, based on AHRI 700. That verification is what matters before covered resale.</p>
    </StudyDisclosure>
    <StudyDisclosure T={T} side="bottom" label="See the different-owner example">
      <p className="kelvin-type-body">The same shop services two buildings with different owners. It can’t sell used covered refrigerant to the second owner without having it reclaimed first.</p>
    </StudyDisclosure>
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href="https://www.epa.gov/section608/stationary-refrigeration-refrigerant-reclamation-requirements" target="_blank" rel="noreferrer">EPA · Reuse and resale</a>
  </section>;
}

function RecoveryLabelExample({ T }) {
  return <section aria-label="Read past the logo" className="kelvin-study-flow min-w-0">
    <h2 className="kelvin-type-headline">Check the appliance category.</h2>
    <p className={`kelvin-type-callout ${T.sub}`}>Two recovery machines are on the bench. One has only an electrical safety mark. The other has an AHRI or UL label naming EPA recovery requirements and the appliance category.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>The logo alone doesn’t prove coverage. Neither does your Section 608 card.</p>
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
  return <section aria-label="What goes in the disposal record?" className="kelvin-study-flow min-w-0">
    <h2 className="kelvin-type-headline">Full charge: over 5 lb and under 50 lb.</h2>
    <p className={`kelvin-type-callout ${T.sub}`}>Keep the disposal record for 3 years.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>A unit holds 12 lb when full. You recover 8 lb of R-22 before disposal.</p>
    <dl className="kelvin-type-callout space-y-2">
      <div><dt className="kelvin-weight-medium">At the job</dt><dd className={T.sub}>Company, unit location, recovery date and refrigerant type.</dd></div>
      <div><dt className="kelvin-weight-medium">At month end</dt><dd className={T.sub}>Include the recovered 8 lb in that month’s R-22 total.</dd></div>
      <div><dt className="kelvin-weight-medium">At transfer</dt><dd className={T.sub}>For reclamation or destruction, record type and amount sent, who received it, and when.</dd></div>
    </dl>
    <StudyDisclosure T={T} side="bottom" label="Disposal records or leak records?">
      <p className="kelvin-type-body">This three-year log is for disposal in the full-charge band above. It is not a universal receipt rule for every service call. This log does not require appliance model and serial numbers. Other service or leak-repair requirements can call for invoices and different records.</p>
      <p className="kelvin-type-body">The AIM Act is separate from Section 608. For covered equipment, check current Part 84 scope, full charge, refrigerant and exceptions before applying its leak-repair rules.</p>
      <a href="https://www.ecfr.gov/current/title-40/part-84/section-84.106" target="_blank" rel="noreferrer" className="kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4">Part 84 leak repair rule</a>
    </StudyDisclosure>
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href="https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(a)(3)" target="_blank" rel="noreferrer">EPA disposal record rule</a>
  </section>;
}

const ventingExamples = {
  1: ['Adding nitrogen doesn’t remove the refrigerant.', 'Calling the mixture “test gas” doesn’t create a venting exemption. Intentionally releasing covered refrigerant during service is generally prohibited.'],
  2: ['Incidental trace, not deliberate release.', 'A trace at disconnect can qualify as de minimis during compliant, good-faith recovery. Finishing recovery does not create an exemption for deliberately releasing refrigerant.'],
  3: ['R-600a: household fridge exemption.', 'Check the exact refrigerant and use. An environmental exemption is not a safety clearance.'],
};

export function FocusedVentingExample({ T, lens, page }) {
  const id = useId();
  const [lead, context] = ventingExamples[page];
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-headline">{lead}</h2>
    <p className={`kelvin-type-callout ${T.sub}`}>{context}</p>
    {page === 1 && <StudyDisclosure T={T} side="bottom" label="When Section 608 applies">
      <ul className="grid gap-2 kelvin-type-body">
        <li>The Montreal Protocol addresses ozone-depleting substances internationally. Section 608 of the U.S. Clean Air Act governs refrigerant handling.</li>
        <li>The U.S. ended most HCFC production and import in 2020, with the remaining phaseout set for 2030. Existing R-22 equipment can still be serviced with lawful supplies, including reclaimed or previously produced R-22. Do not mix refrigerants to top off R-22 or R-410A systems.</li>
        <li>Connecting gauges or opening a charged circuit calls for the appropriate credential and recovery practices. Rewiring an external circuit without disturbing refrigerant components does not. Registered apprentices working under close, continual supervision are an exception.</li>
        <li>Carry your certification card as a practical precaution. The federal rule requires keeping a copy at your place of business and retaining it for three years after you stop working as a technician. Contact your issuing organization for a replacement.</li>
        <li>Sellers generally verify eligible purchasers for restricted refrigerants. Sales and service are different rules: for example, qualifying self-sealing small cans for vehicle A/C have a sales exception.</li>
      </ul>
      <a href="https://www.ecfr.gov/current/title-40/section-82.161" target="_blank" rel="noreferrer" className="kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4">Federal certification rule</a>
    </StudyDisclosure>}
    {page === 3 && <>
      {lens === 'exam' && <p className={`kelvin-type-caption ${T.sub}`}>Exempt substitutes: 40 CFR §82.154(a)(1).</p>}
      <a href="https://www.ecfr.gov/current/title-40/section-82.154#p-82.154(a)" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA venting rule and exceptions</a>
    </>}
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
    <h2 id={id} className="kelvin-type-headline">Open POE can absorb moisture</h2>
    <p className={`kelvin-type-callout ${T.sub}`}>A sealed bottle protects the oil from humid air. An open bottle exposes it.</p>
    <p className={`kelvin-type-caption ${T.sub}`}>{lens === 'exam'
      ? 'POE oil is hygroscopic: it can absorb moisture from air even with no spill.'
      : 'Hygroscopic means it takes up moisture from air, even with no spill.'}</p>
    <StudyDisclosure T={T} side="bottom" label="Choose the specified oil">
      <p className="kelvin-type-body">Oil lubricates the compressor. Miscible means two substances can mix fully under the relevant conditions; refrigerant and oil compatibility helps the oil return. Common oils: mineral, alkylbenzene (AB), polyol ester (POE), polyvinyl ether (PVE) and polyalkylene glycol (PAG).</p>
      <p className="kelvin-type-body">AB is common in some HCFC blends and POE in many HFC systems. Neither is a universal substitution. Don't mix oils by guesswork: the approved retrofit procedure specifies the oil and any residual limit. After a compressor burnout, check for acid and follow the prescribed cleanup.</p>
    </StudyDisclosure>
    <a href="https://webapps.copeland.com/online-product-information/Publication/LaunchPDF?Index=AEB&PDF=1396#page=15"
      target="_blank" rel="noreferrer" className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Copeland · Oil and moisture</a>
  </section>;
}

export function PressureGroupExample({ T, lens }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-headline tabular-nums">44.9 psia is below 45</h2>
    <p className="kelvin-type-callout tabular-nums">30.2 psig + 14.7 psi = 44.9 psia</p>
    <p className={`kelvin-type-caption ${T.sub}`}>14.7 psi is the air pressure in this example.</p>
    <p className={`kelvin-type-caption ${T.sub}`}>{lens === 'exam'
      ? 'For a low-pressure appliance, liquid-phase saturation pressure at 104°F is below 45 psia.'
      : 'The absolute reading must be below 45 psia at 104°F (liquid saturation).'}</p>
    <p className={`kelvin-type-caption ${T.sub}`}>This example meets the definition even though it’s above 30 psig. The manual’s gauge rule is a shortcut, not the federal cutoff.</p>
    <StudyDisclosure T={T} side="bottom" label="Compare all four pressure groups">
      <ul className="grid gap-2 kelvin-type-body tabular-nums">
        <li><strong>Low:</strong> Below 45 psia. Example: R-123.</li>
        <li><strong>Medium:</strong> Between 45 and 170 psia. Example: R-134a.</li>
        <li><strong>High:</strong> Between 170 and 355 psia. Example: R-410A.</li>
        <li><strong>Very high:</strong> Above 355 psia at 104°F, or a critical temperature below 104°F. R-744 meets the critical-temperature criterion; it does not have a liquid saturation reading at 104°F.</li>
      </ul>
      <p className="kelvin-type-caption">Use liquid saturation at 104°F, not an operating gauge reading. The printed guide's thresholds of about 30, 155 and 340 psig are study shortcuts.</p>
    </StudyDisclosure>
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
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-headline">Ozone loss isn’t warming</h2>
    <ul aria-label="Worked comparison" className="grid gap-2">
      {example.rows.map(([gas, ozone, warming]) => <li key={gas} className={`kelvin-type-caption ${T.sub}`}>
        <span className="kelvin-weight-medium">{gas}</span>{' · '}<span>{ozone}</span>. <span>{warming}</span>.
      </li>)}
    </ul>
    <p className={`kelvin-type-caption ${T.sub}`}>Ozone depletion potential (ODP) compares ozone damage with R-11 (1). Global warming potential (GWP) compares warming for the same mass with carbon dioxide (1) over a set time. Compare values from the same assessment and time horizon.</p>
    <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
      href={example.source} target="_blank" rel="noreferrer">{example.sourceName}</a>
  </section>;
}

export function FocusedSafetyComparison({ T, lens, page }) {
  const id = useId();
  const example = EXAMPLES.ch10;
  const sameLetter = page === 1;
  const rows = [example.rows[0], example.rows[sameLetter ? 1 : 2]];
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-headline">{sameLetter ? 'Same A, different flame spread' : 'Same 1, different toxicity'}</h2>
    <ul aria-label="Worked comparison" className="grid gap-2">
      {rows.map(([gas, toxicity, flame]) => <li key={gas} className="kelvin-type-caption">
        <span className="kelvin-weight-medium">{gas}</span>{' · '}
        <span className={T.sub}>{sameLetter ? flame : toxicity}</span>
      </li>)}
    </ul>
    <p className={`kelvin-type-caption ${T.sub}`}>{lens === 'exam'
      ? 'The letter is the toxicity class. The number or number-and-letter group is the flammability class.'
      : sameLetter ? 'Both are in the same toxicity class.' : 'Both are in the same flammability class.'}</p>
    {sameLetter && <p className={`kelvin-type-caption ${T.sub}`}>In ASHRAE Standard 34, 2L is a class 2 subgroup with a maximum burning velocity of 10 cm/s under specified conditions. It is not the same as class 1.</p>}
    {page === 2 && <>
      <p className={`kelvin-type-caption ${T.sub}`}>Use the nameplate to identify which refrigerant the equipment takes.</p>
      <StudyDisclosure T={T} side="bottom" label="Compare refrigerant families">
        <ul className="grid gap-2 kelvin-type-body">
          <li><strong>HCFC:</strong> Hydrogen, chlorine, fluorine and carbon. R-22 and R-123 have lower ozone depletion potential than typical CFCs, but it is not zero.</li>
          <li><strong>HFC:</strong> Hydrogen, fluorine and carbon, without chlorine. Saturated HFCs have single bonds. R-134a and HFC-based blends such as R-410A have zero ODP; zero ODP does not mean zero GWP.</li>
          <li><strong>HFO:</strong> Look for a carbon–carbon double bond. R-1234yf is A2L; R-1336mzz(Z) is A1. R-1224yd(Z) and R-1233zd(E) are A1 too, but they contain chlorine (HCFO) and have small, nonzero ODP. Match the lubricant to the equipment, not just the family.</li>
          <li><strong>HC:</strong> Hydrogen and carbon only. Propane (R-290) and isobutane (R-600a) have zero ODP and low GWP but higher flammability (A3). Grill propane is not refrigerant-grade R-290.</li>
        </ul>
      </StudyDisclosure>
      <StudyDisclosure T={T} side="bottom" label="Read a SNAP listing">
        <p className="kelvin-type-body">EPA’s Significant New Alternatives Policy (SNAP) evaluates refrigerant substitutes for specific uses. A listing can distinguish new equipment from retrofits and can set conditions.</p>
        <p className={`kelvin-type-callout rounded-xl p-3 ${T.well}`}>Example: A substitute listed for a new stand-alone cooler isn’t automatically acceptable for a different use, like an ice machine. Check the entry for the actual use and equipment.</p>
        <a href="https://www.epa.gov/snap/about-snap-review" target="_blank" rel="noreferrer"
          className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA guide to SNAP listings</a>
      </StudyDisclosure>
      <a className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}
        href={example.source} target="_blank" rel="noreferrer">{example.sourceName}</a>
    </>}
  </section>;
}

export function OzoneReactionExample({ T, lens, focused = false }) {
  const id = useId();
  const exam = lens === 'exam';
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    {focused ? <h2 id={id} className="kelvin-type-headline">The same chlorine can react again</h2>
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

export default function CoreWorkedExample({ chapterId, lens, T, lead, leadHeading = false }) {
  const id = useId();
  const example = EXAMPLES[chapterId];
  if (!example) return null;
  const Heading = lead ? 'h2' : 'h3';
  const labels = lens === 'exam' ? example.examLabels : example.labels;
  return <>
  <section className={lead ? "kelvin-study-flow min-w-0" : `kelvin-study-flow rounded-2xl p-3 ${T.sheetCard}`} aria-labelledby={id}>
    <Heading id={id} className={lead && !leadHeading ? "kelvin-type-title kelvin-weight-medium" : "kelvin-type-headline"}>{leadHeading ? lead : example.title}</Heading>
    {lead && !leadHeading && <p className={`kelvin-type-callout kelvin-weight-medium rounded-xl px-3 py-2 ${T.well}`}>{lead}</p>}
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
  </section>
  {chapterId === 'ch9' && <OzoneReactionExample T={T} lens={lens} />}
  </>;
}
