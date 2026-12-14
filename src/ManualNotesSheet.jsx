import ChoiceSheet from './ChoiceSheet.jsx';
import { ChapterFigure } from './LearningVisual.jsx';
import { StudyBlockHeading } from './learningUI.jsx';
import { StudyNotes } from './StudyReference.jsx';
import { STUDY_NOTES } from './studySupplements.js';
import { formatStudyReference } from './studyCopy.js';

export default function ManualNotesSheet({ chapter, T, lens, sfx, opener, onClose }) {
  // These compact schematics orient the reader. Full reference tables and
  // longer related figures stay after the notes for easier lookup.
  const figureFirst = chapter.num === 5 || chapter.num === 7;
  const figure = <ChapterFigure chapter={chapter.num} T={T} lens={lens} sfx={sfx} surface="sheet" unframed />;
  return <ChoiceSheet T={T} side="right" roomy fadeEdges containPageScroll label="Manual notes" onClose={onClose} returnFocusRef={opener}>
    <div className="kelvin-study-flow" data-manual-reading>
      <StudyBlockHeading T={T} identity="chapter" compact quiet heading="h3" title={chapter.label} titleClass="kelvin-type-reading-title">
        <p className={`kelvin-type-caption ${T.muted}`}>Chapter {chapter.num} · {formatStudyReference(chapter.page)}</p>
      </StudyBlockHeading>
      {figureFirst && figure}
      <div className="kelvin-copy-group">
        {chapter.aimNote && <p className={`kelvin-type-caption rounded-xl p-2.5 ${T.C.amber.solid}`}>{chapter.aimNote}</p>}
        <p className="kelvin-type-body" data-manual-source>{formatStudyReference(chapter.source)}</p>
      </div>
      <StudyNotes notes={STUDY_NOTES[chapter.num]} T={T} surface="sheet" unframed />
      {!figureFirst && figure}
      {chapter.bayCue && <aside className="kelvin-copy-group">
        <StudyBlockHeading T={T} identity="shopNotes" compact quiet heading="h3" title="In the shop" titleClass="kelvin-type-row-title">
          <p className="kelvin-type-body">{chapter.bayCue}</p>
        </StudyBlockHeading>
      </aside>}
    </div>
  </ChoiceSheet>;
}
