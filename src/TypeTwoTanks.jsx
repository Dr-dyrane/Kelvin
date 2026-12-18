import { useRef } from 'react';
import VesselCutaway from './VesselCutaway.jsx';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import TypeTwoSightGlassExample from './TypeTwoSightGlassExample.jsx';
import { TANK_LOCATIONS } from './typeTwoTanks.js';

export default function TypeTwoTanks({ item, revealed, T, lens, onPick, onReset, onExampleMiss }) {
  const prompt = useRef(null), feedback = useRef(null), moveFocus = useRef(false);
  useIso(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (revealed ? feedback.current : prompt.current)?.focus({ preventScroll: true });
  }, [revealed]);

  return <>
    {!revealed && <p ref={prompt} tabIndex={-1} className="kelvin-type-body">Follow the pipe. A receiver, when fitted, stores liquid after the condenser. The suction accumulator catches returning liquid before the compressor. Tap either route to see the difference.</p>}
    <div role="group" aria-label="Two parts of the cooling loop" className="kelvin-type-tank-routes grid gap-2">
      {TANK_LOCATIONS.map(({ id, route, name, job }) => {
        const suction = id === 'suction-line';
        const visual = <>
          <span className="kelvin-type-tank-art shrink-0"><VesselCutaway suction={suction} revealed={revealed} /></span>
          <span className="min-w-0">
            <span className={`block ${revealed ? 'kelvin-type-caption ' + T.sub : 'kelvin-type-label'}`}>{route}</span>
            {revealed && <>
              <span className="block kelvin-type-label">{name}</span>
              <span className={`block kelvin-type-caption ${T.sub}`}>{job}</span>
            </>}
          </span>
        </>;
        const classes = `kelvin-type-tank-route min-w-0 min-h-11 w-full rounded-[20px] ${T.sheetCard}`;
        return revealed ? <div key={id} className={classes}>{visual}</div>
          : <button key={id} type="button" className={`kelvin-choice-press ${classes}`}
            onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>{visual}</button>;
      })}
    </div>
    {revealed && <>
      <p ref={feedback} tabIndex={-1} role="status" className={`kelvin-type-callout rounded-2xl p-3 ${T.well}`}>
        If liquid is returning from the evaporator, look for the accumulator. If liquid just left the condenser, the receiver is the storage vessel.
      </p>
      <StudyDisclosure T={T} label="Service valves and pump-down">
        <p className="kelvin-type-body">On a traditional three-position service valve, back-seated means the main line is open and the gauge port is closed. That's a valve-specific term, not a guarantee that any hose can be disconnected safely. Never close the discharge path on a running compressor.</p>
        <p className="kelvin-type-body">A suitable receiver can hold isolated liquid during an approved pump-down. Verify isolation, capacity and the required recovery endpoint before opening any part. A receiver does not itself waive recovery.</p>
        <a href="https://media.copeland.com/d77c4664-49aa-4b08-b0fb-b16d00375c17/AE102-Refrigeration%20System%20Components.pdf#page=32" target="_blank" rel="noreferrer" className="kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4">Copeland · Service-valve reference</a>
      </StudyDisclosure>
      <TypeTwoSightGlassExample T={T} onExampleMiss={onExampleMiss} />
      <StudyDisclosure T={T} label="High pressure is a clue" side="bottom" fadeEdges>
        <section aria-label="Worked condenser pressure example" className="kelvin-copy-group">
          <p className={`kelvin-type-callout rounded-xl p-3 ${T.well}`}>One high-side reading does not prove what is wrong.</p>
          <p className={`kelvin-type-callout ${T.sub}`}>On one cooler, a stopped condenser fan reduces the coil’s ability to give off heat. On another, air trapped inside the refrigerant circuit can also raise condensing pressure.</p>
          <p className={`kelvin-type-callout ${T.sub}`}>Air not moving across the coil and air trapped inside the pipes are different problems. Use other observations to tell them apart.</p>
        </section>
      </StudyDisclosure>
      <StudyDisclosure T={T} label="Why refrigerant pressure can freeze water">
        <p className="kelvin-type-body">At low pressure, refrigerant can boil cold enough to freeze water in a heat exchanger. Follow the equipment's freeze-protection and charging procedure. A pressure number is not portable across refrigerants; check the correct P/T chart and phase column, then the manufacturer’s limit.</p>
        <p className="kelvin-type-body">The recovery endpoint and the deep-vacuum dehydration target are different. Deep vacuum is measured in microns; one low reading does not establish that the system holds or that the water side is protected.</p>
      </StudyDisclosure>
      <StudyDisclosure T={T} label={lens === 'exam' ? 'Circuit reference' : 'Exam wording'}>
        <p className="kelvin-type-callout">{item.exam}</p>
      </StudyDisclosure>
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { moveFocus.current = event.detail === 0; onReset(); }}>Reset the diagram</button>
    </>}
  </>;
}
