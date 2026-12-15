import { useId } from 'react';

const ink = 'var(--kelvin-ink)';
const sub = 'var(--kelvin-secondary)';
const cool = 'var(--kelvin-blue-soft-ink)';
const amber = 'var(--kelvin-amber-soft-ink)';
const caption = { textAnchor: 'middle', fontSize: 15, fontWeight: 650, fill: ink };

const descriptions = [
  'Recovery machine with a sample equipment label beside two separate, reusable cylinders.',
  'Sample equipment label on the machine body, not a real certification mark.',
  'Two separate reusable recovery cylinders, each with its own contents tag.',
];

function RecoveryCylinder({ x, number, rim, body }) {
  return <g transform={`translate(${x} 24)`} data-recovery-cylinder={number}>
    <path d="M10 22V9h28v13M16 13h16" fill="none" stroke={rim} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M23 19V7m-5 1h10" fill="none" stroke={sub} strokeWidth="3" strokeLinecap="round" />
    <path d="M2 38c0-12 10-20 22-20s22 8 22 20v43q0 7-8 7H10q-8 0-8-7Z" fill={body} />
    <path d="M2 39c0-12 9-21 22-21s22 9 22 21Z" fill={rim} />
    <path d="M8 43v35m1 6h30" stroke={ink} strokeOpacity=".22" strokeWidth="2" strokeLinecap="round" />
    <rect x="10" y="49" width="28" height="21" rx="4" fill="var(--kelvin-blue-soft)" />
    <text x="24" y="64" textAnchor="middle" fill={cool} fontSize="12" fontWeight="700">{number}</text>
  </g>;
}

export default function RecoveryStudyArtwork({ step, dark, contrast, onSelect, activation, machineOnly = false, decorative = false, reel = false }) {
  const id = useId();
  const machine = id + '-machine', metal = id + '-metal', light = id + '-light';
  const tone = step === 1 ? amber : cool;
  return <svg data-recovery-study-step={step} viewBox={machineOnly ? (reel ? '4 10 194 135' : '4 10 174 135') : '0 0 340 145'}
    className={machineOnly ? 'kelvin-study-vignette block w-full' : 'block h-auto w-full'}
    role={decorative ? undefined : 'img'} aria-labelledby={decorative ? undefined : id} aria-hidden={decorative || undefined} focusable="false">
    <title id={id}>{descriptions[step]}</title>
    <defs>
      <linearGradient id={machine} x2=".9" y2="1">
        <stop stopColor={dark ? '#4E6076' : '#C4D4E5'} />
        <stop offset="1" stopColor={dark ? '#252D3C' : '#9CAFC5'} />
      </linearGradient>
      <linearGradient id={metal} x2="1" y2=".65">
        <stop stopColor={dark ? '#A1A9B6' : '#D7DFE6'} />
        <stop offset="1" stopColor={dark ? '#525B69' : '#98A8BA'} />
      </linearGradient>
      <radialGradient id={light}>
        <stop stopColor={tone} stopOpacity={contrast ? '.18' : '.21'} />
        <stop offset="1" stopColor={tone} stopOpacity="0" />
      </radialGradient>
    </defs>
    <g aria-hidden="true">
      <ellipse cx={step === 2 ? '263' : '91'} cy="77" rx={step === 1 ? '88' : '103'} ry="65" fill={`url(#${light})`} />
      <ellipse cx="91" cy="115" rx="70" ry="7" fill={ink} opacity=".13" />
      <path d="M55 38V27q0-8 8-8h51q8 0 8 8v11" fill="none" stroke={sub} strokeWidth="6" strokeLinecap="round" />
      <rect x="19" y="35" width="146" height="76" rx="12" fill={`url(#${machine})`} />
      <path d="M32 42h121" stroke="white" strokeOpacity=".23" strokeWidth="2" strokeLinecap="round" />
      <rect x="29" y="48" width="74" height="49" rx="7" fill={dark ? '#1B202A' : '#EBF0F5'} />
      <path d="M39 58h30m-30 7h30m-30 7h30m-30 7h30m-30 7h30" fill="none" stroke={sub} strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="86" cy="63" r="7" fill={dark ? '#303D52' : '#C3D2E2'} stroke={sub} />
      <path d="M86 65v-5" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="86" cy="83" r="5" fill="#0862B1" />
      <rect x="109" y="62" width="46" height="24" rx="4" fill={step === 1 ? 'var(--kelvin-amber-soft)' : (dark ? '#272F3D' : '#ECF0F3')} />
      <text x="132" y="78" textAnchor="middle" fill={step === 1 ? amber : ink} fontSize="10.5" fontWeight="750">LABEL</text>
      <path d="M33 109v7m115-7v7" fill="none" stroke={sub} strokeWidth="5" strokeLinecap="round" />
      <g data-recovery-focus={step}>
        {step === 0 && <path d="M14 49v-6q0-13 13-13h22m99 0h9q13 0 13 13v6" fill="none" stroke={tone} strokeWidth="2.5" strokeLinecap="round" />}
        {step === 1 && <rect x="106" y="59" width="52" height="30" rx="6" fill="none" stroke={tone} strokeWidth="2" />}
        {step === 2 && <path d="M204 117h115" fill="none" stroke={tone} strokeWidth="2.5" strokeLinecap="round" />}
      </g>
      {!machineOnly && <>
      <RecoveryCylinder x={208} number={1} rim="#D7A51B" body={`url(#${metal})`} />
      <RecoveryCylinder x={267} number={2} rim="#D7A51B" body={`url(#${metal})`} />
      <text x="263" y="137" {...caption}>Separate cylinders</text></>}
      <text x={reel ? 75 : 92} y="137" {...caption}>Recovery machine</text>
      {activation > 0 && <g key={activation} pointerEvents="none" className="kelvin-gauge-reading-feedback">
        <ellipse cx={step === 0 ? '91' : step === 1 ? '132' : '263'} cy={step === 1 ? '74' : '72'}
          rx={step === 0 ? '78' : step === 1 ? '26' : '63'} ry={step === 1 ? '17' : '48'} fill={tone} opacity=".10" />
      </g>}
      {onSelect && [[12,15,160,121],[104,54,56,40],[198,13,123,123]].map(([x,y,width,height], i) =>
        <rect key={i} x={x} y={y} width={width} height={height} fill="transparent" data-diagram-part={i}
          className="cursor-pointer" onClick={() => onSelect(i)} />)}
    </g>
  </svg>;
}
