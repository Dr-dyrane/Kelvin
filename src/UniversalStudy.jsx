import AnswerChoice, { answerOutcome } from './AnswerChoice.jsx';
import StudySuccess from './StudySuccess.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import NativeSheet from './NativeSheet.jsx';
import LessonContext from './LessonContext.jsx';
import { StudyTool } from './learningUI.jsx';
import { LessonNextAction } from './LessonNextAction.jsx';
import { NavigationGlyph, SheetHeader } from './SheetNavigation.jsx';
import TypeVisual from './TypeVisual.jsx';
import { useIso } from './appHooks.js';
import { useStudyFeedback } from './useStudyFeedback.js';
import { finishTypeLessonDraft, listTypeLessonDrafts, normalizeTypeLessonDraft, openTypeLessonDraft, readTypeLessonDraft, readTypeTrailDraft, typeLessonStep, writeTypeTrailDraft } from './typeLessonDraft.js';
import { UNIVERSAL_LESSONS, nextUniversalLesson } from './universalLessons.js';
import LearningStepList from './LearningStepList.jsx';
import TypeOneLesson from './TypeOneLesson.jsx';
import TypeTwoSnap from './TypeTwoSnap.jsx';
import { TYPE_II_SNAP } from './typeTwoSnap.js';
import TypeTwoWorkOrder from './TypeTwoWorkOrder.jsx';
import TypeTwoPt, { TypeTwoPtRows } from './TypeTwoPt.jsx';
import { TYPE_II_PT } from './typeTwoPt.js';
import TypeTwoRecovery from './TypeTwoRecovery.jsx';
import TypeTwoIsolation from './TypeTwoIsolation.jsx';
import { TYPE_II_ISOLATION } from './typeTwoIsolation.js';
import TypeTwoTanks from './TypeTwoTanks.jsx';
import { TYPE_II_TANKS, SIGHT_GLASS_DETAIL, SIGHT_GLASS_TITLE } from './typeTwoTanks.js';
import { SightGlassWorkedExample } from './TypeTwoSightGlassExample.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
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
import { TYPE_TRAILS } from './typeTrails.js';

const TYPE_VIEWS = {
  ...Object.fromEntries(Object.keys(TYPE_THREE_GUIDES).map(id => [id, TypeThreeLesson])),
  [TYPE_II_WORK_ORDER]: TypeTwoWorkOrder,
  [TYPE_II_RECOVERY]: TypeTwoRecovery,
  [TYPE_II_PT]: TypeTwoPt,
  [TYPE_II_SNAP]: TypeTwoSnap,
  [TYPE_II_LEAK]: TypeTwoLeak,
  [TYPE_II_CHARGE]: TypeTwoCharge,
  [TYPE_II_REPAIR]: TypeTwoRepair,
  [TYPE_II_TANKS]: TypeTwoTanks,
  [TYPE_II_ISOLATION]: TypeTwoIsolation,
};

