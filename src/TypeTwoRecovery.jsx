import { useId, useRef, useState } from 'react';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import TypeTwoSafetyExample from './TypeTwoSafetyExample.jsx';
import { PASSIVE_RECOVERY_EXAMPLE } from './typeTwoServiceRules.js';
import { TYPE_II_COMPRESSOR_EXAMPLE, TYPE_II_CRANKCASE_EXAMPLE } from './typeTwoSafety.js';
import { SegmentedSwitch } from './learningUI.jsx';
import { RECOVERY_COLUMNS, RECOVERY_ROWS, RECOVERY_WORKED_CELL, TYPE_II_TABLE_ONE } from './typeTwoRecovery.js';

function RecoveryStamp() {
  const id = useId();
  const ink = 'var(--kelvin-inset-ink)';
  const amber = 'var(--kelvin-amber-soft-ink)';
  const blue = 'var(--kelvin-blue-data)';
  return <svg aria-hidden="true" viewBox="0 0 95 60" className="h-auto w-full">
    <defs>
      <linearGradient id={id} x2="0%" y2="100%">
        <stop stopColor={blue} stopOpacity=".65"/><stop offset="1" stopColor={blue} stopOpacity=".19"/>
      </linearGradient>
    </defs>
    <ellipse cx="46" cy="53" rx="39" ry="5" fill={blue} opacity=".17"/>
    <path d="M14 25l9-7h43l-8 7z" fill={blue} opacity=".59"/>
    <path d="m58 25 8-7v27l-8 7z" fill={blue} opacity=".28"/>
    <rect x="14" y="24" width="44" height="28" rx="5" fill={`url(#${id})`}/>
    <path d="M24 18v-6h23v6" fill="none" stroke={ink} strokeOpacity=".58" strokeWidth="3" strokeLinecap="round"/>
    <path d="M55 39h12q10 0 10-10v-8" fill="none" stroke={amber} strokeWidth="2.6" strokeLinecap="round"/>
    <circle cx="76" cy="15" r="10" fill={ink}/>
    <circle cx="76" cy="15" r="7.9" fill="var(--kelvin-inset)"/>
    <path d="m76 15 3-4" fill="none" stroke={amber} strokeWidth="1.8" strokeLinecap="round"/>
    <path d="M22 34h12m-12 5h12m-12 5h12" fill="none" stroke={ink} strokeOpacity=".51" strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="46" cy="40" r="4" fill={amber}/>
  </svg>;
}

function RecoveryTableReference({ T }) {
  const [era, setEra] = useState('after');
  return <section className="kelvin-study-flow">
    <p className={`kelvin-type-caption ${T.sub}`}>Use the recovery machine’s manufacture or import date. The cutoff is November 15, 1993.</p>
    <SegmentedSwitch T={T} label="Recovery machine date"
      options={[[ 'before', 'Before cutoff' ], [ 'after', 'On or after' ]]}
      active={era} onChange={setEra} surface="compact" />
    <table className="w-full text-start kelvin-type-caption tabular-nums">
      <caption className="text-start kelvin-type-label">Standard targets · inches Hg vacuum</caption>
      <thead><tr className={T.well}><th scope="col" className="p-2 text-start">Appliance & charge</th><th scope="col" className="p-2 text-end">Target</th></tr></thead>
      <tbody>{TYPE_II_TABLE_ONE.map(({ label, ...target }, i) => <tr key={label} className={i % 2 ? T.well : ''}>
        <th scope="row" className="p-2 text-start font-normal">{label}</th><td className="p-2 text-end">{target[era]}</td>
      </tr>)}</tbody>
    </table>
    <p className={`kelvin-type-caption ${T.sub}`}>Low-pressure units use a different scale: 25 mm Hg absolute. Exceptions are separate from the standard table.</p>
    <a className="inline-flex min-h-11 items-center underline kelvin-type-caption"
      href="https://www.epa.gov/section608/required-level-evacuation-appliances" target="_blank" rel="noreferrer">EPA evacuation table ↗</a>
  </section>;
}

