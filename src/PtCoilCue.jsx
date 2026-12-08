import { useId } from 'react';

// A small, original cutaway of the selected coil's outlet. The clamp stays
// on the outlet for both modes. Motion conveys direction, not flow speed.
export default function PtCoilCue({ liquid }) {
  const id = useId();
  const metal = 'var(--kelvin-inset-ink)';
  const tone = liquid ? 'var(--kelvin-amber-soft-ink)' : 'var(--kelvin-blue-data)';
  const pipe = 'M8 13H60a7 7 0 0 1 0 14H25a7 7 0 0 0 0 14H60a7 7 0 0 1 0 14H128';
  return <svg aria-hidden="true" viewBox="0 0 140 72" className="block h-auto w-full max-w-[9rem]">
    <defs>
      <linearGradient id={id + '-plate'} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor={tone} stopOpacity=".24"/><stop offset=".54" stopColor={tone} stopOpacity=".09"/><stop offset="1" stopColor={metal} stopOpacity=".14"/>
      </linearGradient>
      <linearGradient id={id + '-pipe'} x2="0%" y2="100%">
        <stop stopColor={metal} stopOpacity=".52"/><stop offset=".45" stopColor={tone}/><stop offset="1" stopColor={tone} stopOpacity=".68"/>
      </linearGradient>
    </defs>
    <path d="M18 9h48l9 7v47H18l-7-6V15z" fill={'url(#' + id + '-plate)'} />
    <path d="M18 11v47h53M25 14v42m8-42v42m8-42v42m8-42v42m8-42v42m8-42v42"
      fill="none" stroke={metal} strokeOpacity=".14" strokeWidth="2"/>
    <path d={pipe} fill="none" stroke={metal} strokeOpacity=".25" strokeWidth="7" strokeLinecap="round" transform="translate(0 1)"/>
    <path d={pipe} fill="none" stroke={'url(#' + id + '-pipe)'} strokeWidth="5" strokeLinecap="round"/>
    <path d={pipe} fill="none" stroke={metal} strokeOpacity=".58" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2 12"
      className="kelvin-pt-coil-flow" key={String(liquid)}/>
    <path d="m125 50 6 5-6 5" fill="none" stroke={tone} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M96 50V40q0-3 3-3h6" fill="none" stroke={metal} strokeWidth="2" strokeLinecap="round"/>
    <rect x="91" y="47" width="10" height="16" rx="4" fill={metal}/>
    <rect x="93" y="50" width="6" height="10" rx="2" fill={tone}/>
    <rect x="103" y="28" width="19" height="13" rx="4" fill={metal}/>
    <rect x="106" y="31" width="13" height="6" rx="2" fill={tone}/>
  </svg>;
}
