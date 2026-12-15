import { REFRIGERANT_COMPOSITION_NOTES } from './refrigerants.js';
import { useLayoutEffect, useRef, useState } from 'react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { PhasePane, StudyBlockHeading, StudySection } from './learningUI.jsx';
import SmartCompareCard from './SmartCompareCard.jsx';
import { PtReferenceContent } from './PtReferenceBrowser.jsx';
import { PT_REFERENCE } from './ptReferenceSeries.js';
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
  makeup: 'What it’s made of', compare: 'Compare gases', pt: 'P/T readings' };

export default function GasSummary({ gas, T, lens, sfx, onClose, returnFocusRef }) {
  const [phase, setPhase] = useState('overview');
  const [pair, setPair] = useState(() => [gas.ref === 'R-410A' ? 'R-454B' : 'R-410A', gas.ref]);
  const [visited, setVisited] = useState(false);
  const body = useRef(null);
  const previousRow = useRef(null);
  const pressureOffset = useRef(null);
  const overview = phase === 'overview';
  const exam = lens === 'exam';
  const safe = safetyClass(gas.ashrae);
  function move(next, event) {
    if (overview) previousRow.current = event?.currentTarget?.dataset.identityAction;
    if (next === 'pt') pressureOffset.current = body.current?.closest('[data-kelvin-sheet-scroll]')?.scrollTop ?? 0;
    sfx.tap();
    setVisited(true);
    setPhase(next);
  }
  useLayoutEffect(() => {
    if (!visited || !body.current) return;
    const content = body.current.closest('.kelvin-choice-sheet-body');
    const returningToPressure = phase === 'safety' && pressureOffset.current !== null;
    if (content) content.scrollTop = returningToPressure ? pressureOffset.current : 0;
    if (returningToPressure) pressureOffset.current = null;
    const action = returningToPressure ? 'pt' : overview ? previousRow.current : null;
    const target = action && content
      ? Array.from(content.querySelectorAll('[data-identity-action]')).find(el => el.dataset.identityAction === action)
      : null;
    (target || body.current.closest('dialog')?.querySelector('header h2'))?.focus({ preventScroll: true });
  }, [phase, visited, overview]);

  const back = overview ? undefined : () => move(phase === 'pt' ? 'safety' : 'overview');
  const title = overview ? gas.ref : phase === 'makeup' && exam ? 'Composition' : PHASES[phase];
  return <ChoiceSheet material="clear" T={T} className="kelvin-content-sheet" label={title} subtitle={!overview ? gas.ref : undefined} onClose={onClose}
    containPageScroll returnFocusRef={returnFocusRef} onBack={back} onEscape={back} backLabel={phase === 'pt' ? 'Back to safety and pressure' : `Back to ${gas.ref} overview`}>
    <PhasePane phase={phase} depth={overview ? 0 : 1}>
      {overview ? <div ref={body} className="space-y-3">
        <div className="kelvin-identity-fact py-0">
          <IdentityOrb identity={refrigerantIdentity(gas.family)} T={T} />
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <h3 className="kelvin-type-row-title">{gas.use}</h3>
            <p className={`kelvin-type-caption ${T.sub}`}>{gas.family}</p>
          </div>
        </div>
        <div className="kelvin-identity-group kelvin-sheet-directory">
          <IdentityRow T={T} identity={safe?.identity ?? 'safety'} actionId="safety" title={PHASES.safety} value={gas.ashrae} onClick={e => move('safety', e)} />
          <IdentityRow T={T} identity="warming" actionId="impact" title={PHASES.impact} onClick={e => move('impact', e)} />
          <IdentityRow T={T} identity="composition" actionId="makeup" title={exam ? 'Composition' : PHASES.makeup} onClick={e => move('makeup', e)} />
          <IdentityRow T={T} identity="compare" actionId="compare" title={PHASES.compare} onClick={e => move('compare', e)} />
        </div>
      </div> : <div ref={body} className="space-y-3">
        {phase === 'safety' && <>
          <dl className="kelvin-identity-group kelvin-sheet-directory">
            <Fact T={T} identity={safe?.identity ?? 'safety'} label={exam ? 'ASHRAE 34 safety class' : 'Safety class'}
              value={gas.ashrae} note={`${gas.ashrae.startsWith('A') ? 'Lower' : 'Higher'} toxicity · ${exam ? safe?.exam : safe?.learn}`} />
            <Fact T={T} identity="pressure" label={exam ? 'Pressure group at 104°F' : 'Pressure group'}
              value={gas.pressure} meter={PRESSURE_BANDS[gas.pressure]} />
          </dl>
          {Object.hasOwn(PT_REFERENCE, gas.ref) && <div className="kelvin-identity-group kelvin-sheet-directory">
            <IdentityRow T={T} identity="ptTable" actionId="pt" title={PHASES.pt}
              detail="Saturation readings by temperature" onClick={e => move('pt', e)} />
          </div>}
          <StudySection T={T} compact>
            <StudyBlockHeading T={T} identity="shopNotes" title="Service note" heading="h3" compact quiet>
              <p className={`kelvin-type-caption ${T.sub}`}>{gas.rule}</p>
            </StudyBlockHeading>
          </StudySection>
        </>}
        {phase === 'pt' && <PtReferenceContent T={T} initialMode="table" initialGas={gas.ref} fixedGas />}
        {phase === 'impact' && <dl className="kelvin-identity-group kelvin-sheet-directory">
          <Fact T={T} identity="warming" label={exam ? '100-year GWP' : 'Warming compared with CO₂'}
            value={gas.gwp} note={exam ? 'CO₂ is the baseline (1).' : 'Compares the warming from the same amount of gas over 100 years.'} />
          <Fact T={T} identity="ozone" label={exam ? 'Ozone depletion potential (ODP)' : 'Impact on the ozone layer'}
            value={gas.odp} note="R-11 is the baseline (1)." />
        </dl>}
        {phase === 'makeup' && <>
          <dl className="kelvin-identity-group kelvin-sheet-directory">
          <Fact T={T} identity={refrigerantIdentity(gas.family)} label="Family" value={gas.family} />
          <Fact T={T} identity="composition" label={exam ? 'Composition' : 'Ingredients'} value={gas.name} />
          </dl>
          {REFRIGERANT_COMPOSITION_NOTES[gas.ref] && <p className={`kelvin-type-caption px-1 ${T.sub}`}>
            {REFRIGERANT_COMPOSITION_NOTES[gas.ref].text}{' '}
            <a href={REFRIGERANT_COMPOSITION_NOTES[gas.ref].url} target="_blank" rel="noreferrer" className="underline underline-offset-4">ASHRAE source</a>
          </p>}
        </>}
        {phase === 'compare' && <div className="space-y-2">
          <p className={`kelvin-type-caption px-1 ${T.sub}`}>{pair[0]} compared with {pair[1]}</p>
          <SmartCompareCard T={T} pair={pair} setPair={setPair} lens={lens} sfx={sfx} inSheet fixedPair />
        </div>}
      </div>}
    </PhasePane>
  </ChoiceSheet>;
}
