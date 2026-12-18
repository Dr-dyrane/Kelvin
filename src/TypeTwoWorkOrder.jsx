import { useRef } from 'react';
import EquipmentCutaway from './EquipmentCutaway.jsx';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import TypeTwoSafetyExample from './TypeTwoSafetyExample.jsx';
import { TYPE_II_IDENTIFICATION_EXAMPLE } from './typeTwoSafety.js';
import { WORK_ORDER_CASES } from './typeTwoWorkOrder.js';

export default function TypeTwoWorkOrder({ item, revealed, lens, T, onPick, onReset }) {
  const prompt = useRef(null), feedback = useRef(null), focusAfterChange = useRef(false);
  useIso(() => {
    if (!focusAfterChange.current) return;
    focusAfterChange.current = false;
    (revealed ? feedback.current : prompt.current)?.focus({ preventScroll: true });
  }, [revealed]);
  return <>
    <div ref={prompt} tabIndex={-1} className="kelvin-copy-group">
      <h3 className="kelvin-type-headline">Same charge. Different work orders.</h3>
      {!revealed && <p className={`kelvin-type-callout ${T.sub}`}>
        Both units hold 4 lb. The factory-sealed window AC is Type I. The high-pressure split AC is Type II because its refrigerant lines were joined on site. Tap either unit to see the clue.
      </p>}
    </div>
    <div role="group" aria-label={revealed ? 'Compare the two work orders' : 'Explore both work orders'}
      className="kelvin-equipment-gallery">
      {WORK_ORDER_CASES.map(({ id, title, clue, type }) => {
        const Tile = revealed ? 'div' : 'button';
        const action = revealed ? {} : { type: 'button', onClick: event => {
          focusAfterChange.current = event.detail === 0;
          onPick(id);
        }};
        return <Tile key={id} {...action}
          className={`kelvin-mission-preview kelvin-core-bench kelvin-equipment-tile min-h-11 min-w-0 rounded-[22px] p-2 ${revealed ? '' : 'kelvin-choice-press'}`}>
          <EquipmentCutaway split={id === 'split'} revealed={revealed} />
          <span className="block min-w-0">
            <span className="block kelvin-type-label">{title}</span>
            {revealed && <span className={`block kelvin-mission-reveal kelvin-type-caption ${T.sub}`}>{clue} · {type}</span>}
          </span>
        </Tile>;
      })}
    </div>
    {revealed && <>
      <p ref={feedback} tabIndex={-1} role="status" className={`kelvin-mission-reveal kelvin-type-callout rounded-2xl p-3 ${T.C.blue.soft}`}>
        {lens === 'exam' ? item.exam : 'Four pounds meets the weight limit, but the split AC’s lines were joined on site. Weight alone isn’t enough.'}
      </p>
      {lens !== 'exam' && <StudyDisclosure T={T} label="Exam wording"><p className="kelvin-type-callout">{item.exam}</p></StudyDisclosure>}
      <StudyDisclosure T={T} label="Classify a dual-use system">
        <p className="kelvin-type-body">Comfort cooling controls heat or humidity in occupied space. Commercial refrigeration preserves products, such as food in retail or cold storage. Industrial process refrigeration is tied to an industrial process.</p>
        <p className="kelvin-type-body">Under Section 608, an appliance is industrial process refrigeration if that use takes 50% or more of its operating capacity. A system serving a manufacturing line with 55% of its capacity and offices with 45% is therefore industrial process refrigeration. Use operating capacity, not floor area or the biggest threshold.</p>
        <a href="https://www.ecfr.gov/current/title-40/section-82.152" target="_blank" rel="noreferrer" className="kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4">Federal appliance definitions</a>
      </StudyDisclosure>
      <TypeTwoSafetyExample T={T} example={TYPE_II_IDENTIFICATION_EXAMPLE} />
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { focusAfterChange.current = event.detail === 0; onReset(); }}>Reset comparison</button>
    </>}
  </>;
}
