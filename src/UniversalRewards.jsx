import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Award, Check, Sparkles, Target } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import TypeVisual from './TypeVisual.jsx';
import StudyIllustration from './StudyIllustration.jsx';
import { shuffleDet } from './examBank.js';
import { db } from './appHooks.js';
import { BADGES, BADGES_KEY } from './universalReview.js';

const button = 'kelvin-choice-press kelvin-type-label flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4';

export function UniversalReviewSheet({ review, T, sfx, seed, picked, onAnswer, onBack, onClose }) {
  const [phase, setPhase] = useState(picked ? 'feedback' : 'study');
  const [active, setActive] = useState(false);
  const focus = useRef(null);
  const initialPhase = useRef(phase);
  useEffect(() => {
    if (initialPhase.current === phase) return;
    focus.current?.closest('.kelvin-choice-sheet-body')?.scrollTo({ top: 0 });
    focus.current?.focus({ preventScroll: true });
  }, [phase]);
  const right = picked === review.opts[0];

  return <ChoiceSheet T={T} side="bottom" label={phase === 'check' ? 'Try one question' : 'Review ' + review.topic.toLowerCase()} icon={Target} onClose={onClose}
    onBack={phase === 'check' ? () => { sfx.tap(); setPhase('study'); } : onBack}
    backLabel={phase === 'check' ? 'Back to clue' : 'Back to results'}>
    <section key={phase} className="kelvin-study-choice-panel min-w-0 space-y-2.5">
      {phase === 'study' ? <>
        {review.domain && review.variant
          ? <TypeVisual domain={review.domain} variant={review.variant} active={active} />
          : review.chapter ? <StudyIllustration chapter={review.chapter} /> : null}
        <p className={`kelvin-type-callout ${T.sub}`}>{review.cue ?? 'Try a fresh example from the topic you missed.'}</p>
        {review.action && <button type="button" aria-pressed={active} onClick={() => { sfx.tap(); setActive(v => !v); }}
          className={`${button} ${T.chip}`}>{active ? 'Reset diagram' : review.action}</button>}
        <button type="button" onClick={() => { sfx.tap(); setPhase('check'); }} className={`${button} ${T.primary}`}>
          Try one question <ArrowRight size={16} aria-hidden="true" />
        </button>
      </> : phase === 'check' ? <>
        <h3 ref={focus} tabIndex={-1} className="kelvin-type-headline">{review.prompt}</h3>
        <div role="group" aria-label="Review answers" className="space-y-1.5">
          {shuffleDet(review.opts, 'review:' + seed).map(({ item }) => <button key={item} type="button"
            onClick={() => { item === review.opts[0] ? sfx.ok() : sfx.err(); onAnswer(item); setPhase('feedback'); }}
            className={`kelvin-choice-press kelvin-type-callout min-h-11 w-full rounded-2xl px-3 py-2 text-left ${T.sheetCard}`}>{item}</button>)}
        </div>
      </> : <>
        <h3 ref={focus} tabIndex={-1} className="kelvin-type-title">{right ? 'You got it this time' : 'Here’s the clue'}</h3>
        <div className={`space-y-1 rounded-[20px] p-3 ${right ? T.C.emerald.soft : T.C.amber.soft}`}>
          <p className="kelvin-type-label">{review.opts[0]}</p>
          <p className="kelvin-type-caption">{review.why}</p>
        </div>
        {right && <p className={`kelvin-type-caption flex items-center gap-2 ${T.sub}`}><Award size={16} aria-hidden="true" /> In your badges: Corrected a miss</p>}
        <a href={review.source} target="_blank" rel="noreferrer" className={`min-h-11 inline-flex items-center underline kelvin-type-caption ${T.sub}`}>Read more ↗</a>
      </>}
    </section>
  </ChoiceSheet>;
}

export function UniversalBadgesSheet({ badges, T, onBack, onClose }) {
  const collection = badges ?? db.get(BADGES_KEY, {});
  const earned = BADGES.filter(item => collection?.[item.id] === true);
  return <ChoiceSheet T={T} side="bottom" label="Practice badges" icon={Award} onClose={onClose} onBack={onBack} backLabel="Back to results">
    {earned.length ? <ul className="space-y-1.5">
      {earned.map(({ id, label, note }) => {
        const Icon = id === 'all-four' ? Sparkles : id === 'correction' ? Target : Check;
        return <li key={id} className={`flex min-w-0 items-center gap-2.5 rounded-[18px] px-3 py-2 ${T.sheetCard}`}>
          <span className={`grid size-8 shrink-0 place-items-center rounded-full ${id === 'all-four' ? T.C.violet.soft : T.C.emerald.soft}`}>
            <Icon size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="kelvin-type-label">{label}</p>
            <p className={`kelvin-type-caption ${T.sub}`}>{note}</p>
          </div>
        </li>;
      })}
    </ul> : <p className={`kelvin-type-callout ${T.sub}`}>Pass a practice section or answer a fresh question on a missed topic to earn a badge.</p>}
    <p className={`kelvin-type-caption ${T.sub}`}>Practice milestones, not certification.</p>
  </ChoiceSheet>;
}
