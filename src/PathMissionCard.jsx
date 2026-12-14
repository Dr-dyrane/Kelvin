import { HeatFlowPreview, PathChapterArt } from './PathStart.jsx';
import { NavigationGlyph } from './SheetNavigation.jsx';
import { practiceGoalLabel } from './dailyPractice.js';
import { formatStudyReference } from './studyCopy.js';
import { RotateCcw } from 'lucide-react';
import KelvinCoachGlyph from './KelvinCoachGlyph.jsx';
import { MissionPreview } from './FirstLesson.jsx';
import { FIRST_MISSION } from './firstMission.js';
import { getCourseMission, usesCourseMission } from './courseMissions.js';
import { CourseMissionArt } from './StudyIllustration.jsx';
import { StudyBlockHeading, StudyTool, StudyTools, beatCopy } from './learningUI.jsx';
import { IdentityNote, IdentityOrb } from './StudyIdentity.jsx';

function MissionHelp({ onGuide }) {
  return onGuide && <StudyTools label="Lesson help">
    <button type="button" className="kelvin-study-tool kelvin-choice-press kelvin-type-caption" aria-haspopup="dialog" onClick={onGuide}>
      <KelvinCoachGlyph size={20} /> Ask Kelvin
    </button>
  </StudyTools>;
}

function MissionFrame({ children, onGuide, label = 'Next up' }) {
  return <section className="kelvin-next-up kelvin-path-canvas-copy" aria-label={label}>
    {children}
    <MissionHelp onGuide={onGuide} />
  </section>;
}

function MissionAction({ T, actionRef, onClick, identity, children }) {
  return <button ref={actionRef} type="button" onClick={onClick} aria-haspopup="dialog"
    className={`kelvin-mission-primary kelvin-type-label kelvin-choice-press min-h-11 w-full rounded-full px-4 py-2 flex items-center justify-center gap-2 ${T.primary}`}>
    {identity && <IdentityOrb T={T} identity={identity} compact />}{children}<NavigationGlyph direction="next" size={16} />
  </button>;
}

export function TypePathMissionCard({ T, track, progress, human, handoff, actionRef, onOpen, onGuide, onMemoryCheck, remembered, paged = false }) {
  const lesson = track.lessons.find(({ id }) => id === progress.next);
  const checkpoint = track.units[0].chs.find(({ id }) => id === progress.next);
  return <MissionFrame label={`${track.section} study`} onGuide={onGuide}>
    {lesson && <p className={`kelvin-type-caption ${T.muted}`}>{progress.resuming ? 'In progress' : 'Next lesson'}</p>}
    <StudyBlockHeading T={T} identity={checkpoint?.identity ?? 'lessonRemembered'} heading="h1"
      title={lesson ? lesson.title : `${track.section} lessons finished`} titleClass="kelvin-type-hero">
      <p className={`kelvin-type-caption min-w-0 ${T.sub}`}>
        {lesson ? human ? lesson.learn : lesson.exam : handoff.detail}
      </p>
    </StudyBlockHeading>
    {paged && !progress.resuming && checkpoint && <PathChapterArt T={T} chapter={checkpoint} type />}
    <MissionAction T={T} actionRef={actionRef} onClick={onOpen}>
      {lesson ? progress.resuming ? 'Continue lesson' : 'Start lesson' : handoff.label}
    </MissionAction>
    {onMemoryCheck && <StudyTool identity="lessonReview" aria-haspopup="dialog" onClick={onMemoryCheck}>Check your memory</StudyTool>}
    {remembered && <IdentityNote T={T} identity="lessonRemembered">Remembered · {remembered}</IdentityNote>}
  </MissionFrame>;
}

