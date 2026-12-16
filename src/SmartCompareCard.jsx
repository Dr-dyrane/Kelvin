import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { COMPARE_PRESETS, REFRIGERANTS } from './refrigerants.js';
import { IdentityRow } from './StudyIdentity.jsx';
import { refrigerantIdentity } from './studyIdentity.js';
import { PhasePane } from './learningUI.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import CompareGasPicker from './CompareGasPicker.jsx';

const SLOT_LABELS = ['Gas A', 'Gas B'];
const exactGwp = /^\d+(?:\.\d+)?(?: \(Base\))?$/;

export function CompareGasSheet({ T, onClose, returnFocusRef, ...props }) {
  const [slot, setSlot] = useState(null);
  return <ChoiceSheet material="clear" T={T} label={slot === null ? 'Compare Gases' : `Choose gas ${slot === 0 ? 'A' : 'B'}`} icon={ArrowLeftRight} onClose={onClose} returnFocusRef={returnFocusRef}
    onBack={slot === null ? undefined : () => setSlot(null)} backLabel="Back to comparison"
    onEscape={slot !== null ? () => setSlot(null) : undefined}>
    <SmartCompareCard T={T} {...props} inSheet slot={slot} setSlot={setSlot} />
  </ChoiceSheet>;
}

export default function SmartCompareCard({ pair, setPair, T, sfx, lens, inSheet = false, fixedPair = false, slot: controlledSlot, setSlot: setControlledSlot }) {
  const [focusIdx, setFocusIdx] = useState(1);
  const [localSlot, setLocalSlot] = useState(null);
  const slot = setControlledSlot ? controlledSlot : localSlot;
  const setSlot = setControlledSlot ?? setLocalSlot;
  const gases = pair.map((ref, index) => REFRIGERANTS.find(g => g.ref === ref) ?? REFRIGERANTS[index === 0 ? 9 : 12]);
  const [gA, gB] = gases;
  const active = gases[focusIdx];
  const human = lens !== 'exam';
  const maxGwp = Math.max(gA.gwpNum, gB.gwpNum, 1);
  const approximateScale = !gases.every(g => exactGwp.test(g.gwp));
  const surface = `kelvin-feature-card ${T.canvasCard}`;
  const pickerInline = inSheet && !fixedPair;
  const showingPicker = pickerInline && slot !== null;
  const returnTo = useRef(null);
  const pickerOpener = useRef(null);
  const back = useCallback(() => setSlot(null), [setSlot]);

  useLayoutEffect(() => {
    if (slot !== null || !returnTo.current) return;
    const { opener, scroller, top } = returnTo.current;
    returnTo.current = null;
    if (scroller) scroller.scrollTop = top;
    opener.focus({ preventScroll: true });
  }, [slot]);

  const startPicking = (position, event) => {
    sfx.tap();
    const opener = event.currentTarget;
    pickerOpener.current = opener;
    if (pickerInline) {
      const scroller = opener.closest('.kelvin-choice-sheet-body');
      returnTo.current = { opener, scroller, top: scroller?.scrollTop ?? 0 };
    }
    setSlot(position);
  };
  const choose = ref => {
    if (slot === null) return;
    const next = [...pair];
    next[slot] = ref;
    sfx.tap();
    setPair(next);
    setFocusIdx(slot);
    back();
  };
  const step = slot === null ? null : <CompareGasPicker key={slot} T={T} slot={slot} selected={gases[slot].ref}
    onChoose={choose} focusSheetTitle={pickerInline} />;

  return <>
    <PhasePane phase={showingPicker ? `gas-${slot}` : 'compare'} depth={showingPicker ? 1 : 0}>
      <div hidden={showingPicker} className="min-w-0 space-y-3">
        {!fixedPair && <>
          <div className="kelvin-identity-group kelvin-sheet-directory">
            {gases.map((gas, index) => <IdentityRow key={index} T={T} identity={refrigerantIdentity(gas.family)}
              title={SLOT_LABELS[index]} value={gas.ref} valueNote={gas.family}
              label={`${SLOT_LABELS[index]}: ${gas.ref}`} onClick={e => startPicking(index, e)} />)}
          </div>
          <div role="group" aria-label="Gas comparison presets" className="kelvin-rail [--kelvin-rail-gap:.375rem]">
            {COMPARE_PRESETS.map(([a, b]) => (
              <button key={a} type="button" onClick={() => { sfx.tap(); setPair([a,b]); setFocusIdx(1); }}
                aria-pressed={pair[0] === a && pair[1] === b}
                className={`kelvin-choice-press kelvin-type-caption min-h-11 shrink-0 px-3 rounded-full ${pair[0] === a && pair[1] === b ? T.chipOn : T.chip}`}>
                {a} ⇄ {b}
              </button>
            ))}
          </div>
        </>}
        <section aria-label={human ? 'Warming comparison' : 'GWP comparison'} className={`p-3.5 space-y-3 min-w-0 ${surface}`}>
          <div>
            <h3 className="kelvin-type-row-title">{human ? 'Warming compared with CO₂' : '100-year global warming potential (GWP)'}</h3>
            <p className={`kelvin-type-caption mt-1 ${T.sub}`}>{approximateScale ? 'Bars are approximate for ranges and limits.' : 'CO₂ is the baseline (1).'}</p>
          </div>
          {gases.map((gas, index) => <div key={index} className="min-w-0 space-y-1">
            <div className="kelvin-type-label flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 tabular-nums">
              <span>{gas.ref}</span><span>{gas.gwp}</span>
            </div>
            <div aria-hidden="true" className={`h-2 rounded-full overflow-hidden ${T.well}`}>
              <div className={`h-full rounded-full ${index === focusIdx ? T.C.violet.solid : T.C.blue.soft} motion-safe:transition-[width]`}
                style={{ width: `${gas.gwpNum / maxGwp * 100}%` }} />
            </div>
          </div>)}
        </section>
        <section aria-label={human ? 'Where it’s used' : 'Safety and service'} className={`p-3.5 space-y-2 min-w-0 ${surface}`}>
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h3 className="kelvin-type-row-title">{active.ref} · {human ? 'Where it’s used' : 'Safety and service'}</h3>
            {!fixedPair && <button type="button" onClick={() => { sfx.pair(); setFocusIdx(index => 1 - index); }}
              className={`kelvin-choice-press kelvin-type-caption min-h-11 rounded-full px-3 inline-flex gap-1.5 items-center ${T.chip}`}>
              <ArrowLeftRight size={15} aria-hidden="true" /> Show {gases[1 - focusIdx].ref}
            </button>}
          </div>
          {human ? <p className={`kelvin-type-row-detail ${T.sub}`}>{active.use}</p> : <>
            <dl className="flex flex-wrap gap-x-4 gap-y-1">
              <div><dt className={`kelvin-type-caption ${T.sub}`}>ASHRAE 34 class</dt><dd className="kelvin-type-label">{active.ashrae}</dd></div>
              <div><dt className={`kelvin-type-caption ${T.sub}`}>Pressure group at 104°F</dt><dd className="kelvin-type-label">{active.pressure}</dd></div>
              <div><dt className={`kelvin-type-caption ${T.sub}`}>ODP</dt><dd className="kelvin-type-label">{active.odp}</dd></div>
            </dl>
            <p className={`kelvin-type-row-detail ${T.sub}`}>{active.rule}</p>
          </>}
        </section>
      </div>
      {showingPicker && step}
    </PhasePane>
    {!inSheet && slot !== null && <ChoiceSheet material="clear" T={T} label={`Choose gas ${slot === 0 ? 'A' : 'B'}`} onClose={back} returnFocusRef={pickerOpener}>{step}</ChoiceSheet>}
  </>;
}
