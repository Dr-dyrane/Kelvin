import { useId } from 'react'

const color = (role) => `var(--kelvin-${role})`
const ink = color('ink')
const muted = color('muted')
const panel = color('sheet-card')
const well = color('inset')
const blue = color('blue-data')
const violet = color('violet-data')
const red = color('red-soft-ink')
const green = color('emerald-data')
const amber = color('amber-soft-ink')

const visual = {
  type1: {
    recovery: ['Two ways out', 'A system-dependent setup relies on the appliance compressor or appliance pressure.', 'An independent machine supplies its own pumping action. The refrigerant still ends up in a recovery container.'],
    safety: ['A little fuel, a real risk', 'This appliance label identifies R-600a, a flammable refrigerant.', 'A spark can ignite a flammable mixture. Read the label and keep ignition sources away.'],
  },
  type2: {
    recovery: ['Take out what is inside', 'A rooftop unit can hold both liquid and vapor refrigerant.', 'Recovery transfers refrigerant into a separate cylinder rather than releasing it into the air.'],
    leak: ['Finding it is only the start', 'A leak detector can help find an escape point.', 'Locating the leak is different from verifying the repair. Applicable rules depend on the appliance and refrigerant.'],
  },
  type3: {
    purge: ['Air sneaks in', 'When the chiller is below atmospheric pressure, outside air can enter through a leak.', 'A purge unit removes noncondensable gases. More frequent purging can point to an air leak.'],
    freeze: ['The water side can freeze', 'Water picks up heat as it circulates through the chiller loop.', 'Dropping refrigerant pressure can lower its boiling temperature enough for the water to freeze.'],
  },
}

function Label({ x, y, children, quiet = false, size = 15 }) {
  return <text x={x} y={y} textAnchor="middle" fill={quiet ? muted : ink} fontSize={size} fontWeight={quiet ? 400 : 600}>{children}</text>
}

function Pipe({ d, tone = blue, engaged = false }) {
  return <>
    <path d={d} fill="none" stroke={tone} strokeOpacity={engaged ? .28 : .13} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={tone} strokeOpacity={engaged ? 1 : .43} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 8" className={engaged ? 'kelvin-type-flow' : undefined} />
  </>
}

