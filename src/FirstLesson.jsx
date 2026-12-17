import AnswerChoice, { answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import { SuccessMark } from './StudySuccess.jsx';
import { StudyBlockHeading } from './learningUI.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { useId } from 'react';

import { ArrowRight, ScanLine } from 'lucide-react';
import { FIRST_MISSION } from './firstMission.js';
import LessonCardStack from './LessonCardStack.jsx';

const machines = [
  ['window', 'Window AC', 'Window air conditioner'],
  ['split', 'Two-piece AC', 'Field-connected mini-split'],
];

export function MissionEquipment({ kind, revealed, dark }) {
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
      {kind === 'split' && <g {...stroke}>
        <path d="M80 12v82h65" fill="none" opacity=".35" />
        <rect x="10" y="24" width="59" height="25" rx="6" fill={shell} />
        <path d="M17 40h43M22 45h34" fill="none" opacity=".7" />
        <rect x="97" y="55" width="47" height="34" rx="4" fill={shell} />
        <circle cx="115" cy="72" r="9" fill={face} />
        <path d="M115 66v12m-6-6h12M131 64h7m-7 6h7m-7 6h7" fill="none" />
        <path d="M63 48v12q0 9 9 9h25" fill="none" stroke={revealed ? accent : ink} strokeWidth={revealed ? 3.4 : 2.6} pathLength={100} className={revealed ? 'kelvin-mission-trace' : undefined} />
      </g>}
      {revealed && <g className="kelvin-mission-reveal" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {kind === 'window' && <path d="M57 57h43q5 0 5 5v9q0 5-5 5H57q-5 0-5-5v-9q0-5 5-5Z" />}
        {kind === 'split' && <><circle cx="81" cy="69" r="9" /><path d="M81 82v9m-5-4 5 5 5-5" /></>}
      </g>}
    </svg>
  );
}

export function MissionPreview({ T }) {
  return (
    <div className="kelvin-mission-preview grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-[24px] px-2" aria-hidden="true">
      <MissionEquipment kind="window" dark={T.dark} />
      <span className={`kelvin-type-caption whitespace-nowrap rounded-full px-2 py-1 tabular-nums ${T.chip}`}>4 lb each</span>
      <MissionEquipment kind="split" dark={T.dark} />
    </div>
  );
}

export default function FirstLesson(props) {
  return <LessonCardStack step={props.beat} animate={false}><FirstLessonStep {...props} /></LessonCardStack>;
}

