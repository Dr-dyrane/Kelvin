import { ChevronRight, RotateCcw } from 'lucide-react';
import { MissionPreview } from './FirstLesson.jsx';
import { FIRST_MISSION } from './firstMission.js';

export default function PathMissionCard({ T, focus, label, resumed, step, done, total, pct, remembered, chapter, result, onOpen, onRecall, onRetry }) {
  const first = focus === 'start' || focus === 'resume';
  const recall = focus === 'recall';
  const completedFirst = !recall && result?.id === FIRST_MISSION.id;
  return (
    <section className={`rounded-[32px] p-5 space-y-3 ${T.canvasCard}`} aria-label="Next up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`kelvin-type-small rounded-full px-3 py-1 ${recall ? T.C.violet.soft : T.C.blue.soft}`}>
          {recall ? 'Quick memory check' : resumed ? 'Pick up here' : first ? 'First mission · About 90 sec' : 'Next lesson'}
        </span>
        {done > 0 && <span className="kelvin-type-caption tabular-nums">{done}/{total} finished</span>}
      </div>
      {completedFirst && <p role="status" className={`kelvin-type-callout kelvin-mission-earned rounded-2xl px-3 py-2 ${result.applied ? T.C.emerald.soft : T.well}`}>
        {result.applied ? 'You spotted the clue on a new machine.' : result.needsPractice ? 'Good practice. Weight alone doesn’t settle it.' : 'Mission finished.'}
      </p>}
      <h1 className="kelvin-type-display">
        {recall ? 'Does the rule still stick?' : first ? FIRST_MISSION.title : label}
      </h1>
      {focus === 'start' && <MissionPreview T={T} />}
      <p className={`kelvin-type-caption ${T.sub}`}>
        {recall ? 'One fresh example. See what you remember without looking it up.'
          : focus === 'resume' ? FIRST_MISSION.beats[step] ?? FIRST_MISSION.beats[0]
          : resumed ? `Chapter ${chapter.num} · Step ${step + 1}`
          : first ? 'Make a call, then see what the pipes give away.'
          : `Chapter ${chapter.num} · ${chapter.page}`}
      </p>
      <button type="button" onClick={recall ? onRecall : onOpen}
        className={`kelvin-type-label min-h-11 w-full rounded-full px-4 py-2 flex items-center justify-center gap-2 ${T.primary}`}>
        {recall ? 'Try one question' : focus === 'resume' ? 'Continue mission' : focus === 'start' ? 'Start mission' : resumed ? 'Continue lesson' : `Start Chapter ${chapter.num}`}
        <ChevronRight size={16} className="shrink-0" aria-hidden="true" />
      </button>
      {recall && <button type="button" onClick={onOpen}
        className={`kelvin-type-label min-h-11 rounded-full px-3 ${T.chip}`}>Keep going instead</button>}
      {completedFirst && result.needsPractice && <button type="button" onClick={onRetry}
        className={`kelvin-type-label min-h-11 rounded-full px-3 flex items-center gap-2 ${T.chip}`}>
        <RotateCcw size={15} aria-hidden="true" /> Try the mission again
      </button>}
      {done > 0 && <p className={`kelvin-type-caption tabular-nums ${T.muted}`}>{pct}% finished · {remembered} remembered later</p>}
    </section>
  );
}
