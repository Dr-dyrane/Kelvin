import { practiceGoalLabel } from './dailyPractice.js';
import { formatStudyReference } from './studyCopy.js';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { MissionPreview } from './FirstLesson.jsx';
import { FIRST_MISSION } from './firstMission.js';
import { getCourseMission, usesCourseMission } from './courseMissions.js';
import { CourseMissionArt } from './StudyIllustration.jsx';
import { BASICS_TITLE } from './refrigerationBasics.js';
import { StudyTool, StudyTools } from './learningUI.jsx';
import { IdentityNote, IdentityOrb } from './StudyIdentity.jsx';

function MissionFrame({ T, children, onGuide, onBasics, label = 'Next up' }) {
  return <section className={`kelvin-next-up ${T.canvasCard}`} aria-label={label}>
    {children}
    {(onBasics || onGuide) && <StudyTools label="Help getting started">
      {onBasics && <StudyTool identity="cycle" aria-haspopup="dialog" onClick={onBasics}>{BASICS_TITLE}</StudyTool>}
      {onGuide && <StudyTool identity="guide" aria-haspopup="dialog" aria-label="Open Kelvin Guide" onClick={onGuide}>Guide</StudyTool>}
    </StudyTools>}
  </section>;
}

function MissionAction({ T, actionRef, onClick, identity, children }) {
  return <button ref={actionRef} type="button" onClick={onClick} aria-haspopup="dialog"
    className={`kelvin-type-label kelvin-choice-press min-h-11 w-full rounded-full px-4 py-2 flex items-center justify-center gap-2 ${T.primary}`}>
    {identity && <IdentityOrb T={T} identity={identity} compact />}{children}<ChevronRight size={16} className="shrink-0" aria-hidden="true" />
  </button>;
}

export function TypePathMissionCard({ T, track, progress, human, handoff, actionRef, onOpen, onGuide, onMemoryCheck, remembered }) {
  const lesson = track.lessons.find(({ id }) => id === progress.next);
  const checkpoint = track.units[0].chs.find(({ id }) => id === progress.next);
  return <MissionFrame T={T} label={`${track.section} study`} onGuide={onGuide}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className={`kelvin-type-small rounded-full px-3 py-1 ${T.C[track.units[0].tone].soft}`}>
        {track.section} · {lesson ? progress.resuming ? 'In progress' : 'Next lesson' : 'Finished'}
      </span>
      <span className={`kelvin-type-caption tabular-nums ${T.sub}`}>{progress.finished}/{track.lessons.length} finished</span>
    </div>
    <h1 className="kelvin-type-title">{lesson ? lesson.title : `${track.section} lessons finished`}</h1>
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
      <IdentityOrb T={T} identity={checkpoint?.identity ?? 'lessonRemembered'} compact />
      <p className={`kelvin-type-caption min-w-0 ${T.sub}`}>
        {lesson ? human ? lesson.learn : lesson.exam : handoff.detail}
      </p>
    </div>
    <MissionAction T={T} actionRef={actionRef} onClick={onOpen}>
      {lesson ? progress.resuming ? 'Continue lesson' : 'Start lesson' : handoff.label}
    </MissionAction>
    {onMemoryCheck && <StudyTool identity="lessonReview" aria-haspopup="dialog" onClick={onMemoryCheck}>Check your memory</StudyTool>}
    {remembered && <IdentityNote T={T} identity="lessonRemembered">Remembered · {remembered}</IdentityNote>}
  </MissionFrame>;
}

