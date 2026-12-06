import { ArrowLeft, BookOpen, ChevronRight, GraduationCap, LayoutGrid, X, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import NativeSheet from './NativeSheet.jsx';

const groupList = [
  { id: 'core', label: 'Core practice', hint: 'Drills and the 25-question test', Icon: Zap,
    items: [['drills', 'Core drills'], ['proctor', '25-Q Proctor']] },
  { id: 'types', label: 'Types I–III and Universal', hint: 'Specialty lessons, drills, and the full test', Icon: LayoutGrid,
    items: [['typeLessons', 'Types I–III lessons'], ['typeDrills', 'Type I–III practice'], ['universal', 'Universal practice exam']] },
  { id: 'start', label: 'Getting started', hint: 'A warm-up and what to expect on test day', Icon: BookOpen,
    items: [['about', 'About the ESCO Exam & Certification'], ['warmup', 'Fridge warm-up']] },
];

export default function StudyOptionsSheet({ T, sfx, onClose, onSelect }) {
  const [active, setActive] = useState(null);
  const title = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const section = groupList.find(group => group.id === active);

  useEffect(() => {
    const opener = document.activeElement;
    return () => { if (opener?.isConnected) opener.focus({ preventScroll: true }); };
  }, []);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    const dialog = title.current?.closest('[role="dialog"]');
    const keys = event => {
      if (event.key === 'Escape') { event.stopPropagation(); active ? setActive(null) : closeRef.current(); return; }
      if (event.key !== 'Tab') return;
      const buttons = dialog?.querySelectorAll('button:not(:disabled)');
      if (!buttons?.length) return;
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && [title.current, first].includes(document.activeElement)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    };
    dialog?.addEventListener('keydown', keys);
    return () => dialog?.removeEventListener('keydown', keys);
  }, [active]);

  const choose = id => { sfx.tap(); setActive(id); };

  return <NativeSheet open frost motion showHandle={false} onClose={onClose} T={T} label="Study options"
    contentKey={active ?? 'topics'}
    header={<div className="flex items-center justify-between gap-2">
      {section ? <button type="button" aria-label="Back to study options" onClick={() => choose(null)}
        className={`grid size-11 place-items-center rounded-full ${T.glass}`}><ArrowLeft size={18} aria-hidden="true" /></button> : <span className="size-11" />}
      <GraduationCap size={20} aria-hidden="true" className={T.sub} />
      <button type="button" aria-label="Close study options" onClick={onClose}
        className={`grid size-11 place-items-center rounded-full ${T.glass}`}><X size={18} aria-hidden="true" /></button>
    </div>}>
    <section className="kelvin-study-choice-panel min-w-0 space-y-3">
      <h2 ref={title} tabIndex={-1} className="kelvin-type-display">{section?.label ?? 'Study options'}</h2>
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
  </NativeSheet>;
}
