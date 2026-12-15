import { useId } from 'react';

const ink = 'var(--kelvin-ink)';
const secondary = 'var(--kelvin-secondary)';
const blue = 'var(--kelvin-blue-soft-ink)';
const amber = 'var(--kelvin-amber-soft-ink)';
const titleCopy = [
  'Vacuum is measured in the system. The vacuum pump and micron gauge are shown at opposite sides of the system.',
  'The vacuum pump pulls on the system through a short, wide vacuum line.',
  'The micron gauge measures at the far side of the system, away from the pump.',
];
const targets = [[121,23,108,104],[6,31,105,99],[255,15,98,113]];
const label = { fill: ink, textAnchor: 'middle', fontSize: 15, fontWeight: 650 };

export default function VacuumStudyArtwork({ step, dark, contrast, onSelect, activation, vignette = false, decorative = false, reel = false }) {
  const title = useId();
  const metal = title + '-metal';
  const tone = step === 1 ? amber : blue;
  const focusCenter = [176,59,301][step];
  return <svg data-vacuum-study-step={step} viewBox="0 0 360 151" className={vignette ? 'kelvin-study-vignette block w-full' : 'block h-auto w-full'}
    role={decorative ? undefined : 'img'} aria-labelledby={decorative ? undefined : title} aria-hidden={decorative || undefined} focusable="false">
    <title id={title}>{titleCopy[step]}</title>
    <defs>
      <linearGradient id={metal} x2=".9" y2="1">
        <stop stopColor={dark ? '#455774' : '#DDE7F3'} />
        <stop offset="1" stopColor={dark ? '#222B3B' : '#A3B7CE'} />
      </linearGradient>
    </defs>
    <g aria-hidden="true">
      {activation > 0 && <ellipse key={activation} cx={focusCenter} cy="70" rx="53" ry="52" fill={tone} opacity=".19"
        className="kelvin-gauge-reading-feedback" pointerEvents="none" />}
      <path data-vacuum-study-pump-line d="M94 76h29" stroke={step === 1 ? amber : secondary} strokeOpacity={step === 1 || contrast ? 1 : '.67'} strokeWidth="7" strokeLinecap="round" />
      <path data-vacuum-study-gauge-line d={reel ? "M229 70h10q5 0 5-5v-6" : "M229 70h42q5 0 5-5v-6"} fill="none" stroke={step === 2 ? blue : secondary} strokeOpacity={step === 2 || contrast ? 1 : '.67'} strokeWidth="4" strokeLinecap="round" />

      <g data-vacuum-study-instrument="pump">
        <ellipse cx="57" cy="111" rx="39" ry="6" fill={ink} opacity=".15" />
        <path d="M35 57V41q0-4 4-4h34q4 0 4 4v16" fill="none" stroke={secondary} strokeWidth="5" strokeLinecap="round" />
        <rect x="19" y="56" width="78" height="49" rx="12" fill={`url(#${metal})`} />
        <path d="M25 105v5m63-5v5" stroke={secondary} strokeWidth="5" strokeLinecap="round" />
        <path d="M72 67h12m-12 7h12m-12 7h12m-12 7h12" stroke={secondary} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="27" y="64" width="38" height="32" rx="7" fill={dark ? '#1D2634' : '#EEF3F9'} />
        <circle cx="46" cy="80" r="9" fill="var(--kelvin-amber-soft)" stroke={amber} strokeWidth={step === 1 ? '2.5' : '1.25'} />
        <path d="M40 83q3-2 6 0t6 0" fill="none" stroke={amber} strokeWidth="1.5" strokeLinecap="round" />
      </g>

      <g data-vacuum-study-instrument="system">
        <rect x="123" y="40" width="107" height="67" rx="13" fill={`url(#${metal})`} />
        <rect x="133" y="51" width="87" height="44" rx="8" fill={dark ? '#192235' : '#F0F6FD'} />
        <path d="M144 59h60q4 0 4 5t-4 5h-58q-4 0-4 5t4 5h58q4 0 4 5t-4 5h-60"
          fill="none" stroke={blue} strokeOpacity={step === 0 || contrast ? 1 : '.73'} strokeWidth={step === 0 ? '3.6' : '2.6'} strokeLinecap="round" />
      </g>

      <g data-vacuum-study-instrument="gauge" transform={reel ? "translate(-32 0)" : undefined}>
        <rect x="274" y="27" width="53" height="66" rx="11" fill={`url(#${metal})`} />
        <rect x="281" y="36" width="39" height="33" rx="6" fill={dark ? '#16202D' : '#EEF3F9'} />
        <text x="301" y="58" textAnchor="middle" fontSize="16" fontWeight="700" fill={blue}>µm</text>
        <circle cx="301" cy="80" r="4.5" fill={dark ? '#9ABDF0' : '#37668F'} />
      </g>

      <g data-vacuum-study-active={step} fill="none" stroke={tone} strokeWidth="2.4" strokeLinecap="round">
        {step === 0 && <path d="M123 52q0-16 15-16h19M196 36h19q15 0 15 16" />}
        {step === 1 && <path d="M20 54q2-4 11-4h52q9 0 13 8" />}
        {step === 2 && <path transform={reel ? "translate(-32 0)" : undefined} d="M269 43v-5q0-15 14-15h13m10 0h11q15 0 15 15v5" />}
      </g>
      <text x="57" y="136" {...label}>Vacuum pump</text>
      <text x={reel ? 160 : 176} y="136" {...label}>System</text>
      <text x={reel ? 255 : 301} y="136" {...label}>Micron gauge</text>
      {onSelect && targets.map(([x,y,width,height], i) => <rect key={i} {...{x,y,width,height}} fill="transparent" data-diagram-part={i}
        className="cursor-pointer" onClick={() => onSelect(i)} />)}
    </g>
  </svg>;
}
