import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { ChapterFigure, InteractiveStage } from './LearningVisual.jsx';
import { IdentityOrb } from './StudyIdentity.jsx';

const GUIDES = [
  { id: 'cycle', identity: 'cycle', title: 'Cooling Cycle', chapter: 5 },
  { id: 'pt', identity: 'pt', title: 'P/T Chart', chapter: 6 },
  { id: 'gauges', identity: 'pressure', title: 'Gauges', chapter: 7 },
];

export function UnitFieldGuideLinks({ T, onOpen }) {
  return (
    <div className={`mt-2 mb-1 rounded-[20px] p-1.5 ${T.canvasCard}`}>
      <div role="group" aria-label="Unit 2 field guide" className="grid grid-cols-3 gap-1">
        {GUIDES.map(({ id, identity, title }) => (
          <button type="button" key={id} aria-haspopup="dialog"
            className={`kelvin-choice-press min-w-0 min-h-11 rounded-2xl grid justify-items-center content-start gap-1 px-1 py-2 text-center focus-visible:outline-2 ${T.chip}`}
            onClick={event => onOpen(id, event.currentTarget)}>
            <IdentityOrb identity={identity} T={T} compact />
            <span className="kelvin-type-caption">{title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function UnitFieldGuide({ guideId, T, sfx, lens, onClose, returnFocusRef }) {
  const { title, chapter } = GUIDES.find(guide => guide.id === guideId);
  const [showCurve, setShowCurve] = useState(false);
  return (
    <ChoiceSheet T={T} label={title} side="right" roomy onClose={onClose} returnFocusRef={returnFocusRef}>
      {guideId === 'pt' ? (
        <>
          <ChapterFigure chapter={chapter} T={T} lens={lens} sfx={sfx} surface="sheet" guide />
          <button type="button" aria-expanded={showCurve}
            className={`kelvin-choice-press flex w-full items-center justify-between gap-2 min-h-11 rounded-2xl px-3 kelvin-type-caption text-left ${T.chip}`}
            onClick={() => { sfx.tap(); setShowCurve(value => !value); }}>
            <span className="flex items-center gap-2"><ArrowUpRight size={16} aria-hidden="true" /> Explore the live curve</span>
            <ChevronDown size={16} aria-hidden="true" className={`motion-safe:transition-transform ${showCurve ? 'rotate-180' : ''}`} />
          </button>
          {showCurve && <InteractiveStage kind="pt" chapter={chapter} T={T} sfx={sfx} lens={lens} />}
        </>
      ) : <InteractiveStage kind="cycle" chapter={chapter} T={T} sfx={sfx} lens={lens} guide />}
    </ChoiceSheet>
  );
}
