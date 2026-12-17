import { useRef, useState } from 'react';
import { Table2 } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { useIconTurn } from './useIconTurn.js';
import { useIso } from './appHooks.js';
import RefrigerationVisual from './RefrigerationVisual.jsx';
import { PhasePane } from './learningUI.jsx';
import { BASICS_CASE as CASE, BASICS_STEPS as STEPS } from './refrigerationBasics.js';
import { ManifoldSafetyNote, WorkedSubcooling } from './BasicsConcepts.jsx';
import UnitTwoRecall from './UnitTwoRecall.jsx';
import { WALKTHROUGH_CHECKS } from './unitTwoRecallData.js';

const WORKED_CASE_NOTES = {
  simple: [
    'A room is slow to cool. Follow where the system picks up heat and lets it out.',
    `The unit label says R‑32. Match ${CASE.pressure} psig in that gas’s column, then read across to its saturation temperature, where liquid and vapor coexist.`,
    'On the same unit, the clamp reads the pipe leaving the indoor coil.',
  ],
  exam: [
    'An R‑32 system is running in cooling mode. Trace heat absorption at the evaporator and heat rejection at the condenser.',
    `Use the R‑32 low-side reading of ${CASE.pressure} psig to find the saturation temperature in the study P/T chart.`,
    'The clamp measures suction-line temperature. Compare it with saturation temperature to find superheat.',
  ],
};

function CaseReadings({ T, exam }) {
  const labels = [exam ? 'Suction pressure' : 'Gauge pressure',
    exam ? 'Saturation temperature' : 'Temperature from chart',
    exam ? 'Suction-line temperature' : 'Pipe clamp temperature'];
  const values = [`${CASE.pressure} psig`, `${CASE.saturation}°F`, `${CASE.pipe}°F`];
  return <figure className="kelvin-copy-group px-1">
    <figcaption className="kelvin-type-reading-title">Put the readings together</figcaption>
    <dl aria-label="Readings from the same R-32 unit" className="grid gap-1.5">
      {labels.map((label, index) => <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <dt className={`kelvin-type-callout min-w-0 ${T.sub}`}>{label}</dt>
        <dd className="kelvin-type-label shrink-0 tabular-nums">{values[index]}</dd>
      </div>)}
    </dl>
    <p className="kelvin-type-reading-title tabular-nums">{CASE.pipe}°F − {CASE.saturation}°F = {CASE.pipe - CASE.saturation}°F of superheat</p>
    <p className={`kelvin-type-callout ${T.sub}`}>That tells you how warm the vapor is above saturation. It does not tell you how much refrigerant to add.</p>
  </figure>;
}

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
  const visualFirst = current.id !== 'chart';
  const visual = <RefrigerationVisual topic={current.id} stageSurface={current.id === 'cycle' ? 'canvas' : 'sheet'} {...{ row, onRow: setRow, full, lens, T, sfx }} />;
  const exam = lens === 'exam';
  const checking = check !== null;
  const compare = check === WALKTHROUGH_CHECKS.length;
  useIso(() => {
    const diagramFocus = !checking && visualFirst
      ? sheetTitle.current?.closest('dialog')?.querySelector('[data-study-art-light] [role="button"]') : null;
    const target = pendingFocus.current === 'detail' ? detailButton.current
      : pendingFocus.current === 'heading' ? full ? sheetTitle.current : diagramFocus ?? heading.current : null;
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
  const footer = <div role="group" aria-label="Walkthrough steps" className="grid grid-cols-3 gap-1.5">
    {STEPS.map(({ id, short }, index) => <button key={id} type="button" aria-current={!checking && step === index ? 'step' : undefined}
      onClick={() => jump(index)} className={`${action} kelvin-canvas-control kelvin-glass-clear ${!checking && step === index ? 'kelvin-weight-medium ' + T.chipOn : ''}`}>
      {short}
    </button>)}
  </div>;
  const title = full ? 'Full P/T table' : compare ? 'Your answer guide' : checking ? 'Check yourself' : 'From loop to gauges';
  return <ChoiceSheet T={T} glide fadeEdges className="kelvin-path-study-sheet" label={title} titleRef={sheetTitle} onBack={back} backLabel={backLabel}
    roomy containPageScroll studyHeight returnFocusRef={returnFocusRef} onClose={onClose}
    onEscape={back} footer={footer}>
    <PhasePane phase={full ? 'full-chart' : checking ? 'check-' + check : current.id} fadeOnly>
      {checking ? <div className="kelvin-study-flow">
        <UnitTwoRecall T={T} heading={heading} index={check} picked={picked} onPick={answer} compare={compare} />
        <button type="button" onClick={() => compare ? jump(2) : picked === null ? answer(-1) : moveCheck(check + 1)}
          className={`${action} w-full ${T.primary}`}>
          {compare ? 'Back to the examples' : picked === null ? 'Show explanation' : check + 1 === WALKTHROUGH_CHECKS.length ? 'Compare answers' : 'Next example'}
        </button>
      </div> :
        <section aria-label={full ? 'Full P/T table' : undefined} aria-labelledby={full ? undefined : 'unit-two-step-title'} className="kelvin-study-flow">
          {visualFirst && visual}
          <header className="kelvin-copy-group px-1">
            <p className={`kelvin-type-caption ${T.muted}`}>
              {full ? 'ESCO study table · Figure 2' : `Cooling check · ${step + 1} of ${STEPS.length}${step === 1 ? ' · Figure 2' : ''}`}
            </p>
            {!full && <>
              <h3 ref={heading} tabIndex={-1} id="unit-two-step-title" className="kelvin-type-reading-title focus:outline-none">{step === 2 ? exam ? 'Read the suction line' : 'Read the pipe' : current.title}</h3>
              {step === 1 && <p className={`kelvin-type-callout ${T.sub}`}>{WORKED_CASE_NOTES[exam ? 'exam' : 'simple'][step]}</p>}
            </>}
          </header>
          {!visualFirst && visual}
          {step !== 1 && <p className={`kelvin-type-callout px-1 ${T.sub}`}>{WORKED_CASE_NOTES[exam ? 'exam' : 'simple'][step]}</p>}
          {step === 0 && <p className={`kelvin-type-callout px-1 ${T.sub}`}>
            Pressure rises at the compressor and drops at the metering device, before the refrigerant reaches the indoor coil. That’s where we’ll check low-side pressure next.
          </p>}
          {step === 1 && !full && <button ref={detailButton} type="button" onClick={toggleReference}
            className={`${action} flex items-center justify-center gap-2 kelvin-canvas-control kelvin-glass-clear`}>
            <span ref={tableTurn.ref} aria-hidden="true" className="kelvin-turn-glyph"><Table2 size={15} /></span>
            Open full P/T table
          </button>}
          {step === 1 && !full && <p className={`kelvin-type-caption px-1 ${T.sub}`}>
            Page 4 rounds the example to 133 psig. Figure 2 shows 133.1 psig for R-32 at 45°F. Follow the chart supplied with the question.
          </p>}
          {step === 2 && <>
            <CaseReadings {...{ T, exam }} />
            <WorkedSubcooling T={T} />
            <ManifoldSafetyNote T={T} />
            <p className={`kelvin-type-caption px-1 ${T.sub}`}>“Evacuation level” can mean a recovery endpoint (psig, in. Hg, or mm Hg) or a deep-vacuum reading after recovery (microns). Identify the job before choosing the unit.</p>
            <button type="button" onClick={() => moveCheck(0)}
              className={`${action} w-full ${T.primary}`}>Check yourself</button>
          </>}
        </section>}
    </PhasePane>
  </ChoiceSheet>;
}
