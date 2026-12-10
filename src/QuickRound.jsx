import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Circle, Info, Target, Zap } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import StudyIllustration from './StudyIllustration.jsx';
import { ROUND_ILLUSTRATION } from './illustrationCatalog.js';
import { db } from './appHooks.js';
import { shuffleDet } from './examBank.js';
import { renderStem } from './questionText.jsx';
import { quickReviewFor } from './quickReview.js';
import QuickReview, { quickRoundButton as shortButton } from './QuickReview.jsx';
import { QUICK_LOOKUP, QUICK_ROUND_KEY, ROUND_SIZE, advanceRound, answerRound, restoreRoundState, startQuickRound } from './quickRound.js';

function freshSeed() {
  return String(Date.now()) + '-' + Math.random().toString(36).slice(2);
}

export default function QuickRound({ T, missedIds, onResult, onClose, returnFocusRef, afterFirstLesson, onComplete, sfx }) {
  const [state, setState] = useState(() => {
    const saved = restoreRoundState(db.get(QUICK_ROUND_KEY, null));
    return saved.attempt && saved.attempt.step < ROUND_SIZE ? saved : startQuickRound(saved, missedIds, freshSeed(), { afterFirstLesson });
  });
  const heading = useRef(null);
  const panel = useRef(null);
  const focusReview = useRef(null);
  const [review, setReview] = useState(null);
  const [practiced, setPracticed] = useState({});
  const { attempt } = state;
  const summary = attempt.step >= ROUND_SIZE;
  const q = QUICK_LOOKUP.get(attempt.ids[attempt.step]);
  const pick = attempt.selected[attempt.step];
  const answered = pick !== undefined;
  const right = pick === q?.opts[0];
  const score = attempt.selected.reduce((sum, value, i) => sum + Number(value === QUICK_LOOKUP.get(attempt.ids[i]).opts[0]), 0);
  const reviewIds = summary ? attempt.ids.filter((id, i) => attempt.selected[i] !== QUICK_LOOKUP.get(id).opts[0]) : [];
  const activeReview = review && quickReviewFor(review.id);
  const phase = activeReview ? 'review-' + review.id + '-' + review.step
    : summary ? 'result' : q.id + (answered ? '-feedback' : '-question');
  useEffect(() => {
    db.set(QUICK_ROUND_KEY, state);
  }, [state]);

  // Focus the new prompt on an intentional advance, not while a user lands in
  // the sheet or taps a choice ahead of the feedback announcement.
  const initialPhase = useRef(phase);
  useEffect(() => {
    if (initialPhase.current === phase) return;
    const restore = focusReview.current;
    focusReview.current = null;
    const row = restore && panel.current?.querySelector(`[data-review-id="${restore}"]`);
    if (row) { row.focus(); return; }
    panel.current?.closest('.kelvin-choice-sheet-body')?.scrollTo({ top: 0, behavior: 'instant' });
    const target = activeReview ? panel.current?.closest('dialog')?.querySelector('header h2') : heading.current;
    target?.focus({ preventScroll: true });
  }, [phase]);

  function update(next) {
    db.set(QUICK_ROUND_KEY, next);
    setState(next);
  }
  function choose(answer) {
    const next = answerRound(state, answer);
    if (next === state) return;
    const correct = answer === q.opts[0];
    correct ? sfx.ok() : sfx.err();
    update(next);
    onResult(q.id, correct);
  }

  function backFromReview() {
    sfx.tap();
    if (review.step === 'retry') setReview({ ...review, step: 'clue' });
    else { focusReview.current = review.id; setReview(null); }
  }

  return <ChoiceSheet T={T} label={activeReview ? review.step === 'retry' ? 'Try a new example' : activeReview.title : 'Quick round'}
    icon={Zap} side="bottom" onClose={onClose} returnFocusRef={returnFocusRef}
    onBack={activeReview ? backFromReview : undefined} backLabel={review?.step === 'retry' ? 'Back to clue' : 'Back to results'}>
    <section ref={panel} key={phase} className="kelvin-study-choice-panel min-w-0 space-y-2.5">
      {!activeReview && <div className="flex items-center justify-between gap-2">
        <p className={`kelvin-type-caption tabular-nums ${T.sub}`}>
          {summary ? 'Round complete' : `Question ${attempt.step + 1} of ${ROUND_SIZE}`}
        </p>
        <div aria-hidden="true" className="flex items-center gap-1.5">
          {attempt.ids.map((id, i) => {
            const result = attempt.selected[i];
            const Glyph = result === undefined ? (i === attempt.step ? Target : Circle)
              : result === QUICK_LOOKUP.get(id).opts[0] ? Check : Info;
            return <span key={id} className={`grid size-6 place-items-center rounded-full ${result === undefined
              ? (i === attempt.step ? T.C.violet.soft : T.well) : result === QUICK_LOOKUP.get(id).opts[0] ? T.C.emerald.soft : T.C.amber.soft}`}>
              <Glyph size={14} />
            </span>;
          })}
        </div>
      </div>}
      {activeReview ? <QuickReview T={T} id={review.id} item={activeReview} step={review.step} picked={review.picked}
        onNext={() => { sfx.tap(); setReview({ ...review, step: 'retry' }); }}
        onAnswer={index => {
          if (review.picked !== null) return;
          index === activeReview.answer ? sfx.ok() : sfx.err();
          setReview(previous => previous.picked === null ? { ...previous, picked: index } : previous);
          setPracticed(previous => ({ ...previous, [review.id]: true }));
        }}
      /> : summary ? <>
        <h3 ref={heading} tabIndex={-1} className="kelvin-type-title">{score} of {ROUND_SIZE} right</h3>
        <p className={`kelvin-type-callout ${T.sub}`}>{score === ROUND_SIZE
          ? 'Nice work. The next round mixes in different cases.'
          : 'Pick one to see the clue and try a different example.'}</p>
        {reviewIds.length > 0 && <div className={`space-y-1 rounded-[20px] p-3 ${T.sheetCard}`}>
          <p className="kelvin-type-label">What to review</p>
          <ul role="list" className="kelvin-identity-group kelvin-sheet-directory">
            {reviewIds.map(id => <li key={id}>
              <IdentityRow T={T} reviewId={id} identity={practiced[id] ? 'lessonRemembered' : 'lessonReview'}
                title={quickReviewFor(id).title} detail={practiced[id] ? 'Practiced' : undefined} compact
                onClick={() => { sfx.tap(); setReview({ id, step: 'clue', picked: null }); }} />
            </li>)}
          </ul>
        </div>}
        <button type="button" onClick={onClose} className={`${shortButton} w-full ${T.primary}`}>Done</button>
        <button type="button" onClick={() => { sfx.tap(); setPracticed({}); update(startQuickRound(state, missedIds, freshSeed())); }}
          className={`${shortButton} w-full ${T.chip}`}>Try another round</button>
      </> : answered ? <>
        <h3 ref={heading} tabIndex={-1} className="kelvin-type-title">{right ? 'That’s right' : 'Here’s the clue'}</h3>
        {ROUND_ILLUSTRATION[q.id] && <StudyIllustration id={ROUND_ILLUSTRATION[q.id]} />}
        <div className={`space-y-1 rounded-[20px] p-3 ${right ? T.C.emerald.soft : T.C.amber.soft}`}>
          <p className="kelvin-type-label">{q.shortOpts[0]}</p>
          <p className="kelvin-type-caption">{q.trap}</p>
        </div>
        <button type="button" onClick={() => { sfx.tap(); const next = advanceRound(state); if (next !== state && next.attempt.step === ROUND_SIZE) onComplete?.(attempt.seed, score); update(next); }}
          className={`${shortButton} w-full ${T.primary}`}>
          {attempt.step + 1 === ROUND_SIZE ? 'Finish round' : 'Next question'} <ArrowRight size={16} aria-hidden="true" />
        </button>
        {q.source && <a className={`min-h-11 inline-flex items-center underline kelvin-type-caption ${T.sub}`}
          aria-label={q.source.label} href={q.source.url} target="_blank" rel="noreferrer">Read more ↗</a>}
      </> : <>
        <h3 ref={heading} tabIndex={-1} className="kelvin-type-question">{renderStem(q.shortStem, true)}</h3>
        <div role="group" aria-label="Answer choices" className="space-y-1.5">
          {shuffleDet(q.opts, attempt.seed + ':' + q.id).map(({ item }) => <button key={item} type="button"
            onClick={() => choose(item)} className={`kelvin-choice-press kelvin-type-callout min-h-11 w-full rounded-2xl px-3 py-2 text-left ${T.sheetCard}`}>{q.shortOpts[q.opts.indexOf(item)]}</button>)}
        </div>
      </>}
    </section>
  </ChoiceSheet>;
}