export default function UniversalStudy({ T, sfx, lens, onClose, onPractice, onExam, initialSection, initialLesson, initialDetail, readFirst = false, returnFocusRef, completed, setCompleted, onMiss }) {
  const [draft, setDraft] = useState(() => {
    const saved = initialLesson ? readTypeLessonDraft(initialSection, initialLesson) : readTypeTrailDraft(initialSection);
    if (!initialLesson) return saved;
    const existing = openTypeLessonDraft(saved, initialSection, initialLesson);
    return readFirst && existing?.stage === 'check' ? typeLessonStep(existing, 'learn') : existing;
  });
  const sightGlassEntry = initialLesson === TYPE_II_TANKS && initialDetail === SIGHT_GLASS_DETAIL;
  const initialDraft = useRef(initialLesson && !readFirst && !sightGlassEntry ? draft : null);
  const [detailOpen, setDetailOpen] = useState(false);
  // Mount the lesson first, so its heading is the stable focus return target.
  useEffect(() => { if (sightGlassEntry) setDetailOpen(true); }, [sightGlassEntry]);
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
  const finishedItem = group?.lessons.find(l => l.id === finishedLesson);
  const finishedGuide = TYPE_GUIDES[finishedLesson] ?? TYPE_ONE_PATH[finishedLesson];
  const finishedPractice = finishedGuide?.practice;
  const options = item ? optionOrder.map(i => ({ id: i, text: item.options[i] })) : [];
  const correct = selected === 0;
  const titleId = useId();
  const heading = useRef(null);
  const navHeading = useRef(null);
  const answerFeedback = useStudyFeedback(stage === 'check' && selected !== null, lessonId, selected);

  useEffect(() => {
    const previous = returnFocusRef?.current ?? document.activeElement;
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [returnFocusRef]);

  useEffect(() => {
    (item || finishedLesson ? navHeading.current : heading.current)?.focus({ preventScroll: true });
  }, [section, lessonId, stage, finishedLesson]);

  useEffect(() => {
    const dialog = navHeading.current?.closest('[role="dialog"]');
    if (!dialog) return;
    const fn = e => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return; }
      if (e.key !== 'Tab') return;
      const controls = [...dialog.querySelectorAll('button:not(:disabled), a[href], summary')]
        .filter(el => el.getClientRects().length);
      if (!controls.length) return;
      const first = controls[0], last = controls.at(-1);
      if (e.shiftKey && (document.activeElement === first || [heading.current, navHeading.current].includes(document.activeElement))) {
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
    if (!readFirst) writeTypeTrailDraft(value.section, value);
    setDraft(value);
  }
  function openLesson(which, id, fromOutline = false) {
    const restored = openTypeLessonDraft(readTypeLessonDraft(which, id), which, id);
    if (!restored) return;
    sfx.tap();
    setFinishedLesson(null);
    setSection(which);
    setLessonId(id);
    saveDraft(fromOutline && restored.stage === 'check' ? typeLessonStep(restored, 'learn') : restored);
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
  function previousStep() {
    sfx.tap();
    saveDraft(typeLessonStep(draft, 'learn'));
  }
  function back() {
    if (item && stage === 'check') return previousStep();
    if (item || finishedLesson) return openSection(section);
    sfx.tap();
    setFinishedLesson(null);
    setSection(null);
    setDraft(readTypeTrailDraft());
  }
  const sectionDrafts = group && !item ? listTypeLessonDrafts(section) : [];
  const savedLessons = new Set(sectionDrafts.map(entry => entry.lessonId));
  const pending = section ? sectionDrafts.find(entry => !completed[entry.lessonId]) : draft;
  const resume = UNIVERSAL_LESSONS[pending?.section]?.lessons.find(l => l.id === pending?.lessonId);
  const next = group && (resume && pending.section === section && completed[resume.id] !== true
    ? resume.id : nextUniversalLesson(group.lessons, completed));

  const finishedCount = group?.lessons.filter(l => completed[l.id]).length;
  const nextItem = group?.lessons.find(l => l.id === next);
  const practiceLabel = finishedGuide?.practiceLabel ?? 'Try a practice case';

  const lessonAction = item && <div className="flex justify-center"><LessonNextAction T={T} direction={readFirst || stage === 'check' ? 'done' : 'next'}
        disabled={!readFirst && (stage === 'check' ? !correct : guided && !active)}
        onClick={() => {
          sfx.tap();
          if (readFirst) { onClose(); return; }
          if (stage === 'learn') { saveDraft(typeLessonStep(draft, 'check')); return; }
          setCompleted(p => ({ ...p, [item.id]: true }));
          finishTypeLessonDraft(section, item.id);
          setDraft(readTypeTrailDraft(section));
          setLessonId(null); setFinishedLesson(item.id);
        }}>{readFirst ? 'Back to practice' : stage === 'learn' ? 'Try a quick check' : 'Finish lesson'}</LessonNextAction></div>;

  return (
    <><NativeSheet open defaultFull frost motion showHandle={false} className="kelvin-type-study-sheet" T={T} onClose={onClose}
      label="Types I–III lessons" contentKey={item ? item.id + stage : finishedItem ? finishedItem.id + ':complete' : section ?? 'types'}
      header={<><SheetHeader title={item ? item.title : finishedLesson ? 'Lesson complete' : section ?? 'Universal study path'}
        titleId={item || finishedLesson ? titleId : undefined} headingRef={navHeading}
        className={item ? "kelvin-type-lesson-header" : undefined} centered onClose={onClose} closeLabel="Close Universal lessons"
        onBack={readFirst ? onClose : section ? back : undefined} backLabel={readFirst ? 'Back to practice' : item && stage === 'check' ? 'Back to the explanation' : item || finishedLesson ? 'Back to section' : 'Back to all types'} />
        {item && <LessonContext T={T} step={stage === 'check' ? 1 : 0} total={2} context={section} centered />}
      </>}
      footer={item && stage !== 'check' ? lessonAction : null}>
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
            </span><NavigationGlyph direction="disclosure" size={18} />
          </button>))}
        <button type="button" onClick={onExam} className={`min-h-11 w-full rounded-full px-4 kelvin-type-label ${T.chip}`}>Open Universal practice exam</button>
      </section>}
      {finishedItem && <section aria-labelledby={titleId} className="kelvin-type-completion kelvin-study-flow">
        <div className="kelvin-copy-heading">
          <p className={`kelvin-type-caption tabular-nums ${T.sub}`}>{section} · {finishedCount}/{group.lessons.length} finished</p>
          <h3 className="kelvin-type-reading-title">{finishedItem.title}</h3>
        </div>
        {nextItem ? <>
          <div className="kelvin-copy-heading">
            <p className={`kelvin-type-caption ${T.sub}`}>{resume?.id === next ? 'Pick up where you left off' : 'Up next'}</p>
            <p className="kelvin-type-body">{nextItem.title}</p>
          </div>
          <LessonNextAction T={T} direction="next" onClick={() => openLesson(section, next)}>
            {resume?.id === next ? 'Continue lesson' : 'Next lesson'}
          </LessonNextAction>
          <StudyTool identity="question" onClick={() => onPractice(section, finishedPractice)}>{practiceLabel}</StudyTool>
        </> : <>
          <p className={`kelvin-type-body ${T.sub}`}>You’ve finished every {section} lesson.</p>
          <LessonNextAction T={T} direction="next" onClick={() => onPractice(section, finishedPractice)}>{practiceLabel}</LessonNextAction>
        </>}
      </section>}
      {group && !item && !finishedItem && <section aria-labelledby={titleId} className="min-w-0 space-y-2">
        <h3 id={titleId} ref={heading} tabIndex={-1} className="kelvin-type-title outline-none">{group.label}</h3>
        <p className={`kelvin-type-caption ${T.sub}`}>{finishedCount}/{group.lessons.length} finished</p>
        {next && <button type="button" onClick={() => openLesson(section, next)}
          className={`kelvin-choice-press min-h-11 w-full rounded-full px-3 kelvin-type-label ${T.primary}`}>
          {resume?.id === next ? 'Continue lesson' : 'Start next lesson'}
        </button>}
        <LearningStepList T={T} label={section + ' lessons'} onSelect={id => openLesson(section, id, true)}
          steps={group.lessons.map(l => ({
            id: l.id, title: l.title,
            identity: TYPE_TRAILS[group.domain].units[0].chs.find(ch => ch.id === l.id)?.identity ?? 'chapter',
            completed: Boolean(completed[l.id]), value: !completed[l.id] && savedLessons.has(l.id) ? 'Saved' : undefined,
          }))} />
        <p className={`kelvin-type-caption ${T.sub}`}>{group.example}</p>
        <button type="button" onClick={() => onPractice(section)}
          className={`kelvin-choice-press min-h-11 w-full rounded-full px-3 kelvin-type-label ${next ? T.chip : T.primary}`}>
          Practice {section}
        </button>
      </section>}
      {item && <section aria-labelledby={titleId} className="min-w-0 space-y-3">
        {stage === 'learn' ? (GuidedTypeLesson
          ? <GuidedTypeLesson item={item} picked={draft?.prediction} revealed={active} lens={lens} T={T} onExampleMiss={onMiss}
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
          <h3 className="kelvin-type-question">{item.prompt}</h3>
          {item.id === TYPE_II_PT && <TypeTwoPtRows T={T} />}
          {options.map(option => <AnswerChoice T={T} surface={T.sheetCard} outcome={answerOutcome(selected !== null, selected === option.id && correct, selected === option.id)} key={option.id} aria-pressed={selected === option.id} disabled={correct}
            onClick={() => { updateDraft({ selected: option.id }); if (option.id === 0) sfx.ok(); else { sfx.tap(); onMiss?.(item.id); } }}
            className={`kelvin-choice-press w-full min-h-11 rounded-[20px] px-4 py-3 text-left kelvin-type-callout `}>
            {option.text}
          </AnswerChoice>)}
          {selected !== null && (correct ? <><StudySuccess feedbackRef={answerFeedback}><p className="kelvin-type-callout">{item.reason}</p></StudySuccess>{lessonAction}</>
            : <div ref={answerFeedback} role="status" className={`rounded-[20px] p-3 ${T.sheetCard}`}>
            <p className="kelvin-type-callout">Not quite. Try another answer, or go back to the lesson.</p>
            <button type="button" className="min-h-11 underline kelvin-type-label" onClick={previousStep}>Review the lesson</button>
          </div>)}
        </>}
        {(!guided || active || stage === 'check') && <a className="inline-flex min-h-11 items-center underline kelvin-type-caption" href={item.source} target="_blank" rel="noreferrer">Read more ↗</a>}
      </section>}
    </NativeSheet>
    {detailOpen && <ChoiceSheet T={T} label={SIGHT_GLASS_TITLE}
      subtitle="Type II · Two tanks, two jobs" className="kelvin-content-sheet"
      onClose={() => setDetailOpen(false)} returnFocusRef={navHeading} closeLabel="Back to Two tanks, two jobs">
      <div className="min-w-0 space-y-3"><SightGlassWorkedExample T={T} onExampleMiss={onMiss} /></div>
    </ChoiceSheet>}</>
  );
}
