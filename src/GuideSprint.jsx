import { useEffect, useId, useRef, useState } from 'react';
import AnswerChoice, { answerFeedbackSurface, answerOutcome } from './AnswerChoice.jsx';
import { StudySection } from './learningUI.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { QuickReviewClue } from './QuickReview.jsx';
import { practiceFeedback } from './practiceFeedback.js';

export default function GuideSprint({ T, sfx, questions, onAction }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const heading = useRef(null);
  const moved = useRef(false);
  const id = useId();
  const item = questions[step];
  const done = !item;
  const picked = answers[step];
  const answered = picked !== undefined;
  const correct = picked === item?.answer;
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'nearest' });
  }, [step]);
  const button = 'kelvin-choice-press kelvin-type-caption min-h-11 rounded-full px-3';
  return <StudySection T={T} compact aria-labelledby={id}>
    {!done && <p className={`kelvin-type-caption tabular-nums ${T.sub}`}>Question {step + 1} of {questions.length}</p>}
    <h3 id={id} tabIndex={-1} ref={heading} className="kelvin-type-label focus:outline-none">
      {done ? 'Sprint complete' : item.prompt}
    </h3>
    {done ? <p className={`kelvin-type-body ${T.sub}`}>
      {answers.filter((answer, i) => answer === questions[i].answer).length} of {questions.length} right. This was unscored practice; your saved progress hasn’t changed.
    </p> : <>
      <div role="group" aria-labelledby={id} className="grid gap-2">
        {item.options.map((label, index) => <AnswerChoice key={label} T={T} surface={T.well}
          aria-disabled={answered || undefined} aria-pressed={answered ? picked === index : undefined}
          className="kelvin-choice-press min-h-11 w-full rounded-2xl px-3 py-2 text-start kelvin-type-label"
          outcome={answerOutcome(answered, item.answer === index, picked === index)}
          onClick={() => {
            if (answered) return;
            practiceFeedback(sfx, index === item.answer ? 'correct' : 'retry');
            setAnswers(values => values.length !== step ? values : [...values, index]);
          }}>{label}</AnswerChoice>)}
      </div>
      {answered && <>
        <p role="status" className={`rounded-2xl p-3 kelvin-type-callout ${answerFeedbackSurface(T, correct)}`}>
          {correct ? 'Right. ' : 'Not quite. '}<strong>Clue:</strong> {item.clue} {item.why}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={`${button} ${T.primary}`} onClick={() => { moved.current = true; setStep(step + 1); }}>
            {step === questions.length - 1 ? 'Finish sprint' : 'Next question'}
          </button>
          <button type="button" className={`${button} ${T.well}`} onClick={() => onAction({ id: 'lesson', value: 'ch' + item.chapter })}>Open Core lesson {item.chapter}</button>
        </div>
        {item.art && <StudyDisclosure key={item.id} T={T} label="See the clue with a picture">
          <QuickReviewClue T={T} id={'core-case-' + item.id} item={item} heading={item.title} />
        </StudyDisclosure>}
      </>}
    </>}
  </StudySection>;
}
