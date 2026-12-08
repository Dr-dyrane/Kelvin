import { StudyDisclosure } from './StudyControls.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import NativeSheet from './NativeSheet.jsx';
import TypeVisual from './TypeVisual.jsx';
import { useIso } from './appHooks.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft, readTypeTrailDraft, writeTypeTrailDraft } from './typeLessonDraft.js';
import { UNIVERSAL_LESSONS, nextUniversalLesson } from './universalLessons.js';
import { IdentityRow } from './StudyIdentity.jsx';
import TypeOneLesson from './TypeOneLesson.jsx';
import TypeTwoWorkOrder from './TypeTwoWorkOrder.jsx';
import TypeTwoRecovery from './TypeTwoRecovery.jsx';
import TypeTwoIsolation from './TypeTwoIsolation.jsx';
import { TYPE_II_ISOLATION } from './typeTwoIsolation.js';
import TypeTwoTanks from './TypeTwoTanks.jsx';
import { TYPE_II_TANKS } from './typeTwoTanks.js';
import TypeTwoRepair from './TypeTwoRepair.jsx';
import { TYPE_II_REPAIR } from './typeTwoRepair.js';
import TypeTwoCharge from './TypeTwoCharge.jsx';
import { TYPE_II_CHARGE } from './typeTwoCharge.js';
import TypeTwoLeak from './TypeTwoLeak.jsx';
import { TYPE_GUIDES } from './typeGuides.js';
import { TYPE_THREE_GUIDES } from './typeThreeGuides.js';
import TypeThreeLesson from './TypeThreeLesson.jsx';
import { TYPE_II_LEAK } from './typeTwoLeak.js';
import { TYPE_II_RECOVERY } from './typeTwoRecovery.js';
import { TYPE_II_WORK_ORDER } from './typeTwoWorkOrder.js';
import { TYPE_I, TYPE_ONE_PATH } from './typeOnePath.js';

const TYPE_VIEWS = {
  ...Object.fromEntries(Object.keys(TYPE_THREE_GUIDES).map(id => [id, TypeThreeLesson])),
  [TYPE_II_WORK_ORDER]: TypeTwoWorkOrder,
  [TYPE_II_RECOVERY]: TypeTwoRecovery,
  [TYPE_II_LEAK]: TypeTwoLeak,
  [TYPE_II_CHARGE]: TypeTwoCharge,
  [TYPE_II_REPAIR]: TypeTwoRepair,
  [TYPE_II_TANKS]: TypeTwoTanks,
  [TYPE_II_ISOLATION]: TypeTwoIsolation,
};

