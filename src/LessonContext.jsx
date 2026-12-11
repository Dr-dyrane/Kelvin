import { NavigationGlyph } from './SheetNavigation.jsx';
import { StudyTool } from './learningUI.jsx';

export default function LessonContext({ T, step, total, onTopics, onBack, backLabel = 'Back to previous step', centered = false }) {
  const position = step + 1;
  const label = `Step ${position} of ${total}`;
  return <div className="kelvin-lesson-context" data-centered={centered || undefined}>
    <div className="flex min-w-0 items-center gap-1.5">
      {onBack && <button type="button" onClick={onBack} aria-label={backLabel}
        className="kelvin-lesson-back kelvin-choice-press kelvin-glass-clear kelvin-canvas-control kelvin-type-label">
        <NavigationGlyph direction="previous" size={16} /><span>Back</span>
      </button>}
      <div className={`kelvin-lesson-position kelvin-type-caption ${T.muted}`} role="progressbar"
        aria-label="Lesson steps" aria-valuemin={1} aria-valuemax={total} aria-valuenow={position} aria-valuetext={label}>
        <span>{label}</span>
        <span aria-hidden="true" className="kelvin-lesson-ticks">
          {Array.from({ length: total }, (_, i) => <span key={i} data-step-state={i === step ? 'current' : i < step ? 'past' : 'next'}
            className="kelvin-motion-step-marker" />)}
        </span>
      </div>
    </div>
    {onTopics && <StudyTool identity="specialties" aria-haspopup="dialog" aria-label="Topics in this unit"
      onClick={onTopics}>Topics</StudyTool>}
  </div>;
}
