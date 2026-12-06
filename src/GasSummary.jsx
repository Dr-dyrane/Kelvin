import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { PhasePane } from './learningUI.jsx';
import SmartCompareCard from './SmartCompareCard.jsx';
import { IdentityOrb, IdentityRow } from './StudyIdentity.jsx';
import { PRESSURE_BANDS, refrigerantIdentity, safetyClass } from './studyIdentity.js';

function Fact({ T, identity, label, value, note, meter }) {
  return <div className="kelvin-identity-fact">
    <IdentityOrb identity={identity} T={T} compact />
    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
      <dt className={`kelvin-type-caption ${T.sub}`}>{label}</dt>
      <dd className="kelvin-type-label tabular-nums">{value}</dd>
      {note && <dd className={`kelvin-type-caption ${T.sub}`}>{note}</dd>}
      {meter && <dd aria-hidden="true" className="mt-1 flex gap-0.5">
        {Array.from({ length: 4 }, (_, i) => <span key={i}
          className={`h-1.5 w-3 rounded-full ${i < meter ? T.C.blue.solid : T.chip}`} />)}
      </dd>}
    </div>
  </div>;
}

const PHASES = { safety: 'Safety & pressure', impact: 'Environmental impact',
  makeup: 'What it’s made of', compare: 'Compare gases' };

export default function GasSummary({ gas, T, lens, sfx, onClose }) {
  const [phase, setPhase] = useState('overview');
  const [pair, setPair] = useState(() => [gas.ref === 'R-410A' ? 'R-454B' : 'R-410A', gas.ref]);
  const [visited, setVisited] = useState(false);
  const heading = useRef(null);
  const previousRow = useRef(null);
  const overview = phase === 'overview';
  const exam = lens === 'exam';
  const safe = safetyClass(gas.ashrae);
  function move(next, event) {
    if (overview) previousRow.current = event?.currentTarget?.dataset.identityAction;
    sfx.tap();
    setVisited(true);
    setPhase(next);
  }
  useLayoutEffect(() => {
    if (!visited || !heading.current) return;
    const content = heading.current.closest('.kelvin-choice-sheet-body');
    if (content) content.scrollTop = 0;
    const target = overview && previousRow.current && content
      ? Array.from(content.querySelectorAll('[data-identity-action]')).find(el => el.dataset.identityAction === previousRow.current)
      : null;
    (target || heading.current).focus({ preventScroll: true });
  }, [phase, visited, overview]);

  return <ChoiceSheet T={T} label={gas.ref} onClose={onClose}>
    <PhasePane phase={phase} depth={overview ? 0 : 1}>
      {overview ? <div className="space-y-3">
        <div className="kelvin-identity-fact py-0">
          <IdentityOrb identity={refrigerantIdentity(gas.family)} T={T} />
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <h3 ref={heading} tabIndex={-1} className="kelvin-type-row-title">{gas.use}</h3>
            <p className={`kelvin-type-caption ${T.sub}`}>{gas.family}</p>
          </div>
        </div>
        <div className={`kelvin-identity-group ${T.sheetCard}`}>
          <IdentityRow T={T} identity={safe?.identity ?? 'safety'} actionId="safety" title={PHASES.safety} value={gas.ashrae} onClick={e => move('safety', e)} />
          <IdentityRow T={T} identity="warming" actionId="impact" title={PHASES.impact} onClick={e => move('impact', e)} />
          <IdentityRow T={T} identity="composition" actionId="makeup" title={exam ? 'Composition' : PHASES.makeup} onClick={e => move('makeup', e)} />
          <IdentityRow T={T} identity="compare" actionId="compare" title={PHASES.compare} onClick={e => move('compare', e)} />
        </div>
      </div> : <div className="space-y-3">
        <button type="button" onClick={() => move('overview')}
          className={`kelvin-choice-press kelvin-type-label inline-flex min-h-11 items-center gap-2 rounded-full px-3 ${T.well}`}>
          <ArrowLeft size={16} aria-hidden="true" /> Overview
        </button>
        <h3 ref={heading} tabIndex={-1} className="kelvin-type-title px-1">{phase === 'makeup' && exam ? 'Composition' : PHASES[phase]}</h3>
        {phase === 'safety' && <>
          <dl className={`kelvin-identity-group ${T.sheetCard}`}>
            <Fact T={T} identity={safe?.identity ?? 'safety'} label={exam ? 'ASHRAE 34 safety class' : 'Safety class'}
              value={gas.ashrae} note={`${gas.ashrae.startsWith('A') ? 'Lower' : 'Higher'} toxicity · ${exam ? safe?.exam : safe?.learn}`} />
            <Fact T={T} identity="pressure" label={exam ? 'Pressure group at 104°F' : 'Pressure group'}
              value={gas.pressure} meter={PRESSURE_BANDS[gas.pressure]} />
          </dl>
          <section className={`rounded-2xl p-3.5 ${T.sheetCard}`}>
            <h4 className="kelvin-type-label">Service note</h4>
            <p className={`kelvin-type-row-detail mt-1 ${T.sub}`}>{gas.rule}</p>
          </section>
        </>}
        {phase === 'impact' && <dl className={`kelvin-identity-group ${T.sheetCard}`}>
          <Fact T={T} identity="warming" label={exam ? '100-year GWP' : 'Warming compared with CO₂'}
            value={gas.gwp} note={exam ? 'CO₂ is the baseline (1).' : 'Compares the warming from the same amount of gas over 100 years.'} />
          <Fact T={T} identity="ozone" label={exam ? 'Ozone depletion potential (ODP)' : 'Impact on the ozone layer'}
            value={gas.odp} note="R-11 is the baseline (1)." />
        </dl>}
        {phase === 'makeup' && <dl className={`kelvin-identity-group ${T.sheetCard}`}>
          <Fact T={T} identity={refrigerantIdentity(gas.family)} label="Family" value={gas.family} />
          <Fact T={T} identity="composition" label={exam ? 'Composition' : 'Ingredients'} value={gas.name} />
        </dl>}
        {phase === 'compare' && <div className="space-y-2">
          <p className={`kelvin-type-caption px-1 ${T.sub}`}>{pair[0]} compared with {pair[1]}</p>
          <SmartCompareCard T={T} pair={pair} setPair={setPair} lens={lens} sfx={sfx} inSheet fixedPair />
        </div>}
      </div>}
    </PhasePane>
  </ChoiceSheet>;
}
