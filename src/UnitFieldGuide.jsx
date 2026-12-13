import { NavigationGlyph } from './SheetNavigation.jsx';
import { useEffect, useRef, useState } from 'react';
import { Crosshair } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { PtReferenceContent } from './PtReferenceBrowser.jsx';
import UnitTwoWalkthrough from './UnitTwoWalkthrough.jsx';
import RefrigerationBasics from './RefrigerationBasics.jsx';
import { BASICS_ENTRY } from './refrigerationBasics.js';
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
    { id: 'safety', identity: 'safety', short: 'Safety', title: 'Safety classes', chapter: 10 },
    { id: 'blend', identity: 'blend', short: 'Blends', title: 'Bubble & dew', chapter: 11 },
  ],
  u4: [{ id: 'recovery', identity: 'storyRecovery', short: 'Recovery machine label', title: 'Read a recovery machine label', chapter: 14 }],
  u5: [
    { id: 'vacuum', identity: 'vacuum', short: 'Vacuum', title: 'Vacuum gauge', chapter: 15 },
    { id: 'cylinders', identity: 'tank', short: 'Cylinders', title: 'Cylinder markings', chapter: 16 },
  ],
};
const GUIDES = Object.values(UNITS).flat();
const clear = 'kelvin-glass-clear kelvin-canvas-control';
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

