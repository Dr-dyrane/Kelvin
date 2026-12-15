import CoolingCutaway from './CoolingCutaway.jsx';
import { ChapterFigure, InteractiveStage } from './LearningVisual.jsx';
import { BASICS_CASE as CASE } from './refrigerationBasics.js';

export default function RefrigerationVisual({ topic, lens, sfx, T, row, onRow, full = false, cutaway = false, assessment, narrationFocus, guided = false, coolingCheckpoint, onCoolingCheckpoint, stageSurface }) {
  if (topic === 'chart') return <ChapterFigure chapter={6} lens={lens} T={T} sfx={sfx} surface="sheet"
    guide={{ row, onRow, full, assessment, narrationFocus }} />;
  if (topic === 'cycle' && cutaway) return <CoolingCutaway T={T} sfx={sfx} lens={lens} narrationFocus={narrationFocus} guided={guided} checkpoint={coolingCheckpoint} onCheckpoint={onCoolingCheckpoint} />;
  const manifold = topic === 'gauges' || topic === 'tools';
  return <InteractiveStage kind="cycle" chapter={manifold ? 7 : 5} lens={lens} T={T} sfx={sfx}
    guide={stageSurface !== 'canvas'} fixedView surface={stageSurface} sample={manifold ? CASE : undefined} />;
}
