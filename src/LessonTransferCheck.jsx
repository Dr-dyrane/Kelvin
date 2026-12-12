import { useId, useState } from 'react';
import { Check, X } from 'lucide-react';

// Local, unscored retrieval after a worked example; no mastery or exam writes.
export default function LessonTransferCheck({ T, prompt, options, explanation }) {
  const [choice, setChoice] = useState(null);
  const questionId = useId();
  return <>
    <p id={questionId} className="kelvin-type-label">{prompt}</p>
    <div className="grid gap-2" role="group" aria-labelledby={questionId}>
      {options.map(([value,label]) =>
        <button key={label} type="button" aria-pressed={choice === value}
          className={`kelvin-choice-press min-h-11 w-full rounded-2xl px-3 py-2 text-start kelvin-type-label ${choice === value ? T.well : T.sheetCard}`}
          onClick={() => setChoice(value)}>{label}</button>)}
    </div>
    {choice !== null && <p role="status" className={`flex items-start gap-2 rounded-2xl p-3 kelvin-type-callout ${T.well}`}>
      {choice ? <Check size={16} className="shrink-0" aria-hidden="true"/> : <X size={16} className="shrink-0" aria-hidden="true"/>}
      <span>{choice ? 'Right. ' : 'Not quite. '}{explanation}</span>
    </p>}
  </>;
}
