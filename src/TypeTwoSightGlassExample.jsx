import { useState } from 'react';
import SightGlassArtwork from './SightGlassArtwork.jsx';
import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { IdentityOrb } from './StudyIdentity.jsx';
import { SIGHT_GLASS_REVIEW } from './sightGlassRecall.js';

import { SIGHT_GLASS_TITLE } from './typeTwoTanks.js';

function useSightGlassReading() {
  const [bubbles, setBubbles] = useState(true);
  const [wet, setWet] = useState(false);
  return { bubbles, setBubbles, wet, setWet };
}

export default function TypeTwoSightGlassExample({ T, onExampleMiss }) {
  const reading = useSightGlassReading();
  return <StudyDisclosure T={T} label={SIGHT_GLASS_TITLE}>
    <SightGlassBody T={T} onExampleMiss={onExampleMiss} reading={reading} />
  </StudyDisclosure>;
}

export function SightGlassWorkedExample({ T, onExampleMiss }) {
  const reading = useSightGlassReading();
  return <SightGlassBody T={T} onExampleMiss={onExampleMiss} reading={reading} />;
}

function SightGlassBody({ T, onExampleMiss, reading: { bubbles, setBubbles, wet, setWet } }) {
  return <section aria-label="Worked sight glass example" className="kelvin-study-flow">
    <div className="kelvin-copy-group min-w-0">
      <div data-study-art-light data-illustration-light="cool" className="kelvin-sight-glass-diagram min-w-0 rounded-2xl">
        <SightGlassArtwork bubbles={bubbles} wet={wet} dark={T.dark} />
        <div role="status" className="kelvin-sight-glass-legend kelvin-type-caption">
          <span>{bubbles ? 'Bubbles visible' : 'Clear liquid'}</span>
          <span>Moisture: {wet ? 'wet' : 'dry'}</span>
        </div>
      </div>
      <div role="group" aria-label="Sight-glass example controls" className="flex flex-wrap gap-2">
        {[
          ['Show bubbles', bubbles, () => setBubbles(value => !value)],
          ['Set indicator to wet', wet, () => setWet(value => !value)],
        ].map(([label, active, onClick]) => (
          <button key={label} type="button" aria-pressed={active} onClick={onClick}
            className={`kelvin-type-caption kelvin-choice-press min-h-[44px] rounded-full px-3 focus-visible:underline ${active ? T.C.blue.soft : T.well}`}>
            {label}
          </button>
        ))}
      </div>
      <p className={`kelvin-type-caption ${T.sub}`}>Two separate clues. On real equipment, read the moisture indicator against its own wet/dry key.</p>
    </div>
    <dl className="kelvin-identity-group kelvin-sheet-directory">
      <div className="kelvin-identity-fact gap-2">
        <IdentityOrb T={T} identity="storyOil" compact />
        <div className="min-w-0"><dt className="kelvin-type-label">Filter drier</dt>
          <dd className={`kelvin-type-caption ${T.sub}`}>Removes moisture and traps debris in the liquid line.</dd></div>
      </div>
      <div className="kelvin-identity-fact gap-2">
        <IdentityOrb T={T} identity="pressure" compact />
        <div className="min-w-0"><dt className="kelvin-type-label">Sight glass</dt>
          <dd className={`kelvin-type-caption ${T.sub}`}>A window usually placed after the drier. A model with a moisture indicator also shows whether moisture is too high.</dd></div>
      </div>
    </dl>
    <p className="kelvin-type-body">On a walk-in cooler, a restriction in the drier drops the pressure enough for some liquid to boil. Bubbles show up in the window even though the amount of refrigerant hasn’t changed.</p>
    <LessonTransferCheck T={T} onMiss={onExampleMiss ? () => onExampleMiss(SIGHT_GLASS_REVIEW.id) : undefined}
      prompt="On another cooler, the moisture indicator reads dry, but there are bubbles. Does that prove the charge is low?"
      options={[[false, 'Yes. Dry bubbles mean a low charge.'], [true, 'No. Find what is causing the bubbles.']]}
      explanation="The dry indicator is about moisture. Bubbles can still come from a pressure drop, too little subcooling, or a low charge. Don’t add refrigerant based on bubbles alone." />
    <a href="https://www.danfoss.com/en/service-and-support/case-stories/dcs/filter-driers-and-sight-glasses/"
      target="_blank" rel="noreferrer" className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Danfoss guide to filter driers and sight glasses</a>
  </section>;
}