function RecoveryFinishExample({ T }) {
  return <section aria-label="Worked recovery example" className="kelvin-study-flow">
    <h3 className="kelvin-type-reading-title">Less vacuum means pressure rose</h3>
    <dl aria-label="Gauge readings before and after isolation"
      className={`kelvin-identity-group rounded-2xl p-1 ${T.well}`}>
      <div className="kelvin-identity-fact">
        <dt className="kelvin-identity-row-label kelvin-type-label">At the target</dt>
        <dd className="kelvin-identity-value kelvin-type-label tabular-nums">10 in. Hg</dd>
      </div>
      <div className="kelvin-identity-fact">
        <dt className="kelvin-identity-row-label kelvin-type-label">After isolation</dt>
        <dd className="kelvin-identity-value kelvin-type-label tabular-nums">8 in. Hg</dd>
      </div>
    </dl>
    <p className={`kelvin-type-body ${T.sub}`}>Both are vacuum readings. After the recovery machine is isolated, the reading falls from 10 to 8. Refrigerant still boiling out of liquid or oil is one possible reason.</p>
    <p className="kelvin-type-callout">Don’t open the circuit on the first reading. Verify the applicable target again using the approved procedure.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>In this classroom case, both liquid and vapor are present. With approved equipment that supports both, taking out the bulk liquid first saves time. Vapor still needs to come out.</p>
    <p className={`kelvin-type-caption ${T.sub}`}>A cooler receiving cylinder can have lower pressure, so the recovery machine has less pressure to push against. This is why cylinder temperature can affect speed. Follow equipment limits; this is not an instruction to heat or cool equipment in the field.</p>
    <p className={`kelvin-type-caption ${T.sub}`}>Before recovery, check the refrigerant label and make sure the correct cylinder has enough capacity left for the charge. When changing refrigerants, use a separate cylinder and clear the recovery equipment as its manufacturer directs—even if one refrigerant is an ingredient in the other.</p>
    <a className="inline-flex min-h-11 items-center underline kelvin-type-caption"
      href="https://www.epa.gov/section608/test-topics#type2" target="_blank" rel="noreferrer">EPA recovery study topics ↗</a>
  </section>;
}

