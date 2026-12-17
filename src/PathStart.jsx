import { useId } from 'react';
import { FlaskConical } from 'lucide-react';
import { StudyPicker } from './StudyControls.jsx';
import StudyIllustration from './StudyIllustration.jsx';
import TypeThreeArt from './TypeThreeArt.jsx';
import { SnapOrdersPreview } from './TypeTwoSnap.jsx';
import { LeakHistoryArt } from './TypeTwoLeak.jsx';
import { ChargeComparisonPreview } from './TypeTwoCharge.jsx';
import { IsolationCircuitArt } from './TypeTwoIsolation.jsx';
import RecoveryLookupArt from './RecoveryLookupArt.jsx';
import TypeRecordPreview from './TypeRecordPreview.jsx';
import AccessFittingArt from './AccessFittingArt.jsx';
import TypeVisual, { TypeOneNameplatePreview } from './TypeVisual.jsx';
import { MISSION_ILLUSTRATION } from './illustrationCatalog.js';
import { IdentityOrb } from './StudyIdentity.jsx';

const TYPE_PREVIEW_ART = {
  small: 'c2_2',
  'type2-class': 'c2_2',
  'type2-components': 'worksheet_vessel_lines', 'type2-pt': 'type2_pt',
};

export function PathChapterArt({ T, chapter, type = false }) {
  const image = type ? TYPE_PREVIEW_ART[chapter.id] : MISSION_ILLUSTRATION[chapter.id] ?? 'c2_2';
  const chillerPreview = type && ['type3-purge', 'type3-oil', 'type3-recover', 'type3-freeze', 'type3-warm'].includes(chapter.id);
  return <span className="kelvin-path-story-art" aria-hidden="true">
    {type && chapter.id === 'small-recover' ? <TypeVisual domain="type1" variant="recovery" preview />
      : type && chapter.id === 'small-safety' ? <TypeOneNameplatePreview />
      : type && (chapter.id === 'small-disposal' || chapter.id === 'type2-paper') ? <TypeRecordPreview disposal={chapter.id === 'small-disposal'} />
      : type && chapter.id === 'type2-recover' ? <RecoveryLookupArt />
      : type && chapter.id === 'type2-snap' ? <SnapOrdersPreview />
      : type && chapter.id === 'type2-leak' ? <LeakHistoryArt preview />
      : type && chapter.id === 'type2-charge' ? <ChargeComparisonPreview />
      : type && chapter.id === 'type2-exceptions' ? <IsolationCircuitArt split preview />
      : type && chapter.id === 'small-access' ? <AccessFittingArt closed preview /> : chillerPreview ? <TypeThreeArt lessonId={chapter.id} shown={chapter.id !== 'type3-recover'} staticPreview /> : image ? <StudyIllustration id={image} decorative />
      : <IdentityOrb T={T} identity={chapter.identity ?? 'chapter'} featured className="kelvin-path-story-orb" />}
  </span>;
}

const TRACK_IDENTITIES = { core: 'storyHeat', type1: 'hfc', type2: 'cycle', type3: 'vacuum' };
const TRACK_TOPICS = { core: 'Refrigeration foundations', type1: 'Small appliances',
  type2: 'Medium- and high-pressure equipment', type3: 'Low-pressure equipment' };

export function PathStart({ T, tracks, active, onSelect, onLab }) {
  const current = tracks.find(track => track.id === active);
  function switchTrack(value) {
    onSelect(value);
    // A different track starts at its own introduction, not at the old
    // track’s pixel offset. Let the picker close and restore focus first.
    if (window.matchMedia('(width < 48rem)').matches) {
      window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }
  }
  return <div className="kelvin-path-start kelvin-layer-chrome">
    <StudyPicker T={T} label="Study track" value={active} onChange={switchTrack} concise
      fit identities={TRACK_IDENTITIES} previewDetails
      options={tracks.map(({ id, title, done, total }) => [id, title, TRACK_TOPICS[id], `${done}/${total}`])}
      indicator={current && <TrackProgress done={current.done} total={current.total} />} />
    <button id="kelvin-path-lab" type="button" onClick={onLab}
      className="kelvin-path-lab kelvin-type-label kelvin-choice-press kelvin-glass-clear kelvin-canvas-control">
      <FlaskConical size={16} aria-hidden="true" /> Lab
    </button>
  </div>;
}

function TrackProgress({ done, total }) {
  return <span className="kelvin-track-progress kelvin-type-small tabular-nums">
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="7" pathLength="1" className="kelvin-track-progress-base" />
      {done > 0 && <circle cx="10" cy="10" r="7" pathLength="1" strokeDasharray={`${done / total} 1`} transform="rotate(-90 10 10)" />}
    </svg>
    <span aria-hidden="true">{done}/{total}</span>
    <span className="sr-only">{done} of {total} lessons finished</span>
  </span>;
}

export function HeatFlowPreview({ expanded = false }) {
  const heat = useId();
  const track = 'M39 17 H281';
  return <figure className="kelvin-heat-preview" data-expanded={expanded || undefined} aria-label="An air conditioner carries heat from indoors to outdoors">
    {expanded ? <StudyIllustration id="c5_1" decorative /> : <svg viewBox="0 0 320 35" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id={heat} x1="39" x2="281" y1="17" y2="17" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--kelvin-heat-inside)" />
        <stop offset="1" stopColor="var(--kelvin-heat-outside)" />
      </linearGradient></defs>
      <path d={track} stroke={`url(#${heat})`} strokeWidth="3" strokeLinecap="round" opacity=".35" />
      <path d={track} pathLength="1" stroke={`url(#${heat})`} strokeWidth="3" strokeLinecap="round" className="kelvin-heat-preview-transfer" />
      <g fill="none" stroke="var(--kelvin-heat-inside)" strokeWidth="2" strokeLinecap="round">
        <path d="M19 26V8m-8 13 16-8m-16 0 16 8" />
      </g>
      <path d="m174 12 6 5-6 5m11-10 6 5-6 5" fill="none" stroke={`url(#${heat})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="none" stroke="var(--kelvin-heat-outside)" strokeWidth="2" strokeLinecap="round">
        <circle cx="301" cy="17" r="4" />
        <path d="M301 7v2m0 16v2m-10-10h2m16 0h2m-17-7 2 2m10 10 2 2m0-14-2 2m-10 10-2 2" />
      </g>
    </svg>}
    <div aria-hidden="true" className="kelvin-type-small"><span>Indoors</span><span>Heat moves out</span><span>Outdoors</span></div>
  </figure>;
}
