import { useId } from 'react';

const BLUE = '#0066CC';
const RED = '#C91F38';
const YELLOW = '#F1AA23';
const INK = 'var(--kelvin-ink)';
const SUB = 'var(--kelvin-secondary)';
const HOSES = [
  'M135 126v12c0 26-57 12-57 36v6',
  'M235 126v12c0 26 57 12 57 36v6',
  'M185 126v54',
];

function Dial({ x, tone, high, active, showUnits = true }) {
  return <g transform={`translate(${x} 63)`}>
    {active && <circle r="42" fill={tone} opacity=".22" />}
    <circle r="37" fill={tone} />
    <circle r="31" fill="#080C16" fillOpacity=".12" />
    {[-120,-96,-72,-48,-24,0,24,48,72,96,120].map((angle, i) =>
      <path key={angle} d={i % 5 === 0 ? 'M0-28v7' : 'M0-28v4'} transform={`rotate(${angle})`} stroke="#FFF" strokeWidth="1.8" opacity={i % 5 === 0 ? '1' : '.68'} />)}
    <path d="M0 4v-23" transform={`rotate(${high ? 38 : -43})`} fill="none" stroke="#FFF" strokeWidth="2.7" strokeLinecap="round" />
    <circle r="3.4" fill="#FFF" />
    {showUnits && <text y="17" textAnchor="middle" fill="#FFF" fontSize="10.5" fontWeight="650">{high ? 'psig' : 'psig / in. Hg'}</text>}
  </g>;
}

export function ManifoldPressurePreview() {
  return <g data-manifold-pressure-preview="" aria-hidden="true">
    <text x="128" y="14" textAnchor="middle" fill={SUB} stroke="none" fontSize="12">Two pressure readings</text>
    <g data-reel-object="">
      <path d="M80 63v12m96-12v12" fill="none" stroke={SUB} strokeOpacity=".68" strokeWidth="3" />
      <rect x="59" y="73" width="138" height="10" rx="5" fill={INK} fillOpacity=".16" stroke="none" />
      {[[80, BLUE, 'Low side'], [176, RED, 'High side']].map(([x, tone, label], i) => <g key={label}>
        <circle cx={x} cy="78" r="3.6" fill={tone} stroke="none" />
        <g transform={`translate(${x} 45) scale(.67) translate(0 -63)`}>
          <Dial x={0} tone={tone} high={i === 1} showUnits={false} />
        </g>
      </g>)}
    </g>
    <g textAnchor="middle" fill={INK} stroke="none" fontSize="13" fontWeight="600">
      <text x="80" y="95">Low side</text>
      <text x="176" y="95">High side</text>
    </g>
  </g>;
}

export default function ManifoldStudyArtwork({ step, dark, contrast, onSelect, activation }) {
  const title = useId();
  const digital = step === 3;
  const colors = [BLUE, RED, YELLOW];
  const shell = dark ? '#30343F' : '#D7D9E3';
  const body = dark ? '#22242D' : '#F2F3F7';
  const clips = [[91, BLUE, 'Suction line'], [279, RED, 'Liquid line']];
  return <svg viewBox={digital ? '0 0 370 258' : '0 0 370 214'} className="block h-auto w-full" role="img" aria-labelledby={title}>
    <title id={title}>{digital
      ? 'Digital manifold with low and high pressure inputs and separate pipe temperature clamps on the suction and liquid lines.'
      : 'Analog manifold with a blue compound low-side gauge, a red high-side gauge, and a yellow center service hose.'}</title>
    <g aria-hidden="true">
      {digital ? <>
        <path d="M156 27V18h58v9" fill="none" stroke={SUB} strokeWidth="3.5" strokeLinecap="round" />
        <rect x="108" y="27" width="154" height="98" rx="17" fill={body} />
        <rect x="119" y="36" width="132" height="53" rx="9" fill={shell} />
        <path d="M185 43v38" stroke={SUB} strokeOpacity=".45" />
        <g textAnchor="middle" fill={INK} fontSize="12" fontWeight="650"><text x="151" y="57">Low side</text><text x="218" y="57">High side</text></g>
        <g textAnchor="middle" fill={SUB} fontSize="10.5"><text x="151" y="75">Pressure</text><text x="218" y="75">Pressure</text></g>
        <circle cx="152" cy="106" r="5" fill={BLUE} /><circle cx="185" cy="106" r="5" fill={SUB} /><circle cx="218" cy="106" r="5" fill={RED} />
      </> : <>
        <path d="M102 97v17m166-17v17" stroke={SUB} strokeWidth="6" strokeLinecap="round" />
        <Dial x={102} tone={BLUE} active={step === 0} />
        <Dial x={268} tone={RED} high active={step === 1} />
        <g fill={INK} textAnchor="middle" fontSize="14" fontWeight="650"><text x="102" y="18">Low side</text><text x="268" y="18">High side</text></g>
        <rect x="83" y="108" width="204" height="19" rx="9" fill={shell} />
        <circle cx="94" cy="117" r="8" fill={BLUE} /><circle cx="276" cy="117" r="8" fill={RED} />
      </>}
      {HOSES.map((d, i) => <g key={d}>
        <path d={d} fill="none" stroke={colors[i]} strokeWidth={step === i ? 10 : 6} opacity={step === i ? '.22' : '.13'} strokeLinecap="round" />
        <path d={d} data-manifold-hose={i} data-manifold-active={step === i || undefined} fill="none" stroke={colors[i]} strokeWidth={step === i ? 4.5 : 3.2} opacity={step === i || contrast ? 1 : .82} strokeLinecap="round" />
        {step === i && activation > 0 && <path key={activation} d={d} pathLength="1" pointerEvents="none" fill="none"
          className="kelvin-cycle-flow-feedback" stroke={colors[i]} strokeWidth="5.5" strokeLinecap="round" strokeDasharray=".22 1.22" />}
      </g>)}
      <g textAnchor="middle" fill={INK} fontSize="12.5" fontWeight="650">
        <text x="78" y="200">Low-side hose</text><text x="185" y="200">Center service</text><text x="292" y="200">High-side hose</text>
      </g>
      {!digital ? <>
        <rect x="55" y="6" width="94" height="101" rx="18" data-diagram-part="0" fill="transparent" className="cursor-pointer" onClick={() => onSelect(0)} />
        <rect x="221" y="6" width="94" height="101" rx="18" data-diagram-part="1" fill="transparent" className="cursor-pointer" onClick={() => onSelect(1)} />
        <rect x="149" y="126" width="72" height="79" rx="18" data-diagram-part="2" fill="transparent" className="cursor-pointer" onClick={() => onSelect(2)} />
      </> : <>
        {clips.map(([x, tone, name]) => <g key={name} transform={`translate(${x} 227)`}>
          <path d="M-49 0H49" fill="none" stroke={SUB} opacity=".68" strokeWidth="4" strokeLinecap="round" />
          <rect x="-13" y="-10" width="26" height="20" rx="6" fill={tone} />
          <path d="M-6 0H6M0-5V5" stroke="#FFF" strokeWidth="1.8" strokeLinecap="round" />
          <text y="23" textAnchor="middle" fill={INK} fontSize="11.5">{name}</text>
        </g>)}
        <text x="185" y="232" textAnchor="middle" fill={INK} fontSize="12" fontWeight="650">Pipe clamps</text>
      </>}
    </g>
  </svg>;
}
