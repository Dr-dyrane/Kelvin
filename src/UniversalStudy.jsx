import { StudyDisclosure } from './StudyControls.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import NativeSheet from './NativeSheet.jsx';
import TypeVisual from './TypeVisual.jsx';
import { db, useStore } from './appHooks.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft, TYPE_LESSON_DRAFT_KEY } from './typeLessonDraft.js';
import { UNIVERSAL_LESSONS, nextUniversalLesson } from './universalLessons.js';

export default function UniversalStudy({ T, sfx, lens, onClose, onPractice, onExam }) {
  const [completed, setCompleted] = useStore('kelvin_type_lessons_v41', {});
  const [draft, setDraft] = useState(() => normalizeTypeLessonDraft(db.get(TYPE_LESSON_DRAFT_KEY, null)));
  const [section, setSection] = useState(null);
  const [lessonId, setLessonId] = useState(null);
  const { stage = 'learn', active = false, selected = null, optionOrder = [] } = draft ?? {};
  const group = UNIVERSAL_LESSONS[section];
  const item = group?.lessons.find(l => l.id === lessonId);
  const options = item ? optionOrder.map(i => ({ id: i, text: item.options[i] })) : [];
  const correct = selected === 0;
  const titleId = useId();
  const heading = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [section, lessonId, stage]);

  useEffect(() => {
    const dialog = heading.current?.closest('[role="dialog"]');
    if (!dialog) return;
    const fn = e => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return; }
      if (e.key !== 'Tab') return;
      const controls = [...dialog.querySelectorAll('button:not(:disabled), a[href], summary')]
        .filter(el => el.getClientRects().length);
      if (!controls.length) return;
      const first = controls[0], last = controls.at(-1);
      if (e.shiftKey && (document.activeElement === first || document.activeElement === heading.current)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
    dialog.addEventListener('keydown', fn);
    return () => dialog.removeEventListener('keydown', fn);
  }, [onClose]);

  function saveDraft(value) {
    // Persist in the interaction so closing the sheet immediately cannot drop the last step.
    db.set(TYPE_LESSON_DRAFT_KEY, value);
    setDraft(value);
  }
  function openLesson(which, id) {
    const restored = openTypeLessonDraft(draft, which, id);
    if (!restored) return;
    sfx.tap();
    setSection(which);
    setLessonId(id);
    saveDraft(restored);
  }
  function updateDraft(change) {
    saveDraft(normalizeTypeLessonDraft({ ...draft, ...change }));
  }
  function openSection(which) {
    sfx.tap();
    setSection(which);
    setLessonId(null);
  }
  function back() {
    if (item) return openSection(section);
    sfx.tap();
    setSection(null);
  }
  const resume = UNIVERSAL_LESSONS[draft?.section]?.lessons.find(l => l.id === draft?.lessonId);
  const next = group && nextUniversalLesson(group.lessons, completed);

  return (
    <NativeSheet open defaultFull frost motion showHandle={false} T={T} onClose={onClose}
      label="Types I–III lessons" contentKey={item ? item.id + stage : section ?? 'types'}
      header={<div className="flex items-center justify-between gap-2 min-w-0">
        {section ? <button type="button" aria-label={item ? 'Back to section' : 'Back to all types'} onClick={back}
          className={`grid size-11 shrink-0 place-items-center rounded-full ${T.glass}`}><ArrowLeft size={18} aria-hidden="true" /></button> : <span className="size-11 shrink-0" />}
        <h2 className="min-w-0 truncate kelvin-type-label text-center">{section ?? 'Universal study path'}</h2>
        <button type="button" aria-label="Close Universal lessons" onClick={onClose}
          className={`grid size-11 shrink-0 place-items-center rounded-full ${T.glass}`}><X size={18} aria-hidden="true" /></button>
      </div>}
      footer={item && <button type="button" disabled={stage === 'check' && !correct}
        className={`min-h-11 w-full rounded-full px-4 kelvin-type-label disabled:opacity-50 ${T.primary}`}
        onClick={() => {
          sfx.tap();
          if (stage === 'learn') { updateDraft({ stage: 'check' }); return; }
          setCompleted(p => ({ ...p, [item.id]: true }));
          saveDraft(null);
          openSection(section);
        }}>{stage === 'learn' ? 'Try a quick check' : 'Finish lesson'}</button>}>
      {!group && <section aria-labelledby={titleId} className="min-w-0 space-y-4">
        <h3 id={titleId} ref={heading} tabIndex={-1} className="kelvin-type-display outline-none">Pick your equipment</h3>
        <p className={`kelvin-type-body ${T.sub}`}>Start with what you’ll work on. For Universal, study all three and Core.</p>
        {resume && <button type="button" onClick={() => openLesson(draft.section, resume.id)}
          className={`min-h-11 w-full rounded-full px-4 kelvin-type-label ${T.primary}`}>Continue: {resume.title}</button>}
        {Object.entries(UNIVERSAL_LESSONS).map(([name, data]) => (
          <button key={name} type="button" onClick={() => openSection(name)}
            className={`w-full min-w-0 rounded-[24px] flex items-center justify-between gap-3 p-4 text-left ${T.sheetCard}`}>
            <span className="block min-w-0">
              <span className={`block kelvin-type-caption tabular-nums ${T.sub}`}>{name} · {data.lessons.filter(l => completed[l.id]).length}/{data.lessons.length} finished</span>
              <span className="block kelvin-type-headline">{data.label}</span>
              <span className={`block kelvin-type-caption ${T.sub}`}>{data.example}</span>
            </span><ArrowRight size={18} className="shrink-0" aria-hidden="true" />
          </button>))}
        <button type="button" onClick={onExam} className={`min-h-11 w-full rounded-full px-4 kelvin-type-label ${T.chip}`}>Open Universal practice exam</button>
      </section>}
      {group && !item && <section aria-labelledby={titleId} className="space-y-3 min-w-0">
        <h3 id={titleId} ref={heading} tabIndex={-1} className="kelvin-type-display outline-none">{group.label}</h3>
        <p className={`kelvin-type-body ${T.sub}`}>{group.example}</p>
        {next && <button type="button" onClick={() => openLesson(section, next)}
          className={`min-h-11 w-full rounded-full px-4 kelvin-type-label ${T.primary}`}>{resume?.id === next ? 'Continue lesson' : 'Start next lesson'}</button>}
        {group.lessons.map((l, index) => (
          <button key={l.id} type="button" onClick={() => openLesson(section, l.id)}
            className={`min-h-11 w-full flex min-w-0 items-center gap-3 rounded-[20px] p-3 text-left ${T.sheetCard}`}>
            <span className={`size-7 shrink-0 grid place-items-center rounded-full tabular-nums kelvin-type-caption ${completed[l.id] ? T.C.emerald.soft : T.well}`}>
              {completed[l.id] ? <Check size={15} aria-label="Completed" /> : index + 1}
            </span><span className="kelvin-type-label min-w-0">{l.title}</span>
          </button>))}
        <button type="button" onClick={() => onPractice(section)} className={`min-h-11 w-full rounded-full px-4 kelvin-type-label ${next ? T.chip : T.primary}`}>Practice {section}</button>
      </section>}
      {item && <section aria-labelledby={titleId} className="min-w-0 space-y-3">
        <h3 id={titleId} ref={heading} tabIndex={-1} className="kelvin-type-display outline-none">{stage === 'learn' ? item.title : 'Make the call'}</h3>
        {stage === 'learn' ? <>
          <p className={`kelvin-type-body ${T.sub}`}>{item.learn}</p>
          {item.variant && <>
            <TypeVisual domain={group.domain} variant={item.variant} active={active} />
            <button type="button" aria-pressed={active} className={`min-h-11 rounded-full px-4 kelvin-type-label ${T.chip}`}
              onClick={() => { sfx.tap(); updateDraft({ active: !active }); }}>{active ? 'Reset diagram' : item.action}</button>
          </>}
          {lens === 'exam' ? <p className={`kelvin-type-callout ${T.sub}`}>{item.exam}</p>
            : <StudyDisclosure T={T} label="Exam wording" side="center">
              <p className="kelvin-type-callout">{item.exam}</p>
            </StudyDisclosure>}
          {item.detail && <StudyDisclosure T={T} label="Good to know">
            <p className="kelvin-type-callout">{item.detail}</p>
          </StudyDisclosure>}
        </> : <>
          <p className="kelvin-type-body">{item.prompt}</p>
          {options.map(option => <button key={option.id} type="button" aria-pressed={selected === option.id} disabled={correct}
            onClick={() => { updateDraft({ selected: option.id }); if (option.id === 0) sfx.ok(); else sfx.tap(); }}
            className={`w-full min-h-11 rounded-[20px] px-4 py-3 text-left kelvin-type-callout ${selected === option.id ? (correct ? T.C.emerald.soft : T.C.amber.soft) : T.sheetCard}`}>
            {option.text}
          </button>)}
          {selected !== null && <div role="status" className={`rounded-[20px] p-3 ${T.well}`}>
            <p className="kelvin-type-callout">{correct ? item.reason : 'Not quite. Try another answer, or go back to the lesson.'}</p>
            {!correct && <button type="button" className="min-h-11 underline kelvin-type-label" onClick={() => updateDraft({ stage: 'learn' })}>Review the lesson</button>}
          </div>}
        </>}
        <a className="inline-flex min-h-11 items-center underline kelvin-type-caption" href={item.source} target="_blank" rel="noreferrer">Read more ↗</a>
      </section>}
    </NativeSheet>
  );
}
