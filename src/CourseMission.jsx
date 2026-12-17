import CycleClassNotes from './CycleClassNotes.jsx';
import ChartClampExample from './ChartClampExample.jsx';
import AnswerChoice, { answerOutcome } from './AnswerChoice.jsx';
import StudySuccess from './StudySuccess.jsx';
import LessonContext from './LessonContext.jsx';
import { NavigationGlyph } from './SheetNavigation.jsx';
import { LessonSurface, useLessonDraft } from './lessonDepth.jsx';
import { useLegacyOverlay } from './useLegacyOverlay.js';
import { useEffect, useId, useRef, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { CoreMissionScenario } from './CoreTransfer.jsx';
import { LensSwitch, PhasePane } from './learningUI.jsx';
import LessonCardStack from './LessonCardStack.jsx';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import { LessonVisual } from './LearningVisual.jsx';
import { LessonFooter, LessonPracticeAction, LessonReading } from './LessonReading.jsx';
import { useIconTurn } from './useIconTurn.js';
import { createMissionActionGuard } from './missionActionGuard.js';
import { CourseMissionArt } from './StudyIllustration.jsx';
import { BlendCompositionExample, BlendTemperatureExample, BlendCompositionRecall } from './BlendWorkedExample.jsx';
import CoreWorkedExample, { FocusedVentingExample, FocusedRecoveryExample, FocusedServiceExample, FocusedCylinderExample, FocusedOilExample, PressureGroupExample, FocusedOzoneComparison, FocusedSafetyComparison, OzoneReactionExample, hasWorkedVisual, LeakLocationRecall, OzoneReactionRecall, PressureGroupRecall, PressureLimitRecall, RecoveryLabelRecall, ServiceMarkRecall, ShippingMarkRecall, VentingExceptionRecall } from './CoreWorkedExample.jsx';
import PressureMissionBeat from './PressureMissionBeat.jsx';
import CoreBenchArt, { CORE_BENCH_CUES } from './CoreBenchArt.jsx';
import { coreWorkedExample, courseTeachingPage, courseTeachingStages, courseMissionDisplayStep, getCourseMission, resumesCoursePractice } from './courseMissions.js';

const missionTools = {
  ch5: 'Cooling loop', ch7: 'Manifold', ch8: 'Vacuum gauge', ch9: 'Ozone demo',
  ch10: 'Safety grid', ch11: 'Blend chart', ch12: 'Oil and safety',
  ch14: 'Recovery tank', ch15: 'Vacuum graph', ch16: 'Cylinder types',
};
export default function CourseMission({ chapter, T, lens, setLens, sfx, draft, readFirst, attempt = 0, onSave, onFinish, onClose, depth, onClassic, onShowVerbatim, onTopics }) {
  const mission = getCourseMission(chapter.id);
  const workedExample = coreWorkedExample(chapter.id);
  const isOzone = chapter.id === 'ch9';
  const isSafety = chapter.id === 'ch10';
  const isBlend = chapter.id === 'ch11';
  const isOil = chapter.id === 'ch12';
  const isVenting = chapter.id === 'ch13';
  const isRecovery = chapter.id === 'ch14';
  const isService = chapter.id === 'ch15';
  const isCylinder = chapter.id === 'ch16';
  const teachingStages = courseTeachingStages(chapter.id);
  const pressurePilot = chapter.id === 'ch6';
  const benchCue = CORE_BENCH_CUES[chapter.id];
  const visualMission = pressurePilot || Boolean(benchCue);
  const toolLabel = missionTools[chapter.id];
  const [step, setStep] = useState(readFirst ? 0 : draft?.step ?? 0);
  const [practiceOpen, setPracticeOpen] = useState(() => !readFirst && resumesCoursePractice(draft));
  const teaching = step === 0 && !practiceOpen;
  const [examplePage, setExamplePage] = useState(() => readFirst ? 0 : courseTeachingPage(chapter.id, draft?.examplePage));
  const showingExample = teaching && examplePage > 0;
  const finalExample = examplePage === teachingStages - 1;
  const teachingAction = isOzone
    ? ['Compare two gases', 'Chlorine cycle', 'Try a question'][examplePage]
    : isSafety ? ['Compare codes', 'A vs. B', 'Try it'][examplePage]
    : isBlend ? ['Why mixes change', 'Bubble point', 'Dew point', 'Try it'][examplePage]
    : isOil ? ['Oil and moisture', 'Pressure groups', 'Try it'][examplePage]
    : isVenting ? ['Nitrogen mix', 'Trace release', 'Exempt uses', 'Try it'][examplePage]
    : isRecovery ? ['Compare the jobs', 'Equipment label', 'Disposal record', 'Try it'][examplePage]
    : isService ? ['Vacuum trends', 'Locate the leak', 'Red marking', 'Try it'][examplePage]
    : isCylinder ? ['Cylinder and scale', 'Shipping label', 'Try it'][examplePage]
    : showingExample ? 'Try it' : 'See the example';
  const displayedStep = courseMissionDisplayStep(chapter.id, step, practiceOpen, examplePage);
  const [prediction, setPrediction] = useState(draft?.prediction ?? null);
  const [revealed, setRevealed] = useState(draft?.revealed ?? false);
  const [pick, setPick] = useState(draft?.pick ?? null);
  const [claim] = useState(createMissionActionGuard);
  const [visit, setVisit] = useState(0);
  const nextTurn = useIconTurn();
  const scroller = useRef(null);
  const overlay = useRef(null);
  const clueFeedback = useRef(null);
  const focusClue = useRef(false);
  useLegacyOverlay(true, overlay, onClose);
  const titleId = useId();
  useLessonDraft(chapter.id, onSave, readFirst && Boolean(draft),
    { kind: 'course-mission', step, practiceOpen, prediction, revealed, pick, ...(teachingStages ? { examplePage } : {}) });
  useEffect(() => { scroller.current?.scrollTo(0, 0); scroller.current?.focus({ preventScroll: true }); }, [step, teaching, examplePage]);

  const canAdvance = step === 0 ? prediction !== null : step === 1 ? revealed : pick !== null;
  const correct = pick === mission.transfer.answer;
  useIso(() => {
    if (!revealed || !focusClue.current) return;
    focusClue.current = false;
    clueFeedback.current?.focus({ preventScroll: true });
  }, [revealed]);
  function predict(index) {
    if (prediction !== null || !claim(0, 'answer')) return;
    sfx.tap();
    setPrediction(index);
  }
  function reveal(event) {
    if (revealed || !claim(1, 'answer')) return;
    focusClue.current = Boolean(benchCue && event?.detail === 0);
    sfx.tap();
    setRevealed(true);
  }
  function choose(index) {
    if (pick !== null || !claim(2, 'answer')) return;
    setPick(index);
    if (index === mission.transfer.answer) sfx.ok();
    else sfx.err();
  }
  function readFullChapter() {
    if (claim(0, 'advance')) onClassic();
  }
  function advance() {
    if (!canAdvance || !claim(visit + ':' + step, 'advance')) return;
    sfx.tap();
    if (step < 2) {
      nextTurn.play();
      setStep(step + 1);
    }
    else onFinish(chapter.id, !correct, correct && attempt === 0, true);
  }
  const back = teaching ? undefined : () => {
    sfx.tap();
    setVisit(value => value + 1);
    if (step > 0) setStep(step - 1);
    else {
      if (teachingStages) setExamplePage(teachingStages - 1);
      setPracticeOpen(false);
    }
  };
  return (
    <LessonSurface ref={overlay} depth={depth} label={`Chapter ${chapter.num}: ${mission.title}`}>
      <header className="mx-auto grid w-full max-w-xl shrink-0 grid-cols-[44px_minmax(0,1fr)_44px] items-center px-4 pb-2 pt-3">
        <button type="button" onClick={onClose} aria-label="Save and close" className={`grid size-[44px] place-items-center rounded-full ${T.orb}`}><X size={20} aria-hidden="true" /></button>
        <LensSwitch T={T} lens={lens} setLens={setLens} sfx={sfx} surface="lesson" />
        <button type="button" onClick={event => onShowVerbatim(chapter, event.currentTarget)} aria-label="Manual notes" className={`grid size-[44px] place-items-center rounded-full ${T.orb}`}><BookOpen size={17} aria-hidden="true" /></button>
      </header>
      <LessonContext T={T} step={displayedStep} total={teachingStages + 3} onTopics={onTopics} />
      <div ref={scroller} tabIndex={-1} className="kelvin-lesson-scroll kelvin-lesson-scroll-contained flex-1 min-h-0 overflow-y-auto overflow-x-clip overscroll-contain">
        <div className="mx-auto max-w-xl space-y-3">
          {teaching && teachingStages ? <PhasePane phase={examplePage} fadeOnly>
            {showingExample
              ? isOzone ? <div className="kelvin-course-intro kelvin-reading-beat">
                {examplePage === 1 ? <FocusedOzoneComparison T={T} lens={lens} /> : <OzoneReactionExample T={T} lens={lens} focused />}
              </div> : isSafety ? <div className="kelvin-course-intro kelvin-reading-beat">
                <FocusedSafetyComparison T={T} lens={lens} page={examplePage} />
              </div> : isBlend ? <div className="kelvin-course-intro kelvin-reading-beat">
                {examplePage === 1 ? <BlendCompositionExample T={T} lens={lens} /> : <BlendTemperatureExample T={T} lens={lens} vapor={examplePage === 3} />}
              </div> : isOil ? <div className="kelvin-course-intro kelvin-reading-beat">
                {examplePage === 1 ? <FocusedOilExample T={T} lens={lens} /> : <PressureGroupExample T={T} lens={lens} />}
              </div> : isVenting ? <div className="kelvin-course-intro kelvin-reading-beat">
                <FocusedVentingExample T={T} lens={lens} page={examplePage} />
              </div> : isRecovery ? <div className="kelvin-course-intro kelvin-reading-beat">
                <FocusedRecoveryExample T={T} page={examplePage} />
              </div> : isService ? <div className="kelvin-course-intro kelvin-reading-beat">
                <FocusedServiceExample T={T} lens={lens} page={examplePage} />
              </div> : isCylinder ? <div className="kelvin-course-intro kelvin-reading-beat">
                <FocusedCylinderExample T={T} lens={lens} page={examplePage} />
              </div> : <section aria-labelledby={titleId} className="kelvin-course-intro kelvin-reading-beat kelvin-study-flow">
                {chapter.id === 'ch6' ? <ChartClampExample T={T} example={workedExample} headingId={titleId} /> : <>
                  <header className="kelvin-copy-group">
                    <h2 id={titleId} className={workedExample.leadResult ? "kelvin-type-headline tabular-nums" : chapter.id === 'ch5' ? "kelvin-type-headline" : "kelvin-type-title kelvin-weight-medium"}>
                      {workedExample.leadResult ? workedExample.result : workedExample.title}
                    </h2>
                    <p className={`kelvin-type-callout ${T.sub}`}>{workedExample.setup}</p>
                  </header>
                  {workedExample.result && !workedExample.leadResult && <p className={`kelvin-type-callout kelvin-weight-medium rounded-xl px-3 py-2 tabular-nums ${T.well}`}>{workedExample.result}</p>}
                  <p className={`kelvin-type-callout ${T.sub}`}>{workedExample.why}</p>
                </>}
                <CycleClassNotes T={T} chapter={chapter.id} sfx={sfx} />
              </section>
              : <div className="kelvin-course-intro">
                <LessonReading chapter={chapter} beat={chapter.beats[0]} lens={lens} T={T} visual={!isService && !isCylinder} illustrationId={isOzone && lens !== 'exam' ? 'c9_uv' : undefined} bridge={chapter.id === 'ch5'}
                  leadTitle={lens !== 'exam' ? ({ ch5: 'Cooling moves heat out', ch6: 'Boiling point', ch7: 'Manifold gauges', ch9: 'Ozone filters UV', ch10: 'Read A2L', ch11: 'A blend can boil over a range', ch12: 'Same temperature', ch13: 'Disposal', ch14: 'Disposal records', ch15: 'Vacuum trends', ch16: 'Cylinder fill' })[chapter.id] : undefined}
                  leadHook={lens !== 'exam' ? ({ ch6: 'Higher pressure raises it.', ch7: 'Blue: low side. Red: high side.', ch9: 'Chlorine can break it down.', ch10: 'A: toxicity. 2L: flammability.', ch11: 'Same pressure throughout.', ch12: 'Pressure can differ.', ch13: 'Confirm recovery first.', ch14: 'Log what you recovered.', ch15: 'Rising microns are a clue, not proof.', ch16: 'Weigh it. Leave room to expand.' })[chapter.id] : undefined}
                  leadDetail={lens !== 'exam' ? ({ ch7: 'The center hose connects other tools.', ch13: 'Before an old fridge is scrapped, the final handler must make sure its refrigerant was recovered.', ch14: 'A disposal record is a receipt for what was collected, how much, and where it went.', ch15: 'Like a wet sponge drying out, trapped water can make the line rise and then settle.', ch16: chapter.beats[0].sHook })[chapter.id] : undefined} />
                {isOzone && <StudyDisclosure T={T} side="bottom" label="Why ozone matters" shortcut="ozone">
                  <p className={`kelvin-type-body ${T.sub}`}>The ozone layer filters ultraviolet light. When it thins, more UV-B reaches Earth, increasing the risk of skin cancer and cataracts and damaging some crops and marine life.</p>
                </StudyDisclosure>}
              </div>}
          </PhasePane> : teaching ? <div className="kelvin-study-flow kelvin-course-intro">
            <LessonReading chapter={chapter} beat={chapter.beats[0]} lens={lens} T={T} visual={!hasWorkedVisual(chapter.id)} />
            <CoreWorkedExample chapterId={chapter.id} lens={lens} T={T} />
            <LessonPracticeAction T={T} onClick={() => { sfx.tap(); setPracticeOpen(true); }} />
          </div> : <LessonCardStack step={step}>
          <PhasePane phase={teaching ? 'teach' : 'try'}>
          {pressurePilot ? <PressureMissionBeat T={T} lens={lens} step={step} prediction={prediction} revealed={revealed}
            pick={pick} transfer={mission.transfer} onPredict={predict} onReveal={reveal} onPick={choose} /> : <>
          {step === 0 && <CoreMissionScenario T={T} lens={lens} chapter={chapter.num} title={mission.title} hook={benchCue ? null : mission.hook} selected={prediction} onSelect={predict}
            visual={benchCue ? <CoreBenchArt chapterId={chapter.id} /> : null} />}
          {step === 1 && <section aria-labelledby={titleId} className={`kelvin-course-card kelvin-feature-card kelvin-study-flow ${T.canvasCard}`}>
            <h2 id={titleId} className="kelvin-type-title">{benchCue?.title ?? 'Spot the clue'}</h2>
            {benchCue ? <CoreBenchArt chapterId={chapter.id} revealed={revealed} /> : <CourseMissionArt chapterId={chapter.id} />}
            {!revealed ? <button type="button" onClick={reveal} className={`kelvin-type-label min-h-11 w-full rounded-full ${T.chip}`}>{benchCue?.action ?? 'Reveal the clue'}</button>
              : <p ref={clueFeedback} tabIndex={benchCue ? -1 : undefined} role="status" className={`kelvin-type-body kelvin-mission-reveal rounded-2xl p-3 ${T.C.blue.soft}`}>{lens === 'exam' ? mission.exam : mission.clue}</p>}
            {revealed && toolLabel && <div className="kelvin-course-supplement">
              <StudyDisclosure T={T} label={toolLabel} fadeEdges>
                <LessonVisual chapter={chapter.num} stage={chapter.stage} T={T} sfx={sfx} lens={lens} surface="sheet" useFigure={false} />
              </StudyDisclosure>
            </div>}
          </section>}
          {step === 2 && <section aria-labelledby={titleId} className={`kelvin-course-card kelvin-feature-card kelvin-study-flow ${T.canvasCard}`}>
            <header className="kelvin-copy-group">
              <h2 id={titleId} className="kelvin-type-title">A new situation</h2>
              <p className={`kelvin-type-body ${T.sub}`}>{mission.transfer.prompt}</p>
            </header>
            <div className="grid gap-2" role="group" aria-labelledby={titleId}>
              {mission.transfer.options.map((text, i) => <AnswerChoice T={T} outcome={answerOutcome(pick === i, correct, true)} key={text} disabled={pick !== null}
                aria-pressed={pick === i} onClick={() => choose(i)}
                className={`kelvin-type-callout min-h-11 rounded-2xl p-3 text-left`}>{text}</AnswerChoice>)}
            </div>
            {pick !== null && (correct ? <StudySuccess><p className="kelvin-type-callout">{mission.transfer.why}</p></StudySuccess>
              : <p role="status" className={`kelvin-type-callout kelvin-mission-reveal rounded-2xl p-3 ${T.sheetCard}`}>{mission.transfer.why}</p>)}
            {chapter.id === 'ch9' && pick !== null && <OzoneReactionRecall T={T} />}
            {chapter.id === 'ch11' && pick !== null && <BlendCompositionRecall T={T} />}
            {chapter.id === 'ch12' && pick !== null && <PressureGroupRecall T={T} />}
            {chapter.id === 'ch13' && pick !== null && <VentingExceptionRecall T={T} />}
            {chapter.id === 'ch14' && pick !== null && <RecoveryLabelRecall T={T} />}
            {chapter.id === 'ch15' && pick !== null && <LeakLocationRecall T={T} />}
            {chapter.id === 'ch15' && pick !== null && <ServiceMarkRecall T={T} />}
            {chapter.id === 'ch15' && pick !== null && <PressureLimitRecall T={T} />}
            {chapter.id === 'ch16' && pick !== null && <ShippingMarkRecall T={T} />}
          </section>}
          </>}
          </PhasePane>
          </LessonCardStack>}
          {step === 0 && (!teaching || !teachingStages || finalExample) && <button type="button" onClick={readFullChapter} className={`kelvin-type-label kelvin-motion-touch min-h-11 rounded-full px-4 ${visualMission ? T.sub : T.chip}`}>Read the full chapter instead</button>}
        </div>
      </div>
      {teaching && teachingStages > 0 && <LessonFooter T={T}
        onBack={showingExample ? () => { sfx.tap(); setExamplePage(examplePage - 1); } : undefined} backLabel={examplePage === 1 ? "Back to the explanation" : "Previous example"}
        onClick={() => { sfx.tap(); if (finalExample) setPracticeOpen(true); else setExamplePage(examplePage + 1); }}>
        {teachingAction}
        <NavigationGlyph direction="next" size={16} />
      </LessonFooter>}
      {!teaching && <LessonFooter T={T} onBack={back} backLabel={step === 0 ? (teachingStages ? 'Back to the example' : 'Back to the explanation') : 'Previous step'} disabled={!canAdvance} onClick={advance}>
        {step === 0 ? 'Spot the clue' : step === 1 ? 'Try a new example' : correct ? 'Finish mission' : 'Finish for now'}
        <span ref={nextTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><NavigationGlyph direction={step === 2 ? "done" : "next"} size={16} /></span>
      </LessonFooter>}
    </LessonSurface>
  );
}
