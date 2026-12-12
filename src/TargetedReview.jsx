import { useEffect, useRef, useState } from 'react';
import QuickReview from './QuickReview.jsx';
import { PhasePane } from './learningUI.jsx';

export default function TargetedReview({ T, target, onAnswer, onDone, sfx }) {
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
      <QuickReview T={T} id={target.id} item={target.item} step={phase} picked={picked}
        onNext={() => { sfx.tap(); setPhase('question'); }}
        onClue={() => { sfx.tap(); setPhase('clue'); }}
        onAnswer={answer} onDone={onDone} doneLabel="Done" nextLabel="Try an example" />
    </div>
  </PhasePane>;
}
