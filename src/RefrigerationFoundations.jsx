import { useId, useState } from 'react';
import RefrigerationHeatPlot from './RefrigerationHeatPlot.jsx';
import { SegmentedSwitch, PhasePane } from './learningUI.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import StudyIllustration from './StudyIllustration.jsx';

const heatOptions = [['warm', 'Warm the ice'], ['melt', 'Melt the ice']];

export function HeatAndRefrigeration({ T, sfx, heading = true }) {
  const id = useId();
  const [phase, setPhase] = useState('warm');
  const melting = phase === 'melt';
  return <section aria-labelledby={heading ? id : undefined} aria-label={heading ? undefined : 'Compare warming and melting'} className="kelvin-study-flow min-w-0">
    {heading && <h3 id={id} className="kelvin-type-headline">Heat can change two things</h3>}
    <div className="min-w-0 space-y-2">
      <div className="kelvin-heat-choice">
        <SegmentedSwitch T={T} label="Choose what the heat does" options={heatOptions} active={phase} surface="wide"
          onChange={value => { sfx?.tap(); setPhase(value); }} />
      </div>
      <div className={`rounded-2xl px-2 py-1 ${T.well}`}>
        <RefrigerationHeatPlot phase={phase} className="block h-auto max-h-[min(94px,13dvh)] w-full" aria-hidden="true" />
      </div>
      <PhasePane phase={phase} fadeOnly>
        <div className="kelvin-copy-group" role="status" aria-atomic="true">
          <p className="kelvin-type-label">{melting ? 'Latent heat · State changes' : 'Sensible heat · Temperature changes'}</p>
          <p className={`kelvin-type-caption ${T.sub}`}>{melting
            ? 'At normal atmospheric pressure, 1 lb of ice at 32°F takes about 144 BTU to melt. The temperature stays at 32°F while the ice melts.'
            : 'Ice warming from 22°F to 32°F stays solid. It takes about 5 BTU to warm 1 lb of ice by those 10 degrees.'}</p>
        </div>
      </PhasePane>
    </div>
    <p className={`kelvin-type-callout ${T.sub}`}>In an AC, boiling refrigerant absorbs heat indoors. Condensing refrigerant gives that heat back outdoors.</p>
  </section>;
}

const foundation = {
  compressor: ['What the vapor pump does', 'The compressor is the vapor pump. A scroll compressor uses two flat spirals; a twin-screw compressor uses two rotating helical rotors.'],
  metering: ['Look at the opening', 'A fixed orifice is a metering device with a bore that stays the same size. It is one type, not the name for every metering device.'],
  transfer: ['How heat gets through', 'Warm room air moves past the coil (convection). Heat passes through the metal (conduction). Sunlight warms the room by radiation, which doesn’t need air to travel.'],
  temperature: ['What the temperature scale tells you', '“Heat intensity” is classroom shorthand for temperature: how hot or cold something is, not how much energy moved. At standard atmospheric pressure, pure water freezes at 32°F (0°C) and boils at 212°F (100°C). To convert Celsius to Fahrenheit: multiply by 1.8, then add 32. Kelvin and Rankine start at absolute zero: 0 K or 0 °R, equal to −273.15°C or −459.67°F.'],
  capacity: ['Cooling capacity is a rate', 'At normal atmospheric pressure, melting 1 lb of ice at 32°F takes about 144 BTU. Spread the heat needed to melt 2,000 lb across 24 hours: 2,000 × 144 ÷ 24 = 12,000 BTU/h. That’s one ton of cooling capacity, not the weight of the unit.'],
  matter: ['Heat, matter, and sources', 'Heat is energy moving because of a temperature difference. Atoms make up matter; many are bonded into molecules. Matter can be solid, liquid, or gas. Sunlight, burning fuel, electrical resistance, and friction are familiar ways objects gain thermal energy. Energy is transferred or converted, not created or destroyed.'],
  changes: ['Ice, water, and steam', 'At standard pressure, pure water melts at 32°F and boils at 212°F. Melting or boiling absorbs energy. Freezing or condensing releases it. During those changes the temperature stays steady for pure water at fixed pressure.'],
  numbers: ['Temperature and pressure conversions', 'From °F to °C, subtract 32 and divide by 1.8; reverse the steps to go back. A change of 18°F is a change of 10°C. PSIA equals PSIG plus local atmospheric pressure. An inch of mercury measures pressure, not length in the system; 1,000 microns of mercury equals 1 mm Hg.'],
  pressure: ['Why pressure changes the boiling point', 'Water in a pressure cooker boils at a higher temperature than in an open pot. The same pressure–boiling relationship lets the low-side refrigerant boil at a lower temperature than it condenses on the high side.'],
  gas: ['A smaller space, a higher pressure', 'Squeeze the same amount of gas into half the volume while keeping its temperature steady, and its absolute pressure roughly doubles for an ideal gas. Volume is space, measured in units like cubic feet (ft³). PSI measures pressure, not volume. A real compressor raises vapor temperature as well as pressure.'],
  scales: ['What zero on the gauge means', 'A gauge reading (psig) compares pressure to the surrounding air. Absolute pressure (psia) starts at a perfect vacuum. At standard atmospheric pressure, 0 psig is about 14.7 psia, not zero pressure.'],
  vacuum: ['Why the two gauges aren’t interchangeable', 'A compound gauge can show a vacuum below atmospheric pressure in inches of mercury. A micron gauge measures the much smaller absolute pressures used to check deep evacuation. Lower microns mean lower remaining absolute pressure.'],
};

