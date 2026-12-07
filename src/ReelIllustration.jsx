import { useId } from 'react';

const cool = 'var(--kelvin-blue-data)';
const warm = 'var(--kelvin-red-cue)';
const gold = 'var(--kelvin-amber-soft-ink)';
const green = 'var(--kelvin-emerald-data)';
const purple = 'var(--kelvin-violet-data)';
const neutral = 'currentColor';

// Captions bridge the picture to the idea, without replacing exam wording.
export const REEL_CUES = {
  c2_2: ['Different machines, different certifications.', 'A small fridge next to a larger cooling unit.', 'equipment', cool],
  c3_1: ['Aim for 18 right in each section you take.', 'Four separate score cards, with an 18-question target on each.', 'scores', purple],
  c3_2: ['Core opens the door. Each Type goes further.', 'A key sits next to a door and its keyhole.', 'key', gold],
  c4_1: ['ID and calculator. Phone away.', 'A photo ID and a simple calculator sit beside a crossed-out phone.', 'pack', cool],
  c4_2: ['Show your own photo ID at check-in.', 'A checked badge has a profile portrait and ID lines.', 'badge', cool],
  c5_1: ['An AC carries heat from indoors to outdoors.', 'The cool indoor coil takes in heat. A closed loop carries it to the warm outdoor coil, where it leaves.', 'cycle', warm],
  c5_2: ['Drop the pressure and some liquid turns to vapor.', 'Bubbles emerge after liquid passes through a restriction.', 'flash', cool],
  c6_1: ['More pressure raises the boiling temperature.', 'A pressure gauge and a thermometer climb together.', 'pressure', warm],
  c6_2: ['Choose the gas. Then follow the row.', 'The amber row ties the R-32 pressure reading to the chart temperature.', 'table', cool],
  c7_1: ['Blue: low side. Red: high side.', 'Low and high gauges connect to opposite sides of a manifold.', 'manifold', cool],
  c7_2: ['Gauge: pressure. Clamp: pipe temperature.', 'A dial and a clamp-on thermometer provide different readings.', 'clamp', cool],
  c8_1: ['A closed fitting limits what escapes.', 'Two disconnected hose fittings with capped ends and a small remaining puff.', 'fitting', purple],
  c8_2: ['Use a finer gauge to check dryness.', 'A coarse scale beside the tighter marks on a fine pressure scale.', 'fine', cool],
  c9_1: ['Ozone shields Earth from harsh sunlight.', 'Incoming ultraviolet rays meet a shield above Earth.', 'ozone', cool],
  c9_2: ['Blocking UV isn’t the same as trapping heat.', 'Ultraviolet rays stop at a shield, while heat loops back below it.', 'climate', gold],
  c10_1: ['Read toxicity and flammability separately.', 'A shield and a flame show two different safety ratings.', 'hazards', warm],
  c10_2: ['Use the refrigerant on the label, not grill fuel.', 'A grill fuel cylinder is crossed out; a labeled refrigerant cylinder is checked.', 'grill', warm],
  c11_1: ['A blend can start and finish boiling at different temperatures.', 'A blend has two temperature markers, one at the start and one at the end.', 'blend', purple],
  c11_2: ['First bubble: liquid. First drop: vapor.', 'A bubble rises from liquid and a drop forms in vapor.', 'states', cool],
  c12_1: ['Same temperature doesn’t mean same pressure.', 'Two bottles on one shelf show different gauge readings.', 'shelf', purple],
  c12_2: ['Oil can soak up water from the air. Keep it capped.', 'Moisture approaches an open oil bottle but cannot enter the capped bottle.', 'oil', gold],
  c13_1: ['Collect the gas before the appliance is scrapped.', 'An old fridge feeds a recovery cylinder through a hose.', 'recovery', green],
  c13_2: ['Adding nitrogen doesn’t make venting okay.', 'Two gas streams combine, but releasing the mix is still crossed out.', 'vent', warm],
  c14_1: ['Record what you recovered and where it went.', 'A checked receipt shows the handoff from recovery to the next handler.', 'receipt', green],
  c14_2: ['Recover. Recycle. Reclaim.', 'Gas moves from collection to cleaning to a purity check.', 'three', green],
  c15_1: ['Moisture: pressure can level off. A leak keeps climbing.', 'As time moves right, the solid line rises and levels off; the dashed line keeps climbing.', 'vacuum', cool],
  c15_2: ['A red service-tube stripe warns of flammable refrigerant.', 'A thick red stripe on a short tube beside a warning flame.', 'stripe', warm],
  c16_1: ['Leave expansion room. Check with a scale.', 'A cutaway cylinder leaves space above the liquid. Its weight is read on a scale.', 'tank', cool],
  c16_2: ['Some red-striped fittings tighten to the left.', 'Two threaded fittings with arrows that turn in opposite directions.', 'threads', warm],
  c14_recover: ['Collect before cleaning.', 'A hose leads from a fridge into a recovery cylinder.', 'recovery', green],
  c14_recycle: ['Clean for reuse.', 'Oil and debris enter a filter; cleaner refrigerant flows out.', 'recycle', green],
  c14_reclaim: ['Confirm purity.', 'A laboratory flask sits beside a verified purity check.', 'reclaim', green],
  c9_odp: ['Ozone reference.', 'A shield represents ozone protection; an R-11 reference tile is marked 1.', 'odp', cool],
  c9_gwp: ['Warming reference.', 'Heat waves sit beside a CO₂ reference tile marked 1.', 'gwp', warm],
};

