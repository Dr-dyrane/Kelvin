import { useId, useState } from 'react';
import { PT_SERIES_TONE } from './ptVisuals.js';

const standard = ['R-22', 'R-410A', 'R-32'].map((name) => ({ name, tone: PT_SERIES_TONE[name] }));
const blendPoints = [
  { name: 'Bubble', use: 'Liquid · subcooling', pairing: 'liquid', tone: PT_SERIES_TONE.Bubble },
  { name: 'Dew', use: 'Vapor · superheat', pairing: 'vapor', tone: PT_SERIES_TONE.Dew },
];

export default function LearningPtTable({ rows, variant, T, lens, surface = 'page' }) {
  const id = useId();
  const [picked, setPicked] = useState(null);
  const blend = variant === 'blend';
  const exam = lens === 'exam';
  const columns = blend ? blendPoints : standard;
  const title = blend ? 'Figure 6: R-454B bubble and dew points' : 'Figure 2: Saturation pressure (psig)';
  const selected = rows.find(([value]) => value === picked) ?? rows[0];
  const opaque = surface === 'sheet' ? T.flatSheet : T.flatCard;

  return (
    <figure aria-labelledby={id + '-title'} data-study-surface={surface}
      className={'min-w-0 max-w-full rounded-[24px] p-3 space-y-3 ' + (surface === 'sheet' ? T.sheetCard : T.card)}>
      <figcaption>
        <p className={"kelvin-type-small mb-1 " + T.muted}>Pressure–temperature reference</p>
        <h3 id={id + '-title'} className="kelvin-type-headline ">{title}</h3>
        <p id={id + '-hint'} className={"kelvin-type-caption mt-1 " + T.sub}>
          {exam
            ? 'Select a temperature to align the straightedge with its saturation pressures.'
            : 'Tap a temperature. Follow the yellow row across to read the pressure for each column.'}
        </p>
      </figcaption>
      <div role="status" aria-live="polite" aria-atomic="true" className={'min-w-0 rounded-2xl p-2.5 space-y-2 ' + T.well}>
        <div className="flex flex-wrap items-center gap-2">
          <span className={"kelvin-weight-semibold rounded-full px-2.5 py-1 text-xs tabular-nums " + T.C.amber.solid}>→ {selected[0]}°F</span>
          <span className="kelvin-weight-medium text-xs ">Selected temperature</span>
        </div>
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,70px),1fr))] gap-1.5">
          {columns.map(({ name, pairing, tone }, index) => (
            <div key={name} className={'min-w-0 rounded-xl px-2 py-1.5 ' + T.C[tone].soft}>
              <dt className="kelvin-weight-medium break-words text-[11px] leading-tight">{name}{pairing ? ' · ' + pairing : ''}</dt>
              <dd className="flex flex-wrap items-baseline gap-x-1">
                <span className="kelvin-weight-semibold text-base tabular-nums">{selected[index + 1]}</span><span className="kelvin-weight-medium text-[10px] ">psig</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div role="region" tabIndex={0} aria-label="Temperature and pressure rows"
        className={'min-w-0 max-w-full max-h-[min(360px,49dvh)] overflow-auto overscroll-contain rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 ' + T.well}>
        <table aria-label={title + ' lookup'} aria-describedby={id + '-hint'} className="w-full table-fixed border-separate border-spacing-0 text-xs tabular-nums">
          <thead className="text-left">
            <tr>
              <th scope="col" className={'sticky top-0 z-10 w-[24%] px-1.5 py-2.5 text-center ' + T.well}>
                <span className="kelvin-weight-medium block ">Temp.</span><span className="kelvin-weight-medium block text-[10px] ">°F</span>
              </th>
              {columns.map(({ name, use, tone }) => (
                <th scope="col" key={name} className={'sticky top-0 z-10 px-1 py-2.5 text-center ' + opaque}>
                  <span className={"kelvin-weight-medium flex min-h-11 flex-col justify-center rounded-xl leading-tight " + T.C[tone].soft}>{name}
                    <span className="kelvin-weight-medium text-[10px] ">psig</span>
                  </span>
                  {use && <span className="kelvin-weight-medium mt-1 block break-words text-[10px] leading-tight">{use}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([temp, ...readings], rowIndex) => {
              const active = selected[0] === temp;
              return (
                <tr key={temp} onClick={() => setPicked(temp)}
                  className={active ? 'cursor-pointer font-black ' + T.C.amber.solid : 'cursor-pointer ' + (rowIndex % 2 ? T.well : opaque)}>
                  <th scope="row" className={active ? 'rounded-l-xl text-center' : 'text-center'}>
                    <button type="button" aria-label={temp + ' degrees Fahrenheit'} aria-pressed={active} onClick={() => setPicked(temp)}
                      className="kelvin-weight-semibold min-h-11 w-full min-w-0 rounded-l-xl px-0.5 whitespace-nowrap focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-4">
                      {active && <span aria-hidden="true" className="mr-0.5">→</span>}{temp}°
                    </button>
                  </th>
                  {columns.map(({ name }, index) => (
                    <td key={name} className={'px-1 py-2 text-center whitespace-nowrap ' + (index === columns.length - 1 && active ? 'rounded-r-xl' : '')}>
                      {readings[index]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {blend && (
        <p className={"kelvin-type-caption " + T.sub}>
          <strong className={'rounded-full px-1.5 py-0.5 ' + T.C.blue.soft}>Bubble</strong> for liquid subcooling.
          {' '}<strong className={'rounded-full px-1.5 py-0.5 ' + T.C.emerald.soft}>Dew</strong> for vapor superheat.
          {!exam && ' They’re two different readings at the same temperature.'}
        </p>
      )}
    </figure>
  );
}
