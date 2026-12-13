import { BookOpen } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { storyIdentity } from './studyIdentity.js';

const FEATURED = ['heat', 'tools', 'recovery', 'climate'];
const DESCRIPTIONS = {
  heat: 'Follow heat through a cooling system',
  tools: 'Gauges, vacuum readings, and cylinder fill',
  recovery: 'Recover, recycle, or reclaim?',
  climate: 'Two different ways gases affect the atmosphere',
  traps: 'Rules that are easy to mix up',
  nums: 'Numbers worth remembering',
  a2l: 'Flammability and cylinder labels',
  glide: 'Refrigerant blends and oils',
  focus: 'A short refresher',
};

export function StoryCatalog({ T, decks, onChoose, onClose, returnFocusRef }) {
  const byId = new Map(decks.map(deck => [deck.id, deck]));
  const ordered = [...FEATURED.map(id => byId.get(id)).filter(Boolean),
    ...decks.filter(deck => !FEATURED.includes(deck.id))];
  return <ChoiceSheet material="clear" T={T} label="All stories" icon={BookOpen} containPageScroll returnFocusRef={returnFocusRef} onClose={onClose}>
    <div role="group" aria-label="Choose a deck" className="kelvin-identity-group kelvin-sheet-directory">
      {ordered.map(deck => <IdentityRow key={deck.id} T={T} identity={storyIdentity(deck.id)}
        label={`${deck.label}, ${deck.items.length} cards`} title={deck.label} detail={DESCRIPTIONS[deck.id]}
        compact value={deck.items.length} valueNote="Cards" onClick={() => onChoose(deck)} />)}
    </div>
  </ChoiceSheet>;
}
