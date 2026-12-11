import { PageFrame, PhasePane, StudyPageHeader } from './learningUI.jsx';
import { StudyPicker } from './StudyControls.jsx';
import { ChapterFigure, FIGURE_CHAPTERS, InteractiveStage } from './LearningVisual.jsx';
import { LAB_IDENTITIES } from './studyIdentity.js';
import SmartCompareCard from './SmartCompareCard.jsx';

const TOOLS = [
  ['pt', 'Boiling & pipe temperatures', 'P/T and pipe temperatures'],
  ['cycle', 'How cooling works'],
  ['vac', 'Moisture or leak?'],
  ['ozone', 'Earth’s shield', 'Ozone & ASHRAE'],
  ['tank', 'Fill a tank', 'Cylinder fill'],
  ['rules', 'Which machine?', 'Certification types'],
  ['compare', 'Compare gases'],
  ['figures', 'Study diagrams'],
];

export default function LabPage({ T, tool, onTool, figure, onFigure, lens, sfx, pair, onPair }) {
  return (
    <PageFrame tab="lab">
      <StudyPageHeader title="Lab" T={T} identity="pressure">
        <StudyPicker T={T} concise previewDetails label="Choose a lab" identities={LAB_IDENTITIES} value={tool} onChange={onTool}
        options={TOOLS.map(([key, learn, exam]) => [key, lens === 'exam' ? exam ?? learn : learn])} />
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
          : <InteractiveStage kind={tool} T={T} sfx={sfx} lens={lens} focused />}
      </PhasePane>
    </PageFrame>
  );
}
