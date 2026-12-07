import { useRef, useState } from 'react';
import { ArrowLeft, ChartNoAxesCombined, Table2 } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { useIso } from './appHooks.js';
import { ChapterFigure, InteractiveStage } from './LearningVisual.jsx';
import { IdentityOrb } from './StudyIdentity.jsx';

const GUIDES = [
  { id: 'cycle', identity: 'cycle', title: 'Cooling Cycle', chapter: 5 },
  { id: 'pt', identity: 'pt', title: 'P/T Chart', chapter: 6 },
  { id: 'gauges', identity: 'pressure', title: 'Gauges', chapter: 7 },
];

export function UnitFieldGuideLinks({ T, onOpen }) {
  return (
    <div role="group" aria-label="Unit 2 field guide" className="mt-2 mb-1 grid grid-cols-3 gap-1.5">
      {GUIDES.map(({ id, identity, title }) => (
        <button type="button" key={id} aria-haspopup="dialog"
          className="kelvin-glass-clear kelvin-canvas-control kelvin-choice-press min-w-0 min-h-11 rounded-2xl grid justify-items-center content-start gap-1 px-1 py-2 text-center focus-visible:outline-2"
          onClick={event => onOpen(id, event.currentTarget)}>
          <IdentityOrb identity={identity} T={T} compact />
          <span className="kelvin-type-caption">{title}</span>
        </button>
      ))}
    </div>
  );
}

function PressureGuide({ T, sfx, lens, chapter, onClose, returnFocusRef }) {
  const [phase, setPhase] = useState('example');
  const [row, setRow] = useState(45);
  const nextFocus = useRef(null);
  const pane = useRef(null);
  const tableAction = useRef(null);
  const curveAction = useRef(null);
  useIso(() => {
    if (!nextFocus.current) return;
    const target = nextFocus.current === 'table' ? tableAction.current
      : nextFocus.current === 'curve' ? curveAction.current : pane.current;
    target?.focus({ preventScroll: true });
    nextFocus.current = null;
  }, [phase]);

  function go(target) {
    sfx.tap();
    nextFocus.current = target === 'example' ? phase : 'pane';
    setPhase(target);
  }

  const action = `kelvin-choice-press min-w-0 min-h-11 flex items-center justify-center gap-2 rounded-full px-3 py-2 kelvin-type-caption kelvin-canvas-control kelvin-glass-clear`;
  const footer = phase === 'example' ? (
    <div className="grid grid-cols-2 gap-2">
      <button ref={tableAction} type="button" className={action} onClick={() => go('table')}><Table2 size={16} className="shrink-0" aria-hidden="true" />Full table</button>
      <button ref={curveAction} type="button" className={action} onClick={() => go('curve')}><ChartNoAxesCombined size={16} className="shrink-0" aria-hidden="true" />Live curve</button>
    </div>
  ) : (
    <button type="button" className={action} onClick={() => go('example')}><ArrowLeft size={16} aria-hidden="true" />Back to example</button>
  );

  return (
    <ChoiceSheet T={T} label="P/T Chart" side="right" roomy containPageScroll studyHeight footer={footer} contentKey={phase}
      onClose={onClose} onEscape={phase === 'example' ? undefined : () => go('example')} returnFocusRef={returnFocusRef}>
      <section ref={pane} tabIndex={-1} aria-label={phase === 'table' ? 'Full P/T table' : phase === 'curve' ? 'Live P/T curve' : 'Worked example'} className="min-w-0 focus:outline-none">
          {phase === 'curve'
            ? <InteractiveStage kind="pt" chapter={chapter} T={T} sfx={sfx} lens={lens} />
            : <ChapterFigure chapter={chapter} T={T} lens={lens} sfx={sfx} surface="sheet"
              guide={{ row, onRow: setRow, full: phase === 'table' }} />}
      </section>
    </ChoiceSheet>
  );
}

export default function UnitFieldGuide({ guideId, T, sfx, lens, onClose, returnFocusRef }) {
  const { title, chapter } = GUIDES.find(guide => guide.id === guideId);
  if (guideId === 'pt') return <PressureGuide {...{ T, sfx, lens, chapter, onClose, returnFocusRef }} />;
  return (
    <ChoiceSheet T={T} label={title} side="right" roomy containPageScroll onClose={onClose} returnFocusRef={returnFocusRef}>
      <InteractiveStage kind="cycle" chapter={chapter} T={T} sfx={sfx} lens={lens} guide />
    </ChoiceSheet>
  );
}
