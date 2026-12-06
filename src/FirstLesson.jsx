import { useId } from 'react';

const rounds = [
  {
    title: 'Same weight. Different setup.',
    prompt: 'Both contain four pounds of cooling fluid. Which arrived with its whole cooling loop sealed at the factory?',
    examPrompt: 'Both examples contain 4 lb of refrigerant. Which meets the Type I small-appliance definition?',
    units: [['window', 'Window AC', 'Window air conditioner', '4 lb'], ['split', 'Installed mini-split', 'Field-connected mini-split', '4 lb']],
    answer: 0,
    reason: 'The window AC came filled and sealed as one piece, and 4 lb is under the 5 lb limit.',
    examReason: 'The window air conditioner is factory assembled, hermetically sealed, and factory charged with 4 lb: it meets the Type I definition.',
    retry: 'A mini-split has indoor and outdoor parts joined on site, so 4 lb alone doesn’t make it a match.',
    examRetry: 'A field-connected mini-split is excluded from Type I regardless of its charge weight.',
  },
  {
    title: 'Try it with different equipment.',
    prompt: 'This time both hold 3 lb. Which one already had a filled, sealed cooling loop before it was installed?',
    examPrompt: 'Both contain 3 lb of refrigerant. Which one is a Type I small appliance?',
    units: [['split', 'Two-piece AC', 'Field-connected split-system AC', '3 lb'], ['fridge', 'Small fridge', 'Self-contained refrigerator', '3 lb']],
    answer: 1,
    reason: 'The fridge came filled and sealed from the factory; the two-piece AC needed pipes connected on site.',
    examReason: 'The self-contained refrigerator is factory assembled, hermetically sealed, and factory charged with no more than 5 lb, so it qualifies for Type I.',
    retry: 'The two-piece AC may hold less than 5 lb, but someone still had to connect its pipes on site.',
    examRetry: 'Field-connected equipment does not meet the factory-assembled, hermetically sealed Type I definition.',
  },
];

