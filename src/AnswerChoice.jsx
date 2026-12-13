import { useId } from 'react';
import { Check, X } from 'lucide-react';

export function answerSurface(T, outcome, fallback = T.well) {
  return outcome === 'correct' ? T.sheetCard : outcome === 'incorrect' ? T.glass : fallback;
}

export function AnswerBadge({ T, outcome }) {
  if (!outcome) return null;
  const correct = outcome === 'correct';
  return <span className={`grid size-7 shrink-0 place-items-center rounded-full ${correct ? T.C.emerald.soft : T.C.red.soft}`} aria-hidden="true">
    {correct ? <Check size={15} /> : <X size={15} />}
  </span>;
}

export function answerOutcome(answered, correct, selected) {
  return !answered ? undefined : correct ? 'correct' : selected ? 'incorrect' : undefined;
}

export function answerFeedbackSurface(T, correct) {
  return correct ? 'kelvin-success-glass' : T.sheetCard;
}

// Only used for learning feedback, never to reveal correctness in an active exam.
export default function AnswerChoice({ T, outcome, surface, className = '', children, 'aria-describedby': description, ...buttonProps }) {
  const state = useId();
  return <button type="button" {...buttonProps} data-answer-outcome={outcome}
    aria-describedby={[description, outcome ? state : undefined].filter(Boolean).join(' ') || undefined}
    className={`min-w-0 ${outcome ? 'flex items-center justify-between gap-2' : ''} ${className} ${answerSurface(T, outcome, surface)}`}>
    {outcome ? <span className="min-w-0 wrap-anywhere">{children}</span> : children}
    {outcome && <span id={state} className="sr-only" aria-hidden="true">{outcome === 'correct' ? 'Correct answer' : 'Your answer, incorrect'}</span>}
    <AnswerBadge T={T} outcome={outcome} />
  </button>;
}