export default function PathMissionCard({ T, focus, label, resumed, step, lens, actionRef, chapter, result, onOpen, onRecall, onSkipRecall, onRetry, onQuickRound, recallChapter, draft, handoff, onGuide, onDaily, practiceWeek, onMemoryCheck, remembered, basicsPrimary, basicsActionLabel, paged = false }) {
  const practiceAction = onMemoryCheck ?? onDaily;
  const first = focus === 'start' || focus === 'resume';
  const recall = focus === 'recall';
  const complete = focus === 'complete';
  const continuing = resumed && !recall && !complete;
  const course = !complete && usesCourseMission(chapter.id, draft) ? getCourseMission(chapter.id) : null;
  const completedFirst = !recall && result?.id === FIRST_MISSION.id;
  const completedCourse = !recall && result?.courseMission;
  const transferRecall = recallChapter?.id === FIRST_MISSION.id || Boolean(getCourseMission(recallChapter?.id));
  const pendingBeat = chapter.beats?.[step];
  const resumeTitle = draft?.kind === 'course-mission'
    ? (step === 2 ? 'Try a new example' : step === 1 ? 'Read the explanation' : course?.title)
    : pendingBeat?.kind === 'teach' ? beatCopy(pendingBeat, lens)[0]
    : pendingBeat?.kind === 'link' ? 'Quick match'
    : 'Practice check';
  const title = recall ? 'Does the rule still stick?' : complete ? 'Core lessons finished' : first ? FIRST_MISSION.title : label;
  const subtitle = recall ? transferRecall ? 'One fresh example. See what you remember without looking it up.' : 'Check one topic without looking it up.'
    : complete ? handoff.detail
    : focus === 'resume' ? FIRST_MISSION.beats[step] ?? FIRST_MISSION.beats[0]
    : resumed ? resumeTitle
    : course ? course.hook
    : first ? 'See what makes one AC a small appliance.'
    : `Chapter ${chapter.num} · ${formatStudyReference(chapter.page)}`;
  const compare = copy => copy?.trim().replace(/[.!?]+$/, '').toLowerCase();
  const showSubtitle = subtitle && (!continuing || compare(subtitle) !== compare(title));
  if (basicsPrimary) return <MissionFrame>
    <StudyBlockHeading T={T} identity="cycle" heading="h1" title="Refrigeration basics" titleClass="kelvin-type-hero">
      <p className={`kelvin-next-up__sub kelvin-type-callout ${T.sub}`}>See where the heat goes.</p>
    </StudyBlockHeading>
    <HeatFlowPreview expanded={paged} />
    <div className="kelvin-path-hero-actions">
      <MissionAction T={T} actionRef={actionRef} onClick={onOpen}>{basicsActionLabel}</MissionAction>
      <MissionHelp onGuide={onGuide} />
    </div>
  </MissionFrame>;

  return (
    <MissionFrame onGuide={onGuide}>
      {!resumed && !complete && <p className={`kelvin-type-caption ${T.muted}`}>
        {recall ? 'Quick memory check' : first ? 'First mission · About 90 sec' : course ? 'Next mission' : 'Next lesson'}
      </p>}
      {completedFirst && <p role="status" className={`kelvin-type-callout kelvin-mission-earned rounded-2xl px-3 py-2 ${result.applied ? T.C.emerald.soft : T.well}`}>
        {result.applied ? 'You spotted the clue on a new machine.' : result.needsPractice ? 'Good practice. Weight alone doesn’t settle it.' : 'Mission finished.'}
      </p>}
      {completedCourse && <p role="status" className={`kelvin-type-callout kelvin-mission-earned rounded-2xl px-3 py-2 ${result.applied ? T.C.emerald.soft : T.well}`}>
        {result.applied ? 'You solved a new case.' : result.needsPractice ? 'Good practice. Try the rule again later.' : 'Mission finished.'}
      </p>}
      <StudyBlockHeading T={T} heading="h1" identity={recall ? 'lessonReview' : complete ? 'lessonRemembered' : first ? 'equipment' : 'chapter'}
        title={title} titleClass={continuing ? 'kelvin-type-hero kelvin-type-resume-hero' : 'kelvin-type-hero'}>
        {continuing && <p className={`kelvin-type-small ${T.muted}`}>Chapter {chapter.num} · Step {step + 1}</p>}
        {showSubtitle && <p className={`kelvin-type-caption ${continuing ? T.muted : T.sub}`}>{subtitle}</p>}
      </StudyBlockHeading>
      {focus === 'start' && <MissionPreview T={T} />}
      {!recall && !resumed && course && <CourseMissionArt chapterId={chapter.id} compact />}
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