export default function UniversalStudy({ T, sfx, lens, onClose, onPractice, onExam, initialSection, initialLesson, returnFocusRef, completed, setCompleted }) {
  const [draft, setDraft] = useState(() => {
    const saved = readTypeTrailDraft(initialSection);
    return initialLesson ? openTypeLessonDraft(saved, initialSection, initialLesson) : saved;
  });
  const initialDraft = useRef(initialLesson ? draft : null);
  useIso(() => {
    if (initialDraft.current) writeTypeTrailDraft(initialDraft.current.section, initialDraft.current);
  }, []);
  const [section, setSection] = useState(initialSection ?? null);
  const [finishedLesson, setFinishedLesson] = useState(null);
  const [lessonId, setLessonId] = useState(initialLesson ?? null);
  const { stage = 'learn', active = false, selected = null, optionOrder = [] } = draft ?? {};
  const group = UNIVERSAL_LESSONS[section];
  const item = group?.lessons.find(l => l.id === lessonId);
  const typeOne = section === TYPE_I;
  const cue = typeOne && TYPE_ONE_PATH[item?.id];
  const GuidedTypeLesson = TYPE_VIEWS[item?.id];
  const guided = Boolean(cue || GuidedTypeLesson);
  const finishedGuide = TYPE_GUIDES[finishedLesson] ?? TYPE_ONE_PATH[finishedLesson];
  const finishedPractice = finishedGuide?.practice;
  const options = item ? optionOrder.map(i => ({ id: i, text: item.options[i] })) : [];
  const correct = selected === 0;
  const titleId = useId();
  const heading = useRef(null);

  useEffect(() => {
    const previous = returnFocusRef?.current ?? document.activeElement;
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [returnFocusRef]);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [section, lessonId, stage, finishedLesson]);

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
    writeTypeTrailDraft(value?.section ?? section, value);
    setDraft(value);
  }
  function openLesson(which, id) {
    const restored = openTypeLessonDraft(readTypeTrailDraft(which), which, id);
    if (!restored) return;
    sfx.tap();
    setFinishedLesson(null);
    setSection(which);
    setLessonId(id);
    saveDraft(restored);
  }
  function updateDraft(change) {
    saveDraft(normalizeTypeLessonDraft({ ...draft, ...change }));
  }
  function openSection(which) {
    sfx.tap();
    setFinishedLesson(null);
    setSection(which);
    setLessonId(null);
    setDraft(readTypeTrailDraft(which));
  }
  function back() {
    if (item) return openSection(section);
    sfx.tap();
    setFinishedLesson(null);
    setSection(null);
    setDraft(readTypeTrailDraft());
  }
  const resume = UNIVERSAL_LESSONS[draft?.section]?.lessons.find(l => l.id === draft?.lessonId);
  const next = group && (resume && draft.section === section && completed[resume.id] !== true
    ? resume.id : nextUniversalLesson(group.lessons, completed));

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
      footer={item && <button type="button" disabled={stage === 'check' ? !correct : guided && !active}
        className={`min-h-11 w-full rounded-full px-4 kelvin-type-label disabled:opacity-50 ${T.primary}`}
        onClick={() => {
          sfx.tap();
          if (stage === 'learn') { updateDraft({ stage: 'check' }); return; }
          setCompleted(p => ({ ...p, [item.id]: true }));
          saveDraft(null);
          if (guided) { setLessonId(null); setFinishedLesson(item.id); }
          else openSection(section);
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
      {(typeOne || finishedPractice) && !item && <section aria-labelledby={titleId} className="min-w-0 space-y-3 kelvin-type-one">
        <header className="space-y-1">
          <p className={`kelvin-type-caption tabular-nums ${T.sub}`}>{group.lessons.filter(l => completed[l.id]).length}/{group.lessons.length} lessons finished</p>
          <h3 id={titleId} ref={heading} tabIndex={-1} className="kelvin-type-title outline-none">{finishedLesson ? 'Lesson complete' : group.label}</h3>
          {finishedLesson ? <p className={`kelvin-type-body ${T.sub}`}>{group.lessons.find(l => l.id === finishedLesson)?.title}</p>
            : <p className={`kelvin-type-body ${T.sub}`}>{group.example}</p>}
        </header>
        {next && <button type="button" onClick={() => openLesson(section, next)}
          className={`kelvin-choice-press min-h-11 w-full rounded-full px-3 kelvin-type-label ${T.primary}`}>
          {resume?.id === next ? 'Continue lesson' : finishedLesson ? 'Next lesson' : 'Start next lesson'}
        </button>}
        {finishedLesson && <button type="button" onClick={() => onPractice(section, finishedPractice)}
          className={`kelvin-choice-press min-h-11 w-full rounded-full px-3 kelvin-type-label ${next ? T.chip : T.primary}`}>{finishedGuide?.practiceLabel ?? 'Try a practice case'}</button>}
        {!finishedLesson && <>
          <ul aria-label="Type I lessons" className="kelvin-identity-group kelvin-sheet-directory">
            {group.lessons.map(l => <li key={l.id}>
              <IdentityRow T={T} identity={TYPE_ONE_PATH[l.id].identity} compact title={l.title}
                label={completed[l.id] ? l.title + ', finished' : l.title}
                value={completed[l.id] ? 'Done' : undefined} onClick={() => openLesson(section, l.id)} />
            </li>)}
          </ul>
          <button type="button" onClick={() => onPractice(section)}
            className={`min-h-11 w-full rounded-full px-3 kelvin-type-label ${next ? T.chip : T.primary}`}>Practice Type I</button>
        </>}
        {finishedLesson && <button type="button" onClick={() => { setFinishedLesson(null); heading.current?.focus(); }}
          className={`kelvin-type-label min-h-11 px-2 ${T.sub}`}>All {section} lessons</button>}
      </section>}
      {group && !item && !typeOne && !finishedLesson && <section aria-labelledby={titleId} className="space-y-3 min-w-0">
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
        <h3 id={titleId} ref={heading} tabIndex={-1} className={`${guided ? 'kelvin-type-title' : 'kelvin-type-display'} outline-none`}>{stage === 'learn' ? item.title : 'Make the call'}</h3>
        {stage === 'learn' ? (GuidedTypeLesson
          ? <GuidedTypeLesson item={item} picked={draft?.prediction} revealed={active} lens={lens} T={T}
              onPick={prediction => { sfx.tap(); updateDraft({ prediction, active: true }); }}
              onReset={() => { sfx.tap(); updateDraft({ prediction: null, active: false }); }} />
          : cue
          ? <TypeOneLesson item={item} cue={cue} active={active} lens={lens} T={T}
              onReveal={() => { sfx.tap(); updateDraft({ active: !active }); }} />
          : <>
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
        </>) : <>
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
        {(!guided || active || stage === 'check') && <a className="inline-flex min-h-11 items-center underline kelvin-type-caption" href={item.source} target="_blank" rel="noreferrer">Read more ↗</a>}
      </section>}
    </NativeSheet>
  );
}
