import { LessonSurface } from './lessonDepth.jsx';
import { useLegacyOverlay } from './useLegacyOverlay.js';
import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Calculator, ClipboardCheck, Droplets, Earth, Gauge, RefreshCw, Shield, Tag, Thermometer, TrendingUp, Weight, Wind, X } from 'lucide-react';
import { CoreMissionScenario } from './CoreTransfer.jsx';
import { LensSwitch } from './learningUI.jsx';
import LessonCardStack from './LessonCardStack.jsx';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import { LessonVisual } from './LearningVisual.jsx';
import { useIconTurn } from './useIconTurn.js';
import { createMissionActionGuard } from './missionActionGuard.js';
import PressureMissionBeat from './PressureMissionBeat.jsx';
import { getCourseMission } from './courseMissions.js';

const steps = ['Make a call', 'Spot the clue', 'Try a new example'];
const art = { scores: ClipboardCheck, desk: Calculator, heat: Thermometer, curve: TrendingUp, blend: TrendingUp, gauge: Gauge, vacuum: Wind, ozone: Earth, label: Tag, oil: Droplets, shield: Shield, loop: RefreshCw, cylinder: Weight };

export function CourseMissionArt({ mission, T, compact = false }) {
  const Icon = art[mission.art];
  if (compact || !['heat', 'curve', 'scores'].includes(mission.art)) {
    return <div aria-hidden="true" className={`kelvin-mission-preview grid place-items-center rounded-[23px] ${compact ? 'min-h-16' : 'min-h-24'}`}>
      <span className={`grid size-12 place-items-center rounded-full ${T.C.violet.soft}`}><Icon size={25} strokeWidth={1.6} /></span>
    </div>;
  }
  const heat = mission.art === 'heat';
  const curve = mission.art === 'curve';
  const fill = T.C.violet.hex;
  return <div className="kelvin-mission-preview rounded-[23px] px-3 py-2" aria-hidden="true">
    <svg viewBox="0 0 300 112" className="mx-auto block h-auto w-full max-w-[310px]" focusable="false">
      {heat ? <>
        <rect x="27" y="23" width="58" height="50" rx="12" fill={T.C.blue.hex} fillOpacity=".17" stroke={T.C.blue.hex} strokeWidth="2" />
        <rect x="215" y="23" width="58" height="50" rx="12" fill={T.C.amber.hex} fillOpacity=".22" stroke={T.C.amber.hex} strokeWidth="2" />
        <path d="M96 47h107m-8-7 8 7-8 7" stroke={T.C.amber.hex} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cy="47" cx="117" r="5" fill={T.C.amber.hex} className="kelvin-heat-particle" />
        <text x="56" y="94" textAnchor="middle" fill="currentColor" fontSize="13">Indoors</text>
        <text x="244" y="94" textAnchor="middle" fill="currentColor" fontSize="13">Outdoors</text>
      </> : curve ? <>
        <path d="M46 16v72h205" fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="2" />
        <path d="M53 78q106-13 181-59" fill="none" stroke={fill} strokeWidth="4" strokeLinecap="round" />
        <circle cx="234" cy="19" r="5" fill={fill} />
        <text x="155" y="106" textAnchor="middle" fill="currentColor" fontSize="13">Temperature</text>
        <text x="20" y="53" transform="rotate(-90 20 53)" textAnchor="middle" fill="currentColor" fontSize="13">Pressure</text>
      </> : <>
        <text x="19" y="35" fill="currentColor" fontSize="14">17 / 25</text>
        <text x="19" y="78" fill="currentColor" fontSize="14">18 / 25</text>
        <rect x="78" y="21" width="171" height="19" rx="9.5" fill="currentColor" opacity=".12" />
        <rect x="78" y="64" width="171" height="19" rx="9.5" fill="currentColor" opacity=".12" />
        <rect x="78" y="21" width="116" height="19" rx="9.5" fill={T.C.amber.hex} />
        <rect x="78" y="64" width="123" height="19" rx="9.5" fill={T.C.emerald.hex} />
        <path d="M201 14v78" stroke="currentColor" strokeWidth="2" strokeDasharray="3 4" />
        <text x="201" y="106" textAnchor="middle" fill="currentColor" fontSize="12">Pass mark</text>
      </>}
    </svg>
  </div>;
}

