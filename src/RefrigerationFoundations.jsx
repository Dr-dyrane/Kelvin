import { useId, useState } from 'react';
import RefrigerationHeatPlot from './RefrigerationHeatPlot.jsx';
import { SegmentedSwitch, PhasePane } from './learningUI.jsx';

const heatOptions = [['warm', 'Warm the ice'], ['melt', 'Melt the ice']];

export function HeatAndRefrigeration({ T, sfx }) {
  const id = useId();
  const [phase, setPhase] = useState('warm');
  const melting = phase === 'melt';
  return <section aria-labelledby={id} className="kelvin-study-flow min-w-0">
    <header className="kelvin-copy-group">
      <h3 id={id} className="kelvin-type-headline">Heat can change two things</h3>
      <p className={`kelvin-type-callout ${T.sub}`}>Temperature tells you how hot or cold something is. BTUs tell you how much energy moved. A mug and a full bucket can be at the same temperature, but the bucket takes more energy to warm by one degree.</p>
    </header>
    <div className={`m-0 min-w-0 rounded-2xl p-3 space-y-2 ${T.well}`}>
      <div className={`kelvin-type-caption ${T.sub}`}>Temperature ↑</div>
      <RefrigerationHeatPlot phase={phase} className="h-auto w-full" aria-hidden="true" />
      <SegmentedSwitch T={T} label="Choose what the heat does" options={heatOptions} active={phase} surface="inset"
        onChange={value => { sfx?.tap(); setPhase(value); }} />
      <PhasePane phase={phase} fadeOnly>
        <div className="kelvin-copy-group" role="status" aria-atomic="true">
          <p className="kelvin-type-label">{melting ? 'Latent heat · State changes' : 'Sensible heat · Temperature changes'}</p>
          <p className={`kelvin-type-caption ${T.sub}`}>{melting
            ? 'At normal atmospheric pressure, 1 lb of ice at 32°F takes about 144 BTU to melt. The ice and water stay at 32°F while the ice melts. A similar plateau occurs as pure water boils at 212°F at that pressure.'
            : 'Ice warming from 22°F to 32°F stays solid. For 1 lb of ice: 1 × 0.5 BTU/(lb·°F) × 10°F ≈ 5 BTU.'}</p>
        </div>
      </PhasePane>
    </div>
    <p className={`kelvin-type-callout ${T.sub}`}>Same idea in the AC: refrigerant absorbs heat as it boils in the indoor coil and releases heat as it condenses in the outdoor coil. Warming the vapor further is sensible heat, not boiling.</p>
  </section>;
}

const foundation = {
  transfer: ['How heat gets through', 'Warm room air moves past the coil (convection). Heat passes through the metal (conduction). Sunlight warms the room by radiation, which doesn’t need air to travel.'],
  temperature: ['What the temperature scale tells you', 'A thermometer reads temperature, not heat. At standard atmospheric pressure, pure water freezes at 32°F (0°C) and boils at 212°F (100°C). To convert Celsius to Fahrenheit: multiply by 1.8, then add 32. Kelvin and Rankine start at absolute zero: 0 K or 0 °R, equal to −459.67°F.'],
  capacity: ['Cooling capacity is a rate', 'At normal atmospheric pressure, melting 1 lb of ice at 32°F takes about 144 BTU. Spread the heat needed to melt 2,000 lb across 24 hours: 2,000 × 144 ÷ 24 = 12,000 BTU/h. That’s one ton of cooling capacity, not the weight of the unit.'],
  calculation: ['Choose the right heat calculation', 'Changing temperature? Multiply pounds × specific heat × degrees changed. Changing phase? Multiply pounds × latent heat per pound. Specific heat depends on the material and its state; liquid water is about 1 BTU/(lb·°F). That’s why warming 2 lb of water by 10°F takes about 20 BTU.'],
  pressure: ['Why pressure changes the boiling point', 'Water in a pressure cooker boils at a higher temperature than in an open pot. The same pressure–boiling relationship lets the low-side refrigerant boil at a lower temperature than it condenses on the high side.'],
  gas: ['A smaller space, a higher pressure', 'Squeeze the same amount of gas into half the volume while keeping its temperature steady, and its absolute pressure roughly doubles for an ideal gas. That’s Boyle’s law. An AC compressor does not hold temperature steady: its discharge vapor is hotter as well as higher-pressure.'],
  scales: ['What zero on the gauge means', 'A gauge reading (psig) compares pressure to the surrounding air. Absolute pressure (psia) starts at a perfect vacuum. At standard atmospheric pressure, 0 psig is about 14.7 psia, not zero pressure.'],
  vacuum: ['Why the two gauges aren’t interchangeable', 'A compound gauge can show a vacuum below atmospheric pressure in inches of mercury. A micron gauge measures the much smaller absolute pressures used to check deep evacuation. Lower microns mean lower remaining absolute pressure.'],
};

export function RefrigerationFoundation({ T, topic }) {
  const id = useId();
  const entry = foundation[topic];
  if (!entry) return null;
  const [title, explanation] = entry;
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h3 id={id} className="kelvin-type-label">{title}</h3>
    <p className={`kelvin-type-callout ${T.sub}`}>{explanation}</p>
  </section>;
}

export function CoreRefrigerationBridge({ beatId, T }) {
  if (beatId === 'c5_1') return <>
    <HeatAndRefrigeration T={T} />
    <RefrigerationFoundation T={T} topic="transfer" />
    <RefrigerationFoundation T={T} topic="calculation" />
  </>;
  const topic = { c5_2: 'capacity', c6_1: 'pressure', c6_2: 'gas', c7_1: 'scales', c8_2: 'vacuum' }[beatId];
  return topic ? <RefrigerationFoundation T={T} topic={topic} /> : null;
}
