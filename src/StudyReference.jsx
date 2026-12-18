import { formatStudyReference } from './studyCopy.js';
import { StudyDisclosure } from './StudyControls.jsx';
import React, { useState } from 'react';
import { ESCO_PT_TABLES } from './escoPt2026.js';

function referenceCard(T, surface = 'page') {
  return surface === 'sheet' ? T.sheetCard : T.card;
}

export function StudyPtTable({ rows, variant, T, surface = 'page', columnLabels, caption }) {
  const [selected, setSelected] = useState(null);
  const blend = variant === 'blend';
  const columns = columnLabels ?? (blend ? ['°F', 'Bubble (psig)', 'Dew (psig)'] : ['°F', 'R-22', 'R-410A', 'R-32']);
  const title = caption ?? (blend ? 'Figure 6: R-454B bubble and dew points' : 'Figure 2: Saturation pressure (psig)');

  const wideChart = Boolean(columnLabels);
  const surfaceFill = surface === 'sheet' ? T.flatSheet : T.flatCard;

  return (
    <div data-study-surface={surface} className={'kelvin-reference-frame min-w-0 rounded-2xl p-3 ' + referenceCard(T, surface)}>
      <div role={wideChart ? 'region' : undefined} tabIndex={wideChart ? 0 : undefined}
        aria-label={wideChart ? 'Scrollable chart' : undefined}
        className={'min-w-0 overflow-x-auto ' + (wideChart ? 'kelvin-table-scroll max-h-[43dvh] overflow-y-auto overscroll-contain' : '')}>
        <table className={'kelvin-reference-table kelvin-type-caption w-full text-right tabular-nums ' + (wideChart ? 'border-separate border-spacing-0 whitespace-nowrap' : '')}>
          <caption className="kelvin-type-row-title mb-2 text-left">{title}</caption>
          <thead data-reference-inset className={T.well}><tr>{columns.map((label, i) => (
            <th key={label} scope="col" className={(i ? 'kelvin-weight-medium px-2 py-1.5' : 'kelvin-weight-medium px-2 py-1.5 text-left') +
              (wideChart ? ' sticky top-0 ' + (i ? 'kelvin-table-header ' : 'left-0 kelvin-table-corner ') + T.well : '')}>{label}</th>
          ))}</tr></thead>
          <tbody>{rows.map((row, i) => {
            const active = selected === row[0];
            const rowStyle = active ? T.C.amber.solid + ' kelvin-weight-medium' : i % 2 === 1 ? T.well : surfaceFill;
            return <tr key={row[0]} className={rowStyle}>
              <th scope="row" className={'kelvin-weight-medium px-2 py-1 text-left ' + (wideChart ? 'sticky left-0 kelvin-table-row ' + rowStyle : '')}>
                <button type="button" aria-pressed={active} onClick={() => setSelected(active ? null : row[0])}
                  className="min-h-11 min-w-9 rounded-full text-left focus-visible:underline">{row[0]}°</button>
              </th>
              {row.slice(1, columns.length).map((pressure, i) => <td key={i} className="px-2 py-1">{pressure}</td>)}
            </tr>;
          })}</tbody>
        </table>
      </div>
      {blend && <p className="kelvin-type-caption mt-2">Use bubble for subcooling and dew for superheat.</p>}
    </div>
  );
}

export function StudyNotes({ notes, T, surface = 'page', unframed = false }) {
  if (!notes?.length) return null;
  return (
    <section data-study-surface={surface} className={unframed ? 'kelvin-copy-group' : 'kelvin-reading-panel rounded-2xl p-4 ' + referenceCard(T, surface)}>
      <h3 className={unframed ? 'kelvin-type-reading-title' : 'mb-2 kelvin-type-headline'}>Key study points</h3>
      <ul className={`${unframed ? 'kelvin-type-body' : 'kelvin-type-callout'} list-disc space-y-2 pl-5`}>{notes.map(note => <li key={note}>{formatStudyReference(note)}</li>)}</ul>
    </section>
  );
}

export function BoilingPointTable({ rows, T }) {
  return <>
      <p className="mb-3 kelvin-type-caption">Selected pure refrigerants at atmospheric pressure. ESCO manual, pages 6–7.</p>
      <table className="kelvin-reference-table w-full kelvin-type-callout tabular-nums" aria-label="Normal boiling points at atmospheric pressure">
        <thead data-reference-inset className={T.well}><tr><th scope="col" className="kelvin-weight-medium px-2 py-1 text-left wrap-anywhere">Refrigerant</th><th scope="col" className="kelvin-weight-medium px-2 py-1 text-right">°F</th></tr></thead>
        <tbody>{rows.map(([name, temp], i) => (
          <tr key={name} className={i % 2 === 1 ? T.well : undefined}><th scope="row" className="kelvin-weight-medium px-2 py-1.5 text-left wrap-anywhere">{name.includes('(') ? <>{name.slice(0,name.indexOf('('))}<wbr />{name.slice(name.indexOf('('))}</> : name}</th><td className="px-2 text-right whitespace-nowrap">{temp}</td></tr>
        ))}</tbody>
      </table>
  </>;
}

export function BoilingPointReference({ rows, T, shortcut }) {
  return (
    <StudyDisclosure T={T} label="Normal boiling points" roomy scrollCue shortcut={shortcut ? 'pt' : undefined} shortcutLabel="Boiling points">
      <BoilingPointTable rows={rows} T={T} />
    </StudyDisclosure>
  );
}

export function CredentialFigure({ T, surface = 'page' }) {
  return (
    <figure data-study-surface={surface} className={'rounded-2xl p-4 ' + referenceCard(T, surface)}>
      <figcaption className="mb-3 kelvin-type-headline">Figure 7: Technician certification</figcaption>
      <div data-reference-inset className={'mx-auto max-w-xs rounded-xl p-4 ' + T.well}>
        <div className="mb-2 kelvin-type-caption">Illustration only · Not a credential</div>
        <div className="kelvin-type-headline">EPA Section 608</div>
        <div className="mt-2 pt-2 kelvin-type-callout">Technician’s name<br />Certification type</div>
      </div>
      <p className="mt-3 kelvin-type-caption">Need a replacement? Contact the organization that certified you.</p>
    </figure>
  );
}


export function OfficialPtChart({ T }) {
  const [group, setGroup] = useState(1);
  const table = ESCO_PT_TABLES[group];
  return (
    <section className="min-w-0 space-y-3" aria-label="ESCO 2026 pressure–temperature chart">
      <div role="group" aria-label="Pressure group" className={'grid grid-cols-2 gap-1 rounded-full p-1 ' + T.well}>
        {ESCO_PT_TABLES.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={group === i} onClick={() => setGroup(i)}
            className={'kelvin-type-label min-h-11 min-w-0 rounded-full px-2 py-1 focus-visible:underline ' + (group === i ? T.C.blue.solid : '')}>{label}</button>
        ))}
      </div>
      <p className="kelvin-type-row-detail">ESCO’s online 2026 chart. Swipe for more columns or tap a temperature to place the straightedge. Values are psig unless marked Hg (inches of mercury vacuum). An asterisk means no value given.</p>
      <StudyPtTable key={group} rows={table.rows} columnLabels={['°F', ...table.columns]}
        caption={'ESCO 2026 P/T chart: ' + table.label} T={T} surface="sheet" />
    </section>
  );
}
