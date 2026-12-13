import AnswerChoice, { answerOutcome } from './AnswerChoice.jsx';
import { NavigationButton } from './SheetNavigation.jsx';
import EquipmentCutaway from './EquipmentCutaway.jsx';
import { usePhaseReveal } from './usePhaseReveal.js';
import { StudyDisclosure } from './StudyControls.jsx';
import { useEffect, useId, useRef, useState } from 'react';

const EQUIPMENT = [
  { id: 'window', label: 'Window unit', type: 'Type I', color: 'blue', cue: 'Factory sealed · ≤5 lb', humanCue: 'One sealed box · 5 pounds or less', title: 'Sealed before it arrived', simple: 'The factory sealed the whole cooling loop with five pounds or less inside.', exam: 'A small appliance is fully manufactured, charged, and hermetically sealed at the factory with five pounds or less of refrigerant.' },
  { id: 'split', label: 'Mini-split', type: 'Type II', color: 'amber', cue: '4 lb · Field-connected lines', humanCue: '4 pounds · Lines connected on site', title: 'Follow the lines', simple: 'Four pounds sounds small, but someone had to connect the cooling lines on site.', exam: 'This high-pressure split system is not a small appliance: its refrigerant circuit is connected in the field. Charge weight alone does not qualify it for Type I.', trap: true },
  { id: 'roof', label: 'Rooftop unit', type: 'Type II', color: 'blue', cue: 'High-pressure · >5 lb', humanCue: 'High pressure · More than 5 pounds', title: 'Pressure is the clue', simple: 'The cooling fluid runs at high pressure; the weight is just an extra clue.', exam: 'Type II covers high- and very-high-pressure appliances, excluding small appliances and motor vehicle A/C. The >5 lb charge is a clue, not the definition.' },
  { id: 'chiller', label: 'Chiller', type: 'Type III', color: 'emerald', cue: 'Low-pressure · <45 psia at 104°F', humanCue: 'Big machine · Low-pressure refrigerant', title: 'Size can fool you', simple: 'This huge machine uses a cooling fluid that boils at relatively low pressure.', exam: 'This centrifugal chiller uses a refrigerant with liquid saturation pressure below 45 psia at 104°F (about 30 psig at sea level). Type III covers low-pressure appliances.' },
];
const ANSWERS = ['Type I', 'Type II', 'Type III', 'Universal'];
const LINE = 'kelvin-motion-mechanism';

