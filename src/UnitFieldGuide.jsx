import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChartNoAxesCombined, ChevronRight, Crosshair, Table2 } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import UnitTwoWalkthrough from './UnitTwoWalkthrough.jsx';
import { useIso } from './appHooks.js';
import { ChapterFigure, InteractiveStage } from './LearningVisual.jsx';
import { IdentityOrb, IdentityRow } from './StudyIdentity.jsx';

const UNITS = {
  u1: [{ id: 'machines', identity: 'equipment', title: 'Match machines to certification types', chapter: 2, stage: 'rules' }],
  u2: [
    { id: 'cycle', identity: 'cycle', title: 'Cooling Cycle', chapter: 5, stage: 'cycle' },
    { id: 'pt', identity: 'pt', title: 'P/T Chart', chapter: 6 },
    { id: 'gauges', identity: 'pressure', title: 'Gauges', chapter: 7, stage: 'cycle' },
  ],
  u3: [
    { id: 'ozone', identity: 'ozone', title: 'Ozone', chapter: 9 },
    { id: 'safety', identity: 'safety', title: 'Safety classes', chapter: 10 },
    { id: 'blend', identity: 'blend', title: 'Bubble & dew', chapter: 11 },
  ],
  u4: [{ id: 'recovery', identity: 'refrigerant', title: 'Read a recovery machine label', chapter: 14 }],
  u5: [
    { id: 'vacuum', identity: 'vacuum', title: 'Vacuum gauge', chapter: 15 },
    { id: 'cylinders', identity: 'tank', title: 'Cylinder markings', chapter: 16 },
  ],
};
const GUIDES = Object.values(UNITS).flat();
const clear = 'kelvin-glass-clear kelvin-canvas-control kelvin-choice-press';
const WALKTHROUGH_TITLE = 'Walk through pages 3–4';

export function GuideDepthCue({ T }) {
  const motion = useRef(null);
  useEffect(() => {
    const art = motion.current;
    const anchor = art?.closest('button');
    if (!anchor || typeof IntersectionObserver === 'undefined') return undefined;
    // Watch the stationary button, not the art that moves.
    const observer = new IntersectionObserver(([entry]) => {
      art.toggleAttribute('data-near', entry.isIntersecting && entry.intersectionRatio >= .5);
    }, { rootMargin: '-18% 0px -24% 0px', threshold: [.5] });
    observer.observe(anchor);
    return () => observer.disconnect();
  }, []);
  return <span className="kelvin-guide-depth-slot" aria-hidden="true">
    <span className="kelvin-guide-depth-art" ref={motion}><IdentityOrb identity="diagrams" T={T} compact /></span>
  </span>;
}

