import { HeatFlowPreview, PathChapterArt } from './PathStart.jsx';
import { NavigationGlyph } from './SheetNavigation.jsx';
import { practiceGoalLabel } from './dailyPractice.js';
import { formatStudyReference } from './studyCopy.js';
import { RotateCcw } from 'lucide-react';
import KelvinCoachGlyph from './KelvinCoachGlyph.jsx';
import { MissionPreview } from './FirstLesson.jsx';
import { FIRST_MISSION } from './firstMission.js';
import { CORE_COOLING_EXAMPLES, courseMissionDisplayStep, getCourseMission, resumesCoursePractice, usesCourseMission } from './courseMissions.js';
import { CourseMissionArt } from './StudyIllustration.jsx';
import { StudyBlockHeading, StudyTools, beatCopy } from './learningUI.jsx';
import { IdentityOrb } from './StudyIdentity.jsx';
import PathNotice from './PathNotice.jsx';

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

// Core and Type lessons share the same title, resume metadata, and supporting line.
function MissionHeading({ T, identity, title, location, detail }) {
  const compare = copy => copy?.trim().replace(/[.!?]+$/, '').toLowerCase();
  return <StudyBlockHeading T={T} heading="h1" identity={identity} title={title}
    titleClass={location ? 'kelvin-type-hero kelvin-type-resume-hero' : 'kelvin-type-hero'}>
    {location && <p className={`kelvin-type-small ${T.muted}`}>{location}</p>}
    {detail && (!location || compare(detail) !== compare(title)) &&
      <p className={`kelvin-type-caption min-w-0 ${location ? T.muted : T.sub}`}>{detail}</p>}
  </StudyBlockHeading>;
}

export function TypePathMissionCard({ T, track, progress, draft, human, handoff, actionRef, onOpen, onGuide, onMemoryCheck, remembered, onDismissReminder, onDismissRemembered, paged = false }) {
  const lesson = track.lessons.find(({ id }) => id === progress.next);
  const checkpoint = track.units[0].chs.find(({ id }) => id === progress.next);
  const saved = Boolean(lesson && progress.resuming && checkpoint);
  const checking = draft?.stage === 'check';
  return <MissionFrame label={`${track.section} study`} onGuide={onGuide}>
    {lesson && !saved && <p className={`kelvin-type-caption ${T.muted}`}>Next lesson</p>}
    <MissionHeading T={T} identity={checkpoint?.identity ?? 'lessonRemembered'}
      title={lesson?.title ?? `${track.section} lessons finished`}
      location={saved ? `${track.section} · Lesson ${checkpoint.num} · Step ${checking ? 2 : 1}` : undefined}
      detail={saved ? checking ? 'Quick check' : 'Explanation' : lesson ? human ? lesson.learn : lesson.exam : handoff.detail} />
    {paged && !progress.resuming && checkpoint && <PathChapterArt T={T} chapter={checkpoint} type />}
    <MissionAction T={T} actionRef={actionRef} onClick={onOpen}>
      {lesson ? progress.resuming ? 'Continue lesson' : 'Start lesson' : handoff.label}
    </MissionAction>
    {onMemoryCheck && <PathNotice T={T} identity="lessonReview" title="Check your memory" onOpen={onMemoryCheck} onDismiss={onDismissReminder} />}
    {remembered && <PathNotice T={T} identity="lessonRemembered" title="Remembered" detail={remembered} onDismiss={onDismissRemembered} status />}
  </MissionFrame>;
}