function Artwork({ item, highlighted = false, featured = false }) {
  const id = useId();
  const drawingRef = useRef(null);
  usePhaseReveal(drawingRef, item.id, { durationToken: '--kelvin-motion-equipment-reveal', durationFallback: 360 });
  const accent = item.color === 'emerald' ? 'var(--kelvin-emerald-data)' : 'var(--kelvin-blue-data)';
  const ink = 'var(--kelvin-inset-ink)';
  const shade = 'color-mix(in srgb, var(--kelvin-inset) 66%, var(--kelvin-muted))';
  const shell = 'var(--kelvin-card)';
  const plate = 'var(--kelvin-inset)';
  const fixed = { stroke: ink, strokeWidth: 2.5, strokeLinecap: 'round', fill: 'none' };
  const reflect = { stroke: accent, strokeWidth: 3, strokeLinecap: 'round', fill: 'none' };
  const labels = {
    window: 'Window unit in one cabinet with a sealed refrigerant loop',
    split: 'Indoor and outdoor units joined by refrigerant lines',
    roof: 'Packaged rooftop unit with condenser fan and roof curb',
    chiller: 'Centrifugal chiller with compressor and two heat exchanger vessels',
  };
  if (item.id === 'window' || item.id === 'split') return (
    <div ref={drawingRef} role="img" aria-label={labels[item.id]}
      className={`kelvin-scroll-ink mx-auto grid w-full max-w-[420px] place-items-center ${featured ? "" : "aspect-[20/9]"}`}>
      <EquipmentCutaway closeup={featured} split={item.id === 'split'} revealed={highlighted} className="block h-full w-auto max-w-full max-h-full" />
    </div>
  );
  return (
    <svg ref={drawingRef} viewBox="0 0 320 144" className="kelvin-scroll-ink mx-auto block h-auto w-full max-w-[420px]"
      role="img" aria-label={labels[item.id]}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor={shell}/><stop offset="1" stopColor={shade}/>
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="121" rx="126" ry="8" fill={ink} opacity=".12"/>
      {item.id === 'roof' && <g>
        <path d="M60 103h205l21 12H42Z" fill={shade}/>
        <rect x="59" y="31" width="206" height="68" rx="8" fill={`url(#${id})`}/>
        <path d="M59 40 78 26h172l15 13Z" fill={plate}/>
        <rect x="72" y="47" width="78" height="43" rx="6" fill={plate}/>
        {[55, 62, 69, 76, 83].map(y => <path key={y} d={`M81 ${y}h60`} {...fixed}/>)}
        <circle cx="214" cy="65" r="24" fill={plate}/>
        <path d="M214 60c-4-18 12-16 8-7l-6 10c17-9 21 7 12 8l-13-4c11 16-5 19-7 10l3-11c-16 8-22-6-13-8l13 4Z" fill={ink}/>
        <path d="M93 106v8m131-8v8" {...reflect}/>
        <circle cx="214" cy="65" r="3" fill={accent}/>
      </g>}
      {item.id === 'chiller' && <g>
        <path d="M134 69V48a13 13 0 0 1 13-13h32m24 15v19" {...reflect}/>
        <rect x="72" y="55" width="164" height="33" rx="16" fill={`url(#${id})`}/>
        <rect x="63" y="82" width="186" height="32" rx="16" fill={`url(#${id})`}/>
        <ellipse cx="231" cy="71" rx="14" ry="14" fill={plate}/>
        <ellipse cx="242" cy="98" rx="15" ry="14" fill={plate}/>
        <path d="M95 116h22m80 0h22M76 94h-16m76-23h13m-13 25h32" {...fixed}/>
        <path d="M190 18a21 21 0 1 0 18 33l17 1V36h-12a22 22 0 0 0-23-18Z" fill={shade}/>
        <path d="M193 31a9 9 0 1 0 7 11c2-4-1-7-5-7" {...reflect}/>
      </g>}
    </svg>
  );
}

