import { useRef, useState } from 'react';
import { Table2 } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { useIconTurn } from './useIconTurn.js';
import { useIso } from './appHooks.js';
import RefrigerationVisual from './RefrigerationVisual.jsx';
import { PhasePane, StudyTool } from './learningUI.jsx';
import { BASICS_CASE as CASE, BASICS_STEPS as STEPS } from './refrigerationBasics.js';
import { WorkedSubcooling } from './BasicsConcepts.jsx';
import UnitTwoRecall from './UnitTwoRecall.jsx';
import { WALKTHROUGH_CHECKS } from './unitTwoRecallData.js';

const action = 'kelvin-choice-press min-w-0 min-h-11 rounded-full px-2 py-2 kelvin-type-caption';

export default function UnitTwoWalkthrough({ T, lens, sfx, onClose, returnFocusRef, onBack }) {
  const [step, setStep] = useState(0);
  const [full, setFull] = useState(false);
  const [row, setRow] = useState(CASE.saturation);
  const [check, setCheck] = useState(null);
  const [picks, setPicks] = useState({});
  const picked = picks[check] ?? null;
  const heading = useRef(null);
  const sheetTitle = useRef(null);
  const detailButton = useRef(null);
  const pendingFocus = useRef(null);
  const tableTurn = useIconTurn();
  const current = STEPS[step];
  const checking = check !== null;
  const compare = check === WALKTHROUGH_CHECKS.length;
  useIso(() => {
    const target = pendingFocus.current === 'detail' ? detailButton.current
      : pendingFocus.current === 'heading' ? full ? sheetTitle.current : heading.current : null;
    if (target) {
      if (pendingFocus.current === 'heading') target.closest('dialog')?.querySelector('.kelvin-choice-sheet-body')?.scrollTo(0, 0);
      else target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      target.focus({ preventScroll: true });
    }
    pendingFocus.current = null;
  }, [step, full, check]);
  function jump(index) {
    if (index === step && !full && !checking) return;
    sfx.tap();
    pendingFocus.current = 'heading';
    setFull(false);
    setCheck(null);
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
  function moveCheck(next) {
    sfx.tap();
    pendingFocus.current = 'heading';
    setCheck(next);
  }
  function answer(value) {
    if (picked !== null) return;
    setPicks(previous => ({ ...previous, [check]: value }));
    if (value >= 0 && value === WALKTHROUGH_CHECKS[check]?.answer) sfx.ok();
    else sfx.tap();
  }
  const back = full ? toggleReference : checking ? () => check > 0 ? moveCheck(check - 1) : jump(2) : step > 0 ? () => jump(step - 1) : onBack;
  const backLabel = full ? 'Back to worked example' : checking ? check > 0 ? 'Previous check' : 'Back to gauges' : step > 0 ? 'Previous step' : 'Back to study diagrams';
  const footer = <div className="space-y-1">
    {checking && <button type="button" onClick={() => compare ? jump(2) : picked === null ? answer(-1) : moveCheck(check + 1)}
      className={`${action} w-full ${T.primary}`}>
      {compare ? 'Back to the examples' : picked === null ? 'Show explanation' : check + 1 === WALKTHROUGH_CHECKS.length ? 'Compare answers' : 'Next example'}
    </button>}
    <div role="group" aria-label="Walkthrough steps" className="grid grid-cols-3 gap-1.5">
      {STEPS.map(({ id, short }, index) => <button key={id} type="button" aria-current={!checking && step === index ? 'step' : undefined}
        onClick={() => jump(index)} className={`${action} ${!checking && step === index ? T.C.blue.soft : 'kelvin-canvas-control kelvin-glass-clear'}`}>
        {short}
      </button>)}
    </div>
  </div>;
  const title = full ? 'Full P/T table' : compare ? 'Your answer guide' : checking ? 'Check yourself' : 'From loop to gauges';
  return <ChoiceSheet T={T} glide fadeEdges className="kelvin-path-study-sheet" label={title} titleRef={sheetTitle} onBack={back} backLabel={backLabel}
    roomy containPageScroll studyHeight returnFocusRef={returnFocusRef} onClose={onClose}
    onEscape={back} footer={footer}>
    <PhasePane phase={full ? 'full-chart' : checking ? 'check-' + check : current.id} fadeOnly>
      {checking ? <UnitTwoRecall T={T} heading={heading} index={check} picked={picked} onPick={answer} compare={compare} /> :
        <section aria-label={full ? 'Full P/T table' : undefined} aria-labelledby={full ? undefined : 'unit-two-step-title'} className="kelvin-study-flow">
          <header className="kelvin-copy-group px-1">
            <p className={`kelvin-type-caption ${T.muted}`}>
              ESCO manual · Printed pages 3–4{step === 1 ? ' · Figure 2' : ''}
            </p>
            {!full && <>
              <h3 ref={heading} tabIndex={-1} id="unit-two-step-title" className="kelvin-type-headline focus:outline-none">{current.title}</h3>
              <p className={`kelvin-type-callout ${T.sub}`}>{current.note}</p>
            </>}
          </header>
          <RefrigerationVisual topic={current.id} {...{ row, onRow: setRow, full, lens, T, sfx }} />
          {step === 0 && <p className={`kelvin-type-callout px-1 ${T.sub}`}>
            Follow compressor → condenser → metering device → evaporator. Pressure rises at the compressor and drops at the metering device.
          </p>}
          {step === 1 && !full && <button ref={detailButton} type="button" onClick={toggleReference}
            className={`${action} flex items-center justify-center gap-2 kelvin-canvas-control kelvin-glass-clear`}>
            <span ref={tableTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><Table2 size={15} /></span>
            Open full P/T table
          </button>}
          {step === 2 && <>
            <div className={`space-y-1 rounded-2xl p-3 ${T.sheetCard}`}>
              <p className="kelvin-type-label">Connect the readings</p>
              <p className={`kelvin-type-callout ${T.sub}`}>The metering device drops the pressure before refrigerant enters the indoor coil. A pressure reading and a P/T chart tell you its saturation temperature, not the pipe’s actual temperature.</p>
              <p className={`kelvin-type-callout tabular-nums ${T.sub}`}>
                Here, {CASE.pipe}°F at the clamp minus {CASE.saturation}°F from the chart gives {CASE.pipe - CASE.saturation}°F of superheat.
              </p>
              <p className={`kelvin-type-callout ${T.sub}`}>
                Recovery targets may use psig or inches or millimeters of mercury. Use microns when checking deep vacuum to dry the system.
              </p>
            </div>
            <WorkedSubcooling T={T} />
            <StudyTool identity="question" emphasized onClick={() => moveCheck(0)}>Check yourself</StudyTool>
          </>}
        </section>}
    </PhasePane>
  </ChoiceSheet>;
}
