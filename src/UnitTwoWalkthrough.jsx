import { useRef, useState } from 'react';
import { Table2 } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import CoolingCutaway from './CoolingCutaway.jsx';
import { useIconTurn } from './useIconTurn.js';
import { useIso } from './appHooks.js';
import { ChapterFigure, InteractiveStage } from './LearningVisual.jsx';
import { PhasePane } from './learningUI.jsx';
import { BASICS_CASE as CASE, BASICS_STEPS as STEPS, BASICS_TITLE } from './refrigerationBasics.js';

const action = 'kelvin-choice-press min-w-0 min-h-11 rounded-full px-2 py-2 kelvin-type-caption';

export default function UnitTwoWalkthrough({ T, lens, sfx, onClose, returnFocusRef, onBack, guided = false }) {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState('show');
  const [answers, setAnswers] = useState({});
  const picked = answers[step];
  const checking = guided && phase === 'check';
  const summary = guided && phase === 'done';
  const [full, setFull] = useState(false);
  const [row, setRow] = useState(CASE.saturation);
  const heading = useRef(null);
  const sheetTitle = useRef(null);
  const detailButton = useRef(null);
  const tableTurn = useIconTurn();
  const pendingFocus = useRef(null);
  const current = STEPS[step];

  useIso(() => {
    if (pendingFocus.current === 'detail') detailButton.current?.focus({ preventScroll: true });
    if (pendingFocus.current === 'heading') {
      const target = full ? sheetTitle.current : heading.current;
      target?.closest('dialog')?.querySelector('.kelvin-choice-sheet-body')?.scrollTo(0, 0);
      target?.focus({ preventScroll: true });
    }
    pendingFocus.current = null;
  }, [step, full, phase]);

  function jump(index) {
    if (index === step && !full) return;
    sfx.tap();
    pendingFocus.current = 'heading';
    setFull(false);
    setRow(CASE.saturation);
    setStep(index);
  }

  function toggleReference() {
    tableTurn.play(full ? -1 : 1);
    sfx.tap();
    pendingFocus.current = full ? 'detail' : 'heading';
    if (full) setRow(CASE.saturation);
    setFull(value => !value);
  }

  function changePhase(next) {
    sfx.tap();
    pendingFocus.current = 'heading';
    setPhase(next);
  }

  function advance() {
    if (!checking) return changePhase('check');
    if (picked === undefined) return;
    if (step === STEPS.length - 1) return changePhase('done');
    jump(step + 1);
    setPhase('show');
  }

  function goBack() {
    if (summary) return changePhase('check');
    if (checking) return changePhase('show');
    jump(step - 1);
    setPhase('check');
  }

  function retry() {
    setAnswers({});
    sfx.tap();
    pendingFocus.current = 'heading';
    setStep(0);
    setRow(CASE.saturation);
    setPhase('show');
  }

  const count = STEPS.filter(({answer}, index) => answers[index] === answer).length;
  const canGoBack = guided && (phase !== 'show' || step > 0);
  const footer = (
    <div className="space-y-1">
      {current.id === 'chart' && !full && !checking && !summary && <button ref={detailButton} type="button" onClick={toggleReference}
        className={`${action} flex mx-auto items-center gap-2 kelvin-canvas-control kelvin-glass-clear`}>
        <span ref={tableTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><Table2 size={15} /></span>
        Open full P/T table
      </button>}
      {guided && !full ? <button type="button" onClick={summary ? onClose : advance}
        disabled={checking && picked === undefined}
        className={`${action} kelvin-type-label w-full px-4 disabled:opacity-60 ${T.primary}`}>
        {summary ? 'Done' : !checking ? 'Try one question' : step === STEPS.length - 1 ? 'See how you did' : `Next: ${STEPS[step + 1].short}`}
      </button> : !guided && <div role="group" aria-label="Walkthrough steps" className="grid grid-cols-3 gap-1.5">
        {STEPS.map(({ id, short }, index) =>
          <button key={id} type="button" aria-current={step === index ? 'step' : undefined}
            onClick={() => jump(index)}
            className={`${action} ${step === index ? T.C.blue.soft : 'kelvin-canvas-control kelvin-glass-clear'}`}>
            {index + 1}. {short}
          </button>)}
      </div>}
    </div>
  );

  return (
    <ChoiceSheet T={T} label={full ? 'Full P/T table' : guided ? BASICS_TITLE : 'From loop to gauges'} titleRef={sheetTitle} side="right"
      onBack={full ? toggleReference : canGoBack ? goBack : onBack} backLabel={full ? 'Back to worked example' : canGoBack ? 'Previous step' : 'Back to study diagrams'} roomy containPageScroll studyHeight
      returnFocusRef={returnFocusRef} onClose={onClose}
      onEscape={full ? toggleReference : undefined} footer={full && guided ? undefined : footer}>
      <PhasePane phase={full ? 'full-chart' : `${current.id}-${phase}`} fadeOnly>
      {guided && (checking || summary) ? <>
        <section className="min-w-0 space-y-3">
          <p className={`kelvin-type-caption tabular-nums ${T.muted}`}>{summary ? 'Practice complete' : `Question ${step + 1} of ${STEPS.length}`}</p>
          <h3 ref={heading} tabIndex={-1} className="kelvin-type-title focus:outline-none">
            {summary ? `${count} of ${STEPS.length} right` : current.stem}
          </h3>
          {summary ? <>
            <p className={`kelvin-type-body ${T.sub}`}>{count === STEPS.length
              ? 'You followed the heat, read the chart, and worked out superheat.' : `One spot to look at again: ${STEPS.find(({answer}, index) => answers[index] !== answer).short}.`}</p>
            <button type="button" onClick={retry} className={`${action} kelvin-type-label w-full ${T.chip}`}>Start again</button>
          </> : <>
            <div role="group" aria-label="Answer choices" className="grid gap-2">
              {current.choices.map((choice, index) => <button key={choice} type="button"
                aria-disabled={picked !== undefined} aria-pressed={picked === index}
                onClick={() => {
                  if (picked !== undefined) return;
                  (index === current.answer ? sfx.ok : sfx.err)();
                  setAnswers(previous => previous[step] === undefined ? { ...previous, [step]: index } : previous);
                }}
                className={`kelvin-choice-press kelvin-type-body min-h-11 w-full min-w-0 rounded-2xl px-3 py-2.5 text-left ${picked === undefined
                  ? T.sheetCard : index === current.answer ? T.C.emerald.soft : index === picked ? T.C.amber.soft : T.sheetCard}`}>
                {choice}
              </button>)}
            </div>
            {picked !== undefined && <div role="status" className={`space-y-1 rounded-2xl px-3 py-2 ${picked === current.answer ? T.C.emerald.soft : T.C.amber.soft}`}>
              <p className="kelvin-type-label">{picked === current.answer ? 'That’s right' : 'Here’s the clue'}</p>
              <p className="kelvin-type-caption">{current.clue}</p>
            </div>}
          </>}
        </section>
      </> :
      <section aria-label={full ? "Full P/T table" : undefined} aria-labelledby={full ? undefined : "unit-two-step-title"} className="min-w-0 space-y-2">
        <div className="px-1">
          <p className={`kelvin-type-caption ${T.muted}`}>{guided ? `${step + 1} of ${STEPS.length} · ${current.short}` : `Printed pages 3–4 · Step ${step + 1} of ${STEPS.length}`}</p>
          {!full && <h3 ref={heading} tabIndex={-1} id="unit-two-step-title" className="kelvin-type-headline focus:outline-none">
            {current.title}
          </h3>}
          {!full && <p className={`kelvin-type-callout mt-1 ${T.sub}`}>{guided && current.id === 'cycle' ? 'Drag to turn the model, then follow the refrigerant.' : current.note}</p>}
        </div>
        {guided && current.id === 'cycle' ? <CoolingCutaway T={T} sfx={sfx} lens={lens} />
          : current.id === 'chart'
          ? <ChapterFigure chapter={6} lens={lens} T={T} sfx={sfx} surface="sheet" guide={{ row, onRow: setRow, full }} />
          : <InteractiveStage kind="cycle" chapter={current.id === 'cycle' ? 5 : 7} lens={lens} T={T} sfx={sfx}
            guide sample={current.id === 'gauges' ? CASE : undefined} />}
      </section>}
      </PhasePane>
    </ChoiceSheet>
  );
}