function PassRing({ T, universal, exam }) {
  const radius = 32;
  const circ = 2 * Math.PI * radius;
  const arc = (18 / 25) * circ;
  const active = T.dark ? '#6EE7B7' : '#15803D';
  return (
    <div className={`flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-[20px] px-3.5 py-2 ${T.well}`}>
      <svg viewBox="0 0 80 80" className="h-[70px] w-[70px] shrink-0 tabular-nums" role="img" aria-label="18 correct out of 25">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="currentColor" strokeOpacity=".17" strokeWidth="6"/>
        <circle cx="40" cy="40" r={radius} fill="none" stroke={active} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${arc} ${circ}`} transform="rotate(-90 40 40)"/>
        <text x="40" y="41" dominantBaseline="middle" textAnchor="middle" fill="currentColor" fontSize="15" fontWeight="900">18/25</text>
      </svg>
      <div className="min-w-0 flex-[1_1_148px]">
        <div className="kelvin-weight-medium text-sm ">{universal ? 'Core + all three Types' : 'Core + your chosen Type'}</div>
        <p className={`kelvin-type-caption ${T.sub}`}>{exam ? '70% minimum per section; 18 correct is the first passing score (72%).' : 'Get at least 18 right in each section you need. Scores don’t average out.'}</p>
      </div>
    </div>
  );
}

export default function RulesStage({ T, lens = 'simple', sfx, guide = false }) {
  const [selected, setSelected] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [universal, setUniversal] = useState(false);
  const item = EQUIPMENT[selected];
  const correct = item.type === answer;
  const exam = lens === 'exam';
  function step(offset) {
    sfx?.tap?.();
    setSelected((i) => Math.max(0, Math.min(EQUIPMENT.length - 1, i + offset)));
    setAnswer(null);
  }
  return (
    <section aria-label="Appliance certification sorter" className={`kelvin-rules-sorter kelvin-study-flow ${guide ? "" : `rounded-[28px] p-3.5 sm:p-4 ${T.card}`}`}>
      {!guide && <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className={`kelvin-type-small ${T.muted}`}>{exam ? 'Section 608 equipment types' : 'Match the machine'}</p>
        <button type="button" aria-pressed={universal} onClick={() => { sfx?.tap?.(); setUniversal((v) => !v); }} className={`kelvin-weight-semibold min-h-11 rounded-full px-3 text-xs ${LINE} ${universal ? T.C.blue.solid : T.chip}`}>{exam ? 'Universal certification' : 'Cover all types'}</button>
      </div>}
      {!guide && !exam && <p className={`kelvin-type-callout ${T.sub}`}>First, check if the whole cooling loop came sealed; if not, look at the pressure.</p>}
      {!universal && <>
        <div className={`min-w-0 overflow-hidden rounded-[22px] px-2 py-1 ${T.well}`}>
          <Artwork item={item} highlighted={guide || answer !== null} />
          <div aria-live="polite" aria-atomic="true" className="kelvin-copy-heading mx-auto max-w-sm px-2 text-center">
            <h3 className="kelvin-type-headline">{item.label}</h3>
            <p className={`kelvin-type-caption break-words ${T.sub}`}>{exam ? item.cue : item.humanCue}</p>
            <span className="sr-only">Machine {selected + 1} of {EQUIPMENT.length}</span>
          </div>
          <div role="group" aria-label="Browse machines" className="grid min-w-0 grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-2 p-2 text-center">
            <NavigationButton direction="previous" label={exam ? 'Previous appliance' : 'Previous machine'}
              disabled={selected === 0} onClick={() => step(-1)} />
            <span className={`kelvin-type-small tabular-nums ${T.muted}`} aria-hidden="true">{selected + 1} of {EQUIPMENT.length}</span>
            <NavigationButton direction="next" label={exam ? 'Next appliance' : 'Next machine'}
              disabled={selected === EQUIPMENT.length - 1} onClick={() => step(1)} />
          </div>
        </div>
        {guide ? (
          <div className={`kelvin-copy-group rounded-[20px] p-3 ${T.well}`}>
            <h3 className="kelvin-type-headline">{item.type} · {item.title}</h3>
            <p className={`kelvin-type-callout ${T.sub}`}>{exam ? item.exam : item.simple}</p>
          </div>
        ) : <>
        <div role="group" aria-label="Which certificate covers this appliance?" className="kelvin-rules-answers min-w-0 gap-1.5">
          <p className="kelvin-type-callout col-span-full">{exam ? 'Which specific EPA certification Type applies?' : 'Which certification fits this machine?'}</p>
          {ANSWERS.map((type) =>
            <AnswerChoice T={T} surface={T.chip} outcome={answerOutcome(answer === type, correct, true)} key={type} aria-pressed={answer === type} onClick={() => { sfx?.tap?.(); setAnswer(type); }}
              className={`kelvin-type-label min-h-11 min-w-0 rounded-full px-2 py-1 wrap-anywhere ${LINE} motion-safe:active:scale-95`}>
              {type}
            </AnswerChoice>,
          )}
        </div>
        <div aria-live="polite">
          {answer && <div className={`space-y-1 rounded-[20px] p-3 ${T.well}`}>
            {item.trap && <span className={`kelvin-weight-medium inline-block rounded-full px-2.5 py-1 text-[11px] ${T.C.amber.solid}`}>{exam ? 'Exam trap · Never Type I' : 'Don’t go by weight alone'}</span>}
            <p className="kelvin-type-callout ">{correct ? `Correct: ${item.type}` : `Specific answer: ${item.type}`} · {item.title}</p>
            <p className={`kelvin-type-caption ${T.sub}`}>{exam ? item.exam : item.simple}</p>
            {answer === 'Universal' && <p className={`kelvin-type-caption ${T.sub}`}>Universal covers this unit too, but it includes all three Types.</p>}
          </div>}
        </div>
        </>}
      </>}
      {universal && <div className={`space-y-1 rounded-[20px] p-3 ${T.well}`}>
        <h3 className="kelvin-type-headline ">One credential, three Types</h3>
        <p className={`kelvin-type-caption ${T.sub}`}>{exam ? 'Pass Core and Types I, II, and III to earn Universal certification.' : 'Pass all four sections to cover every Section 608 equipment type.'}</p>
      </div>}
      {!guide && <StudyDisclosure T={T} label="What score do I need?" side="center"><PassRing T={T} universal={universal} exam={exam}/></StudyDisclosure>}
    </section>
  );
}

// Reel is a short exercise, not a second copy of the Lab sorter.
export function ReelEquipmentCase({ T, lens = 'simple', sfx, rail, caption }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(null);
  const heading = useRef(null);
  const moved = useRef(false);
  const titleId = useId();
  const item = EQUIPMENT[index];
  const exam = lens === 'exam';
  const correct = answer === item.type;

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  function next() {
    sfx?.tap?.();
    moved.current = true;
    setAnswer(null);
    setIndex((i) => (i + 1) % EQUIPMENT.length);
  }

  return (
    <section aria-labelledby={titleId} className="kelvin-reel-equipment min-w-0">
      <div data-illustration-light={item.trap ? 'warm' : item.color === 'emerald' ? 'green' : 'cool'} className="kelvin-reel-visual kelvin-canvas-art">
        <div className="kelvin-reel-equipment-art kelvin-scroll-anchor">
          <Artwork item={item} highlighted={answer !== null} featured />
        </div>
      </div>
      <div className="kelvin-reel-footer">
        <div className="kelvin-reel-copy">
          <p className={`kelvin-reel-context kelvin-type-caption ${T.sub}`}>Match the machine</p>
          <h2 id={titleId} ref={heading} tabIndex={-1} className="kelvin-type-reading-title">
            {item.label}: Which Type covers it?
          </h2>
          <p className={`kelvin-reel-takeaway ${T.sub}`}>{exam ? item.cue : item.humanCue}</p>
          {caption && <p className={`kelvin-type-caption ${T.sub}`}>{caption}</p>}
        </div>
        {rail}
      </div>
      <div role="group" aria-label="Certification answers" className="grid min-w-0 grid-cols-2 gap-1.5">
        {ANSWERS.map((type) => (
          <AnswerChoice T={T} surface={T.chip} outcome={answerOutcome(answer !== null, type === item.type, answer === type)} key={type} aria-pressed={answer === type}
            disabled={answer !== null}
            onClick={() => {
              if (type === item.type) sfx?.ok?.();
              else sfx?.err?.();
              setAnswer(type);
            }}
            className={`kelvin-choice-press kelvin-type-label min-h-11 min-w-0 rounded-full px-2 text-center ${LINE}`}>
            {type}
          </AnswerChoice>
        ))}
      </div>
      <div role="status">
        {answer !== null && <p className={`kelvin-reel-answer kelvin-type-caption ${T.sub}`}>
          <strong>{correct ? 'Correct.' : answer === 'Universal' ? `Universal also covers it; the specific Type is ${item.type}.` : `It's ${item.type}.`}</strong>{' '}
          {exam ? item.exam : item.simple}
        </p>}
      </div>
      {answer !== null && <button type="button" onClick={next}
        className={`kelvin-choice-press kelvin-reel-primary kelvin-story-action min-h-11 rounded-full px-4 ${T.primary}`}>
        {index === EQUIPMENT.length - 1 ? 'Start again' : 'Next machine'}
      </button>}
    </section>
  );
}
