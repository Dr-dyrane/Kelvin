import { useRef, useState } from 'react';
import { Table2 } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { useIconTurn } from './useIconTurn.js';
import { useIso } from './appHooks.js';
import { ChapterFigure, InteractiveStage } from './LearningVisual.jsx';

// The saturation pair matches Figure 2. The pipe reading is illustrative.
const CASE = { pressure: '133.1', saturation: 45, pipe: 55 };
const STEPS = [
  { id: 'cycle', short: 'Cycle', title: 'Where does the heat go?', note: 'The indoor coil picks up room heat. The outdoor coil releases it. Follow the arrows around the loop.' },
  { id: 'chart', short: 'P/T', title: 'What does the pressure tell you?', note: `The low-side gauge shows ${CASE.pressure} psig on an R‑32 system. Find that pressure in the R‑32 column, then read left.` },
  { id: 'gauges', short: 'Gauges', title: 'What does the clamp tell you?', note: `The chart gives ${CASE.saturation}°F at saturation. The clamp reads the actual pipe: ${CASE.pipe}°F in this example. Those are two different temperatures.` },
];
const action = 'kelvin-choice-press min-w-0 min-h-11 rounded-full px-2 py-2 kelvin-type-caption';

export default function UnitTwoWalkthrough({ T, lens, sfx, onClose, returnFocusRef, onBack }) {
  const [step, setStep] = useState(0);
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
    if (pendingFocus.current === 'heading') (full ? sheetTitle.current : heading.current)?.focus({ preventScroll: true });
    pendingFocus.current = null;
  }, [step, full]);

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

  const footer = (
    <div className="space-y-1">
      {current.id === 'chart' && !full && <button ref={detailButton} type="button" onClick={toggleReference}
        className={`${action} flex mx-auto items-center gap-2 kelvin-canvas-control kelvin-glass-clear`}>
        <span ref={tableTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><Table2 size={15} /></span>
        Open full P/T table
      </button>}
      <div role="group" aria-label="Walkthrough steps" className="grid grid-cols-3 gap-1.5">
        {STEPS.map(({ id, short }, index) =>
          <button key={id} type="button" aria-current={step === index ? 'step' : undefined}
            onClick={() => jump(index)}
            className={`${action} ${step === index ? T.C.blue.soft : 'kelvin-canvas-control kelvin-glass-clear'}`}>
            {index + 1}. {short}
          </button>)}
      </div>
    </div>
  );

  return (
    <ChoiceSheet T={T} label={full ? 'Full P/T table' : 'From loop to gauges'} titleRef={sheetTitle} side="right"
      onBack={full ? toggleReference : onBack} backLabel={full ? 'Back to worked example' : 'Back to study diagrams'} roomy containPageScroll studyHeight
      returnFocusRef={returnFocusRef} onClose={onClose}
      onEscape={full ? toggleReference : undefined} footer={footer} contentKey={full ? 'full-chart' : current.id}>
      <section aria-label={full ? "Full P/T table" : undefined} aria-labelledby={full ? undefined : "unit-two-step-title"} className="min-w-0 space-y-2">
        <div className="px-1">
          <p className={`kelvin-type-caption ${T.muted}`}>Printed pages 3–4 · Step {step + 1} of {STEPS.length}</p>
          {!full && <h3 ref={heading} tabIndex={-1} id="unit-two-step-title" className="kelvin-type-headline focus:outline-none">
            {current.title}
          </h3>}
          {!full && <p className={`kelvin-type-callout mt-1 ${T.sub}`}>{current.note}</p>}
        </div>
        {current.id === 'chart'
          ? <ChapterFigure chapter={6} lens={lens} T={T} sfx={sfx} surface="sheet" guide={{ row, onRow: setRow, full }} />
          : <InteractiveStage kind="cycle" chapter={current.id === 'cycle' ? 5 : 7} lens={lens} T={T} sfx={sfx}
            guide sample={current.id === 'gauges' ? CASE : undefined} />}
      </section>
    </ChoiceSheet>
  );
}
