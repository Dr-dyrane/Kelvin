import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityNote } from './StudyIdentity.jsx';
import { practiceFeedback } from './practiceFeedback.js';
import { shuffleDet } from './examBank.js';
import { recallCasesFor, recallTitle } from './recallCases.js';
import RefrigerationVisual from './RefrigerationVisual.jsx';

export default function NextDayRecallSheet({ T, item, opener, onClose, onAnswer, sfx, muted }) {
  const question = recallCasesFor(item.id)[item.variant];
  const concept = recallTitle(item.id);
  const [picked, setPicked] = useState(null);
  const heading = useRef(null);
  const answered = picked !== null;
  const correct = picked === question.right;
  const choices = useMemo(() => question.lookup ? [] : shuffleDet([question.right, question.wrong], item.id + ':' + item.variant), [question, item.id, item.variant]);

  useEffect(() => { if (answered) heading.current?.focus({ preventScroll:true }); }, [answered]);

  function choose(choice) {
    if (answered) return;
    const right = choice === question.right;
    if (!onAnswer(item, right)) return;
    practiceFeedback(sfx, right ? 'correct' : 'retry', muted);
    setPicked(choice);
  }

  return <ChoiceSheet T={T} side="bottom" label="Memory check" icon={RotateCcw} onClose={onClose} returnFocusRef={opener}>
    <section key={answered ? 'result' : 'question'} className="kelvin-study-choice-panel min-w-0 space-y-3">
      {answered ? <>
        <h3 ref={heading} tabIndex={-1} className="kelvin-type-title">{correct ? 'Remembered' : 'Worth another look'}</h3>
        <IdentityNote T={T} identity={correct ? 'lessonRemembered' : 'lessonReview'}>{concept}</IdentityNote>
        <p className={`kelvin-type-caption ${T.sub}`}>{question.why}</p>
        <button type="button" className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-4 ${T.primary}`} onClick={onClose}>Done</button>
      </> : <>
        <IdentityNote T={T} identity="lessonReview">One new example</IdentityNote>
        <h3 className="kelvin-type-question">{question.prompt}</h3>
        {question.lookup ? <RefrigerationVisual topic="chart" T={T} lens="simple" sfx={sfx}
          assessment={question.lookup} row={null} onRow={choose} /> : <div role="group" aria-label="Answer choices" className="space-y-1.5">
          {choices.map(({ item:choice }) => <button key={choice} type="button" onClick={() => choose(choice)}
            className={`kelvin-choice-press kelvin-type-callout min-h-11 w-full rounded-2xl px-3 py-2 text-left ${T.sheetCard}`}>{choice}</button>)}
        </div>}
      </>}
    </section>
  </ChoiceSheet>;
}
