import { useId } from 'react';

const ink = 'var(--kelvin-ink)';
const secondary = 'var(--kelvin-secondary)';
const warning = 'var(--kelvin-red-soft-ink)';

function Zones({ areas, onSelect }) {
  return onSelect && areas.map(([x,y,width,height], i) => <rect key={i} x={x} y={y} width={width} height={height}
    data-diagram-part={i} fill="transparent" className="cursor-pointer" onClick={() => onSelect(i)} />);
}

function Steel({ id, dark }) {
  return <linearGradient id={id} x2="1" y2=".22">
    <stop stopColor={dark ? '#465466' : '#A9B8C8'} />
    <stop offset=".35" stopColor={dark ? '#687889' : '#EDF1F6'} />
    <stop offset="1" stopColor={dark ? '#27313D' : '#8F9FB0'} />
  </linearGradient>;
}

function Disposable({ x, steel, striped }) {
  return <g transform={`translate(${x} 0)`}>
    <path d="M-31 45Q-31 30-15 29H15Q31 30 31 45V87Q31 95 24 95H-24Q-31 95-31 87Z" fill={steel} />
    <path d="M-13 30V17Q-13 12-8 12H8Q13 12 13 17V30" fill="none" stroke={secondary} strokeWidth="3" />
    <path d="M-4 30v-9h8v9m0-6h7" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
    {striped && <path d="M-31 48H31V57H-31Z" fill="#C92B42" />}
    <path d="M-20 40v44" fill="none" stroke="#FFF" strokeOpacity=".25" strokeWidth="2" strokeLinecap="round" />
  </g>;
}

const cylinderTitles = ['Refillable recovery', 'A1 disposable', 'A2L disposable'];
const cylinderDetails = ['Refillable recovery cylinder', 'Rupture disc', 'Spring-loaded relief'];
const shippingTitles = ['Red stripe', 'Contents label', 'DOT hazard label'];
const shippingDetails = ['Flammability cue', 'Refrigerant identity', 'Transport hazard'];

export default function CylinderStudyArtwork({ kind, step, dark, onSelect, activation = 0 }) {
  const id = useId();
  const steelId = id + '-steel';
  const steel = `url(#${steelId})`;
  const shipping = kind === 'shipping';
  const active = onSelect ? step : -1;
  const detail = cylinderDetails[step];
  return <svg viewBox="0 0 360 160" className="block h-auto w-full" role="img" aria-labelledby={id}
    focusable="false" data-cylinder-study={kind} data-cylinder-study-step={step}>
    <title id={id}>{shipping ? 'Schematic label locations: red stripe, contents label, and a sample DOT hazard label. This is not a shipping label.' : `Cylinder examples: refillable recovery, A1 disposable, and A2L disposable. Selected: ${detail}.`}</title>
    <defs><Steel id={steelId} dark={dark} /></defs>
    <g aria-hidden="true">
      {shipping ? <>
        {activation > 0 && <circle key={activation} cx="165" cy={[53,79,113][step]} r="9" fill={warning} opacity=".2"
          pointerEvents="none" className="kelvin-gauge-reading-feedback" />}
        <path d="M36 50q0-17 25-19h40q25 2 25 19v76q0 13-13 13H49q-13 0-13-13Z" fill={steel} />
        <path d="M59 34V18q0-6 6-6h32q6 0 6 6v16" fill="none" stroke={secondary} strokeWidth="4" />
        <path d="M77 32V21h8v11m0-8h9" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        <path data-cylinder-mark="stripe" d="M36 48h90v10H36z" fill="#C92B42" />
        <g data-cylinder-mark="contents">
          <rect x="52" y="68" width="55" height="22" rx="4" fill="#F5F7FA" />
          <text x="79.5" y="82.5" textAnchor="middle" fill="#172333" fontSize="9" fontWeight="650">CONTENTS</text>
        </g>
        <g data-cylinder-mark="hazard" data-sample-only>
          <path d="m80 96 17 17-17 17-17-17Z" fill={dark ? '#172333' : '#F5F7FA'} stroke={secondary} strokeWidth="1.5" />
          <text x="80" y="115.4" textAnchor="middle" fill={ink} fontSize="6.5" fontWeight="650">SAMPLE</text>
        </g>
        {shippingTitles.map((title,i) => {
          const y=[53,79,113][i];
          const from=[126,107,97][i];
          const label=[46,81,116][i];
          return <g key={title} data-cylinder-cue={i} data-selected={active === i}>
            <path d={`M${from} ${y}H165`} stroke={active === i ? warning : secondary} strokeOpacity={active === i ? 1 : .65}
              strokeWidth={active === i ? 2.5 : 1.5} strokeLinecap="round" />
            <circle cx="165" cy={y} r="2.5" fill={active === i ? warning : secondary} />
            <text x="177" y={label} fill={ink} fontSize="15" fontWeight="650">{title}</text>
            <text x="177" y={label+14} fill={secondary} fontSize="11.5">{shippingDetails[i]}</text>
          </g>;
        })}
        <text x="177" y="148" fill={secondary} fontSize="11">Schematic · not a shipping label</text>
        <Zones areas={[[36,40,315,27],[36,67,315,31],[36,98,315,36]]} onSelect={onSelect} />
      </> : <>
        {activation > 0 && <ellipse key={activation} cx={60 + 120 * step} cy="63" rx="51" ry="48" fill={step===2?warning:'#168AF5'}
          opacity=".16" pointerEvents="none" className="kelvin-gauge-reading-feedback" />}
        <g data-cylinder-shape="refillable">
          <path d="M17 50Q17 31 42 30H78Q103 31 103 50V85Q103 96 93 96H27Q17 96 17 85Z" fill={steel} />
          <path d="M18 48Q20 31 42 30H78Q100 31 102 48Z" fill="#D69B24" />
          <path d="M36 33V19q0-7 7-7h34q7 0 7 7v14" fill="none" stroke="#D69B24" strokeWidth="5" />
          <path d="M46 31V21m28 10V21" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M25 92v7h70v-7" fill="none" stroke={secondary} strokeWidth="3" />
        </g>
        <g data-cylinder-shape="A1"><Disposable x={180} steel={steel} /></g>
        <g data-cylinder-shape="A2L"><Disposable x={300} steel={steel} striped /></g>
        {cylinderTitles.map((title,i) => <g key={title}>
          {active === i && <path d={`M${48+120*i} 104h24`} stroke={i===2?warning:'#168AF5'} strokeWidth="3" strokeLinecap="round" />}
          <text x={60+120*i} y="121" textAnchor="middle" fill={ink} fontSize="12" fontWeight={active === i ? '700' : '500'}>{title}</text>
        </g>)}
        <g data-cylinder-detail={step}>
          <rect x="66" y="130" width="228" height="25" rx="12.5" fill={ink} fillOpacity=".07" />
          {step === 0 ? <path d="M89 139a5 5 0 1 1-1 8m-4-4 4 4-5 1" stroke={secondary} strokeWidth="1.6" fill="none" strokeLinecap="round" /> :
            step === 1 ? <path d="M78 143h6l4-4 4 4h6" stroke={secondary} strokeWidth="2.4" fill="none" strokeLinecap="round" /> :
            <path d="M78 143h4l3-5 4 10 4-10 3 5h4" stroke={warning} strokeWidth="2" fill="none" strokeLinecap="round" />}
          <text x="109" y="147" fill={ink} fontSize="13.5" fontWeight="650">{detail}</text>
        </g>
        <Zones areas={[[6,4,108,121],[126,4,108,121],[246,4,108,121]]} onSelect={onSelect} />
      </>}
    </g>
  </svg>;
}
