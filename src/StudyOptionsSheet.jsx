import { ArrowLeft, BookOpen, ChevronRight, GraduationCap, LayoutGrid, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ChoiceSheet from './ChoiceSheet.jsx';

const groupList = [
  { id: 'core', label: 'Core practice', hint: 'Quick rounds, drills, and the Core test', Icon: Zap,
    items: [['round', 'Quick round · 3 questions'], ['drills', 'Core drills'], ['proctor', '25-Q Proctor']] },
  { id: 'types', label: 'Types I–III and Universal', hint: 'Specialty lessons, drills, and the full test', Icon: LayoutGrid,
    items: [['typeLessons', 'Types I–III lessons'], ['typeDrills', 'Type I–III practice'], ['universal', 'Universal practice exam'], ['badges', 'Practice badges']] },
  { id: 'start', label: 'Getting started', hint: 'A warm-up and what to expect on test day', Icon: BookOpen,
    items: [['about', 'About the ESCO Exam & Certification'], ['warmup', 'Fridge warm-up']] },
];

export default function StudyOptionsSheet({ T, sfx, onClose, onSelect }) {
  const [active, setActive] = useState(null);
  const title = useRef(null);
  const section = groupList.find(group => group.id === active);
  useEffect(() => { if (active) title.current?.focus({ preventScroll: true }); }, [active]);
  const choose = id => { sfx.tap(); setActive(id); };

  return <ChoiceSheet T={T} open side="left" label="Study options" icon={GraduationCap} onClose={onClose}>
    <section key={active} className="kelvin-study-choice-panel min-w-0 space-y-3">
      {section && <>
        <button type="button" onClick={() => choose(null)} className={`kelvin-choice-press min-h-11 rounded-full px-3 flex items-center gap-2 ${T.chip}`}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to study options
        </button>
        <h3 ref={title} tabIndex={-1} className="kelvin-type-title">{section.label}</h3>
      </>}
      {!section && <button type="button" onClick={() => onSelect('round')}
        className={`kelvin-choice-press kelvin-type-label flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-full px-3 text-left ${T.well}`}>
        <Zap size={16} className="shrink-0" aria-hidden="true" />
        <span className="flex-1 min-w-0">Start a Quick Round</span><ChevronRight size={16} className="shrink-0" aria-hidden="true" />
      </button>}
      {section ? section.items.map(([id, label]) => <button key={id} type="button"
        className={`kelvin-choice-press kelvin-type-label flex w-full min-w-0 items-center justify-between gap-2 rounded-[20px] p-4 text-left ${T.sheetCard}`}
        onClick={() => onSelect(id)}><span>{label}</span><ChevronRight size={18} className="shrink-0" aria-hidden="true" /></button>)
        : groupList.map(({id, label, hint, Icon}) => <button key={id} type="button"
          className={`kelvin-choice-press flex w-full min-w-0 items-center gap-3 rounded-[20px] p-4 text-left ${T.sheetCard}`} onClick={() => choose(id)}>
          <Icon size={20} className="shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block kelvin-type-label">{label}</span>
            <span className={`block kelvin-type-caption ${T.sub}`}>{hint}</span>
          </span>
          <ChevronRight size={18} className="shrink-0" aria-hidden="true" />
        </button>)}
    </section>
  </ChoiceSheet>;
}