export default function TypeTwoRecovery({ picked, revealed, T, lens, onPick, onReset, item }) {
  const intro = useRef(null), feedback = useRef(null), moveFocus = useRef(false);
  useIso(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (revealed ? feedback.current : intro.current)?.focus({ preventScroll: true });
  }, [revealed]);

  const correct = picked === RECOVERY_WORKED_CELL;
  return <>
    <div className="kelvin-mission-preview kelvin-core-bench rounded-[23px] p-3 flex min-w-0 flex-wrap items-center gap-x-3">
      <div className="min-w-0 flex-1 basis-36 space-y-1">
        <p className="kelvin-type-label">High pressure · 180 lb full charge</p>
        <p className={`kelvin-type-caption ${T.sub}`}>Recovery machine made in 2020</p>
      </div>
      <span className="block w-20"><RecoveryStamp /></span>
    </div>
    {!revealed ? <>
      <div ref={intro} tabIndex={-1} className="kelvin-copy-group">
        <h3 className="kelvin-type-headline">Follow the worked row</h3>
        <p className={`kelvin-type-callout ${T.sub}`}>Use the modern-machine column because the equipment was made in 2020. For a high-pressure unit with 180 lb, read the high-pressure row and the under-200 lb column: 0 in. Hg vacuum. Tap the marked cell to see what zero means.</p>
      </div>
      <div className={`kelvin-recovery-lookup rounded-[20px] px-2 py-1 ${T.well}`}>
        <table role="table" className="kelvin-recovery-grid w-full table-fixed text-center kelvin-type-caption tabular-nums">
          <caption className="py-2 text-start">Standard targets · in. Hg vacuum</caption>
          <thead role="rowgroup"><tr role="row">
            <th role="columnheader" className="w-[35%] p-1 text-start" scope="col">Pressure</th>
            {RECOVERY_COLUMNS.map(name => <th role="columnheader" key={name} className="p-1" scope="col">{name}</th>)}
          </tr></thead>
          <tbody role="rowgroup">{RECOVERY_ROWS.map(({ pressure, cells }) => <tr role="row" key={pressure}>
            <th role="rowheader" className="p-1 text-start font-normal" scope="row">{pressure}</th>
            {cells.map(({ id, vacuum }, i) => <td role="cell" className="p-0.5" key={id}>
              <button type="button" aria-label={`${pressure}, ${RECOVERY_COLUMNS[i]}, ${vacuum} inches Hg vacuum`}
                className={`kelvin-recovery-cell kelvin-choice-press kelvin-type-label w-full min-h-11 rounded-2xl ${id === RECOVERY_WORKED_CELL ? T.C.amber.soft : T.flatSheet}`}
                onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>
                <span aria-hidden="true" className="kelvin-recovery-cell-charge">{RECOVERY_COLUMNS[i]}</span>
                <span className="kelvin-recovery-cell-value">
                  {vacuum}{id === RECOVERY_WORKED_CELL && <span aria-hidden="true" className="block kelvin-type-caption">Example</span>}
                </span>
              </button>
            </td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </> : <>
      <div className={`kelvin-mission-reveal flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3 ${T.C.amber.soft}`}>
        <span className="kelvin-type-label">High pressure · Under 200 lb</span>
        <span className="kelvin-type-value tabular-nums">0 in. Hg vacuum</span>
      </div>
      <p ref={feedback} tabIndex={-1} role="status" className={`kelvin-type-callout rounded-2xl p-3 ${T.well}`}>
        {picked && !correct ? 'For this case, use high pressure and under 200 lb. ' : ''}
        Zero means no vacuum below atmospheric pressure is required here. It does not mean skip recovery.
      </p>
      <StudyDisclosure T={T} fadeEdges label="When the needle moves back">
        <RecoveryFinishExample T={T} />
      </StudyDisclosure>
      <StudyDisclosure T={T} label="Before starting recovery">
        <p className="kelvin-type-body">Check the full charge, required cylinder capacity and refrigerant identity. If a machine was used for a different refrigerant, follow its approved clearing procedure: R-410A is not interchangeable with R-32 just because the blend contains it. Use compatible low-loss hoses and verify the approved cylinder is ready before transfer.</p>
        <p className="kelvin-type-body">An approved filter-drier can help protect the recovery machine from contaminants. Confirm the part of the system you are recovering is properly isolated. Liquid recovery is often faster; vapor recovery can reduce oil carryover. Use only a recovery path approved for the unit and recover the remaining vapor as required.</p>
      </StudyDisclosure>
      <TypeTwoSafetyExample T={T} example={PASSIVE_RECOVERY_EXAMPLE} />
      <TypeTwoSafetyExample T={T} example={TYPE_II_COMPRESSOR_EXAMPLE} />
      <TypeTwoSafetyExample T={T} example={TYPE_II_CRANKCASE_EXAMPLE} />
      <StudyDisclosure T={T} label="Compare recovery machine dates" shortcut="ptTable">
        <RecoveryTableReference T={T} />
      </StudyDisclosure>
      <StudyDisclosure T={T} label={lens === 'exam' ? 'Table notes' : 'Why the machine date matters'}>
        <p className="kelvin-type-callout">{item.exam}</p>
        <p className="kelvin-type-callout">This exercise uses the column for machines made or imported on or after November 15, 1993. See Table 1 and its exceptions before using the rule in the field.</p>
      </StudyDisclosure>
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { moveFocus.current = event.detail === 0; onReset(); }}>Try the table again</button>
    </>}
  </>;
}