export default function PathMissionCard({ T, focus, label, resumed, step, done, total, actionRef, chapter, result, onOpen, onRecall, onSkipRecall, onRetry, onQuickRound, recallChapter, draft, handoff, onGuide, onBasics, onDaily, practiceWeek, onMemoryCheck, remembered, basicsPrimary, basicsActionLabel, onCoreMission }) {
  const practiceAction = onMemoryCheck ?? onDaily;
  const first = focus === 'start' || focus === 'resume';
  const recall = focus === 'recall';
  const complete = focus === 'complete';
  const course = !complete && usesCourseMission(chapter.id, draft) ? getCourseMission(chapter.id) : null;
  const completedFirst = !recall && result?.id === FIRST_MISSION.id;
  const completedCourse = !recall && result?.courseMission;
  const transferRecall = recallChapter?.id === FIRST_MISSION.id || Boolean(getCourseMission(recallChapter?.id));
  if (basicsPrimary) return <MissionFrame T={T}>
    <h1 className="kelvin-type-title">Refrigeration basics</h1>
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
      <IdentityOrb T={T} identity="cycle" compact />
      <p className={`kelvin-type-caption min-w-0 ${T.sub}`}>See how cooling works, read the tools, and try it as you go.</p>
    </div>
    <MissionAction T={T} actionRef={actionRef} onClick={onBasics}>{basicsActionLabel}</MissionAction>
    <StudyTools label="Other ways to start">
      <StudyTool identity="equipment" aria-haspopup="dialog" onClick={onCoreMission}>Start Core lessons</StudyTool>
      <StudyTool identity="guide" aria-haspopup="dialog" onClick={onGuide} aria-label="Open Kelvin Guide">Guide</StudyTool>
    </StudyTools>
  </MissionFrame>;

  return (
    <MissionFrame T={T} onGuide={onGuide} onBasics={onBasics}>
      {!resumed && <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`kelvin-type-small rounded-full px-3 py-1 ${recall ? T.C.violet.soft : T.C.blue.soft}`}>
          {recall ? 'Quick memory check' : first ? 'First mission · About 90 sec' : complete ? 'Core · Finished' : course ? 'Next mission' : 'Next lesson'}
        </span>
        {done > 0 && <span className="kelvin-type-caption tabular-nums">{done}/{total} finished</span>}
      </div>}
      {completedFirst && <p role="status" className={`kelvin-type-callout kelvin-mission-earned rounded-2xl px-3 py-2 ${result.applied ? T.C.emerald.soft : T.well}`}>
        {result.applied ? 'You spotted the clue on a new machine.' : result.needsPractice ? 'Good practice. Weight alone doesn’t settle it.' : 'Mission finished.'}
      </p>}
      {completedCourse && <p role="status" className={`kelvin-type-callout kelvin-mission-earned rounded-2xl px-3 py-2 ${result.applied ? T.C.emerald.soft : T.well}`}>
        {result.applied ? 'You solved a new case.' : result.needsPractice ? 'Good practice. Try the rule again later.' : 'Mission finished.'}
      </p>}
      <h1 className="kelvin-type-title">
        {recall ? 'Does the rule still stick?' : complete ? 'Core lessons finished' : first ? FIRST_MISSION.title : label}
      </h1>
      {focus === 'start' && <MissionPreview T={T} />}
      {!recall && !resumed && course && <CourseMissionArt chapterId={chapter.id} compact />}
      <div className="kelvin-path-mission-detail">
        <p className={`kelvin-type-caption ${T.sub}`}>
          {recall ? transferRecall ? 'One fresh example. See what you remember without looking it up.' : 'Check one topic without looking it up.'
            : complete ? handoff.detail
            : focus === 'resume' ? FIRST_MISSION.beats[step] ?? FIRST_MISSION.beats[0]
            : resumed ? `Chapter ${chapter.num} · Step ${step + 1}`
            : course ? course.hook
            : first ? 'See what makes one AC a small appliance.'
            : `Chapter ${chapter.num} · ${formatStudyReference(chapter.page)}`}
        </p>
        {resumed && done > 0 && <span className={`kelvin-type-caption tabular-nums ${T.sub}`}>{done}/{total} finished</span>}
      </div>
      {practiceAction && <MissionAction T={T} onClick={practiceAction} identity={onMemoryCheck ? "lessonReview" : "round"}>
        {onMemoryCheck ? 'Check your memory' : 'Practice for 3 minutes'}
      </MissionAction>}
      {practiceAction ? <button ref={actionRef} type="button" aria-haspopup="dialog" onClick={recall ? onRecall : onOpen}
        className={`kelvin-choice-press kelvin-type-caption flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-3 ${T.chip}`}>
        {recall && <IdentityOrb T={T} identity="lessonReview" compact />}
        {recall ? 'Try one question' : complete ? handoff.label : focus === 'start' || course ? 'Start mission' : `Start Chapter ${chapter.num}`}
      </button> : <MissionAction T={T} actionRef={actionRef} onClick={recall ? onRecall : onOpen} identity={recall ? "lessonReview" : undefined}>
        {recall ? 'Try one question' : complete ? handoff.label : focus === 'resume' ? 'Continue mission' : focus === 'start' ? 'Start mission' : resumed ? (course ? 'Continue mission' : 'Continue lesson') : course ? 'Start mission' : `Start Chapter ${chapter.num}`}
      </MissionAction>}
      {remembered && <IdentityNote T={T} identity="lessonRemembered">Remembered · {remembered}</IdentityNote>}
      {practiceWeek?.today && <IdentityNote T={T} identity="round">{practiceGoalLabel(practiceWeek)}</IdentityNote>}
      {!practiceAction && completedFirst && !result.needsPractice && <button type="button" onClick={onQuickRound} aria-haspopup="dialog"
        className={`kelvin-choice-press kelvin-type-label flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 ${T.chip}`}>
        <IdentityOrb T={T} identity="round" compact /> Try 3 practice questions
      </button>}
      {recall && <button type="button" onClick={onSkipRecall}
        className={`kelvin-type-label min-h-11 rounded-full px-3 ${T.chip}`}>Keep going instead</button>}
      {completedFirst && result.needsPractice && <button type="button" onClick={onRetry}
        className={`kelvin-type-label min-h-11 rounded-full px-3 flex items-center gap-2 ${T.chip}`}>
        <RotateCcw size={15} aria-hidden="true" /> Try the mission again
      </button>}
    </MissionFrame>
  );
}
