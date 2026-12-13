import { answerFeedbackSurface } from './AnswerChoice.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityNote, IdentityRow } from './StudyIdentity.jsx';
import { practiceFeedback } from './practiceFeedback.js';
import { shuffleDet } from './examBank.js';
import { recallCasesFor, recallSection, recallTitle } from './recallCases.js';
import RefrigerationVisual from './RefrigerationVisual.jsx';
import { PhasePane } from './learningUI.jsx';
import { useIso } from './appHooks.js';
import RecallTeaching from './RecallTeaching.jsx';
import { recallTeachingFor } from './recallTeaching.js';

export function MemoryQuestion({ T, item, onDone, doneLabel, onAnswer, onStudy, studyRef, sfx }) {
  const question = recallCasesFor(item.id)[item.variant];
  const concept = recallTitle(item.id);
  const [picked, setPicked] = useState(null);
  const heading = useRef(null);
  const answered = picked !== null;
  const correct = picked === question.right;
  const choices = useMemo(() => question.lookup ? [] : shuffleDet([question.right, question.wrong], item.id + ':' + item.variant), [question, item.id, item.variant]);

  useEffect(() => {
    if (!answered) return;
    const title = heading.current;
    title?.closest('[data-kelvin-sheet-scroll]')?.scrollTo(0, 0);
    title?.focus({ preventScroll:true });
  }, [answered]);

  function choose(choice) {
    if (answered) return;
    const right = choice === question.right;
    if (!onAnswer(item, right)) return;
    practiceFeedback(sfx, right ? 'correct' : 'retry');
    setPicked(choice);
  }

  return <PhasePane phase={answered ? 'result' : 'question'} fadeOnly>
    <section className="kelvin-study-choice-panel min-w-0 space-y-3">
      {answered ? <>
        <h3 ref={heading} tabIndex={-1} className="kelvin-type-title">{correct ? 'Remembered' : 'Worth another look'}</h3>
        <IdentityNote T={T} identity={correct ? 'lessonRemembered' : 'lessonReview'}>{concept}</IdentityNote>
        <p role="status" className={`kelvin-type-caption rounded-2xl p-3 ${answerFeedbackSurface(T, correct)}`}>{question.why}</p>
        {!correct && onStudy && <button ref={studyRef} type="button"
          className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-4 ${T.primary}`}
          onClick={onStudy}>Review this topic</button>}
        <button type="button" className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-4 ${!correct && onStudy ? T.chip : T.primary}`} onClick={onDone}>{doneLabel}</button>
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
  </PhasePane>;
}

export default function NextDayRecallSheet({ T, initialItem, items, opener, onClose, onAnswer, sfx, lens }) {
  const [active, setActive] = useState(initialItem);
  const [reviewing, setReviewing] = useState(false);
  const title = useRef(null);
  const studyButton = useRef(null);
  const returnToResult = useRef(false);
  const lesson = active ? recallTeachingFor(active.id) : null;
  const canGoBack = !initialItem && active;
  const remaining = active && items.some(item => item.id !== active.id);
  const phase = active ? active.id + ':' + active.variant : 'list';
  useIso(() => {
    const heading = title.current;
    heading?.closest('dialog')?.querySelector('[data-kelvin-sheet-scroll].kelvin-choice-sheet-body')?.scrollTo(0, 0);
    const element = returnToResult.current ? studyButton.current ?? heading : heading;
    returnToResult.current = false;
    element?.focus({ preventScroll:true });
  }, [phase, reviewing]);

  function back() {
    if (items.length === 0) onClose();
    else setActive(null);
  }

  function backToResult() {
    sfx.tap();
    returnToResult.current = true;
    setReviewing(false);
  }
  const goBack = reviewing ? backToResult : canGoBack ? back : undefined;
  return <ChoiceSheet T={T} side="bottom" label={reviewing ? 'Review topic' : active ? 'Memory check' : 'Memory checks'}
    subtitle={active ? recallSection(active.id) : undefined} titleRef={title} icon={RotateCcw}
    onClose={onClose} onBack={goBack} onEscape={goBack}
    backLabel={reviewing ? "Back to memory check result" : "Back to memory checks"} returnFocusRef={opener} className="kelvin-content-sheet">
    <PhasePane phase={reviewing ? 'review:' + phase : phase} fadeOnly>
      {active ? <>
        <div hidden={reviewing}>
          <MemoryQuestion key={phase} T={T} item={active} onAnswer={onAnswer} sfx={sfx} studyRef={studyButton}
            onStudy={lesson ? () => { sfx.tap(); setReviewing(true); } : undefined}
            onDone={!initialItem && remaining ? back : onClose} doneLabel={!initialItem && remaining ? 'More checks' : 'Done'} />
        </div>
        {reviewing && lesson && <RecallTeaching T={T} id={active.id} lesson={lesson} lens={lens} sfx={sfx} onBack={backToResult} />}
      </> :
      <section className="min-w-0 space-y-2" aria-label="Ready today">
        <p className={`kelvin-type-caption ${T.sub}`}>Try a fresh example from something you studied earlier.</p>
        <ul className="kelvin-identity-group kelvin-sheet-directory">
          {items.map(item => <li key={item.id}>
            <IdentityRow T={T} compact identity="lessonReview" title={recallTitle(item.id)} value={recallSection(item.id)}
              label={`${recallTitle(item.id)} · ${recallSection(item.id)}`} onClick={() => { sfx.tap(); setActive(item); }} />
          </li>)}
        </ul>
      </section>}
    </PhasePane>
  </ChoiceSheet>;
}
