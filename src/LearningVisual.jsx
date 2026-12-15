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

import { TP_ROWS, FIG6_ROWS } from './studyPtRows.js';
export { TP_ROWS, FIG6_ROWS } from './studyPtRows.js';

export const FIGURE_CHAPTERS = [[5, 'Cycle'], [6, 'P/T chart'], [7, 'Manifold'], [9, 'Ozone'], [10, 'Safety classes'],
  [11, 'Bubble & dew'], [13, 'Certification'], [14, 'Recovery'], [15, 'Vacuum & safety'], [16, 'Cylinders & shipping']];

export function ChapterFigure({ chapter, T, lens, sfx, surface = 'page', guide = false, oneFigure = false, unframed = false }) {
  if (chapter === 13) return <CredentialFigure T={T} surface={surface} />;
  if (chapter === 6 || chapter === 11) {
    return <LearningPtTable rows={chapter === 11 ? FIG6_ROWS : TP_ROWS}
      variant={chapter === 11 ? 'blend' : 'saturation'} T={T} lens={lens} surface={surface} guide={guide} unframed={unframed} />;
  }
  return <StudyFigures chapter={chapter} dark={T.dark} theme={T} lens={lens} onTap={sfx.tap} surface={surface} oneFigure={oneFigure} unframed={unframed} />;
}

export function LessonVisual({ chapter, stage, T, sfx, lens, useFigure, focused = false, surface }) {
  const [mode, setMode] = useState('live');
  if (!useFigure) return <InteractiveStage kind={stage} chapter={chapter} T={T} sfx={sfx} lens={lens} focused={focused} surface={surface} />;
  const choose = (m) => { sfx.tap(); setMode(m); };
  return (
    <section className="min-w-0 space-y-2" aria-label="Lesson visual">
      <SegmentedSwitch T={T} label="How to explore the diagram" options={[[ 'live', 'Try it' ], [ 'reference', surface === 'sheet' ? 'Diagram' : 'Study diagram' ]]}
        active={mode} onChange={choose} surface="wide" />
      <PhasePane phase={mode}>
        <div hidden={mode !== 'live'}><InteractiveStage kind={stage} chapter={chapter} T={T} sfx={sfx} lens={lens} focused={focused} surface={surface} /></div>
        {mode === 'reference' && <ChapterFigure chapter={chapter} T={T} lens={lens} sfx={sfx} surface={surface} unframed={surface === 'sheet'} />}
      </PhasePane>
    </section>
  );
}

const LIVE_STAGES = { pt: PtStage, cycle: CycleStage, vac: VacStage, ozone: OzoneStage, tank: TankStage, rules: RulesStage };

export function InteractiveStage({ kind, chapter, T, sfx, lens, focused = false, guide = false, fixedView, sample, surface, ptReading }) {
  const stageId = chapter === 7 ? 'cycle' : kind;
  const Stage = LIVE_STAGES[stageId] || RulesStage;
  return <Stage key={stageId + ':' + (chapter ?? 'lab')} T={T} sfx={sfx} lens={lens} chapter={chapter} focused={focused} guide={guide} surface={surface}
    {...(stageId === 'cycle' ? { fixedView, sample } : {})}
    {...(stageId === 'pt' ? { tpRows: TP_ROWS, fig6Rows: FIG6_ROWS, readingCheckpoint: ptReading } : {})} />;
}
