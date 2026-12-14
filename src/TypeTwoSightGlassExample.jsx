import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { IdentityOrb } from './StudyIdentity.jsx';
import { SIGHT_GLASS_REVIEW } from './sightGlassRecall.js';

export default function TypeTwoSightGlassExample({ T, onExampleMiss }) {
  return <StudyDisclosure T={T} label="What do the bubbles mean?">
    <section aria-label="Worked sight glass example" className="kelvin-study-flow">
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
    </section>
  </StudyDisclosure>;
}
