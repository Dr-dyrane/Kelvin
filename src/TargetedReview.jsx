import { useEffect, useRef, useState } from 'react';
import QuickReview from './QuickReview.jsx';
import RecallTeaching from './RecallTeaching.jsx';
import { MemoryQuestion } from './NextDayRecallSheet.jsx';
import { PhasePane } from './learningUI.jsx';

function CoreTargetedReview({ T, target, onAnswer, onDone, sfx }) {
  const [phase, setPhase] = useState('clue');
  const [picked, setPicked] = useState(null);
  const heading = useRef(null);
  useEffect(() => {
    if (phase !== 'question') return;
    heading.current?.closest('[data-kelvin-sheet-scroll]')?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [phase]);
  function answer(value) {
    if (picked !== null) return;
    setPicked(value);
    const correct = value === target.item.answer;
    correct ? sfx.ok() : sfx.err();
    onAnswer(target.id, correct);
  }
  return <PhasePane phase={phase} fadeOnly>
    <div className="kelvin-study-flow min-w-0">
      <h3 ref={heading} tabIndex={-1} className="kelvin-type-reading-title">{target.item.title}</h3>
      <QuickReview T={T} id={target.exampleId ?? target.id} item={target.item} step={phase} picked={picked}
        onNext={() => { sfx.tap(); setPhase('question'); }}
        onClue={() => { sfx.tap(); setPhase('clue'); }}
        onAnswer={answer} onDone={onDone} doneLabel="Done" nextLabel="Try an example" />
    </div>
  </PhasePane>;
}

function TypeTargetedReview({ T, target, onMemoryAnswer, onDone, sfx, lens }) {
  const [check, setCheck] = useState(false);
  const stage = useRef(null);
  useEffect(() => {
    if (!check) return;
    stage.current?.closest('[data-kelvin-sheet-scroll]')?.scrollTo(0, 0);
    stage.current?.focus({ preventScroll: true });
  }, [check]);
  return <PhasePane phase={check ? 'check' : 'learn'} fadeOnly>
    {check ? <div ref={stage} tabIndex={-1} aria-label="Fresh example">
      <MemoryQuestion T={T} item={target} onAnswer={onMemoryAnswer}
        onDone={onDone} doneLabel="Done" sfx={sfx} />
    </div> : <RecallTeaching T={T} id={target.id} lesson={target.lesson} lens={lens} sfx={sfx}
      actionLabel="Try a fresh example" onBack={() => { sfx.tap(); setCheck(true); }} />}
  </PhasePane>;
}

export default function TargetedReview(props) {
  return props.target.kind === 'type' ? <TypeTargetedReview {...props} /> : <CoreTargetedReview {...props} />;
}