function Fan({ x, y, moving = false, size = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <circle r="23" fill={well} />
    <g className={moving ? 'kelvin-type-fan' : undefined} fill={ink} fillOpacity=".75">
      {[0, 120, 240].map((angle) => <path key={angle} transform={`rotate(${angle})`} d="M-1-2C-11-6-13-12-7-16C-1-20 7-13 2-3Z" />)}
    </g>
    <circle r="3.6" fill={ink} />
  </g>
}

function Collector({ active, x = 255, y = 87 }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="11" y="-10" width="27" height="21" rx="6" fill={color('amber-soft')} />
    <path d="M15-7H34 M24.5-12V-2" stroke={amber} strokeWidth="3" strokeLinecap="round" />
    <rect x="0" y="4" width="49" height="72" rx="17" fill={well} />
    <path d={active ? 'M0 43 C14 37 30 47 49 40 V58 Q49 76 31 76 H18 Q0 76 0 58Z' : 'M0 58 Q24 53 49 58 Q49 76 31 76 H18 Q0 76 0 58Z'} fill={color('blue-soft')} />
    <rect x="13" y="23" width="23" height="10" rx="5" fill={panel} />
    <path d="M8 70H41" stroke={blue} strokeOpacity=".42" strokeWidth="2.5" strokeLinecap="round" />
  </g>
}

function Appliance({ moving = false, mark = false }) {
  return <g>
    <rect x="25" y="72" width="87" height="88" rx="13" fill={well} />
    <rect x="32" y="79" width="73" height="72" rx="9" fill={panel} />
    <path d="M40 105H97" stroke={muted} strokeOpacity=".42" strokeWidth="2" />
    <path d="M44 94H56 M44 118H56" stroke={muted} strokeWidth="3" strokeLinecap="round" />
    {mark ? <g>
      <rect x="49" y="127" width="43" height="15" rx="4" fill={color('amber-soft')} />
      <text x="70.5" y="138" textAnchor="middle" fill={amber} fontSize="9.5" fontWeight="700">R-600a</text>
    </g> : <Fan x={83} y={130} size={.52} moving={moving} />}
    <path d="M36 159v6 M101 159v6" stroke={muted} strokeWidth="4" strokeLinecap="round" />
  </g>
}

function TypeOne({ active, variant }) {
  if (variant === 'safety') return <>
    <Appliance mark />
    <Label x={69} y={192}>Check the label</Label>
    <path d="M112 126C149 126 151 108 194 108" stroke={amber} strokeWidth="2.8" strokeDasharray="4 7" fill="none" />
    <g transform="translate(236 112)">
      <circle r="47" fill={active ? color('red-soft') : color('amber-soft')} />
      <path d="M5-31C19-14 27-2 25 11C22 25 11 32-2 32C-17 32-27 21-26 7C-25-6-18-15-12-22C-11-12-6-8-2-5C2-13 7-22 5-31Z" fill={active ? red : amber} />
      <path d="M0 4C8 15 9 22 0 26C-9 22-8 15 0 4Z" fill={active ? color('red-soft') : color('amber-soft')} />
      {active && <path d="M-33-33L33 33" stroke={panel} strokeWidth="7" strokeLinecap="round" />}
    </g>
    <Label x={237} y={192}>{active ? 'Keep sparks away' : 'Flammable gas'}</Label>
  </>
  return <>
    <Pipe d="M112 110H129Q137 110 137 101V73Q137 63 147 63H263Q278 63 278 76" engaged={!active} />
    <Pipe d="M112 140H141Q150 140 150 149H210Q223 149 223 136V113Q223 100 234 100H255" tone={violet} engaged={active} />
    <Appliance moving={!active} />
    <g>
      <rect x="158" y="127" width="54" height="43" rx="10" fill={active ? color('violet-soft') : well} />
      <path d="M172 129V123Q172 120 176 120H194Q198 120 198 123V129" fill="none" stroke={violet} strokeOpacity={active ? 1 : .45} strokeWidth="3" />
      <Fan x={183} y={149} moving={active} size={.65} />
    </g>
    <Collector active />
    <Label x={198} y={48} quiet>{active ? 'Appliance route' : 'Appliance provides the push'}</Label>
    <Label x={69} y={192}>Appliance</Label>
    <Label x={185} y={192}>{active ? 'Own pump' : 'Machine'}</Label>
    <Label x={279} y={192}>Cylinder</Label>
  </>
}

function PackagedUnit({ moving = false }) {
  return <g>
    <path d="M20 154H160L148 175H32Z" fill={well} />
    <path d="M32 75L147 75L156 91H24Z" fill={color('chip')} />
    <rect x="24" y="91" width="132" height="68" rx="8" fill={well} />
    <rect x="31" y="98" width="54" height="53" rx="7" fill={panel} />
    <Fan x={58} y={124} size={.88} moving={moving} />
    <rect x="92" y="98" width="56" height="53" rx="7" fill={panel} />
    {[104, 113, 122, 131, 140].map((y) => <path key={y} d={`M103 ${y}h34`} stroke={muted} strokeWidth="2" strokeOpacity=".62" strokeLinecap="round" />)}
    <circle cx="152" cy="116" r="4" fill={blue} />
    <circle cx="152" cy="139" r="4" fill={violet} />
  </g>
}

function TypeTwo({ active, variant }) {
  if (variant === 'leak') return <>
    <PackagedUnit />
    <Pipe d="M155 139H176Q203 139 203 114V93Q203 79 220 79H249" tone={active ? green : violet} engaged />
    <circle cx="205" cy="108" r="16" fill={active ? color('emerald-soft') : color('red-soft')} />
    {active ? <path d="m199 108 4 4 8-9" fill="none" stroke={green} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M205 101v8m0 5v.5" stroke={red} strokeWidth="3" strokeLinecap="round" />}
    <path d="M256 92l-35 17" stroke={muted} strokeWidth="3" strokeLinecap="round" />
    <rect x="254" y="75" width="35" height="54" rx="10" fill={well} transform="rotate(14 271 101)" />
    <circle cx="270" cy="94" r="5" fill={active ? green : red} />
    <Label x={91} y={196}>Rooftop unit</Label>
    <Label x={238} y={196}>{active ? 'Verify the fix' : 'Find the leak'}</Label>
  </>
  return <>
    <Pipe d="M153 115H168Q178 115 178 105V92Q178 82 188 82H201" engaged={active} tone={blue} />
    <Pipe d="M153 139H168Q178 139 178 130V119Q178 109 188 109H201" engaged={active} tone={violet} />
    <Pipe d="M228 96H246Q260 96 260 84Q260 77 271 77H279" engaged={active} tone={blue} />
    <PackagedUnit />
    <rect x="195" y="71" width="46" height="53" rx="11" fill={active ? color('blue-soft') : well} />
    <Fan x={218} y={97} moving={active} size={.63} />
    <Collector active />
    <Label x={181} y={63} quiet>Vapor</Label>
    <Label x={182} y={158} quiet>Liquid</Label>
    <Label x={89} y={196}>Rooftop unit</Label>
    <Label x={216} y={196} quiet>Machine</Label>
    <Label x={279} y={196}>{active ? 'Captured' : 'Cylinder'}</Label>
  </>
}

function Chiller({ active, freeze }) {
  return <>
    <rect x="21" y="102" width="190" height="62" rx="29" fill={well} />
    <path d="M24 143Q61 130 106 142T208 141V148Q202 164 183 164H50Q31 164 24 149Z" fill={color('blue-soft')} />
    <circle cx="44" cy="133" r="18" fill={panel} />
    <path d="M34 133h20M44 123v20" stroke={blue} strokeWidth="2.8" strokeLinecap="round" />
    <rect x="73" y="74" width="64" height="38" rx="12" fill={well} />
    <Fan x={106} y={92} size={.68} moving={!freeze && active} />
    <path d="M46 163v8m138-8v8" stroke={muted} strokeWidth="4" strokeLinecap="round" />
  </>
}

function TypeThree({ active, variant }) {
  if (variant === 'freeze') return <>
    <Chiller active={active} freeze />
    <Pipe d="M211 122H254Q271 122 271 106V76Q271 58 253 58H159" engaged={!active} tone={blue} />
    <path d="M246 50l-8 9 8 9" fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="269" cy="127" r="28" fill={active ? color('blue-soft') : panel} />
    {active ? <g stroke={blue} strokeWidth="3" strokeLinecap="round">
      {[0, 60, 120].map((angle) => <path key={angle} d="M269 110v34" transform={`rotate(${angle} 269 127)`} />)}
    </g> : <path d="M269 110C275 119 281 124 281 133C281 139 276 142 269 142C262 142 257 139 257 133C257 124 263 119 269 110Z" fill={blue} />}
    <Label x={113} y={195}>Chiller</Label>
    <Label x={261} y={195}>{active ? 'Risk of ice' : 'Water loop'}</Label>
  </>
  return <>
    <Chiller active={active} />
    <Pipe d="M39 58H75Q99 58 99 71" engaged={!active} tone={violet} />
    <Pipe d="M137 89H200Q218 89 218 73H258" engaged={active} tone={violet} />
    <rect x="242" y="54" width="64" height="45" rx="12" fill={active ? color('violet-soft') : well} />
    <Fan x={273} y={76} size={.64} moving={active} />
    {active && <Pipe d="M274 54V40Q274 28 289 28H306" engaged tone={violet} />}
    <Label x={53} y={44} quiet>Outside air</Label>
    <Label x={271} y={124}>{active ? 'Air removed' : 'Purge unit'}</Label>
    <Label x={108} y={195}>Chiller</Label>
  </>
}

export default function TypeVisual({ domain, variant, active = false }) {
  const uid = useId()
  const variants = visual[domain]
  if (!variants) return null
  const selected = variants[variant] ? variant : Object.keys(variants)[0]
  const [name, initial, changed] = variants[selected]
  const Art = { type1: TypeOne, type2: TypeTwo, type3: TypeThree }[domain]
  return (
    <svg role="img" aria-labelledby={`${uid}-title ${uid}-desc`} viewBox="0 0 330 217" className="block h-auto w-full min-w-0 max-w-full" style={{ fontFamily: 'inherit' }}>
      <title id={`${uid}-title`}>{name}</title>
      <desc id={`${uid}-desc`}>{active ? changed : initial}</desc>
      <style>{`
        .kelvin-type-flow { animation: kelvin-type-stream .8s linear infinite; }
        .kelvin-type-fan { animation: kelvin-type-spin 3s linear infinite; }
        @keyframes kelvin-type-stream { to { stroke-dashoffset: -24; } }
        @keyframes kelvin-type-spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          .kelvin-type-flow, .kelvin-type-fan { animation: none; }
        }
      `}</style>
      <defs>
        <linearGradient id={`${uid}-wash`} x2="1" y2="1">
          <stop stopColor={color('violet-soft')} stopOpacity=".52" />
          <stop offset="1" stopColor={color('blue-soft')} stopOpacity=".14" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="326" height="213" rx="24" fill={`url(#${uid}-wash)`} />
      <Art active={active} variant={selected} />
    </svg>
  )
}
