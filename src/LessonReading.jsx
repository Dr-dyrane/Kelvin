import { useState } from 'react';
import { ArrowRight, Pause, Volume2 } from 'lucide-react';
import StudyNarration, { coreNarrationId } from './StudyNarration.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { beatCopy } from './learningUI.jsx';
import { FIGURE_CHAPTERS, LessonVisual } from './LearningVisual.jsx';
import StudyIllustration from './StudyIllustration.jsx';
import { formatStudyReference } from './studyCopy.js';
import { NavigationButton } from './SheetNavigation.jsx';
import { CoreRefrigerationBridge } from './RefrigerationFoundations.jsx';
import { LessonNextAction } from './LessonNextAction.jsx';

export function LessonReading({ chapter, beat, lens, T, visual = true, illustrationId = beat.id, bridge = true, leadTitle, leadHook, leadDetail }) {
  const [title, hook] = beatCopy(beat, lens);
  const narration = coreNarrationId(beat.id, lens);
  return <section className="kelvin-reading-beat kelvin-study-flow">
    <ReadingLead key={narration} title={leadTitle ?? title} compact={Boolean(leadTitle)} hook={leadHook ?? hook} hookFirst={Boolean(leadHook)} detail={leadDetail} chapter={chapter} narration={narration} T={T}>
      {visual && <div className="kelvin-reading-figure"><StudyIllustration id={illustrationId} chapter={chapter.num} /></div>}
    </ReadingLead>
    {bridge && <CoreRefrigerationBridge beatId={beat.id} T={T} />}
  </section>;
}

function ReadingLead({ title, hook, chapter, narration, T, compact, hookFirst, detail, children }) {
  const [caption, setCaption] = useState(null);
  return <header className="kelvin-reading-lead kelvin-copy-group">
    <h2 className={compact ? "kelvin-type-headline" : "kelvin-type-title kelvin-weight-medium"}>{title}</h2>
    {hookFirst && <p className="kelvin-type-body">{hook}</p>}
    <div className="kelvin-reading-meta">
      <p className={`kelvin-type-caption ${T.muted}`}>Chapter {chapter.num} · {formatStudyReference(chapter.page)}</p>
      <StudyNarration id={narration} T={T} label="Read aloud" onCaption={setCaption} control={({ active, text, toggle }) =>
        <button type="button" aria-label={text} onClick={toggle}
          className={`kelvin-choice-press kelvin-reading-listen ${active ? T.chipOn : T.orb}`}>
          {active ? <Pause size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
        </button>
      } />
    </div>
    {children}
    {(!hookFirst || detail) && <p className="kelvin-type-body">{hookFirst ? detail : hook}</p>}
    {caption && <p className={`kelvin-type-caption ${T.sub}`}>{caption}</p>}
    {chapter.aimNote && <p className={`kelvin-type-caption ${T.sub}`}>Manual context · Not tested on the 608 exam</p>}
  </header>;
}

export function LessonDiagram({ chapter, T, sfx, lens }) {
  return <StudyDisclosure T={T} label="Explore the diagram" shortcut="diagrams" shortcutLabel="Diagram" roomy fadeEdges side="bottom" sheetClassName="kelvin-lesson-diagram-sheet">
    <LessonVisual chapter={chapter.num} stage={chapter.stage} T={T} sfx={sfx} lens={lens} surface="sheet"
      focused useFigure={FIGURE_CHAPTERS.some(([num]) => num === chapter.num)} />
  </StudyDisclosure>;
}

export function LessonFooter({ T, children, inline = false, onBack, backLabel = 'Previous step', ...button }) {
  return <footer className={inline ? 'kelvin-lesson-inline-action' : 'kelvin-lesson-actions kelvin-lesson-footer kelvin-layer-actions'}>
    {onBack ? <div className="kelvin-lesson-footer-pair">
      <NavigationButton direction="previous" label={backLabel} onClick={onBack} />
      <LessonNextAction T={T} {...button}>{children}</LessonNextAction>
    </div> : <LessonNextAction T={T} {...button}>{children}</LessonNextAction>}
  </footer>;
}

export function LessonPracticeAction({ T, onClick, label = "Try it" }) {
  return <button type="button" onClick={onClick}
    className={`kelvin-choice-press min-h-11 rounded-full px-4 w-full flex items-center justify-center gap-2 kelvin-type-label ${T.primary}`}>
    {label} <ArrowRight size={16} aria-hidden="true" />
  </button>;
}
