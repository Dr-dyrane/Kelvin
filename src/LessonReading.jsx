import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { StudyDisclosure } from './StudyControls.jsx';
import { beatCopy, StudyBlockHeading } from './learningUI.jsx';
import { FIGURE_CHAPTERS, LessonVisual } from './LearningVisual.jsx';
import StudyIllustration from './StudyIllustration.jsx';
import { formatStudyReference } from './studyCopy.js';

export function LessonReading({ chapter, beat, lens, T, sfx, visual = true }) {
  const [title, hook] = beatCopy(beat, lens);
  const exam = lens === 'exam';
  const playing = sfx.speaking === beat.id;
  return <section className="kelvin-reading-beat kelvin-study-flow">
    <StudyBlockHeading T={T} identity="chapter" quiet compact title={title}
      context={`Chapter ${chapter.num} · ${formatStudyReference(chapter.page)}`} trailing={
      <button type="button" aria-label={playing ? 'Stop reading' : 'Read aloud'} aria-pressed={playing}
        onClick={() => sfx.speak(beat.id, [title, hook, ...(exam ? [beat.bayCue] : [])].filter(Boolean).join('. '))}
        className={`kelvin-choice-press grid size-11 shrink-0 place-items-center rounded-full ${playing ? T.chipOn : T.orb}`}>
        {playing ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
      </button>
    }>
      <p className="kelvin-type-body">{hook}</p>
      {chapter.aimNote && <p className={`kelvin-type-caption ${T.sub}`}>Manual context · Not tested on the 608 exam</p>}
    </StudyBlockHeading>
    {visual && <div className="kelvin-reading-figure"><StudyIllustration id={beat.id} chapter={chapter.num} /></div>}
  </section>;
}

export function LessonDiagram({ chapter, T, sfx, lens }) {
  return <StudyDisclosure T={T} label="Explore the diagram" shortcut="diagrams" shortcutLabel="Diagram" roomy side="bottom">
    <LessonVisual chapter={chapter.num} stage={chapter.stage} T={T} sfx={sfx} lens={lens}
      focused useFigure={FIGURE_CHAPTERS.some(([num]) => num === chapter.num)} />
  </StudyDisclosure>;
}

export function LessonFooter({ T, children, inline = false, ...button }) {
  return <footer className={inline ? 'kelvin-lesson-inline-action' : 'kelvin-lesson-actions kelvin-lesson-footer kelvin-layer-actions'}>
    <button type="button" {...button} className={`kelvin-lesson-next kelvin-motion-touch kelvin-type-label rounded-full ${T.primary}`}>
      {children}
    </button>
  </footer>;
}

export function LessonPracticeAction({ T, onClick, label = "Try it" }) {
  return <button type="button" onClick={onClick}
    className={`kelvin-choice-press min-h-11 rounded-full px-4 w-full flex items-center justify-center gap-2 kelvin-type-label ${T.primary}`}>
    {label} <ArrowRight size={16} aria-hidden="true" />
  </button>;
}
