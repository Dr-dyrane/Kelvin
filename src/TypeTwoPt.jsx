import { useRef, useState } from 'react';
import { useIso } from './appHooks.js';
import { IdentityNote } from './StudyIdentity.jsx';
import { PhasePane, StudyBlockHeading } from './learningUI.jsx';
import TypeTwoAbsoluteExample from './TypeTwoAbsoluteExample.jsx';
import { PT_REFRIGERANT, TYPE_II_PT_EXAMPLE as sample, TYPE_II_PT_ROWS, isTypeTwoPtPrediction } from './typeTwoPt.js';

export function TypeTwoPtRows({ T, onChoose, picked, worked = false }) {
  return <table className="w-full table-fixed border-separate border-spacing-0 text-start kelvin-type-caption tabular-nums">
    <caption className={`pb-1 text-start kelvin-type-caption ${T.sub}`}>ESCO 2026 P/T chart · selected rows</caption>
    <thead>
      <tr className={T.well}>
        <th scope="col" className="w-1/2 rounded-l-xl px-2 py-2 text-start">Temperature (°F)</th>
        <th scope="col" className="rounded-r-xl px-2 py-2 text-start">{PT_REFRIGERANT} (psig)</th>
      </tr>
    </thead>
    <tbody>{TYPE_II_PT_ROWS.map(({ temp, pressure }) => {
      const chosen = temp === picked;
      const isExample = worked && temp === sample.temp;
      return <tr key={temp} className={chosen || isExample ? T.C.amber.soft : ''}>
        <th scope="row" className="rounded-l-xl px-2 font-normal text-start">{temp}°{isExample && <span className="block kelvin-type-caption">Example</span>}</th>
        <td className="rounded-r-xl px-1">
          {onChoose ? <button type="button" className={`kelvin-choice-press min-h-11 w-full rounded-full px-2 text-start ${chosen ? T.C.amber.solid : T.chip}`}
            aria-label={`${pressure} psig`} aria-pressed={chosen} onClick={() => onChoose(temp)}>{pressure}</button>
            : <span className="block px-1 py-2">{pressure}</span>}
        </td>
      </tr>;
    })}</tbody>
  </table>;
}

export default function TypeTwoPt({ T, lens, picked, revealed, onPick }) {
  const [near, setNear] = useState(false);
  const focus = useRef(false);
  const result = useRef(null);
  useIso(() => {
    if (!revealed || !focus.current) return;
    focus.current = false;
    result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [revealed]);
  return <div className="kelvin-study-flow">
    <StudyBlockHeading T={T} identity="ptTable" compact quiet heading="h3"
      title={lens === 'exam' ? 'Find suction saturation' : 'Read the gauge, then the chart'}>
      <p className={`kelvin-type-callout ${T.sub}`}>In this {PT_REFRIGERANT} example, the gauge matches the {sample.temp}°F row. The thermometer measures the pipe itself. Tap the marked row to see how those two readings give superheat.</p>
    </StudyBlockHeading>
    <div className={`space-y-2 rounded-[22px] p-3 ${T.well}`}>
      <IdentityNote T={T} identity="pressure">Suction gauge: {sample.pressure} psig</IdentityNote>
      <IdentityNote T={T} identity="pt">Pipe thermometer: {sample.pipe}°F</IdentityNote>
    </div>
    <TypeTwoPtRows T={T} worked={!revealed} picked={picked} onChoose={revealed ? undefined : temp => {
      if (!isTypeTwoPtPrediction(temp)) { setNear(true); return; }
      focus.current = true;
      setNear(false);
      onPick(temp);
    }} />
    {near && <p className={`kelvin-type-caption ${T.sub}`} role="status">Look in the {PT_REFRIGERANT} column for the same number as the gauge.</p>}
    {revealed && <PhasePane phase="show-math" fadeOnly>
      <section className={`space-y-1.5 rounded-[22px] p-3 ${T.well}`}>
        <h3 ref={result} tabIndex={-1} className="kelvin-type-headline outline-none">The pipe is {sample.difference}°F warmer</h3>
        <p className="kelvin-type-label tabular-nums">{sample.pipe}°F − {sample.temp}°F = {sample.difference}°F superheat</p>
        <p className={`kelvin-type-caption ${T.sub}`}>Actual suction-line temperature minus the chart’s saturation temperature. Use pressure and pipe temperature from the same spot. The result shows how far above saturation the vapor is, not whether it needs more refrigerant.</p>
      </section>
      <TypeTwoAbsoluteExample T={T} />
    </PhasePane>}
  </div>;
}
