import { IdentityRow } from './StudyIdentity.jsx';
import { StudyBlockHeading, StudySection } from './learningUI.jsx';

const note = (topic) => [
  topic.current && (topic.action.kind === 'memory' ? 'Memory check due' : topic.current + (topic.current === 1 ? ' missed or guessed drill' : ' missed or guessed drills')),
  topic.test && topic.test + (topic.test === 1 ? ' miss on latest test' : ' misses on latest test'),
  topic.practice && topic.practice + (topic.practice === 1 ? ' prior practice miss' : ' prior practice misses'),
].filter(Boolean).join(' · ');

export default function ExamReadiness({ T, readiness, onAction, onExam }) {
  const { next, sections, universalInProgress } = readiness;
  return <div className="kelvin-study-flow" aria-label="Exam readiness report">
    <section className="kelvin-my-study-next kelvin-study-flow" aria-label="Recommended next step">
      <StudyBlockHeading T={T} identity="exam" compact quiet heading="h3" title={next ? 'Worth revisiting' : 'Measure your readiness'}>
        <p className={`kelvin-type-caption ${T.sub}`}>Based on your study on this device, not a prediction of your certification result.</p>
      </StudyBlockHeading>
      {next && <div className="kelvin-identity-group">
        <IdentityRow T={T} identity="lessonReview" title={next.title} detail={`${next.action.section} · ${note(next)}`}
          colorful actionId="readiness-next" onClick={event => onAction(next.action, event)} />
      </div>}
      <button type="button" data-identity-action="readiness-exam" data-study-primary
        className={`kelvin-type-label kelvin-choice-press min-h-11 w-full rounded-full px-4 ${next ? T.chip : T.primary}`}
        onClick={onExam}>{universalInProgress ? 'Resume Universal practice' : 'Open Universal practice'}</button>
    </section>
    {sections.map(section => <StudySection T={T} key={section.name} aria-label={section.name + ' readiness'}>
      <StudyBlockHeading T={T} identity="chapter" compact quiet heading="h3" title={section.name}>
        <p className={`kelvin-type-caption ${T.sub}`}>{section.done}/{section.total} lessons finished
          {section.score !== null && <> · {section.score}/25 on latest {section.source}</>}
          {section.score === null && <> · No section score yet</>}
        </p>
        {section.skipped > 0 && <p className={`kelvin-type-caption ${T.sub}`}>{section.skipped} unanswered on that test</p>}
        {section.score !== null && section.skipped === null && <p className={`kelvin-type-caption ${T.sub}`}>Topic details weren’t saved for that test.</p>}
      </StudyBlockHeading>
      {section.topics.length ? <div className="kelvin-identity-group">
        {section.topics.map(topic => <IdentityRow T={T} key={topic.key} identity="lessonReview" title={topic.title}
          detail={note(topic)} actionId={`readiness-${section.name}-${topic.key}`} onClick={event => onAction(topic.action, event)} />)}
      </div> : <p className={`kelvin-type-caption ${T.sub}`}>{section.score === null ? 'Study and complete practice to reveal topics.' : 'No recorded review topics in this section.'}</p>}
    </StudySection>)}
  </div>;
}