function FirstLessonStep({ T, sfx, lens, beat, selected, onSelect, picked, onAnswer, firstPass, transfer }) {
  const headingId = useId();
  const promptId = useId();
  const exam = lens === 'exam';
  const correct = picked === transfer.answer;
  const panel = `kelvin-feature-card kelvin-first-mission-panel kelvin-study-flow ${T.canvasCard}`;
  function choose(index) {
    if (selected !== null) return;
    onSelect(index);
    sfx?.tap?.();
  }

  if (beat === 1) return (
    <section aria-labelledby={headingId} className={panel}>
      <StudyBlockHeading T={T} identity="cycle" id={headingId} title="Follow the copper lines" compact>
        <p className={`kelvin-type-body ${T.sub}`}>Two boxes. One cooling loop. Where did they get connected?</p>
      </StudyBlockHeading>
      <button type="button" aria-label="Reveal where the pipes were connected" aria-pressed={selected !== null} onClick={() => choose(0)}
        className={`kelvin-first-mission-trace kelvin-choice-press w-full min-w-0 rounded-[24px] p-3 focus-visible:outline-2`}>
        <MissionEquipment kind="split" revealed={selected !== null} dark={T.dark} />
        <span className="kelvin-type-label inline-flex items-center gap-1.5"><ScanLine size={16} aria-hidden="true" />
          {selected === null ? 'Tap to trace the pipes' : exam ? 'Field-connected tubing' : 'Pipes joined on site'}</span>
      </button>
      {selected !== null && <p role="status" className={`kelvin-type-callout rounded-2xl p-3 ${T.C.blue.soft}`}>
        {exam ? 'The field-connected mini-split is not a Type I small appliance. A small appliance must be factory assembled, charged, and hermetically sealed, with a charge of 5 lb or less.'
          : 'The mini-split’s pipes were joined on site. The window AC arrived filled and sealed. Four pounds meets the weight limit, but it’s how the loop was put together that decides this one.'}
      </p>}
    </section>
  );

  if (beat === 2) return (
    <section aria-labelledby={headingId} className={panel}>
      <StudyBlockHeading T={T} identity="equipment" id={headingId} title="A different machine" compact>
        <p id={promptId} className={`kelvin-type-body ${T.sub}`}>{transfer.stem[exam ? 1 : 0]}</p>
      </StudyBlockHeading>
      <div className="grid gap-2" role="group" aria-labelledby={promptId}>
        {transfer.options.map(([learn, examText], index) => (
          <AnswerChoice T={T} outcome={answerOutcome(picked === index, correct, true)} key={learn} disabled={picked !== null} aria-pressed={picked === index}
            onClick={() => onAnswer(index, index === transfer.answer)}
            className={`kelvin-type-callout min-h-11 rounded-2xl p-3 text-left`}>
            {exam ? examText : learn}
          </AnswerChoice>
        ))}
      </div>
      {picked !== null && <div role="status" className={`kelvin-type-callout kelvin-mission-reveal rounded-2xl p-3 ${answerFeedbackSurface(T, correct)} ${correct ? 'flex items-start gap-2' : ''}`}>
        {correct && <SuccessMark />}
        <div className="min-w-0"><strong>{correct ? firstPass ? 'You spotted it on a new machine. ' : 'That’s the right rule. ' : 'Take another look at the rule. '}</strong>
        {transfer.why[exam ? 1 : 0]}</div>
      </div>}
      {picked !== null && <StudyDisclosure T={T} label="Can I work while I’m training?" side="center">
        <p className="kelvin-type-callout pb-3">Qualifying registered apprentices may do covered work without their own card while closely and continually supervised by a technician certified for that equipment. Enrollment in a training course alone does not establish that exception.</p>
      </StudyDisclosure>}
    </section>
  );

  return (
    <section aria-labelledby={headingId} className={panel}>
      <StudyBlockHeading T={T} identity="equipment" id={headingId} title={FIRST_MISSION.title} compact>
        <p className={`kelvin-type-callout ${T.sub}`}>{exam
          ? 'A Type I small appliance comes factory assembled, charged, and hermetically sealed, with 5 lb or less of refrigerant.'
          : 'A small appliance comes filled and sealed from the factory. It can hold up to five pounds of refrigerant.'}</p>
      </StudyBlockHeading>
      <p id={promptId} className={`kelvin-type-body ${T.sub}`}>{exam ? 'Tap the machine that meets the Type I definition.' : 'Tap the machine that came filled and sealed from the factory.'}</p>
      <div className="kelvin-first-mission-machines grid grid-cols-2 gap-2" role="group" aria-labelledby={promptId}>
        {machines.map(([kind, plain, technical], index) => (
          <button key={kind} type="button" onClick={() => choose(index)} aria-pressed={selected === index} aria-disabled={selected !== null}
            className={`min-w-0 min-h-11 rounded-2xl p-2 flex flex-col items-center gap-1 focus-visible:outline-2 ${selected === index ? T.C.violet.soft : T.well}`}>
            <MissionEquipment kind={kind} revealed={selected !== null} dark={T.dark} />
            <span className="kelvin-type-label text-center">{exam ? technical : plain}</span>
            <span className="kelvin-type-caption tabular-nums">4 lb</span>
          </button>
        ))}
      </div>
      {selected !== null && <p role="status" className={`kelvin-type-callout kelvin-mission-reveal flex items-center gap-2 ${T.sub}`}>
        <ArrowRight size={16} aria-hidden="true" className="shrink-0" />
        {selected === 0 ? 'You picked the window AC. Now look at what the other one needed.' : 'The mini-split has the same weight. Look at what had to be joined on site.'}
      </p>}
    </section>
  );
}
