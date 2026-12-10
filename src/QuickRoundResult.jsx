import { ArrowRight, Check } from 'lucide-react';
import { IdentityOrb } from './StudyIdentity.jsx';
import { practiceGoalLabel } from './dailyPractice.js';
import { quickRoundButton } from './QuickReview.jsx';

export default function QuickRoundResult({ T, score, total, next, remaining, badge, week, daily,
  didReview, headingRef, onReview, onClose, onAnother }) {
  const allRight = score === total;
  const done = daily ? 'Done for today' : 'Done';
  return <>
    <div className="flex min-w-0 items-center gap-3">
      <IdentityOrb T={T} identity={allRight ? 'lessonRemembered' : 'round'}
        className={didReview ? '' : 'kelvin-mission-earned'} />
      <div className={`min-w-0 ${didReview ? '' : 'kelvin-mission-earned'}`}>
        <h3 ref={headingRef} tabIndex={-1} className="kelvin-type-display tabular-nums">{score} of {total} right</h3>
        {daily && week && <p className={`kelvin-type-caption ${T.sub}`}>{practiceGoalLabel(week)}</p>}
      </div>
    </div>
    {badge && <p className={`flex min-h-11 items-center gap-2 rounded-2xl px-3 kelvin-type-caption ${T.C.emerald.soft}`}>
      <Check size={16} className="shrink-0" aria-hidden="true" /> Badge earned: Corrected a miss
    </p>}
    {next ? <>
      <p className={`kelvin-type-caption ${T.sub}`}>{remaining === 1 ? 'One topic to revisit' : `${remaining} topics to revisit`} · {next.title}</p>
      <button type="button" onClick={onReview} className={`${quickRoundButton} w-full ${T.primary}`}>
        Try a fresh example <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
      </button>
      <button type="button" onClick={onClose} className={`${quickRoundButton} w-full ${T.chip}`}>{done}</button>
    </> : <>
      {!allRight && <p className={`kelvin-type-caption ${T.sub}`}>You’ve tried a fresh example for each miss.</p>}
      <button type="button" onClick={onClose} className={`${quickRoundButton} w-full ${T.primary}`}>{done}</button>
      {!daily && <button type="button" onClick={onAnother} className={`${quickRoundButton} w-full ${T.chip}`}>Try another round</button>}
    </>}
  </>;
}
