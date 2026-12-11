import { useId } from 'react';
import { StudyPicker } from './StudyControls.jsx';
import { StudyTool } from './learningUI.jsx';

const TRACK_IDENTITIES = { core: 'storyHeat', type1: 'hfc', type2: 'cycle', type3: 'vacuum' };
const TRACK_TOPICS = { core: 'Refrigeration foundations', type1: 'Small appliances',
  type2: 'Medium- and high-pressure equipment', type3: 'Low-pressure equipment' };

export function PathStart({ T, tracks, active, onSelect, onGuide, meet }) {
  const current = tracks.find(track => track.id === active);
  return <div className="kelvin-path-start">
    <StudyPicker T={T} label="Study track" value={active} onChange={onSelect} concise
      fit identities={TRACK_IDENTITIES} previewDetails
      options={tracks.map(({ id, title, done, total }) => [id, title, TRACK_TOPICS[id], `${done}/${total}`])}
      indicator={current && <TrackProgress done={current.done} total={current.total} />} />
    {onGuide && <StudyTool identity="guide" aria-haspopup="dialog" aria-label="Open Kelvin Guide" onClick={onGuide}>
      {meet ? 'Meet Kelvin' : 'Guide'}
    </StudyTool>}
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

export function HeatFlowPreview() {
  const heat = useId();
  const track = 'M39 17 H281';
  return <figure className="kelvin-heat-preview" aria-label="An air conditioner carries heat from indoors to outdoors">
    <svg viewBox="0 0 320 35" preserveAspectRatio="none" aria-hidden="true">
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
    </svg>
    <div aria-hidden="true" className="kelvin-type-small"><span>Indoors</span><span>Heat moves out</span><span>Outdoors</span></div>
  </figure>;
}