function Arrow({ x = 0, y = 0, turn = 0, color = neutral }) {
  return <path d="M-13-7 0 0l-13 7" transform={`translate(${x} ${y}) rotate(${turn})`} stroke={color} />;
}

function Dial({ x, y = 46, angle = 44, color = cool, size = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} stroke={color}>
    <circle r="24" fill={color} fillOpacity=".09"/>
    <path d="M-16 3a16 16 0 1 1 32 0M-12-8l4 2M0-15v4m12 3-4 2" opacity=".65"/>
    <path d="M0 0v-15" transform={`rotate(${angle})`}/>
    <circle r="2.8" fill={color} stroke="none"/>
  </g>;
}

function Bottle({ x, y = 44, color = cool, size = 1, tank = false, capped = true }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} stroke={color}>
    <path d="M-14 23v-38q0-8 8-11v-9h12v9q8 3 8 11v38Z" fill={color} fillOpacity=".09"/>
    {capped && <path d="M-9-35h18v-6H-9Z"/>}
    {tank && <path d="M-13 6q8-5 13 0t13 0v16h-26Z" fill={color} fillOpacity=".35" stroke="none"/>}
  </g>;
}

function Drop({ x, y, color = cool, size = 1 }) {
  return <path d="M0-13q10 12 10 18a10 10 0 0 1-20 0q0-6 10-18Z" transform={`translate(${x} ${y}) scale(${size})`} stroke={color} fill={color} fillOpacity=".13"/>;
}

function Flame({ x, y, size = 1 }) {
  return <path d="M-7 14C-22 3-13-8-3-16-4-5 4-5 7-16c13 15 16 22 6 31-7 7-14 7-20-1Z" transform={`translate(${x} ${y}) scale(${size})`} fill={warm} fillOpacity=".16" stroke={warm}/>;
}

function Card({ x, y, color = neutral, checked = false }) {
  return <g transform={`translate(${x} ${y})`} stroke={color}>
    <rect width="62" height="42" rx="9" fill={color} fillOpacity=".08"/>
    {checked ? <path d="m14 23 6 6 12-14m7 0h12m-12 10h12"/> : <><circle cx="17" cy="15" r="5"/><path d="M10 30q7-12 14 0m9-15h17m-17 10h17"/></>}
  </g>;
}

