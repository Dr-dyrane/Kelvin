import { useState } from 'react';
import { PhasePane, SegmentedSwitch } from './learningUI.jsx';
import StudyFigures from './StudyFigures.jsx';
import LearningPtTable from './LearningPtTable.jsx';
import { CredentialFigure } from './StudyReference.jsx';
import PtStage from './PtStage.jsx';
import CycleStage from './CycleStage.jsx';
import VacStage from './VacStage.jsx';
import OzoneStage from './OzoneStage.jsx';
import TankStage from './TankStage.jsx';
import RulesStage from './RulesStage.jsx';

export const TP_ROWS = [
  [0,'24.0','48.6','49.2'],[5,'28.2','55.2','56.1'],[10,'32.8','62.3','63.5'],[15,'37.7','70.0','71.5'],
  [20,'43.0','78.3','80'],[25,'48.8','87.3','89.2'],[30,'54.9','96.8','99.1'],[35,'61.5','107','109.7'],
  [40,'68.5','118','121'],[45,'76.0','130','133.1'],[50,'84.0','142','145.9'],[55,'92.6','155','159.6'],
  [60,'102','170','174.2'],[65,'111','185','189.6'],[70,'121','201','206'],[75,'132','217','223.4']
];
export const FIG6_ROWS = [[-25,'20.1','18.5'],[-20,'24.3','22.6'],[-15,'28.9','27.0'],[-10,'33.9','31.8'],[-5,'39.4','37.0'],[0,'45.3','42.7'],[2,'47.8','45.1'],[4,'50.3','47.6'],[6,'53.0','50.1'],[8,'55.7','52.7']];

export const FIGURE_CHAPTERS = [[5, 'Cycle'], [6, 'P/T chart'], [7, 'Manifold'], [9, 'Ozone'], [10, 'Safety classes'],
  [11, 'Bubble & dew'], [13, 'Certification'], [14, 'Recovery'], [15, 'Vacuum & safety'], [16, 'Cylinders & shipping']];

export function ChapterFigure({ chapter, T, lens, sfx, surface = 'page', guide = false, oneFigure = false }) {
  if (chapter === 13) return <CredentialFigure T={T} surface={surface} />;
  if (chapter === 6 || chapter === 11) {
    return <LearningPtTable rows={chapter === 11 ? FIG6_ROWS : TP_ROWS}
      variant={chapter === 11 ? 'blend' : 'saturation'} T={T} lens={lens} surface={surface} guide={guide} />;
  }
  return <StudyFigures chapter={chapter} dark={T.dark} theme={T} lens={lens} onTap={sfx.tap} surface={surface} oneFigure={oneFigure} />;
}

export function LessonVisual({ chapter, stage, T, sfx, lens, useFigure, focused = false }) {
  const [mode, setMode] = useState('live');
  if (!useFigure) return <InteractiveStage kind={stage} chapter={chapter} T={T} sfx={sfx} lens={lens} focused={focused} />;
  const choose = (m) => { sfx.tap(); setMode(m); };
  return (
    <section className="min-w-0 space-y-2" aria-label="Lesson visual">
      <SegmentedSwitch T={T} label="How to explore the diagram" options={[[ 'live', 'Try it' ], [ 'reference', 'Study diagram' ]]}
        active={mode} onChange={choose} surface="wide" />
      <PhasePane phase={mode}>
        <div hidden={mode !== 'live'}><InteractiveStage kind={stage} chapter={chapter} T={T} sfx={sfx} lens={lens} focused={focused} /></div>
        {mode === 'reference' && <ChapterFigure chapter={chapter} T={T} lens={lens} sfx={sfx} />}
      </PhasePane>
    </section>
  );
}

const LIVE_STAGES = { pt: PtStage, cycle: CycleStage, vac: VacStage, ozone: OzoneStage, tank: TankStage, rules: RulesStage };

export function InteractiveStage({ kind, chapter, T, sfx, lens, focused = false, guide = false, sample }) {
  const stageId = chapter === 7 ? 'cycle' : kind;
  const Stage = LIVE_STAGES[stageId] || RulesStage;
  return <Stage key={stageId} T={T} sfx={sfx} lens={lens} chapter={chapter} focused={focused} guide={guide}
    {...(stageId === 'cycle' && sample ? { sample } : {})}
    {...(stageId === 'pt' ? { tpRows: TP_ROWS, fig6Rows: FIG6_ROWS } : {})} />;
}