export function UnitFieldGuideLinks({ T, onOpen, unitId }) {
  const entries = UNITS[unitId] ?? [];
  if (!entries.length) return null;
  const single = entries.length === 1;
  return (
    <>
    {unitId === 'u2' && <button type="button" aria-haspopup="dialog" onClick={event => onOpen('pages34', event.currentTarget)}
      className={`${clear} mt-2 flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl px-3 py-2 text-left`}>
      <GuideDepthCue T={T} />
      <span className="min-w-0 flex-1">
        <span className="block kelvin-type-row-title">{WALKTHROUGH_TITLE}</span>
        <span className={`block kelvin-type-caption ${T.muted}`}>From the cooling loop to the gauges</span>
      </span>
      <ChevronRight size={15} className="shrink-0" aria-hidden="true" />
    </button>}
    <div role="group" aria-label={`Unit ${unitId.slice(1)} field guide`}
      className={`mt-2 mb-1 grid gap-1.5 ${single ? 'grid-cols-1' : entries.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
      {entries.map(({ id, identity, title }) => (
        <button type="button" key={id} aria-haspopup="dialog"
          className={`${clear} min-w-0 min-h-11 rounded-2xl focus-visible:outline-2 ${single
            ? 'flex items-center gap-2 px-3 py-2 text-left' : 'grid justify-items-center content-start gap-1 px-1 py-2 text-center'}`}
          onClick={event => onOpen(id, event.currentTarget)}>
          <IdentityOrb identity={identity} T={T} compact />
          <span className={`kelvin-type-caption ${single ? 'min-w-0 flex-1' : ''}`}>{title}</span>
          {single && <ChevronRight size={15} aria-hidden="true" className="shrink-0" />}
        </button>
      ))}
    </div>
    </>
  );
}

function PressureGuide({ T, sfx, lens, chapter, onClose, returnFocusRef }) {
  const [phase, setPhase] = useState('example');
  const [row, setRow] = useState(45);
  const [practiceRow, setPracticeRow] = useState(null);
  const nextFocus = useRef(null);
  const pane = useRef(null);
  const tableAction = useRef(null);
  const curveAction = useRef(null);
  const practiceAction = useRef(null);
  useIso(() => {
    if (!nextFocus.current) return;
    const target = nextFocus.current === 'table' ? tableAction.current
      : nextFocus.current === 'curve' ? curveAction.current
      : nextFocus.current === 'practice' ? practiceAction.current : pane.current;
    target?.focus({ preventScroll: true });
    nextFocus.current = null;
  }, [phase]);

  function go(target) {
    sfx.tap();
    nextFocus.current = target === 'example' ? phase : 'pane';
    if (target === 'practice') setPracticeRow(null);
    setPhase(target);
  }

  const action = `kelvin-choice-press min-w-0 min-h-11 flex items-center justify-center gap-2 rounded-full px-3 py-2 kelvin-type-caption kelvin-canvas-control kelvin-glass-clear`;
  const footer = phase === 'example' ? (
    <div className="grid grid-cols-3 gap-1.5">
      <button ref={practiceAction} type="button" className={action + ' !px-1 gap-1'} onClick={() => go('practice')}><Crosshair size={15} className="shrink-0" aria-hidden="true" />Try a lookup</button>
      <button ref={tableAction} type="button" className={action + ' !px-1 gap-1'} onClick={() => go('table')}><Table2 size={15} className="shrink-0" aria-hidden="true" />Full table</button>
      <button ref={curveAction} type="button" className={action + ' !px-1 gap-1'} onClick={() => go('curve')}><ChartNoAxesCombined size={15} className="shrink-0" aria-hidden="true" />Live curve</button>
    </div>
  ) : (
    <button type="button" className={action} onClick={() => go('example')}><ArrowLeft size={16} aria-hidden="true" />Back to example</button>
  );

  return (
    <ChoiceSheet T={T} label="P/T Chart" side="right" roomy containPageScroll studyHeight footer={footer} contentKey={phase}
      onClose={onClose} onEscape={phase === 'example' ? undefined : () => go('example')} returnFocusRef={returnFocusRef}>
      <section ref={pane} tabIndex={-1} aria-label={phase === 'table' ? 'Full P/T table' : phase === 'curve' ? 'Live P/T curve' : phase === 'practice' ? 'Practice lookup' : 'Worked example'} className="min-w-0 focus:outline-none">
          {phase === 'curve'
            ? <InteractiveStage kind="pt" chapter={chapter} T={T} sfx={sfx} lens={lens} />
            : <ChapterFigure chapter={chapter} T={T} lens={lens} sfx={sfx} surface="sheet"
              guide={phase === 'practice'
                ? { row: practiceRow, onRow: setPracticeRow, practice: true }
                : { row, onRow: setRow, full: phase === 'table' }} />}
      </section>
    </ChoiceSheet>
  );
}

export default function UnitFieldGuide({ guideId, T, sfx, lens, onClose, returnFocusRef, onChoose }) {
  if (guideId === 'pages34') return <UnitTwoWalkthrough {...{ T, sfx, lens, onClose, returnFocusRef }} />;
  if (guideId === 'index') return (
    <ChoiceSheet T={T} label="Study diagrams" side="right" containPageScroll onClose={onClose} returnFocusRef={returnFocusRef}>
      <div className={`kelvin-identity-group ${T.sheetCard}`}>
        <IdentityRow T={T} identity="diagrams" title={WALKTHROUGH_TITLE}
          detail="Cooling cycle, P/T chart, and gauges" onClick={() => onChoose('pages34')} />
        {GUIDES.map(({ id, identity, title }) =>
          <IdentityRow key={id} T={T} identity={identity} title={title} onClick={() => onChoose(id)} />)}
      </div>
    </ChoiceSheet>
  );
  const { title, chapter, stage } = GUIDES.find(guide => guide.id === guideId);
  if (guideId === 'pt') return <PressureGuide {...{ T, sfx, lens, chapter, onClose, returnFocusRef }} />;
  return (
    <ChoiceSheet T={T} label={title} side="right" roomy containPageScroll onClose={onClose} returnFocusRef={returnFocusRef}>
      {stage ? <InteractiveStage kind={stage} chapter={chapter} T={T} sfx={sfx} lens={lens} guide />
        : <ChapterFigure chapter={chapter} T={T} sfx={sfx} lens={lens} surface="sheet" oneFigure />}
    </ChoiceSheet>
  );
}
