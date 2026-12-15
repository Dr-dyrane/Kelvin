import { GraduationCap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { PhasePane } from './learningUI.jsx';

const groupList = [
  { id: 'core', label: 'Core practice', hint: 'Drills and practice test', identity: 'round',
    items: [['round', 'Quick round · 3 questions'], ['drills', 'Core drills'], ['proctor', 'Core practice test']] },
  { id: 'types', label: 'Types I–III and Universal', hint: 'Lessons and practice exams', identity: 'specialties',
    items: [['typeLessons', 'Types I–III lessons'], ['typeDrills', 'Type I–III practice'], ['universal', 'Universal practice exam'], ['badges', 'Practice badges']] },
  { id: 'start', label: 'Getting started', hint: 'First lesson and exam info', identity: 'chapter',
    items: [['about', 'About the ESCO Exam & Certification'], ['warmup', 'Fridge warm-up']] },
  { id: 'reference', label: 'Diagrams and stories', identity: 'diagrams',
    items: [['diagrams', 'Study diagrams'], ['stories', 'All stories']] },
];

export default function StudyOptionsSheet({ T, sfx, onClose, onSelect, returnFocusRef, initialPage = null }) {
  const [active, setActive] = useState(initialPage);
  const restoreChapterRow = useRef(initialPage === 'about');
  const title = useRef(null);
  const lastGroup = useRef(null);
  const aboutOpener = useRef(null);
  const returnToAboutRow = useRef(false);
  const about = active === 'about';
  const section = groupList.find(group => group.id === (about ? 'start' : active));
  useEffect(() => {
    if (about && restoreChapterRow.current) {
      restoreChapterRow.current = false;
      title.current?.querySelector('[data-identity-action="chapter-notes"]')?.focus();
    } else if (active === 'start' && returnToAboutRow.current) {
      returnToAboutRow.current = false;
      title.current?.closest('[data-kelvin-sheet-scroll]')?.scrollTo(0, 0);
      const row = aboutOpener.current ?? title.current?.querySelector('[data-identity-action="about-exam"]');
      row?.focus({ preventScroll: true });
    } else if (active) {
      title.current?.closest('[data-kelvin-sheet-scroll]')?.scrollTo(0, 0);
      title.current?.closest('dialog')?.querySelector('header h2')?.focus({ preventScroll: true });
    }
    else lastGroup.current?.focus({ preventScroll: true });
  }, [active, about]);
  const choose = (id, event) => {
    if (event) lastGroup.current = event.currentTarget;
    sfx.tap();
    setActive(id);
  };
  const goBack = () => {
    if (about) {
      returnToAboutRow.current = true;
      choose('start');
    } else choose(null);
  };
  return <ChoiceSheet glide fadeEdges material="clear" T={T} open side="left" label={about ? "About the ESCO Exam & Certification" : section?.label ?? "Study options"} icon={GraduationCap} containPageScroll returnFocusRef={returnFocusRef} onClose={onClose}
    onBack={section || about ? goBack : undefined} onEscape={section || about ? goBack : undefined} backLabel={about ? "Back to getting started" : "Back to study options"}>
    <PhasePane phase={active ?? 'overview'} depth={about ? 2 : section ? 1 : 0}>
      <div hidden={Boolean(section || about)} className="kelvin-study-flow min-w-0">
        <div className="kelvin-identity-group kelvin-sheet-directory">
          <IdentityRow T={T} identity="round" title="Start a Quick Round" onClick={() => onSelect('round')} />
        </div>
        <div className="kelvin-identity-group kelvin-sheet-directory">
          {groupList.map(({ id, label, hint, identity }) => <IdentityRow key={id} T={T} identity={identity}
            title={label} detail={hint} onClick={e => choose(id, e)} />)}
        </div>
      </div>
      {section && <section ref={about ? undefined : title} hidden={about} className="min-w-0 space-y-3">
        <div className="kelvin-identity-group kelvin-sheet-directory">
          {section.items.map(([id, label]) => <IdentityRow key={id} T={T} identity={ITEM_IDENTITIES[id]}
            title={label} actionId={id === 'about' ? 'about-exam' : undefined} onClick={event => {
              if (id === 'about') { aboutOpener.current = event.currentTarget; choose('about'); }
              else onSelect(id);
            }} />)}
        </div>
      </section>}
      {about && <section ref={title} className="kelvin-study-flow min-w-0">
        <div className="kelvin-copy-group">
          <h3 className="kelvin-type-headline">What the credential covers</h3>
          <p className={`kelvin-type-body ${T.sub}`}>Core covers the basics. Type I is for small appliances, Type II for medium through very high-pressure stationary equipment in its scope, and Type III for low-pressure equipment. Universal requires Core and all three Types.</p>
        </div>
        <div className="kelvin-copy-group">
          <h3 className="kelvin-type-headline">Scores don’t average out</h3>
          <p className={`kelvin-type-callout ${T.sub}`}>In the closed-book ESCO exam, 18 of 25 is the first passing score for each section. If you get 17 in Core and 24 in Type II, you’ve passed Type II but still need to pass Core for the credential.</p>
        </div>
        <div className="kelvin-copy-group">
          <h3 className="kelvin-type-headline">Working while you train</h3>
          <p className={`kelvin-type-callout ${T.sub}`}>Before doing covered work independently, earn the right certification. A qualifying registered apprentice may do covered work under close, continuous supervision by an appropriately certified technician. A supervisor’s card isn’t a substitute for yours when you work independently.</p>
        </div>
        <p className={`kelvin-type-caption ${T.sub}`}>Kelvin is practice. Confirm test-day instructions with your certifying organization.</p>
        <div className={`flex flex-wrap gap-x-4 ${T.sub}`}>
          <a className="kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4" href="https://escogroup.org/training/epa608.aspx" target="_blank" rel="noreferrer">ESCO exam information</a>
          <a className="kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4" href="https://www.ecfr.gov/current/title-40/section-82.161" target="_blank" rel="noreferrer">EPA certification rule</a>
        </div>
        <IdentityRow T={T} identity="chapter" title="Read Chapter 1 notes" actionId="chapter-notes" onClick={event => onSelect('about', event.currentTarget)} />
      </section>}
    </PhasePane>
  </ChoiceSheet>;
}

const ITEM_IDENTITIES = {
  round: 'round', drills: 'question', proctor: 'exam', typeLessons: 'equipment',
  typeDrills: 'question', universal: 'exam', badges: 'badge', about: 'chapter', warmup: 'cycle', diagrams: 'diagrams', stories: 'chapter',
};
