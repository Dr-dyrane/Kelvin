import AnswerChoice, { answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import { useId, useState } from 'react';

// Local, unscored retrieval after a worked example; no mastery or exam writes.
export default function LessonTransferCheck({ T, prompt, options, explanation }) {
  const [choice, setChoice] = useState(null);
  const questionId = useId();
  return <>
    <p id={questionId} className="kelvin-type-label">{prompt}</p>
    <div className="grid gap-2" role="group" aria-labelledby={questionId}>
      {options.map(([value,label]) =>
        <AnswerChoice T={T} surface={T.sheetCard} outcome={answerOutcome(choice === value, value, true)} key={label} aria-pressed={choice === value}
          className={`kelvin-choice-press min-h-11 w-full rounded-2xl px-3 py-2 text-start kelvin-type-label`}
          onClick={() => setChoice(value)}>{label}</AnswerChoice>)}
    </div>
    {choice !== null && <p role="status" className={`flex items-start gap-2 rounded-2xl p-3 kelvin-type-callout ${answerFeedbackSurface(T, choice)}`}>
      <span>{choice ? 'Right. ' : 'Not quite. '}{explanation}</span>
    </p>}
  </>;
}