function Equipment({ kind, revealed, dark }) {
  const ink = dark ? '#E5E7EB' : '#1F3345';
  const shell = dark ? '#293A4A' : '#E1ECF5';
  const face = dark ? '#152430' : '#F7FAFD';
  const accent = kind === 'split' ? (dark ? '#FCD34D' : '#8A4B02') : (dark ? '#6EE7B7' : '#087A59');
  const stroke = { stroke: ink, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' };

  return (
    <svg viewBox="0 0 160 110" className="block w-full h-auto max-h-32" focusable="false" aria-hidden="true">
      {kind === 'window' && <g {...stroke}>
        <path d="M21 88h118M30 23h100v61H30zM32 33h96" fill="none" opacity=".7" />
        <rect x="44" y="43" width="72" height="39" rx="5" fill={shell} />
        <rect x="51" y="49" width="57" height="11" rx="2" fill={face} />
        <path d="M55 66h36m-36 6h36m-36 5h36" fill="none" opacity=".6" />
        <circle cx="102" cy="72" r="4" fill={face} />
      </g>}
      {kind === 'fridge' && <g {...stroke}>
        <path d="M42 96h76" opacity=".6" />
        <rect x="52" y="12" width="57" height="82" rx="7" fill={shell} />
        <path d="M52 38h57M61 21v9m0 19v17M59 94v3m43-3v3" fill="none" />
        <path d="M81 68l6 6m-6 0l6-6m-3-3v12m-6-6h12" opacity=".65" />
      </g>}
      {kind === 'split' && <g {...stroke}>
        <path d="M80 12v82h65" fill="none" opacity=".35" />
        <rect x="10" y="24" width="59" height="25" rx="6" fill={shell} />
        <path d="M17 40h43M22 45h34" fill="none" opacity=".7" />
        <rect x="97" y="55" width="47" height="34" rx="4" fill={shell} />
        <circle cx="115" cy="72" r="9" fill={face} />
        <path d="M115 66v12m-6-6h12M131 64h7m-7 6h7m-7 6h7" fill="none" />
        <path d="M63 48v12q0 9 9 9h25" fill="none" stroke={revealed ? accent : ink} strokeWidth={revealed ? 3.4 : 2.6} strokeDasharray={revealed ? '4 4' : undefined} />
      </g>}
      {revealed && <g className="motion-safe:animate-[first-lesson-reveal_0.3s_ease-out_both]" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {kind === 'window' && <path d="M57 57h43q5 0 5 5v9q0 5-5 5H57q-5 0-5-5v-9q0-5 5-5Z" />}
        {kind === 'fridge' && <path d="M73 47h22q7 0 7 7v24q0 7-7 7H73q-7 0-7-7V54q0-7 7-7Z" />}
        {kind === 'split' && <><circle cx="81" cy="69" r="9" /><path d="M81 82v9m-5-4 5 5 5-5" /></>}
      </g>}
    </svg>
  );
}

export default function FirstLesson({ T, sfx, lens, beat, selected, onSelect }) {
  const headingId = useId();
  const promptId = useId();
  const round = rounds[beat];
  if (!round) return null;

  const exam = lens === 'exam';
  const answered = Number.isInteger(selected) && selected >= 0 && selected < round.units.length;
  const correct = answered && selected === round.answer;

  function select(index) {
    if (selected === index || correct) return;
    if (index === round.answer) sfx?.ok?.();
    else sfx?.err?.();
    onSelect(index);
  }

  return (
    <section aria-labelledby={headingId} className={`rounded-[26px] p-4 sm:p-5 space-y-3 ${T.card}`}>
      <style>{'@keyframes first-lesson-reveal{from{opacity:0}to{opacity:1}}'}</style>
      <div className="space-y-1">
        <h2 id={headingId} className="kelvin-type-title ">{round.title}</h2>
        <p id={promptId} className={`kelvin-type-body ${T.sub || ''}`}>{exam ? round.examPrompt : round.prompt}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:gap-3" role="group" aria-labelledby={promptId}>
        {round.units.map(([kind, learnName, examName, weight], index) => {
          const active = selected === index;
          const revealed = correct || active;
          return (
            <button key={kind} type="button" onClick={() => select(index)} aria-pressed={active} aria-disabled={correct}
              className={`min-w-0 min-h-11 rounded-2xl p-2 sm:p-3 flex flex-col items-center gap-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? T.C[correct ? 'emerald' : 'amber'].soft : T.well}`}>
              <Equipment kind={kind} revealed={revealed} dark={T.dark} />
              <span className="kelvin-weight-medium text-sm leading-tight">{exam ? examName : learnName}</span>
              <span className="kelvin-weight-semibold text-xs tabular-nums">{weight}</span>
              {revealed && <span className="kelvin-weight-medium text-xs leading-tight">
                {kind === 'split' ? (exam ? 'Field-connected tubing' : 'Pipes joined on site') : (exam ? 'Hermetically sealed' : 'Sealed at the factory')}
              </span>}
            </button>
          );
        })}
      </div>
      <div role="status" aria-live="polite" aria-atomic="true">
        {answered && <div className={`kelvin-weight-medium rounded-2xl p-3 text-sm leading-relaxed ${T.C[correct ? 'emerald' : 'amber'].soft}`}>
          <p><strong>{correct ? 'That’s it. ' : 'Look at how it was put together. '}</strong>{correct ? (exam ? round.examReason : round.reason) : (exam ? round.examRetry : round.retry)}</p>
          {correct && !exam && <p className="kelvin-type-caption mt-1 ">Sealed at the factory is what <strong>hermetically sealed</strong> means here. Small appliances like this use <strong>Type I</strong> certification.</p>}
          {!correct && <button type="button" onClick={() => { sfx?.tap?.(); onSelect(null); }} className={`kelvin-weight-semibold mt-1 min-h-11 rounded-full px-3 focus-visible:outline-2 focus-visible:outline-offset-2 ${T.chip}`}>Try again</button>}
        </div>}
      </div>
    </section>
  );
}