function Panel({ kind, tone }) {
  switch (kind) {
    case 'cycle': return <>
      <rect x="27" y="17" width="84" height="65" rx="13" fill={cool} fillOpacity=".095" stroke="none"/>
      <rect x="145" y="17" width="84" height="65" rx="13" fill={warm} fillOpacity=".095" stroke="none"/>
      <path d="M96 18H164M164 78H96" stroke={neutral} opacity=".42"/>
      <Arrow x={145} y={18} color={warm}/><Arrow x={111} y={78} turn={180} color={cool}/>
      <path d="M96 18H56v10h26v10H56v10h26v10H56v20h40" stroke={cool}/>
      <path d="M164 18h36v10h-26v10h26v10h-26v10h26v20h-36" stroke={warm}/>
      <path d="M14 48h33m166 0h29" stroke={warm} strokeDasharray="3 5"/>
      <Arrow x={47} y={48} color={warm}/><Arrow x={242} y={48} color={warm}/>
    </>;
    case 'flash': return <><path d="M35 39h68l30 9 24-9h61v20h-61l-24-9-30 9H35Z" stroke={cool} fill={cool} fillOpacity=".11"/><Arrow x={90} y={49} color={cool}/><circle cx="167" cy="48" r="4" stroke={tone}/><circle cx="185" cy="49" r="6" stroke={tone}/><circle cx="204" cy="47" r="3" stroke={tone}/><path d="M129 15v18m0 30v17" stroke={warm}/><Arrow x={129} y={32} turn={90} color={warm}/></>;
    case 'pressure': return <><Dial x={83} color={tone}/><path d="M169 27a8 8 0 0 1 16 0v32a15 15 0 1 1-16 0Z" stroke={tone}/><path d="M177 36v34m14-11h9m-9-12h9m-9-12h9" stroke={warm}/><Arrow x={129} y={46} color={tone}/></>;
    case 'table': return <>
      <rect x="50" y="12" width="156" height="72" rx="12" stroke={neutral} opacity=".45"/>
      <path d="M50 36h156m-156 24h156m-106-48v72m54-72v72" opacity=".27"/>
      <rect x="155" y="13" width="50" height="70" rx="7" fill={purple} fillOpacity=".2" stroke="none"/>
      <rect x="52" y="37" width="152" height="22" rx="7" fill="var(--kelvin-amber-solid)" stroke="none"/>
      <path d="M182 48H68m0 0 8-4m-8 4 8 4" stroke="var(--kelvin-amber-solid-ink)" strokeWidth="2"/>
      <circle cx="180" cy="48" r="4" fill="var(--kelvin-amber-solid-ink)" stroke="none"/>
    </>;
    case 'manifold': return <><Dial x={79} y={30} color={cool} size={.8} angle={-48}/><Dial x={177} y={30} color={warm} size={.8}/><path d="M79 52v22m98-22v22M98 62h60" stroke={neutral}/><rect x="67" y="56" width="122" height="11" rx="5" stroke={neutral}/><path d="M79 70v13" stroke={cool}/><path d="M177 70v13" stroke={warm}/><path d="M128 70v18" stroke={gold}/></>;
    case 'clamp': return <><Dial x={69} y={47} color={cool}/><path d="M149 28h75m-75 36h75" opacity=".56"/><path d="M175 18a25 25 0 1 0 26 30" stroke={warm}/><path d="M176 17h12v16h-12Z" stroke={warm}/><Arrow x={129} y={47} color={cool}/></>;
    case 'fitting': return <><path d="M48 33h60l12 12-12 12H48Zm160 0h-60l-12 12 12 12h60Z" stroke={tone} fill={tone} fillOpacity=".1"/><path d="M108 39v12m40-12v12M60 33v24m135-24v24" opacity=".6"/><circle cx="125" cy="29" r="3" stroke={cool}/><circle cx="135" cy="19" r="2" stroke={cool}/></>;
    case 'fine': return <><Dial x={77} angle={-32} color={neutral}/><Dial x={180} angle={-32} color={tone}/><path d="M167 46l3 1m-5-7 3 2m20-12-2 3m7 4-3 2m5 6-3 1" stroke={tone}/><Arrow x={138} y={45} color={tone}/></>;
    case 'ozone':
    case 'climate': return <><path d="M48 86a82 82 0 0 1 160 0" stroke={green}/><path d="M30 73a103 103 0 0 1 196 0" stroke={cool} opacity=".7"/><path d="M103 0v22m24-22v17m25-17v22" stroke={gold}/><Arrow x={103} y={22} turn={90} color={gold}/><Arrow x={152} y={22} turn={90} color={gold}/>{kind === 'climate' && <><path d="M103 73q0-34 26-34 29 0 29 29" stroke={warm}/><Arrow x={158} y={68} turn={90} color={warm}/></>}</>;
    case 'hazards': return <><path d="M65 23 91 12l26 11v22c0 19-26 34-26 34S65 64 65 45Z" fill={cool} fillOpacity=".1" stroke={cool}/><path d="M91 27v31m-12-13h24" stroke={cool}/><Flame x={171} y={45}/></>;
    case 'grill': return <><Bottle x={70} y={58} color={warm}/><path d="m46 75 49-57" stroke={warm}/><Bottle x={176} y={58} color={green}/><path d="m161 51 7 8 19-21" stroke={green}/></>;
    case 'blend': return <><path d="M38 59h180m-180-8v16m180-16v16" opacity=".35"/><path d="M83 59h88" stroke={tone} strokeWidth="6"/><circle cx="83" cy="59" r="8" fill={tone} stroke="none"/><circle cx="171" cy="59" r="8" fill={tone} stroke="none"/><circle cx="83" cy="29" r="6" stroke={cool}/><Drop x={171} y={26} size={.62} color={warm}/></>;
    case 'states': return <><path d="M42 34v42h63V34m47 0v42h63V34" opacity=".5"/><path d="M42 61q14-7 31 0t32 0" stroke={cool}/><circle cx="73" cy="47" r="6" stroke={cool}/><Drop x={183} y={43} size={.7} color={tone}/></>;
    case 'shelf': return <><Bottle x={72} y={54} color={tone} size={.83}/><Bottle x={184} y={54} color={tone} size={.83}/><Dial x={104} y={43} angle={-52} color={cool} size={.58}/><Dial x={152} y={43} angle={65} color={warm} size={.58}/><path d="M38 77h180" stroke={neutral} opacity=".5"/></>;
    case 'oil': return <><Bottle x={77} y={62} color={gold} size={.76} capped={false} tank/><Bottle x={178} y={62} color={gold} size={.76} tank/><Drop x={77} y={19} size={.45}/><path d="M155 14h46" stroke={cool}/><Drop x={178} y={7} size={.36}/></>;
    case 'recovery': return <><rect x="31" y="18" width="66" height="62" rx="10" stroke={cool}/><path d="M31 40h66m-50-7v-8m0 25v16" stroke={cool}/><path d="M98 58h47q20 0 20-20h22" stroke={green}/><Arrow x={181} y={38} color={green}/><Bottle x={207} y={57} color={green} size={.8} tank/></>;
    case 'vent': return <><path d="M34 25h55l38 25h64M34 75h55l38-25" stroke={cool}/><Arrow x={186} y={50} color={cool}/><circle cx="205" cy="50" r="23" stroke={warm}/><path d="m189 67 33-34" stroke={warm}/></>;
    case 'receipt': return <><path d="M75 12h65v70l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-9 5Z" stroke={green} fill={green} fillOpacity=".08"/><path d="M88 29h38M88 41h38M88 53h24" opacity=".65"/><path d="m160 48 12 12 24-27" stroke={green}/></>;
    case 'recycle': return <><Drop x={54} y={37} color={warm} size={.72}/><Drop x={75} y={60} color={gold} size={.55}/><Arrow x={99} y={48} color={green}/><path d="M111 22h53l-20 30v24h-13V52Z" stroke={cool}/><path d="M115 37h45" stroke={cool} opacity=".5"/><Arrow x={185} y={48} color={green}/><Drop x={204} y={48} color={cool} size={.8}/></>;
    case 'reclaim': return <><path d="M76 15h34m-25 0v25l-24 36q-4 7 6 7h56q10 0 6-7l-25-36V15Z" stroke={cool}/><path d="M70 68h47l10 14H62Z" fill={cool} fillOpacity=".18" stroke="none"/><path d="M73 66h45" stroke={cool}/><circle cx="181" cy="49" r="25" stroke={green}/><path d="m168 50 9 8 15-18" stroke={green}/></>;
    case 'odp':
    case 'gwp': return <>
      {kind === 'odp' ? <><path d="m82 18 28 10v20q0 19-28 34-28-15-28-34V28Z" stroke={cool}/><path d="m69 47 9 9 16-18" stroke={cool}/></>
        : <><path d="M58 78q-5-12 3-25t0-28m19 53q-5-12 3-25t0-28m19 53q-5-12 3-25t0-28" stroke={warm}/></>}
      <rect x="132" y="17" width="72" height="61" rx="15" stroke={tone} fill={tone} fillOpacity=".09"/>
      <text x="168" y="42" textAnchor="middle" fill={tone} stroke="none" fontSize="16" fontWeight="650">{kind === 'odp' ? 'R-11' : 'CO₂'}</text>
      <text x="168" y="64" textAnchor="middle" fill={tone} stroke="none" fontSize="17" fontWeight="650">1</text>
    </>;
    case 'three': return <><Bottle x={45} y={56} color={green} size={.78} tank/><Arrow x={85} y={48} color={green}/><path d="M103 23h50l-19 31v22h-12V54Z" stroke={cool}/><Arrow x={176} y={48} color={green}/><circle cx="207" cy="49" r="25" stroke={green}/><path d="m195 50 8 8 15-18" stroke={green}/></>;
    case 'vacuum': return <>
      <path d="M38 16v64h179" opacity=".56"/>
      <path d="M38 41h176m-176 19h176" opacity=".12"/>
      <path d="M49 72C75 46 97 41 127 41h77" stroke={cool} strokeWidth="3.5"/>
      <path d="M49 72 203 14" stroke={warm} strokeDasharray="6 5" strokeWidth="3.5"/>
      <circle cx="204" cy="41" r="4" fill={cool} stroke="none"/>
      <Arrow x={203} y={14} turn={-21} color={warm}/>
      <Arrow x={216} y={80} color={neutral}/>
    </>;
    case 'stripe': return <><path d="M34 35h146v26H34a13 13 0 1 1 0-26Z" opacity=".65"/><path d="M93 35h19v26H93Z" fill={warm} stroke={warm}/><Flame x={207} y={44} size={.75}/></>;
    case 'tank': return <>
      <Bottle x={120} y={50} color={tone} size={.9} tank/>
      <path d="M97 54h45" stroke={gold} strokeDasharray="3 5"/>
      <path d="M102 73H138l9 14H93Z" fill={neutral} fillOpacity=".08" stroke={neutral}/>
      <rect x="109" y="77" width="22" height="7" rx="2" fill={green} fillOpacity=".24" stroke={green}/>
      <path d="M151 34h18m-18 15h18m-9-15v15" stroke={gold}/>
    </>;
    case 'threads': return <><path d="M63 51h49v17H63Zm83 0h49v17h-49Z" opacity=".6"/><path d="M75 51v17m11-17v17m11-17v17m60-17v17m11-17v17m11-17v17"/><path d="M64 38q23-31 48 0" stroke={cool}/><Arrow x={112} y={38} turn={42} color={cool}/><path d="M195 38q-23-31-48 0" stroke={warm}/><Arrow x={147} y={38} turn={138} color={warm}/><path d="M183 51h10v17h-10Z" fill={warm} stroke={warm}/></>;
    case 'equipment': return <><rect x="46" y="16" width="44" height="67" rx="8" stroke={cool}/><path d="M46 41h44m-34-9v-7m0 24v9" stroke={cool}/><rect x="141" y="34" width="70" height="49" rx="11" stroke={purple}/><circle cx="164" cy="59" r="13" stroke={purple}/><path d="M164 47v24m-12-12h24m7-16v32m10-32v32m10-32v32" stroke={purple}/></>;
    case 'scores': return <>{[36, 83, 130, 177].map(x => <g key={x} transform={`translate(${x} 25)`} stroke={tone}><rect width="41" height="50" rx="8" fill={tone} fillOpacity=".08"/><text x="20.5" y="30" textAnchor="middle" fill={tone} stroke="none" fontSize="17" fontWeight="650">18</text></g>)}</>;
    case 'key': return <><path d="M139 81V12h64v69m-13-40a4 4 0 1 0-6 3l-2 8h8l-2-8a4 4 0 0 0 2-3Z" stroke={tone}/><path d="M80 50h46v7h-8v7h-9v-7H80" stroke={tone}/><circle cx="67" cy="52" r="13" stroke={tone}/></>;
    case 'pack': return <><Card x={28} y={27} color={cool}/><rect x="108" y="17" width="45" height="65" rx="9" stroke={cool}/><path d="M118 28h25v12h-25Zm0 22h3m8 0h3m8 0h3m-25 10h3m8 0h3m8 0h3" stroke={cool}/><rect x="180" y="15" width="34" height="67" rx="8" opacity=".65"/><path d="m176 76 43-55" stroke={warm}/></>;
    case 'badge': return <><Card x={84} y={19} color={cool}/><circle cx="153" cy="61" r="19" stroke={green} fill={green} fillOpacity=".1"/><path d="m145 61 6 6 10-12" stroke={green}/></>;
    default: return null;
  }
}

export default function ReelIllustration({ id, chapter, compact = false, decorative = false }) {
  const titleId = useId();
  const cue = REEL_CUES[id ?? (Number(chapter) === 2 ? 'c2_2' : `c${chapter}_1`)];
  if (!cue) return null;
  const [, description, kind, tone] = cue;
  return (
    <svg className={`kelvin-scroll-ink kelvin-study-vignette ${compact ? 'kelvin-study-vignette--compact' : ''}`} viewBox="0 -4 256 104"
      role={decorative ? undefined : 'img'} aria-labelledby={decorative ? undefined : titleId}
      aria-hidden={decorative || undefined} focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round">
      {!decorative && <title id={titleId}>{description}</title>}
      <defs><radialGradient id={titleId + '-light'} cy=".26" r=".78">
        <stop stopColor={tone} stopOpacity=".16" />
        <stop offset="1" stopColor={tone} stopOpacity="0" />
      </radialGradient></defs>
      <rect x="17" y="4" width="222" height="88" rx="30" fill={`url(#${titleId}-light)`} stroke="none"/>
      <Panel kind={kind} tone={tone}/>
    </svg>
  );
}
