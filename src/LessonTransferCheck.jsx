import AnswerChoice, { answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import { useId, useRef, useState } from 'react';

// Local, unscored retrieval after a worked example; no mastery or exam writes. A specific lesson can opt into a delayed review on a miss.
export default function LessonTransferCheck({ T, prompt, options, explanation, onMiss }) {
  const [choice, setChoice] = useState(null);
  const questionId = useId();
  const queued = useRef(false);

  function choose(value) {
    setChoice(value);
    if (!value && onMiss && !queued.current) {
      queued.current = true;
      onMiss();
    }
  }
  return <>
    <p id={questionId} className="kelvin-type-label">{prompt}</p>
    <div className="grid gap-2" role="group" aria-labelledby={questionId}>
      {options.map(([value,label]) =>
        <AnswerChoice T={T} surface={T.sheetCard} outcome={answerOutcome(choice === value, value, true)} key={label} aria-pressed={choice === value}
          className={`kelvin-choice-press min-h-11 w-full rounded-2xl px-3 py-2 text-start kelvin-type-label`}
          onClick={() => choose(value)}>{label}</AnswerChoice>)}
    </div>
    {choice !== null && <p role="status" className={`flex items-start gap-2 rounded-2xl p-3 kelvin-type-callout ${answerFeedbackSurface(T, choice)}`}>
      <span>{choice ? 'Right. ' : 'Not quite. '}{explanation}</span>
    </p>}
  </>;
}
