import { formatStudyReference } from './studyCopy.js';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { MissionPreview } from './FirstLesson.jsx';
import { FIRST_MISSION } from './firstMission.js';
import { getCourseMission, usesCourseMission } from './courseMissions.js';
import { CourseMissionArt } from './StudyIllustration.jsx';

export default function PathMissionCard({ T, focus, label, resumed, step, done, total, actionRef, chapter, result, onOpen, onRecall, onSkipRecall, onRetry, recallChapter, draft }) {
  const first = focus === 'start' || focus === 'resume';
  const recall = focus === 'recall';
  const complete = focus === 'complete';
  const course = !complete && usesCourseMission(chapter.id, draft) ? getCourseMission(chapter.id) : null;
  const completedFirst = !recall && result?.id === FIRST_MISSION.id;
  const completedCourse = !recall && result?.courseMission;
  const transferRecall = recallChapter?.id === FIRST_MISSION.id || Boolean(getCourseMission(recallChapter?.id));
  return (
    <section className={`rounded-[32px] p-5 space-y-3 ${T.canvasCard}`} aria-label="Next up">
      {!resumed && <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`kelvin-type-small rounded-full px-3 py-1 ${recall ? T.C.violet.soft : T.C.blue.soft}`}>
          {recall ? 'Quick memory check' : first ? 'First mission · About 90 sec' : complete ? 'Core practice' : course ? 'Next mission' : 'Next lesson'}
        </span>
        {done > 0 && <span className="kelvin-type-caption tabular-nums">{done}/{total} finished</span>}
      </div>}
      {completedFirst && <p role="status" className={`kelvin-type-callout kelvin-mission-earned rounded-2xl px-3 py-2 ${result.applied ? T.C.emerald.soft : T.well}`}>
        {result.applied ? 'You spotted the clue on a new machine.' : result.needsPractice ? 'Good practice. Weight alone doesn’t settle it.' : 'Mission finished.'}
      </p>}
      {completedCourse && <p role="status" className={`kelvin-type-callout kelvin-mission-earned rounded-2xl px-3 py-2 ${result.applied ? T.C.emerald.soft : T.well}`}>
        {result.applied ? 'You solved a new case.' : result.needsPractice ? 'Good practice. Try the rule again later.' : 'Mission finished.'}
      </p>}
      <h1 className="kelvin-type-display">
        {recall ? 'Does the rule still stick?' : complete ? 'Core lessons finished' : first ? FIRST_MISSION.title : label}
      </h1>
      {focus === 'start' && <MissionPreview T={T} />}
      {!recall && !resumed && course && <CourseMissionArt chapterId={chapter.id} compact />}
      <div className="kelvin-path-mission-detail">
        <p className={`kelvin-type-caption ${T.sub}`}>
          {recall ? transferRecall ? 'One fresh example. See what you remember without looking it up.' : 'Check one topic without looking it up.'
            : complete ? 'Ready to put the pieces together? Try one closed-book Core practice test.'
            : focus === 'resume' ? FIRST_MISSION.beats[step] ?? FIRST_MISSION.beats[0]
            : resumed ? `Chapter ${chapter.num} · Step ${step + 1}`
            : course ? course.hook
            : first ? 'Make a call, then see what the pipes give away.'
            : `Chapter ${chapter.num} · ${formatStudyReference(chapter.page)}`}
        </p>
        {resumed && done > 0 && <span className={`kelvin-type-caption tabular-nums ${T.sub}`}>{done}/{total} finished</span>}
      </div>
      <button ref={actionRef} type="button" onClick={recall ? onRecall : onOpen}
        className={`kelvin-type-label min-h-11 w-full rounded-full px-4 py-2 flex items-center justify-center gap-2 ${T.primary}`}>
        {recall ? 'Try one question' : complete ? 'Take the Core practice test' : focus === 'resume' ? 'Continue mission' : focus === 'start' ? 'Start mission' : resumed ? (course ? 'Continue mission' : 'Continue lesson') : course ? 'Start mission' : `Start Chapter ${chapter.num}`}
        <ChevronRight size={16} className="shrink-0" aria-hidden="true" />
      </button>
      {recall && <button type="button" onClick={onSkipRecall}
        className={`kelvin-type-label min-h-11 rounded-full px-3 ${T.chip}`}>{done === total ? 'Practice test instead' : 'Keep going instead'}</button>}
      {completedFirst && result.needsPractice && <button type="button" onClick={onRetry}
        className={`kelvin-type-label min-h-11 rounded-full px-3 flex items-center gap-2 ${T.chip}`}>
        <RotateCcw size={15} aria-hidden="true" /> Try the mission again
      </button>}
    </section>
  );
}
