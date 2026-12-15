import { useId } from 'react';

const ink = 'var(--kelvin-ink)';
const secondary = 'var(--kelvin-secondary)';

export default function SightGlassArtwork({ bubbles, wet, dark }) {
  const id = useId();
  const metal = id + '-metal';
  const liquid = id + '-liquid';
  const indicator = wet ? '#F6BD56' : '#56CF9B';
  return <svg viewBox="0 0 350 132" className="block h-auto w-full" role="img" aria-labelledby={id}
    data-sight-glass data-bubbles={bubbles} data-wet={wet}>
    <title id={id}>{`Sight-glass example: ${bubbles ? 'bubbles visible' : 'clear liquid'}, moisture indicator ${wet ? 'wet' : 'dry'}.`}</title>
    <defs>
      <linearGradient id={metal} x2="0" y2="1">
        <stop stopColor={dark ? '#8F9DB0' : '#EDF1F7'} />
        <stop offset=".6" stopColor={dark ? '#48576B' : '#A6B6C7'} />
        <stop offset="1" stopColor={dark ? '#263242' : '#697D93'} />
      </linearGradient>
      <linearGradient id={liquid} x2="0" y2="1">
        <stop stopColor="#236EAD" />
        <stop offset="1" stopColor="#123E6A" />
      </linearGradient>
    </defs>
    <g aria-hidden="true">
      <path d="M18 55H332" stroke="#A95F3D" strokeWidth="16" strokeLinecap="round" />
      <path d="M20 51H329" stroke="#F1BD96" strokeOpacity=".63" strokeWidth="3" strokeLinecap="round" />
      <rect x="42" y="19" width="266" height="72" rx="33" fill={`url(#${metal})`} />
      <rect x="60" y="29" width="230" height="52" rx="25" fill="#142333" />
      <rect x="64" y="33" width="222" height="44" rx="21" fill={`url(#${liquid})`} />
      <path d="M76 43Q81 38 94 38h154" stroke="#C7E9FF" strokeOpacity=".31" strokeWidth="2" fill="none" strokeLinecap="round" />
      {bubbles && <g data-sight-bubbles stroke="#E0F4FF" strokeWidth="1.8" fill="#E0F4FF" fillOpacity=".13">
        <circle cx="96" cy="60" r="5" /><circle cx="119" cy="48" r="3" /><circle cx="138" cy="61" r="7" />
        <circle cx="165" cy="52" r="4" /><circle cx="185" cy="63" r="3" />
      </g>}
      <circle cx="242" cy="55" r="17" fill="#173041" />
      <circle data-moisture-indicator cx="242" cy="55" r="12" fill={indicator} />
      <path d="M237 52q4-6 10-1" stroke="white" strokeOpacity=".72" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M126 81v17m116-17v17" stroke={secondary} strokeWidth="1.5" />
      <text x="126" y="114" textAnchor="middle" fill={ink} fontSize="14" fontWeight="650">{bubbles ? 'Bubbles visible' : 'Clear liquid'}</text>
      <text x="242" y="114" textAnchor="middle" fill={ink} fontSize="14" fontWeight="650">{wet ? 'Indicator: wet' : 'Indicator: dry'}</text>
    </g>
  </svg>;
}
