import { useId } from 'react';

export default function EquipmentCutaway({ revealed, split, closeup = false, viewport, className = "block w-full max-w-[11rem] h-auto mx-auto" }) {
  const uid = useId();
  const ink = 'var(--kelvin-inset-ink)';
  const blue = 'var(--kelvin-blue-data)';
  const amber = 'var(--kelvin-amber-soft-ink)';
  const shell = 'url(#' + uid + '-shell)';
  const top = 'url(#' + uid + '-top)';
  const side = 'url(#' + uid + '-side)';
  return <svg aria-hidden="true" focusable="false" {...viewport} stroke="none" className={className} viewBox={closeup ? (split ? "8 10 136 106" : "19 22 116 86") : "0 0 160 116"}>
    <defs>
      <linearGradient id={uid + '-shell'} x2="0%" y2="100%">
        <stop stopColor={blue} stopOpacity=".56" /><stop offset="1" stopColor={blue} stopOpacity=".2" />
      </linearGradient>
      <linearGradient id={uid + '-top'}>
        <stop stopColor={ink} stopOpacity=".38" /><stop offset="1" stopColor={blue} stopOpacity=".5" />
      </linearGradient>
      <linearGradient id={uid + '-side'} x2="0%" y2="100%">
        <stop stopColor={blue} stopOpacity=".26" /><stop offset="1" stopColor={ink} stopOpacity=".16" />
      </linearGradient>
    </defs>
    {!split ? <g>
      <ellipse cx="77" cy="93" rx="53" ry="8" fill={blue} opacity=".13"/>
      <path d="M31 47 49 31h62l-16 16z" fill={top} />
      <path d="M95 47l16-16v42L95 89z" fill={side}/>
      <rect x="31" y="46" width="64" height="43" rx="4" fill={shell}/>
      <path d="M40 55h42m-42 5h42m-42 5h42m-42 5h42m-42 5h42m27-18 10-10m-10 17 10-10m-10 17 10-10"
        fill="none" stroke={ink} strokeOpacity=".44" strokeWidth="1.8" strokeLinecap="round"/>
      {!revealed && <circle cx="87" cy="81" r="2.2" fill={ink} opacity=".65"/>}
      {revealed && <g className="kelvin-mission-reveal">
        <rect x="38" y="52" width="50" height="31" rx="8" fill="var(--kelvin-inset)" fillOpacity=".78" />
        <path d="M47 58h31v15h-5v4H47z" fill="none" stroke={amber} strokeWidth="2.8" strokeLinejoin="round" pathLength="100" className="kelvin-mission-trace"/>
        <circle cx="53" cy="77" r="2.5" fill={amber}/>
      </g>}
    </g> : <g transform="translate(-160 0)">
      <ellipse cx="235" cy="102" rx="64" ry="7" fill={blue} opacity=".16"/>
      <path d="m206 63 13-10h57l-12 10z" fill={top}/>
      <path d="m264 63 12-10v36l-12 12z" fill={side}/>
      <rect x="206" y="62" width="58" height="39" rx="4" fill={shell}/>
      <circle cx="235" cy="82" r="13" fill={ink} opacity=".18"/>
      <path d="M234 81c-9 0-8-9-4-9 5 0 4 6 4 9m1 1c4 8-5 13-7 9-2-4 4-6 7-9m1 0c4-8 12-4 10 0-2 4-7 1-10 0" fill={ink} opacity=".56"/>
      <circle cx="235" cy="82" r="2.5" fill={ink} opacity=".72"/>
      <path d="M177 25l9-7h50l-7 7z" fill={top}/>
      <path d="m229 25 7-7v17l-7 6z" fill={side}/>
      <rect x="177" y="24" width="53" height="18" rx="3" fill={shell}/>
      <path d="M182 37h39" stroke={ink} strokeOpacity=".55" strokeWidth="2" strokeLinecap="round"/>
      <path d="M232 36h27q12 0 12 12v26" fill="none" stroke={revealed ? amber : blue} strokeWidth={revealed ? '3.1' : '1.8'}
        strokeOpacity={revealed ? 1 : '.44'} strokeLinecap="round" pathLength="100" className={revealed ? 'kelvin-mission-trace' : undefined}/>
      {revealed && <g className="kelvin-mission-reveal">
        <circle cx="271" cy="68" r="6" fill="none" stroke={amber} opacity=".46" strokeWidth="1.4"/>
        <circle cx="271" cy="68" r="2.8" fill={amber} />
      </g>}
    </g>}
  </svg>;
}
