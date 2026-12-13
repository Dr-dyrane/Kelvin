import ChoiceSheet from './ChoiceSheet.jsx';
import LearningStepList from './LearningStepList.jsx';
import { unitTopics } from './unitTopics.js';

export default function UnitTopicsSheet({ unitId, currentId, T, lens, drafts, mastery, opener, onSelect, onClose }) {
  const unit = unitTopics(unitId, lens);
  if (!unit) return null;
  return <ChoiceSheet material="clear" T={T} fadeEdges label={unit.title} side="bottom" className="kelvin-content-sheet"
    subtitle="Lessons in this unit" returnFocusRef={opener} onClose={onClose}>
    <LearningStepList T={T} label="Unit lessons" currentId={currentId} onSelect={onSelect}
      steps={unit.lessons.map(({ id, number, title, identity }) => ({
        id, identity, title, detail: `Chapter ${number}`, completed: Boolean(mastery[id]?.ts),
        value: id === currentId ? 'Reading now' : drafts[id] ? 'Saved' : mastery[id]?.ts ? 'Review' : null,
      }))} />
  </ChoiceSheet>;
}
