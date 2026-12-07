import { ArrowLeft, GraduationCap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { PhasePane } from './learningUI.jsx';

const groupList = [
  { id: 'core', label: 'Core practice', hint: 'Quick rounds, drills, and the Core test', identity: 'round',
    items: [['round', 'Quick round · 3 questions'], ['drills', 'Core drills'], ['proctor', 'Core practice test']] },
  { id: 'types', label: 'Types I–III and Universal', hint: 'Equipment lessons, practice questions, and the full test', identity: 'specialties',
    items: [['typeLessons', 'Types I–III lessons'], ['typeDrills', 'Type I–III practice'], ['universal', 'Universal practice exam'], ['badges', 'Practice badges']] },
  { id: 'start', label: 'Getting started', hint: 'A warm-up and what to expect on test day', identity: 'chapter',
    items: [['about', 'About the ESCO Exam & Certification'], ['warmup', 'Fridge warm-up']] },
];

export default function StudyOptionsSheet({ T, sfx, onClose, onSelect, returnFocusRef }) {
  const [active, setActive] = useState(null);
  const title = useRef(null);
  const lastGroup = useRef(null);
  const section = groupList.find(group => group.id === active);
  useEffect(() => {
    if (active) title.current?.focus({ preventScroll: true });
    else lastGroup.current?.focus({ preventScroll: true });
  }, [active]);
  const choose = (id, event) => {
    if (event) lastGroup.current = event.currentTarget;
    sfx.tap();
    setActive(id);
  };
  return <ChoiceSheet T={T} open side="left" label="Study options" icon={GraduationCap} containPageScroll returnFocusRef={returnFocusRef} onClose={onClose}>
    <PhasePane phase={active ?? 'overview'} depth={section ? 1 : 0}>
      <div hidden={Boolean(section)} className="space-y-3">
        <div className={`kelvin-identity-group ${T.well}`}>
          <IdentityRow T={T} identity="round" title="Start a Quick Round" onClick={() => onSelect('round')} />
        </div>
        <div className="kelvin-identity-group kelvin-sheet-directory">
          {groupList.map(({ id, label, hint, identity }) => <IdentityRow key={id} T={T} identity={identity}
            title={label} detail={hint} onClick={e => choose(id, e)} />)}
        </div>
      </div>
      {section && <section className="min-w-0 space-y-3">
        <button type="button" onClick={() => choose(null)} className={`kelvin-choice-press kelvin-type-label min-h-11 rounded-full px-3 flex items-center gap-2 ${T.chip}`}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to study options
        </button>
        <h3 ref={title} tabIndex={-1} className="kelvin-type-title">{section.label}</h3>
        <div className="kelvin-identity-group kelvin-sheet-directory">
          {section.items.map(([id, label]) => <IdentityRow key={id} T={T} identity={ITEM_IDENTITIES[id]}
            title={label} onClick={() => onSelect(id)} />)}
        </div>
      </section>}
    </PhasePane>
  </ChoiceSheet>;
}

const ITEM_IDENTITIES = {
  round: 'round', drills: 'question', proctor: 'exam', typeLessons: 'equipment',
  typeDrills: 'question', universal: 'exam', badges: 'badge', about: 'chapter', warmup: 'cycle',
};
