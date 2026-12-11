import { useRef, useState } from 'react';
import { Table2 } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { useIconTurn } from './useIconTurn.js';
import { useIso } from './appHooks.js';
import RefrigerationVisual from './RefrigerationVisual.jsx';
import { PhasePane } from './learningUI.jsx';
import { BASICS_CASE as CASE, BASICS_STEPS as STEPS } from './refrigerationBasics.js';

const action = 'kelvin-choice-press min-w-0 min-h-11 rounded-full px-2 py-2 kelvin-type-caption';

export default function UnitTwoWalkthrough({ T, lens, sfx, onClose, returnFocusRef, onBack }) {
  const [step, setStep] = useState(0);
  const [full, setFull] = useState(false);
  const [row, setRow] = useState(CASE.saturation);
  const heading = useRef(null);
  const sheetTitle = useRef(null);
  const detailButton = useRef(null);
  const pendingFocus = useRef(null);
  const tableTurn = useIconTurn();
  const current = STEPS[step];
  useIso(() => {
    if (pendingFocus.current === 'detail') detailButton.current?.focus({ preventScroll: true });
    if (pendingFocus.current === 'heading') {
      const target = full ? sheetTitle.current : heading.current;
      target?.closest('dialog')?.querySelector('.kelvin-choice-sheet-body')?.scrollTo(0, 0);
      target?.focus({ preventScroll: true });
    }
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
  const footer = <div className="space-y-1">
    {current.id === 'chart' && !full && <button ref={detailButton} type="button" onClick={toggleReference}
      className={`${action} flex mx-auto items-center gap-2 kelvin-canvas-control kelvin-glass-clear`}>
      <span ref={tableTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><Table2 size={15} /></span>
      Open full P/T table
    </button>}
    <div role="group" aria-label="Walkthrough steps" className="grid grid-cols-3 gap-1.5">
      {STEPS.map(({ id, short }, index) => <button key={id} type="button" aria-current={step === index ? 'step' : undefined}
        onClick={() => jump(index)} className={`${action} ${step === index ? T.C.blue.soft : 'kelvin-canvas-control kelvin-glass-clear'}`}>
        {index + 1}. {short}
      </button>)}
    </div>
  </div>;
  return <ChoiceSheet T={T} label={full ? 'Full P/T table' : 'From loop to gauges'} titleRef={sheetTitle}
    onBack={full ? toggleReference : step > 0 ? () => jump(step - 1) : onBack}
    backLabel={full ? 'Back to worked example' : step > 0 ? 'Previous step' : 'Back to study diagrams'}
    roomy containPageScroll studyHeight returnFocusRef={returnFocusRef} onClose={onClose}
    onEscape={full ? toggleReference : undefined} footer={footer}>
    <PhasePane phase={full ? 'full-chart' : current.id} fadeOnly>
      <section aria-label={full ? 'Full P/T table' : undefined} aria-labelledby={full ? undefined : 'unit-two-step-title'} className="kelvin-study-flow">
        <header className="kelvin-copy-group px-1">
          <p className={`kelvin-type-caption ${T.muted}`}>Printed pages 3–4 · Step {step + 1} of {STEPS.length}</p>
          {!full && <>
            <h3 ref={heading} tabIndex={-1} id="unit-two-step-title" className="kelvin-type-headline focus:outline-none">{current.title}</h3>
            <p className={`kelvin-type-callout ${T.sub}`}>{current.note}</p>
          </>}
        </header>
        <RefrigerationVisual topic={current.id} {...{ row, onRow: setRow, full, lens, T, sfx }} />
      </section>
    </PhasePane>
  </ChoiceSheet>;
}