export function RefrigerationFoundation({ T, topic, heading = true }) {
  const id = useId();
  const entry = foundation[topic];
  if (!entry) return null;
  const [title, explanation] = entry;
  return <section aria-labelledby={heading ? id : undefined} className="kelvin-copy-group min-w-0">
    {heading && <h3 id={id} className="kelvin-type-label">{title}</h3>}
    <p className={`kelvin-type-callout ${T.sub}`}>{explanation}</p>
  </section>;
}

export function CoreRefrigerationBridge({ beatId, T }) {
  if (beatId === 'c5_1') return <>
    <RefrigerationFoundation T={T} topic="compressor" heading={false} />
    <StudyDisclosure T={T} side="bottom" fadeEdges label="Scroll or screw?">
      <section className="kelvin-study-flow">
        <StudyIllustration id="worksheet_scroll_or_screw" dark={T.dark} contrast={T.contrast} decorative />
        <div className="kelvin-copy-group">
          <p className="kelvin-type-label">Scroll: two flat spirals</p>
          <p className={T.sub}>One is fixed. The other orbits, making the vapor pockets smaller.</p>
        </div>
        <div className="kelvin-copy-group">
          <p className="kelvin-type-label">Screw: rotating helical rotors</p>
          <p className={T.sub}>In a twin-screw compressor, two corkscrew-shaped rotors turn together.</p>
        </div>
      </section>
    </StudyDisclosure>
    <StudyDisclosure T={T} side="bottom" fadeEdges label="Explore warming and melting">
      <HeatAndRefrigeration T={T} heading={false} />
    </StudyDisclosure>
  </>;
  const topic = { c5_2: 'capacity', c6_1: 'pressure', c6_2: 'gas', c7_1: 'scales', c8_2: 'vacuum' }[beatId];
  return topic ? <>
    {beatId === 'c5_2' && <RefrigerationFoundation T={T} topic="metering" heading={false} />}
    <RefrigerationFoundation T={T} topic={topic} />
  </> : null;
}

export function HeatWorkedExample({ T }) {
  return <section aria-label="Worked heat example" className="kelvin-study-flow min-w-0">
    <p className={`kelvin-type-callout ${T.sub}`}>Temperature tells how hot the water is (“heat intensity”). BTUs measure energy transferred. A full bucket takes more BTUs to warm than a mug of water.</p>
    <div className={`rounded-2xl px-3 py-3 kelvin-copy-group ${T.well}`}>
      <p className="kelvin-type-label">Warm 2 lb of water by 10°F</p>
      <p className={`kelvin-type-caption ${T.sub}`}>Pounds × specific heat × temperature change</p>
      <p className="kelvin-type-headline tabular-nums">2 × 1 × 10 ≈ 20 BTU</p>
    </div>
    <p className={`kelvin-type-caption ${T.sub}`}>Liquid water takes about 1 BTU per pound per degree Fahrenheit. If the substance changes state instead, multiply pounds by latent heat per pound.</p>
  </section>;
}

export function CoolingCapacityExample({ T }) {
  return <section aria-label="Worked cooling capacity example" className="kelvin-study-flow min-w-0">
    <p className={`kelvin-type-callout ${T.sub}`}>Tonnage measures how fast the unit removes heat, not what it weighs.</p>
    <div className={`rounded-2xl px-3 py-3 kelvin-copy-group ${T.well}`}>
      <p className="kelvin-type-label">1 ton of cooling</p>
      <p className="kelvin-type-headline tabular-nums">12,000 BTU per hour</p>
      <p className={`kelvin-type-caption ${T.sub}`}>Melting 2,000 lb of ice over 24 hours: 2,000 × 144 BTU/lb ÷ 24 h.</p>
    </div>
    <p className={`kelvin-type-caption ${T.sub}`}>From class: 36,000 BTU/h is 3 tons (36,000 ÷ 12,000).</p>
  </section>;
}

export function HeatClassReference({ T }) {
  const [topic, setTopic] = useState('matter');
  const options = [['matter', 'Heat & matter'], ['changes', 'Ice to steam'], ['temperature', 'Temperature'], ['numbers', 'Conversions']];
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-study-flow min-w-0">
    <h3 id={id} className="sr-only">Heat reference topics</h3>
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Heat reference topics">
      {options.map(([value, label]) => <button type="button" key={value} aria-pressed={topic === value}
        onClick={() => setTopic(value)} className={`kelvin-choice-press kelvin-type-caption min-h-11 rounded-xl px-2 ${topic === value ? T.chipOn : T.chip}`}>{label}</button>)}
    </div>
    <PhasePane phase={topic} fadeOnly><div role="status"><RefrigerationFoundation T={T} topic={topic} /></div></PhasePane>
  </section>;
}