export function UnitFieldGuideHeader({ T, onOpen, unitId, title, headingId, progress, onTopics, fallbackIdentity = 'chapter' }) {
  const entries = UNITS[unitId] ?? [];
  const walkthrough = unitId === 'u2';
  const primary = walkthrough ? { id: 'pages34', hint: WALKTHROUGH_TITLE, label: WALKTHROUGH_TITLE }
    : entries.length === 1 ? { id: entries[0].id, hint: entries[0].short, label: entries[0].title } : null;
  const showTopics = !primary && Boolean(onTopics);
  const identity = unitId === 'u1' ? 'guide' : entries[0]?.identity ?? fallbackIdentity;
  const shortcuts = entries.length > 1 ? entries : [];
  const titleContent = <>
    {walkthrough ? <GuideDepthCue T={T} identity={identity} /> : <IdentityOrb identity={identity} T={T} compact quiet />}
    <span className="kelvin-trail-heading-copy">
      <span className="block kelvin-type-row-title">{title}</span>
      {(primary?.hint || showTopics) && <span className={`block kelvin-type-small ${T.muted}`}>{primary?.hint ?? "Browse lessons"}</span>}
    </span>
    <span aria-label={`${progress[0]} of ${progress[1]} finished`} className={`kelvin-type-small tabular-nums ${T.muted}`}>
      {progress.join('/')}
    </span>
    {(primary || showTopics) && <NavigationGlyph direction="disclosure" size={15} />}
  </>;
  return (
    <header className={`kelvin-trail-unit-card ${clear}`}>
      <h2 className="min-w-0" id={headingId}>
        {primary || showTopics
          ? <button type="button" aria-haspopup="dialog"
              aria-label={`${title}: ${primary?.label ?? 'Browse lessons'}`}
              className="kelvin-trail-heading kelvin-choice-press focus-visible:outline-2"
              onClick={event => primary ? onOpen(primary.id, event.currentTarget) : onTopics(unitId, event.currentTarget)}>{titleContent}</button>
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

const CHART_VIEWS = [
  ['table', 'ptTable', 'Manual study table', 'The Figure 2 rows used in this example.'],
  ['curve', 'pt', 'Practice with math', 'Use a simulated gauge and pipe thermometer.'],
  ['reference', 'refrigerantCollection', 'All P/T refrigerants', 'Look up a refrigerant in the ESCO 2026 table.'],
];

function PressureGuide({ T, sfx, lens, chapter, onClose, returnFocusRef, onBack, referenceFirst = false }) {
  const entry = referenceFirst ? 'reference' : 'example';
  const [phase, setPhase] = useState(entry);
  const [row, setRow] = useState(45);
  const [practiceRow, setPracticeRow] = useState(null);
  const [pickingGas, setPickingGas] = useState(false);
  const nextFocus = useRef(null);
  const pane = useRef(null);
  const toolsAction = useRef(null);
  const practiceAction = useRef(null);
  const workedAction = useRef(null);
  const referenceOffset = useRef(0);
  const exampleOffset = useRef(0);
  useIso(() => {
    if (!nextFocus.current) return;
    const scroller = pane.current?.closest('[data-kelvin-sheet-scroll]');
    if (scroller) scroller.scrollTop = phase === 'reference' && referenceFirst ? referenceOffset.current
      : phase === 'example' && ['practice', 'tools'].includes(nextFocus.current) ? exampleOffset.current : 0;
    const target = nextFocus.current === 'reference' ? workedAction.current
      : nextFocus.current === 'tools' ? toolsAction.current
      : nextFocus.current === 'practice' ? practiceAction.current
      : nextFocus.current.startsWith('view:') ? pane.current?.querySelector('[data-identity-action="' + nextFocus.current.slice(5) + '"]')
      : pane.current;
    target?.focus({ preventScroll: true });
    nextFocus.current = null;
  }, [phase, referenceFirst]);

  function go(target) {
    sfx.tap();
    const offset = pane.current?.closest('[data-kelvin-sheet-scroll]')?.scrollTop ?? 0;
    if (referenceFirst && phase === 'reference') referenceOffset.current = offset;
    if (phase === 'example') exampleOffset.current = offset;
    nextFocus.current = referenceFirst && target === 'reference' ? 'reference' :
      target === 'example' && phase === 'reference' ? 'pane' :
      target === 'example' ? phase : target === 'tools' && phase !== 'example' ? 'view:' + phase : 'pane';
    if (target === 'practice') setPracticeRow(null);
    if (target !== 'reference') setPickingGas(false);
    setPhase(target);
  }
  function back() {
    if (phase === 'reference' && pickingGas) setPickingGas(false);
    else if (referenceFirst && phase === 'example') go('reference');
    else go(phase === 'practice' || phase === 'tools' ? 'example' : 'tools');
  }

  const title = pickingGas ? 'Choose refrigerant' : ({ example: 'P/T Chart', practice: 'Practice lookup', tools: 'Chart tools',
    table: 'Manual study table', curve: 'Practice with math', reference: 'ESCO 2026 P/T reference' })[phase];
  const subpage = phase !== entry || pickingGas;
  const backLabel = pickingGas || (referenceFirst && phase === 'example') ? 'Back to reference'
    : phase === 'tools' || phase === 'practice' ? 'Back to example' : 'Back to chart tools';

  return (
    <ChoiceSheet T={T} fadeEdges label={title} side="right" roomy containPageScroll studyHeight contentKey={referenceFirst ? undefined : phase}
      onBack={subpage ? back : onBack} backLabel={subpage ? backLabel : 'Back to study diagrams'}
      onClose={onClose} onEscape={subpage ? back : undefined} returnFocusRef={returnFocusRef}>
      <section ref={pane} tabIndex={-1} aria-label={title} className="kelvin-study-flow focus:outline-none">
        {(referenceFirst || phase === 'reference') && <div hidden={phase !== 'reference'}>
          <PtReferenceContent T={T} initialMode="table" picker={pickingGas} setPicker={setPickingGas}
            afterRead={referenceFirst && <button ref={workedAction} type="button" onClick={() => go('example')}
              className="kelvin-choice-press min-h-11 px-2 kelvin-type-label underline underline-offset-4">Worked lookup example</button>} />
        </div>}
        {phase === 'tools' ? <>
          <div className="kelvin-identity-group">
            {CHART_VIEWS.map(([id, identity, label, detail]) => (
              <IdentityRow key={id} T={T} identity={identity} title={label} detail={detail} compact actionId={id} onClick={() => go(id)} />
            ))}
          </div>
        </> : phase === 'reference' ? null
          : phase === 'curve' ? <InteractiveStage kind="pt" chapter={chapter} T={T} sfx={sfx} lens={lens} />
          : <ChapterFigure chapter={chapter} T={T} lens={lens} sfx={sfx} surface="sheet"
              guide={phase === 'practice'
                ? { row: practiceRow, onRow: setPracticeRow, practice: true, unframed: true }
                : { row, onRow: setRow, full: phase === 'table', unframed: true }} />}
        {phase === 'example' && <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <button ref={practiceAction} type="button"
            className={`kelvin-choice-press flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-full px-4 py-2 kelvin-type-label ${T.primary}`}
            onClick={() => go('practice')}>
            <Crosshair size={16} className="shrink-0" aria-hidden="true" /><span>Try a lookup</span>
          </button>
          <button ref={toolsAction} type="button"
            className="kelvin-choice-press flex min-h-11 min-w-0 items-center gap-1 rounded-full px-3 py-2 kelvin-type-label"
            onClick={() => go('tools')}>
            <span>Chart tools</span><NavigationGlyph direction="disclosure" size={15} />
          </button>
        </div>}
      </section>
    </ChoiceSheet>
  );
}

export default function UnitFieldGuide({ guideId, T, sfx, lens, onClose, returnFocusRef, onChoose, onBack, restoreGuide, basicsProgress, onBasicsProgress, onFinishBasics, onContinueBasics, onBasicsMiss }) {
  if (guideId === BASICS_ENTRY) return <RefrigerationBasics progress={basicsProgress} onProgress={onBasicsProgress} onFinish={onFinishBasics} onContinue={onContinueBasics} onMiss={onBasicsMiss} {...{ T, sfx, lens, onClose, returnFocusRef }} />;
  if (guideId === 'pages34') return <UnitTwoWalkthrough {...{ T, sfx, lens, onClose, returnFocusRef, onBack }} />;
  if (guideId === 'index') return (
    <ChoiceSheet material="clear" T={T} fadeEdges label="Study diagrams" side="right" containPageScroll onClose={onClose} returnFocusRef={returnFocusRef}>
      <div className="kelvin-identity-group kelvin-sheet-directory" ref={el => {
        if (el && restoreGuide) queueMicrotask(() => el.querySelector(`[data-identity-action="${restoreGuide}"]`)?.focus({ preventScroll: true }));
      }}>
        <IdentityRow T={T} identity="diagrams" actionId="pages34" title={WALKTHROUGH_TITLE}
          detail="Cooling cycle, P/T chart, and gauges" onClick={() => onChoose('pages34')} />
        {GUIDES.map(({ id, identity, title }) =>
          <IdentityRow key={id} T={T} identity={identity} actionId={id} title={title} onClick={() => onChoose(id)} />)}
      </div>
    </ChoiceSheet>
  );
  const pressureReference = guideId === 'pt-reference';
  const { title, chapter, stage } = GUIDES.find(guide => guide.id === (pressureReference ? 'pt' : guideId));
  if (guideId === 'pt' || pressureReference)
    return <PressureGuide referenceFirst={pressureReference} {...{ T, sfx, lens, chapter, onClose, returnFocusRef, onBack }} />;
  return (
    <ChoiceSheet T={T} fadeEdges label={title} side="right" roomy containPageScroll onClose={onClose} returnFocusRef={returnFocusRef}
      className={guideId === 'machines' ? 'kelvin-content-sheet' : ''} onBack={onBack} backLabel="Back to study diagrams">
      {stage ? <InteractiveStage kind={stage} chapter={chapter} T={T} sfx={sfx} lens={lens} guide surface="sheet" />
        : <ChapterFigure chapter={chapter} T={T} sfx={sfx} lens={lens} surface="sheet" oneFigure />}
    </ChoiceSheet>
  );
}
