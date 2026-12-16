import { useEffect, useRef } from 'react';
import { NavigationButton } from './SheetNavigation.jsx';
import { PageFrame, PhasePane, StudyPageHeader } from './learningUI.jsx';
import { StudyPicker } from './StudyControls.jsx';
import { ChapterFigure, FIGURE_CHAPTERS, InteractiveStage } from './LearningVisual.jsx';
import { LAB_IDENTITIES } from './studyIdentity.js';
import SmartCompareCard from './SmartCompareCard.jsx';

const TOOLS = [
  ['pt', 'Boiling & pipe temperatures', 'P/T and pipe temperatures', 'Use pressure to find a boiling temperature.'],
  ['cycle', 'How cooling works', null, 'Trace where the heat goes.'],
  ['vac', 'Moisture or leak?', null, 'Watch the pressure after the pump is isolated.'],
  ['ozone', 'Earth’s shield', 'Ozone & ASHRAE', 'See what chlorine does to ozone.'],
  ['tank', 'Fill a tank', 'Cylinder fill', 'See why a recovery tank needs room at the top.'],
  ['rules', 'Which machine?', 'Certification types', 'Match the equipment to the certification.'],
  ['compare', 'Compare gases', null, 'Compare safety classes and properties.'],
  ['figures', 'Study diagrams', null, 'Look up a diagram from a lesson.'],
];

export default function LabPage({ T, tool, onTool, figure, onFigure, ptReading, lens, sfx, pair, onPair, onBack }) {
  const frame = useRef(null);
  const previousTool = useRef(tool);

  useEffect(() => {
    const changed = previousTool.current !== tool;
    previousTool.current = tool;
    if (!changed || tool !== 'cycle') return;

    // The floating dock is not part of the scrollport. Only adjust a fresh
    // picker selection; revisiting Lab keeps its existing scroll behavior.
    const task = requestAnimationFrame(() => {
      const diagram = frame.current?.querySelector('.kelvin-lab-cycle [data-study-art-light]');
      const dock = document.querySelector('.kelvin-mobile-dock nav');
      if (!diagram || !dock?.getClientRects().length) return;
      const art = diagram.getBoundingClientRect();
      const dockTop = dock.getBoundingClientRect().top;
      const targetBottom = dockTop - 8;
      const offset = Math.ceil(art.bottom - targetBottom);
      if (art.height && art.height <= targetBottom && offset > 0) {
        window.scrollBy({ top: offset, behavior: 'instant' });
      }
    });
    return () => cancelAnimationFrame(task);
  }, [tool]);

  return (
    <PageFrame tab="lab" frameRef={frame}>
      <StudyPageHeader title="Lab" id="kelvin-lab-title" T={T} leading={
        <NavigationButton label="Back to Path" onClick={onBack} />
      }>
        <StudyPicker T={T} iconOnly highlighted={false} label="Choose a lab" identities={LAB_IDENTITIES} value={tool} onChange={onTool}
          options={TOOLS.map(([key, learn, exam, hint]) => [key, lens === 'exam' ? exam ?? learn : learn, hint])} />
      </StudyPageHeader>
      <PhasePane phase={tool}>
        {tool === 'figures' && <div className="kelvin-study-flow">
          <StudyPicker T={T} concise label="Choose a diagram" value={figure}
            onChange={(chapter) => { sfx.tap(); onFigure(Number(chapter)); }} options={FIGURE_CHAPTERS} />
          <PhasePane phase={figure} fadeOnly>
            <ChapterFigure key={figure} chapter={figure} T={T} lens={lens} sfx={sfx} />
          </PhasePane>
        </div>}

        {tool === 'compare' ? <SmartCompareCard pair={pair} setPair={onPair} T={T} sfx={sfx} lens={lens} />
          : tool === 'figures' ? null
          : <InteractiveStage kind={tool} T={T} sfx={sfx} lens={lens} focused surface="canvas" ptReading={ptReading} />}
      </PhasePane>
    </PageFrame>
  );
}
