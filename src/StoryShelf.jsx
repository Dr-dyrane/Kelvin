import { BookOpen, ChevronRight } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { IdentityOrb, IdentityRow } from './StudyIdentity.jsx';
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

export function StoryShelf({ T, decks, onOpenStory, onOpenCatalog, catalogOpen }) {
  return <section aria-labelledby="kelvin-stories-title">
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2">
      <h2 className={`kelvin-type-label ${T.sub}`} id="kelvin-stories-title">Stories</h2>
      <button type="button" aria-haspopup="dialog" aria-expanded={catalogOpen}
        className={`kelvin-choice-press kelvin-type-label flex min-h-11 min-w-0 items-center gap-1.5 rounded-full px-3 ${T.glass}`}
        onClick={e => onOpenCatalog(e.currentTarget)}>
        All stories <ChevronRight size={15} aria-hidden="true" />
      </button>
    </div>
    <div className="kelvin-rail kelvin-story-rail" role="group" aria-label="Story decks">
      {decks.map(deck => <button key={deck.id} type="button" aria-label={`${deck.label}, ${deck.items.length} cards`}
        onClick={event => onOpenStory(deck, event.currentTarget)}
        className="kelvin-choice-press shrink-0 flex flex-col items-center gap-1.5">
        <span aria-hidden="true" className={`kelvin-story-ring kelvin-scroll-anchor size-14 rounded-full p-[3px] bg-gradient-to-tr ${deck.ring}`}>
          <IdentityOrb identity={storyIdentity(deck.id)} T={T} className="kelvin-scroll-ink" />
        </span>
        <span className="kelvin-type-caption">{deck.label}</span>
      </button>)}
    </div>
  </section>;
}

export function StoryCatalog({ T, decks, onChoose, onClose }) {
  const byId = new Map(decks.map(deck => [deck.id, deck]));
  const ordered = [...FEATURED.map(id => byId.get(id)).filter(Boolean),
    ...decks.filter(deck => !FEATURED.includes(deck.id))];
  return <ChoiceSheet T={T} label="All stories" icon={BookOpen} onClose={onClose}>
    <div role="group" aria-label="Choose a deck" className={`kelvin-identity-group ${T.sheetCard}`}>
      {ordered.map(deck => <IdentityRow key={deck.id} T={T} identity={storyIdentity(deck.id)}
        label={`${deck.label}, ${deck.items.length} cards`} title={deck.label} detail={DESCRIPTIONS[deck.id]}
        compact value={deck.items.length} valueNote="Cards" onClick={() => onChoose(deck)} />)}
    </div>
  </ChoiceSheet>;
}