export default function CourseMission({ chapter, T, lens, setLens, sfx, draft, attempt = 0, onSave, onFinish, onClose, depth, onClassic, onShowVerbatim }) {
  const mission = getCourseMission(chapter.id);
  const pressurePilot = chapter.id === 'ch6';
  const [step, setStep] = useState(draft?.step ?? 0);
  const [prediction, setPrediction] = useState(draft?.prediction ?? null);
  const [revealed, setRevealed] = useState(draft?.revealed ?? false);
  const [pick, setPick] = useState(draft?.pick ?? null);
  const [claim] = useState(createMissionActionGuard);
  const nextTurn = useIconTurn();
  const scroller = useRef(null);
  const overlay = useRef(null);
  useLegacyOverlay(true, overlay, onClose);
  const titleId = useId();
  useIso(() => onSave(chapter.id, { kind: 'course-mission', step, prediction, revealed, pick }),
    [chapter.id, step, prediction, revealed, pick, onSave]);
  useEffect(() => { scroller.current?.scrollTo(0, 0); scroller.current?.focus({ preventScroll: true }); }, [step]);

  const canAdvance = step === 0 ? prediction !== null : step === 1 ? revealed : pick !== null;
  const correct = pick === mission.transfer.answer;
  function predict(index) {
    if (prediction !== null || !claim(0, 'answer')) return;
    sfx.tap();
    setPrediction(index);
  }
  function reveal() {
    if (revealed || !claim(1, 'answer')) return;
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
    if (!canAdvance || !claim(step, 'advance')) return;
    sfx.tap();
    if (step < 2) {
      nextTurn.play();
      setStep(step + 1);
    }
    else onFinish(chapter.id, !correct, correct && attempt === 0, true);
  }
  return (
    <LessonSurface ref={overlay} depth={depth} label={`Chapter ${chapter.num}: ${mission.title}`}>
      <header className="mx-auto grid w-full max-w-xl shrink-0 grid-cols-[44px_minmax(0,1fr)_44px] items-center px-4 pb-2 pt-3">
        <button type="button" onClick={onClose} aria-label="Save and close" className={`grid size-[44px] place-items-center rounded-full ${T.orb}`}><X size={20} aria-hidden="true" /></button>
        <LensSwitch T={T} lens={lens} setLens={setLens} sfx={sfx} surface="lesson" />
        <button type="button" onClick={event => onShowVerbatim(chapter, event.currentTarget)} aria-label="Manual notes" className={`grid size-[44px] place-items-center rounded-full ${T.orb}`}><ClipboardCheck size={19} aria-hidden="true" /></button>
      </header>
      {pressurePilot ? <p className={`kelvin-type-caption mx-auto w-full max-w-xl px-4 pb-1 ${T.muted}`}>Step {step + 1} of {steps.length}</p>
        : <ol aria-label="Mission steps" className="mx-auto flex w-full max-w-xl gap-1 px-4 pb-2">
        {steps.map((label, i) => <li key={label} aria-current={i === step ? 'step' : undefined} className={`kelvin-mission-step kelvin-type-small flex-1 rounded-full px-1 py-2 text-center ${T.muted}`}>{i < step ? '✓ ' : ''}{label}</li>)}
      </ol>}
      <div ref={scroller} tabIndex={-1} className="kelvin-lesson-scroll flex-1 min-h-0 overflow-y-auto overflow-x-clip overscroll-contain px-4 pt-2">
        <div className="mx-auto max-w-xl space-y-3">
          <LessonCardStack step={step}>
          {pressurePilot ? <PressureMissionBeat T={T} lens={lens} step={step} prediction={prediction} revealed={revealed}
            pick={pick} transfer={mission.transfer} onPredict={predict} onReveal={reveal} onPick={choose} /> : <>
          {step === 0 && <CoreMissionScenario T={T} lens={lens} chapter={chapter.num} title={mission.title} hook={mission.hook} selected={prediction} onSelect={predict} />}
          {step === 1 && <section aria-labelledby={titleId} className={`rounded-[28px] p-4 space-y-3 ${T.card}`}>
            <h2 id={titleId} className="kelvin-type-title">Spot the clue</h2>
            <CourseMissionArt mission={mission} T={T} />
            {!revealed ? <button type="button" onClick={reveal} className={`kelvin-type-label min-h-11 w-full rounded-full ${T.chip}`}>Reveal the clue</button>
              : <p role="status" className={`kelvin-type-body kelvin-mission-reveal rounded-2xl p-3 ${T.C.blue.soft}`}>{lens === 'exam' ? mission.exam : mission.clue}</p>}
            {revealed && chapter.num >= 5 && <StudyDisclosure T={T} label="Explore the equipment">
              <LessonVisual chapter={chapter.num} stage={chapter.stage} T={T} sfx={sfx} lens={lens} useFigure={false} />
            </StudyDisclosure>}
          </section>}
          {step === 2 && <section aria-labelledby={titleId} className={`rounded-[28px] p-4 space-y-3 ${T.card}`}>
            <h2 id={titleId} className="kelvin-type-title">A new situation</h2>
            <p className={`kelvin-type-body ${T.sub}`}>{mission.transfer.prompt}</p>
            <div className="grid gap-2" role="group" aria-labelledby={titleId}>
              {mission.transfer.options.map((text, i) => <button type="button" key={text} disabled={pick !== null}
                aria-pressed={pick === i} onClick={() => choose(i)}
                className={`kelvin-type-callout min-h-11 rounded-2xl p-3 text-left ${pick === i ? T.C[correct ? 'emerald' : 'amber'].soft : T.well}`}>{text}</button>)}
            </div>
            {pick !== null && <p role="status" className={`kelvin-type-callout kelvin-mission-reveal rounded-2xl p-3 ${T.C[correct ? 'emerald' : 'amber'].soft}`}>{mission.transfer.why}</p>}
          </section>}
          </>}
          </LessonCardStack>
          {step === 0 && <button type="button" onClick={readFullChapter} className={`kelvin-type-label kelvin-motion-touch min-h-11 rounded-full px-4 ${pressurePilot ? T.sub : T.chip}`}>Read the full chapter instead</button>}
        </div>
      </div>
      <footer className="kelvin-lesson-actions pointer-events-none absolute inset-x-0 bottom-0 kelvin-layer-actions flex justify-center">
        <button type="button" disabled={!canAdvance} onClick={advance}
          className={`kelvin-lesson-next kelvin-motion-touch kelvin-type-label pointer-events-auto flex min-h-12 items-center justify-center gap-2 rounded-full px-5 ${T.glass}`}>
          {step === 0 ? 'Spot the clue' : step === 1 ? 'Try a new example' : pressurePilot && pick === null ? 'Finish' : correct ? 'Finish mission' : 'Finish for now'}
          <span ref={nextTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><ArrowRight size={16} /></span>
        </button>
      </footer>
    </LessonSurface>
  );
}