export default function PathMissionCard({ T, focus, label, resumed, step, lens, actionRef, chapter, result, onOpen, onRecall, onDismissRecall, onDismissResult, onRetry, onQuickRound, recallChapter, draft, handoff, onGuide, onDaily, practiceWeek, onMemoryCheck, remembered, onDismissReminder, onDismissRemembered, onDismissPracticeGoal, showPracticeGoal, basicsPrimary, basicsActionLabel, paged = false }) {
  const practiceAction = onMemoryCheck ?? onDaily;
  const first = focus === 'start' || focus === 'resume';
  const recall = focus === 'recall';
  const complete = focus === 'complete';
  const continuing = resumed && !recall && !complete;
  const course = !complete && usesCourseMission(chapter.id, draft) ? getCourseMission(chapter.id) : null;
  const completedFirst = !recall && result?.id === FIRST_MISSION.id;
  const completedCourse = !recall && result?.courseMission;
  const transferRecall = recallChapter?.id === FIRST_MISSION.id || Boolean(getCourseMission(recallChapter?.id));
  const practiceResume = resumesCoursePractice(draft);
  const displayStep = course ? courseMissionDisplayStep(chapter.id, step, practiceResume, draft?.examplePage) : step;
  const pendingBeat = chapter.beats?.[step];
  const resumeTitle = draft?.kind === 'course-mission'
    ? (step === 2 ? 'Try a new example' : step === 1 ? 'Read the explanation' : (draft.examplePage === 1 && !practiceResume ? CORE_COOLING_EXAMPLES[chapter.id]?.title : null) ?? course?.title)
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
  if (basicsPrimary) return <MissionFrame>
    <StudyBlockHeading T={T} identity="cycle" heading="h1" title="Heat & cooling" titleClass="kelvin-type-hero">
      <p className={`kelvin-next-up__sub kelvin-type-callout ${T.sub}`}>See where heat goes.</p>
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
      {(completedFirst || completedCourse) && !result.dismissed && <PathNotice T={T} identity={result.needsPractice ? "lessonReview" : "lessonRemembered"}
        title="Mission finished" status onDismiss={onDismissResult}
        detail={completedFirst
          ? result.applied ? 'You spotted the clue on a new machine.' : result.needsPractice ? 'Weight alone doesn’t settle it.' : undefined
          : result.applied ? 'You solved a new case.' : result.needsPractice ? 'Try the rule again later.' : undefined} />}
      <MissionHeading T={T} identity={recall ? 'lessonReview' : complete ? 'lessonRemembered' : first ? 'equipment' : 'chapter'}
        title={title} location={continuing ? `Chapter ${chapter.num} · Step ${displayStep + 1}` : undefined} detail={subtitle} />
      {focus === 'start' && <MissionPreview T={T} />}
      {!recall && !resumed && course && <CourseMissionArt chapterId={chapter.id} compact />}
      <MissionAction T={T} actionRef={actionRef} onClick={recall ? onRecall : onOpen} identity={recall ? "lessonReview" : undefined}>
        {recall ? 'Try one question' : complete ? handoff.label : focus === 'resume' ? 'Continue mission' : focus === 'start' ? 'Start mission' : resumed ? (course ? 'Continue mission' : 'Continue lesson') : course ? 'Start mission' : `Start Chapter ${chapter.num}`}
      </MissionAction>
      {practiceAction && <PathNotice T={T} identity={onMemoryCheck ? "lessonReview" : "round"}
        title={onMemoryCheck ? 'Check your memory' : 'Practice for 3 minutes'} onOpen={practiceAction} onDismiss={onDismissReminder} />}
      {remembered && <PathNotice T={T} identity="lessonRemembered" title="Remembered" detail={remembered} onDismiss={onDismissRemembered} status />}
      {showPracticeGoal && practiceWeek?.today && <PathNotice T={T} identity="round" title={practiceGoalLabel(practiceWeek)} onDismiss={onDismissPracticeGoal} status />}
      {!practiceAction && completedFirst && !result.needsPractice && <button type="button" onClick={onQuickRound} aria-haspopup="dialog"
        className={`kelvin-choice-press kelvin-type-label flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 ${T.chip}`}>
        <IdentityOrb T={T} identity="round" compact /> Try 3 practice questions
      </button>}
      {recall && <button type="button" onClick={onDismissRecall}
        className={`kelvin-type-label min-h-11 rounded-full px-3 ${T.chip}`}>Dismiss reminder</button>}
      {completedFirst && result.needsPractice && <button type="button" onClick={onRetry}
        className={`kelvin-type-label min-h-11 rounded-full px-3 flex items-center gap-2 ${T.chip}`}>
        <RotateCcw size={15} aria-hidden="true" /> Try the mission again
      </button>}
    </MissionFrame>
  );
}
