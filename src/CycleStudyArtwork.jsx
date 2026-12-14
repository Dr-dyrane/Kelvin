import { useId } from 'react';

const PARTS = [
  { x: 92, y: 63, name: 'Compressor', label: 23, d: 'M112 63H251', arrow: 'M177 58l7 5-7 5', state: 'Hot vapor', sx: 183, sy: 49 },
  { x: 278, y: 63, name: 'Condenser', label: 23, d: 'M278 84V147', arrow: 'M273 127l5 7 5-7', state: 'Liquid', sx: 253, sy: 119, anchor: 'end' },
  { x: 278, y: 168, name: 'Metering device', label: 213, d: 'M254 168H120', arrow: 'M190 163l-7 5 7 5', state: 'Liquid + vapor', sx: 186, sy: 193 },
  { x: 92, y: 168, name: 'Evaporator', label: 213, d: 'M92 145V85', arrow: 'M87 113l5-7 5 7', state: 'Cool vapor', sx: 115, sy: 119, anchor: 'start' },
];
const INK = 'var(--kelvin-ink)';
const SUB = 'var(--kelvin-secondary)';

function Hardware({ index, tone }) {
  const style = { fill: 'none', stroke: tone, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (index === 0) return <g {...style}>
    <path d="M15 0h5M0 22V11m-16 5h11m10 0h11m-27 0v-5m22 5v-5" />
    <path d="M-15 11v-8c0-9 6-15 15-15S15-6 15 3v8Z" fill={tone} fillOpacity=".12" />
    <path d="M-9 0c1-5 4-8 9-8" opacity=".68" />
  </g>;
  if (index === 2) return <g {...style}>
    <path d="M-24 0h8m32 0h4v-11q0-10-12-10H0M-16-8 16 8v-16L-16 8ZM0-1v-12m-5 0h10" />
  </g>;
  return <g {...style} transform={index === 3 ? 'rotate(180)' : undefined}>
    <path d="M-28 0h12v-8q0-4 5-4h22q5 0 5 4t-5 4h-22q-5 0-5 4t5 4h22q5 0 5 4t-5 4H4q-4 0-4 4v7" />
    <path d="M-7-16v32m7-32v32m7-32v32" strokeWidth="1.2" opacity=".52" />
  </g>;
}

export default function CycleStudyArtwork({ step, dark, contrast, onSelect, activation }) {
  const title = useId();
  const tone = dark ? ['#FF8496', '#FFD070', '#58D9AF', '#75BCFF'] : ['#A91E3B', '#805014', '#087153', '#075CA8'];
  const shell = dark ? '#20222B' : '#FAF9FC';
  return <svg viewBox="0 0 370 226" className="block h-auto w-full" role="img" aria-labelledby={title}>
    <title id={title}>Refrigerant flows from compressor to condenser, metering device, evaporator, and back to the compressor. Heat goes in at the evaporator and out at the condenser.</title>
    <g aria-hidden="true">
      {PARTS.map(({ name, d, arrow, state, sx, sy, anchor }, i) => {
        const active = step === i;
        return <g key={name}>
          <path d={d} fill="none" stroke={tone[i]} strokeWidth={active ? 8 : 5} strokeOpacity={active ? '.25' : '.13'} strokeLinecap="round" />
          <path d={d} data-study-cycle-active={active || undefined} fill="none" stroke={tone[i]} strokeWidth={active ? 3.2 : 2.2}
            strokeDasharray={i === 2 ? '2 4' : undefined} strokeLinecap="round" opacity={active || contrast ? 1 : .84} />
          <path d={arrow} fill="none" stroke={tone[i]} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
          <text x={sx} y={sy} textAnchor={anchor ?? 'middle'} fill={tone[i]} fontSize="12.5" fontWeight="650">{state}</text>
        </g>;
      })}
      {activation > 0 && <path key={activation} d={PARTS[step].d} pathLength="1" pointerEvents="none"
        className="kelvin-cycle-flow-feedback" stroke={tone[step]} fill="none" strokeWidth="5" strokeLinecap="round" strokeDasharray=".22 1.22" />}
      <g fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M313 63h34m-7-5 7 5-7 5" stroke={tone[0]} />
        <path d="M22 168h32m-7-5 7 5-7 5" stroke={tone[3]} />
      </g>
      <g fontSize="11.5" fontWeight="650">
        <text x="331" y="85" textAnchor="middle" fill={tone[0]}>Heat out</text>
        <text x="36" y="190" textAnchor="middle" fill={tone[3]}>Heat in</text>
      </g>
      <g fill={shell} strokeWidth="1.6">
        <rect x="86" y="125" width="12" height="17" rx="4" stroke={tone[3]} />
        <rect x="272" y="94" width="12" height="21" rx="4" stroke={tone[1]} />
        <circle cx="278" cy="122" r="3.8" stroke={tone[1]} />
      </g>
      {step === 3 && <text x="78" y="137" textAnchor="end" fill={SUB} fontSize="10.5">Accumulator</text>}
      {step === 1 && <g fill={SUB} fontSize="10.5">
        <text x="289" y="105">Receiver</text><text x="289" y="128">Sight glass</text>
      </g>}
      {PARTS.map(({ x, y, name, label }, i) => <g key={name}>
        <text x={x} y={label} fill={INK} textAnchor="middle" fontSize="14.5" fontWeight={step === i ? '750' : '600'}>{name}</text>
        <g transform={`translate(${x} ${y})`}>
          {step === i && <circle r="29" fill={tone[i]} opacity={dark ? '.17' : '.10'} />}
          <circle r="24" fill={shell} />
          {step === i && <circle r="24" fill="none" stroke={tone[i]} strokeWidth="1.7" />}
          <Hardware index={i} tone={tone[i]} />
        </g>
        <circle cx={x} cy={y} r="29" data-diagram-part={i} fill="transparent" className="cursor-pointer" onClick={() => onSelect(i)} />
      </g>)}
    </g>
  </svg>;
}
