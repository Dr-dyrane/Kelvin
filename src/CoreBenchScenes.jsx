import { useId } from 'react';
import { CalendarDays, IdCard, ClipboardList, Gauge, Monitor, Cylinder, Filter, FlaskConical, CircleCheck, AudioLines, Weight } from 'lucide-react';

const cool = 'var(--kelvin-blue-data)';
const gold = 'var(--kelvin-amber-soft-ink)';
const green = 'var(--kelvin-emerald-data)';
const violet = 'var(--kelvin-violet-data)';
const neutral = 'currentColor';

function Glyph({ icon: Icon, x, y = 19, color = neutral, size = 40 }) {
  return <Icon aria-hidden="true" focusable="false" x={x} y={y} width={size} height={size} stroke={color} strokeWidth={1.6} />;
}
function Divider() {
  return <path d="M120 9v63" opacity=".22" strokeDasharray="3 5" />;
}
function Arrow({ x, y, color, down = false }) {
  return <path d="M-16 0h16m-5-5 5 5-5 5" stroke={color} transform={`translate(${x} ${y})${down ? ' rotate(90)' : ''}`} />;
}
function Accent({ shown, children }) {
  return shown && <g className="kelvin-mission-reveal">{children}</g>;
}
function Bottle({ x, capped }) {
  return <g transform={`translate(${x} 0)`}>
    <path d="M-13 69V38l7-7V21h12v10l7 7v31Z" />
    <path d="M-12 55q5-3 12 0t12 0" opacity=".55" />
    {capped && <path d="M-9 21v-7H9v7" />}
  </g>;
}
function LabelCode({ x, code, shown, color }) {
  return <g transform={`translate(${x} 0)`}>
    <rect x="-29" y="17" width="58" height="48" rx="12" opacity=".35" />
    <text x="0" y="49" textAnchor="middle" fill={neutral} stroke="none" fontSize="24">
      <tspan>A</tspan><tspan fill={shown ? color : neutral}>{code}</tspan>
    </text>
    <Accent shown={shown}><path d="M2 54h14" stroke={color} /></Accent>
  </g>;
}
function Scene({ chapterId, shown }) {
  switch (chapterId) {
    case 'ch3': return <>
      <Divider />
      <Glyph icon={ClipboardList} x={40} color={shown ? gold : neutral}/>
      <Glyph icon={ClipboardList} x={160} color={shown ? green : neutral}/>
      <Accent shown={shown}><path d="M59 61v7m0 5v1" stroke={gold}/><path d="m174 68 5 5 9-10" stroke={green}/></Accent>
    </>;
    case 'ch4': return <>
      <Divider />
      <Glyph icon={CalendarDays} x={40} />
      <Glyph icon={IdCard} x={160} color={shown ? green : neutral}/>
      <Accent shown={shown}><path d="m174 68 5 5 9-10" stroke={green}/></Accent>
    </>;
    case 'ch8': return <>
      <Divider />
      <Glyph icon={Gauge} x={39} y={18} size={43} />
      <Glyph icon={Monitor} x={159} y={18} size={43} color={shown ? cool : neutral}/>
      <Accent shown={shown}><path d="M169 40h4v-8h5v8h4v-14h5v14h5" stroke={cool}/></Accent>
    </>;
    case 'ch9': return <>
      <Divider />
      <path d="M26 67a35 35 0 0 1 68 0m52 0a35 35 0 0 1 68 0" opacity=".68"/>
      <path d="M20 45a43 43 0 0 1 80 0m40 0a43 43 0 0 1 80 0" opacity=".35"/>
      <Accent shown={shown}>
        <Arrow x={60} y={25} down color={cool}/>
        <path d="M48 29h24" stroke={cool}/>
        <path d="M170 61q-3-25 10-25t13 19" stroke={gold}/>
        <path d="m187 51 6 6 5-6" stroke={gold}/>
      </Accent>
    </>;
    case 'ch10': return <><Divider /><LabelCode x={60} code="1" shown={shown} color={violet}/><LabelCode x={180} code="3" shown={shown} color={gold}/></>;
    case 'ch11': return <>
      <path d="M36 56h168" opacity=".42"/>
      <circle cx="60" cy="56" r="5" fill={shown ? cool : neutral} stroke="none"/>
      <circle cx="180" cy="56" r="5" fill={shown ? gold : neutral} stroke="none"/>
      <Accent shown={shown}>
        <path d="M60 56h120" stroke={violet} strokeWidth="4" />
        <circle cx="60" cy="56" r="5" fill={cool} stroke="none"/>
        <circle cx="180" cy="56" r="5" fill={gold} stroke="none"/>
        <circle cx="59" cy="32" r="7" stroke={cool}/>
        <path d="M180 19q8 10 8 14a8 8 0 0 1-16 0q0-4 8-14Z" stroke={gold}/>
        <Arrow x={132} y={56} color={neutral}/>
      </Accent>
    </>;
    case 'ch12': return <>
      <Divider />
      <Bottle x={60} /><Bottle x={180} capped />
      <Accent shown={shown}>
        <path d="M46 8v20q0 18 14 18" stroke={cool} strokeDasharray="3 4" />
        <Arrow x={61} y={46} color={cool}/>
        <path d="M164 6v8m12-10v6m13-4v7" stroke={cool} opacity=".55" />
        <path d="M163 16h34" stroke={gold} />
      </Accent>
    </>;
    case 'ch13': return <>
      <Divider />
      <rect x="33" y="17" width="55" height="47" rx="10" opacity=".65"/>
      <rect x="153" y="17" width="55" height="47" rx="10" opacity=".65"/>
      {[0, 120].map(x => <g key={x} transform={`translate(${x} 0)`} fill={shown ? cool : neutral} stroke="none">
        <circle cx="46" cy="32" r="3"/><circle cx="69" cy="48" r="3"/><circle cx="52" cy="51" r="3"/>
      </g>)}
      <Accent shown={shown}><path d="m180 24 4 7-8 0Z m15 9 4 7-8 0Z m-2 9 4 7-8 0Z" fill={gold} stroke={gold}/></Accent>
    </>;
    case 'ch14': return <>
      <Glyph icon={Cylinder} x={20} y={24} size={34} color={shown ? green : neutral}/>
      <Glyph icon={Filter} x={104} y={24} size={34} color={shown ? cool : neutral}/>
      <Glyph icon={FlaskConical} x={186} y={24} size={34} color={shown ? violet : neutral}/>
      <Accent shown={shown}><Arrow x={88} y={44} color={green}/><Arrow x={172} y={44} color={green}/></Accent>
    </>;
    case 'ch15': return <>
      <path d="M40 10v61h159" opacity=".56"/>
      <path d="M40 28h159M40 48h159" opacity=".15"/>
      <path d="M47 65c26-27 44-35 72-35h72" stroke={shown ? cool : neutral} />
      <path d="M47 65 191 12" stroke={shown ? gold : neutral} strokeDasharray="5 5" />
      <Accent shown={shown}><circle cx="191" cy="30" r="3" fill={cool} stroke="none"/><path d="m187 12 4-1-1 5" stroke={gold}/></Accent>
    </>;
    case 'ch16': return <>
      <Divider />
      <Glyph icon={AudioLines} x={34} y={15} size={51}/>
      <Glyph icon={Cylinder} x={162} y={5} size={35}/>
      <path d="M151 45h54l5 23h-63Z" opacity=".64"/>
      <Accent shown={shown}><Glyph icon={Weight} x={169} y={47} size={20} color={green}/><Glyph icon={CircleCheck} x={199} y={9} size={18} color={green}/></Accent>
    </>;
    default: return null;
  }
}

export default function CoreBenchScenes({ chapterId, cue, revealed }) {
  const id = useId();
  const labels = revealed ? cue.after : cue.before;
  return <figure className="kelvin-mission-preview kelvin-core-bench kelvin-core-scene grid justify-items-center rounded-[23px] px-2 py-2">
    <svg role="img" aria-labelledby={id} viewBox="0 0 240 80" className="kelvin-study-vignette kelvin-study-vignette--compact"
      fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      <title id={id}>{cue.setup}</title>
      <Scene chapterId={chapterId} shown={revealed} />
    </svg>
    <figcaption className="kelvin-type-caption kelvin-core-bench-labels" data-three={labels.length === 3 || undefined}>
      {labels.map((label, index) => <span key={label}>
        {chapterId === 'ch15' && revealed && <span aria-hidden="true" className="kelvin-core-trend-key" data-dashed={index === 1 || undefined} />}
        {label}
      </span>)}
    </figcaption>
  </figure>;
}
