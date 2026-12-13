import { useId, useState } from 'react';
import { PT_SERIES_TONE } from './ptVisuals.js';

const standard = ['R-22', 'R-410A', 'R-32'].map((name) => ({ name, tone: PT_SERIES_TONE[name] }));
const blendPoints = [
  { name: 'Bubble', use: 'Liquid · subcooling', pairing: 'liquid', tone: PT_SERIES_TONE.Bubble },
  { name: 'Dew', use: 'Vapor · superheat', pairing: 'vapor', tone: PT_SERIES_TONE.Dew },
];

export default function LearningPtTable({ rows, variant, T, lens, surface = 'page', guide = false, unframed = false }) {
  const id = useId();
  const [localRow, setLocalRow] = useState(null);
  const picked = guide ? guide.row : localRow;
  const setPicked = guide ? guide.onRow : setLocalRow;
  const blend = variant === 'blend';
  const exam = lens === 'exam';
  const columns = blend ? blendPoints : standard;
  const title = blend ? 'Figure 6: R-454B bubble and dew points' : 'Figure 2: Saturation pressure (psig)';
  const selected = rows.find(([value]) => value === picked) ?? rows[0];
  const assessment = guide?.assessment;
  const practice = guide?.practice;
  const narration = !assessment && !practice ? guide?.narrationFocus : null;
  const locked = Boolean(assessment && picked !== null);
  const practiceTarget = practice ? rows.find(([temp]) => temp === 50) : null;
  const correct = practice && picked === practiceTarget?.[0];
  const shownRows = assessment ? rows.filter(([temp]) => assessment.options.includes(temp)) : guide && !guide.full ? rows.filter(([temp]) => (temp >= 40 && temp <= 50) || temp === picked) : rows;
  const workedLookup = unframed && guide;
  const opaque = surface === 'sheet' ? T.flatSheet : T.flatCard;

  return (
    <figure aria-labelledby={id + '-title'} data-study-surface={surface}
      className={unframed ? 'kelvin-study-flow max-w-full'
        : 'kelvin-reference-frame min-w-0 max-w-full rounded-[24px] p-3 space-y-3 ' + (surface === 'sheet' ? T.sheetCard : T.card)}>
      <figcaption className="kelvin-copy-group">
        <p className={`kelvin-type-small ${T.muted}`}>{unframed ? `ESCO manual · Figure ${blend ? '6' : '2'}` : 'ESCO manual · Study table'}</p>
        <h3 id={id + '-title'} className={unframed ? (practice ? 'sr-only' : 'kelvin-type-reading-title') : 'kelvin-type-headline'}>
          {workedLookup && !practice ? (guide.full ? 'Saturation pressure' : 'Find the temperature')
            : unframed ? (blend ? 'Read R-454B' : 'Saturation pressure') : title}
        </h3>
        <p id={id + '-hint'} className={`${unframed ? 'kelvin-type-body' : 'kelvin-type-caption'} ${T.sub}`}>
          {guide
            ? assessment ? `Find ${assessment.pressure} psig under R‑32, then tap the temperature on the left.` : practice
              ? `You measure ${practiceTarget[3]} psig on an R‑32 system. Find that pressure in the R‑32 column, then tap the temperature on the left.`
              : (guide.full ? 'Find a pressure in the R‑32 column and follow its row left.' : 'Find 133.1 in the R‑32 column. Follow that row left to 45°F.')
            : exam
            ? 'Select a temperature to align the straightedge with its saturation pressures.'
            : 'Tap a temperature. Follow the yellow row across to read the pressure for each column.'}
        </p>
      </figcaption>
      {!guide && !unframed && <div role="status" aria-live="polite" aria-atomic="true" className={'min-w-0 rounded-2xl p-2.5 space-y-2 ' + T.well}>
        <div className="flex flex-wrap items-center gap-2">
          <span className={"kelvin-type-label rounded-full px-2.5 py-1 tabular-nums " + T.C.amber.solid}>→ {selected[0]}°F</span>
          <span className="kelvin-type-caption">Selected temperature</span>
        </div>
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,70px),1fr))] gap-1.5">
          {columns.map(({ name, pairing, tone }, index) => (
            <div key={name} className={'min-w-0 rounded-xl px-2 py-1.5 ' + T.C[tone].soft}>
              <dt className="kelvin-type-caption [overflow-wrap:anywhere]">{name}{pairing ? ' · ' + pairing : ''}</dt>
              <dd className="flex flex-wrap items-baseline gap-x-1">
                <span className="kelvin-type-label tabular-nums">{selected[index + 1]}</span><span className="kelvin-type-small ">psig</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>}
      <div role="region" tabIndex={guide ? undefined : 0} aria-label="Temperature and pressure rows"
        className={'kelvin-reference-grid min-w-0 max-w-full rounded-2xl ' + (guide ? '' : 'max-h-[min(360px,49dvh)] overflow-auto overscroll-contain focus-visible:outline-2 focus-visible:outline-offset-2 ') + T.well}>
        <table aria-label={title + ' lookup'} aria-describedby={id + '-hint'} className={`kelvin-reference-table kelvin-type-caption w-full table-fixed border-separate border-spacing-0 tabular-nums ${guide ? '' : 'min-w-[16rem]'}`}>
          <thead className="text-left">
            <tr>
              <th scope="col" className={'sticky top-0 kelvin-table-header w-[24%] px-1.5 py-2.5 text-center ' + T.well}>
                <span className="kelvin-weight-medium block ">Temp.</span><span className="kelvin-type-small block ">°F</span>
              </th>
              {columns.map(({ name, use, tone }) => (
                <th scope="col" key={name} className={'sticky top-0 kelvin-table-header px-1 py-2.5 text-center ' + opaque}>
                  <span className={"kelvin-weight-medium flex min-h-11 flex-col justify-center rounded-xl leading-tight " + T.C[tone].soft}>{name}
                    <span className="kelvin-type-small ">psig</span>
                  </span>
                  {use && <span className="kelvin-type-caption mt-1 block break-words">{use}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shownRows.map(([temp, ...readings], rowIndex) => {
              const active = practice || assessment ? picked === temp : selected[0] === temp;
              const traced = assessment ? locked && readings[2] === assessment.pressure : active && (!practice || correct);
              const marked = active || traced;
              const rowTone = traced ? T.C.amber.solid : T.C.amber.soft;
              return (
                <tr key={temp} onClick={() => { if (!locked) setPicked(temp); }}
                  className={marked ? 'cursor-pointer kelvin-weight-semibold ' + rowTone : 'cursor-pointer ' + (rowIndex % 2 ? T.well : opaque)}>
                  <th scope="row" className={marked ? 'rounded-l-xl text-center' : 'text-center'}>
                    <button type="button" aria-label={temp + ' degrees Fahrenheit'} aria-pressed={active} aria-disabled={locked || undefined}
                      className="kelvin-weight-medium min-h-11 w-full min-w-0 rounded-l-xl px-0.5 whitespace-nowrap focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-4">
                      {(traced || (narration === 'temperature' && temp === 45)) && <span aria-hidden="true" className="mr-0.5">→</span>}<span className={narration === 'temperature' && temp === 45 ? `rounded-full px-1 py-1 ${T.C.blue.solid}` : undefined}>{temp}°</span>
                    </button>
                  </th>
                  {columns.map(({ name }, index) => (
                    <td key={name} className={'px-1 py-2 text-center whitespace-nowrap ' + (index === columns.length - 1 && marked ? 'rounded-r-xl' : '')}>
                      {guide && (traced || (narration === 'pressure' && temp === 45)) && name === 'R-32' ? <strong className={`rounded-full px-1.5 py-1 ${T.C.blue.solid}`}>{readings[index]}</strong> : readings[index]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!guide && unframed && <p role="status" aria-live="polite" aria-atomic="true" className={`kelvin-type-caption tabular-nums ${T.sub}`}>
        <span className="kelvin-weight-medium">{selected[0]}°F:</span>{' '}
        {columns.map(({ name }, index) => `${name} ${selected[index + 1]} psig`).join(' · ')}
      </p>}
      {guide && !assessment && <p role="status" aria-live="polite" className={`tabular-nums ${unframed ? 'kelvin-type-body' : 'kelvin-type-label'}`}>
        {practice
          ? picked === null ? 'Choose a temperature to check your reading.'
            : correct ? `That’s right. R‑32: ${practiceTarget[3]} psig → ${practiceTarget[0]}°F.`
              : 'Not quite. Check the pressure in the R‑32 column and try another row.'
          : `R‑32: ${selected[3]} psig → ${selected[0]}°F`}
      </p>}
      {blend && (
        <p className={"kelvin-type-caption " + T.sub}>
          <strong className={'rounded-full px-1.5 py-0.5 ' + T.C.blue.soft}>Bubble</strong> for liquid subcooling.
          {' '}<strong className={'rounded-full px-1.5 py-0.5 ' + T.C.emerald.soft}>Dew</strong> for vapor superheat.
          {!exam && ' They’re two different readings at the same temperature.'}
        </p>
      )}
      {!guide && <p className={`kelvin-type-caption ${T.muted}`}>Use the chart supplied with the question. It may show slightly different pressures.</p>}
    </figure>
  );
}
