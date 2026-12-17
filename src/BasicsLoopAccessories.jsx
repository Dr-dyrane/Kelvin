import { useState } from 'react';
import { StudyDisclosure } from './StudyControls.jsx';
import { SightGlassWorkedExample } from './TypeTwoSightGlassExample.jsx';
import VesselCutaway from './VesselCutaway.jsx';
import { TANK_LOCATIONS } from './typeTwoTanks.js';

const accessories = [...TANK_LOCATIONS, { id: 'sight-glass', name: 'Sight glass' }];

function AccessoryExamples({ T }) {
  const [selected, setSelected] = useState(accessories[0].id);
  const part = accessories.find(({ id }) => id === selected);
  return <section className="kelvin-study-flow">
    <p className={`kelvin-type-caption ${T.sub}`}>Not every system has these parts. Follow the piping to see where each one belongs.</p>
    <div role="group" aria-label="Optional loop parts" className="flex flex-wrap gap-2">
      {accessories.map(({ id, name }) => <button key={id} type="button" aria-pressed={id === selected}
        className={`kelvin-choice-press kelvin-type-caption min-h-11 max-w-full rounded-full px-3 break-words ${id === selected ? T.chipOn : T.well}`}
        onClick={() => setSelected(id)}>{name}</button>)}
    </div>
    <section aria-label={part.name + ' example'} className="kelvin-study-flow">
      {part.id === 'sight-glass' ? <SightGlassWorkedExample T={T} /> : <>
        <h3 className="kelvin-type-headline">{part.name}</h3>
        <p className={`kelvin-type-caption ${T.sub}`}>{part.route}</p>
        <div className="w-full max-w-[11rem] justify-self-center">
          <VesselCutaway revealed suction={part.id === 'suction-line'} />
        </div>
        <p className="kelvin-type-callout">{part.job}</p>
      </>}
    </section>
  </section>;
}

export default function BasicsLoopAccessories({ T }) {
  return <StudyDisclosure T={T} label="Optional parts of the cooling loop" fadeEdges>
    <AccessoryExamples T={T} />
  </StudyDisclosure>;
}
