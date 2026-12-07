import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChartNoAxesCombined, ChevronRight, Crosshair, Table2 } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import UnitTwoWalkthrough from './UnitTwoWalkthrough.jsx';
import { useIso } from './appHooks.js';
import { ChapterFigure, InteractiveStage } from './LearningVisual.jsx';
import { IdentityGlyph, IdentityOrb, IdentityRow } from './StudyIdentity.jsx';

const UNITS = {
  u1: [{ id: 'machines', identity: 'equipment', short: 'Equipment types', title: 'Match machines to certification types', chapter: 2, stage: 'rules' }],
  u2: [
    { id: 'cycle', identity: 'cycle', short: 'Cycle', title: 'Cooling Cycle', chapter: 5, stage: 'cycle' },
    { id: 'pt', identity: 'ptTable', title: 'P/T Chart', chapter: 6 },
    { id: 'gauges', identity: 'pressure', title: 'Gauges', chapter: 7, stage: 'cycle' },
  ],
  u3: [
    { id: 'ozone', identity: 'ozone', title: 'Ozone', chapter: 9 },
    { id: 'safety', identity: 'safety', title: 'Safety classes', chapter: 10 },
    { id: 'blend', identity: 'blend', title: 'Bubble & dew', chapter: 11 },
  ],
  u4: [{ id: 'recovery', identity: 'storyRecovery', short: 'Recovery machine label', title: 'Read a recovery machine label', chapter: 14 }],
  u5: [
    { id: 'vacuum', identity: 'vacuum', title: 'Vacuum gauge', chapter: 15 },
    { id: 'cylinders', identity: 'tank', short: 'Cylinders', title: 'Cylinder markings', chapter: 16 },
  ],
};
const GUIDES = Object.values(UNITS).flat();
const clear = 'kelvin-glass-clear kelvin-canvas-control kelvin-choice-press';
const WALKTHROUGH_TITLE = 'Walk through pages 3–4';

export function GuideDepthCue({ T, identity = 'diagrams' }) {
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
    <span className="kelvin-guide-depth-art" ref={motion}><IdentityOrb identity={identity} T={T} compact /></span>
  </span>;
}

export function UnitFieldGuideHeader({ T, onOpen, unitId, title, headingId, progress }) {
  const entries = UNITS[unitId] ?? [];
  const walkthrough = unitId === 'u2';
  const primary = walkthrough ? { id: 'pages34', hint: 'Guided walkthrough · pp. 3–4', label: WALKTHROUGH_TITLE }
    : entries.length === 1 ? { id: entries[0].id, hint: entries[0].short, label: entries[0].title } : null;
  const identity = entries[0]?.identity ?? 'chapter';
  const shortcuts = entries.length > 1 ? entries : [];
  const titleContent = <>
    {walkthrough ? <GuideDepthCue T={T} identity={identity} /> : <IdentityOrb identity={identity} T={T} compact />}
    <span className="kelvin-trail-heading-copy">
      <span className="block kelvin-type-row-title">{title}</span>
      {primary && <span className={`block kelvin-type-small ${T.muted}`}>{primary.hint}</span>}
    </span>
    <span aria-label={`${progress[0]} of ${progress[1]} finished`} className={`kelvin-type-small tabular-nums ${T.muted}`}>
      {progress.join('/')}
    </span>
    {primary && <ChevronRight size={15} className="shrink-0" aria-hidden="true" />}
  </>;
  return (
    <header className={`kelvin-trail-unit-card ${clear}`}>
      <h2 className="min-w-0" id={headingId}>
        {primary
          ? <button type="button" aria-haspopup="dialog"
              aria-label={`${title}: ${primary.label}`}
              className="kelvin-trail-heading kelvin-choice-press focus-visible:outline-2"
              onClick={event => onOpen(primary.id, event.currentTarget)}>{titleContent}</button>
          : <span className="kelvin-trail-heading">{titleContent}</span>}
      </h2>
      {shortcuts.length > 0 && <div role="group" aria-label={`Unit ${unitId.slice(1)} field guide`}
        className="kelvin-trail-shortcuts" style={{ '--trail-shortcut-columns': shortcuts.length }}>
        {shortcuts.map(({ id, identity, title: name, short }) => <button type="button" key={id} aria-haspopup="dialog" aria-label={name}
          className="kelvin-trail-shortcut kelvin-choice-press kelvin-type-caption min-w-0 min-h-11 rounded-full px-1 py-1.5 focus-visible:outline-2"
          onClick={event => onOpen(id, event.currentTarget)}>
          <IdentityGlyph identity={identity} data-path-glyph={identity} size={14} strokeWidth={1.7} aria-hidden="true" />
          <span className="min-w-0">{short ?? name}</span>
        </button>)}
      </div>}
    </header>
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
