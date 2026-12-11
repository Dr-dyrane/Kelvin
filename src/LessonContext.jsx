import { StudyTool } from './learningUI.jsx';

// This is progress, not navigation. Topics is the only control in the row.
export default function LessonContext({ T, step, total, onTopics, centered = false }) {
  const position = step + 1;
  const label = `Step ${position} of ${total}`;
  return <div className="kelvin-lesson-context" data-centered={centered || undefined}>
    <div className={`kelvin-lesson-position kelvin-type-caption ${T.muted}`} role="progressbar"
      aria-label="Lesson steps" aria-valuemin={1} aria-valuemax={total} aria-valuenow={position} aria-valuetext={label}>
      <span>{label}</span>
      <span aria-hidden="true" className="kelvin-lesson-ticks">
        {Array.from({ length: total }, (_, i) => <span key={i} data-step-state={i === step ? 'current' : i < step ? 'past' : 'next'}
          className="kelvin-motion-step-marker" />)}
      </span>
    </div>
    {onTopics && <StudyTool identity="specialties" aria-haspopup="dialog" aria-label="Topics in this unit"
      onClick={onTopics}>Topics</StudyTool>}
  </div>;
}
