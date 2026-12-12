import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { unitTopics } from './unitTopics.js';

export default function UnitTopicsSheet({ unitId, currentId, T, lens, drafts, mastery, opener, onSelect, onClose }) {
  const unit = unitTopics(unitId, lens);
  if (!unit) return null;
  return <ChoiceSheet T={T} fadeTop label={unit.title} side="bottom" className="kelvin-content-sheet"
    subtitle="Lessons in this unit" returnFocusRef={opener} onClose={onClose}>
    <ul className="kelvin-identity-group kelvin-sheet-directory" aria-label="Unit lessons">
      {unit.lessons.map(({ id, number, title, identity }) => {
        const current = id === currentId;
        const value = current ? 'Reading now' : drafts[id] ? 'Resume' : mastery[id]?.ts ? 'Review' : null;
        return <li key={id}><IdentityRow T={T} identity={identity} compact title={title}
          detail={`Chapter ${number}`} value={value} currentPage={current} affordance={!current}
          onClick={() => onSelect(id)} /></li>;
      })}
    </ul>
  </ChoiceSheet>;
}
