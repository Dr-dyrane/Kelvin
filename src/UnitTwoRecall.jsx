import AnswerChoice, { answerOutcome } from './AnswerChoice.jsx';
import StudySuccess from './StudySuccess.jsx';
import { useStudyFeedback } from './useStudyFeedback.js';

import { WALKTHROUGH_CHECKS } from './unitTwoRecallData.js';

export default function UnitTwoRecall({ T, heading, index, picked, onPick, compare }) {
  const item = WALKTHROUGH_CHECKS[index];
  const correct = !compare && Boolean(item.choices) && picked === item.answer;
  const feedback = useStudyFeedback(picked !== null && !compare, index, picked);
  return <section className="kelvin-study-flow" aria-labelledby="walkthrough-recall-heading">
    <header className="kelvin-copy-group">
      <h3 ref={heading} tabIndex={-1} id="walkthrough-recall-heading" className="kelvin-type-headline focus:outline-none">
        {compare ? 'Compare with the examples' : item.stem}
      </h3>
      <p className={`kelvin-type-caption ${T.sub}`}>
        {compare ? 'Look for where pressure changes and which tool measures which value.'
          : item.prompt ?? 'Answer without the diagram, or think it through and reveal the explanation.'}
      </p>
    </header>
    {compare ? <ol className="space-y-2">
      {WALKTHROUGH_CHECKS.map(question => <li key={question.stem} className={`space-y-1 rounded-2xl p-3 ${T.well}`}>
        <p className="kelvin-type-label">{question.model ?? question.choices[question.answer]}</p>
        <p className={`kelvin-type-callout ${T.sub}`}>{question.clue}</p>
      </li>)}
    </ol> : <>
      {item.choices && <div role="group" aria-label="Answer choices" className="space-y-1.5">
        {item.choices.map((answer, i) => <AnswerChoice T={T} surface={T.sheetCard} outcome={answerOutcome(picked === i, correct, true)} key={answer} aria-pressed={picked === i}
          disabled={picked !== null} onClick={() => onPick(i)}
          className={`kelvin-choice-press w-full min-w-0 min-h-11 rounded-2xl px-3 py-2 text-start kelvin-type-callout`}>
          {answer}
        </AnswerChoice>)}
      </div>}
      {picked !== null && (correct
        ? <StudySuccess feedbackRef={feedback}><p className="kelvin-type-callout">{item.clue}</p></StudySuccess>
        : <div ref={feedback} role="status" className={`space-y-1 rounded-2xl p-3 ${T.well}`}>
          <p className="kelvin-type-label">{picked === -1 ? 'The explanation' : 'Here’s the clue'}</p>
          {item.model && <p className="kelvin-type-callout">{item.model}</p>}
          <p className="kelvin-type-callout">{item.clue}</p>
        </div>)}
    </>}
  </section>;
}
