import { StudyDisclosure } from './StudyControls.jsx';
import { useEffect, useId, useState } from 'react';

const MOTION = 'kelvin-motion-mechanism';
const BUTTON = `min-h-11 min-w-0 flex-1 rounded-full px-3 py-2 text-xs kelvin-weight-semibold ${MOTION}`;
const TARE = 16;
const DEMO_CAPACITY = 25;
const CUTAWAY = 'M152 89H228V193Q215 206 195 206H152Z';
const fillHeight = percent => 205 - percent * 1.15;
const CYLINDER = 'M130 60H190C214 60 231 79 231 101V175C231 197 213 210 196 210H124C107 210 89 197 89 175V101C89 79 106 60 130 60Z';

function RecoveryDrawing({ T, fill }) {
  const id = useId().replace(/:/g, '');
  const cutoff = fill >= 80;
  const flooded = fill > 80;
  const ink = T.dark ? '#F4F4F5' : '#111827';
  const level = fillHeight(fill);
  const limitY = fillHeight(80);
  const hinge = { x: 163, y: 111 };
  const floatY = Math.max(98, Math.min(153, level - 7));
  const floatX = hinge.x + Math.sqrt(47 ** 2 - (floatY - hinge.y) ** 2);
  const fluid = flooded ? '#DC2626' : T.dark ? '#60A5FA' : '#0066CC';
  const housing = T.dark ? '#3F4755' : '#CCD4DE';
  const tankInk = '#111827';
  return (
    <svg viewBox="0 0 320 238" className="block h-auto w-full" role="img" aria-label={`Recovery cylinder cutaway: ${fill} percent full, float ${cutoff ? 'at shutoff' : 'below shutoff'}`}>
      <defs>
        <clipPath id={`${id}-tank`}><path d={CYLINDER}/></clipPath>
        <clipPath id={`${id}-cutaway`}><path d={CUTAWAY}/></clipPath>
        <linearGradient id={`${id}-steel`} x2="1" y2="0">
          <stop stopColor={T.dark ? '#64748B' : '#A7B3C2'}/><stop offset=".37" stopColor="#DCE2EA"/><stop offset=".72" stopColor="#CBD5E1"/><stop offset="1" stopColor="#94A3B8"/>
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="218" rx="100" ry="10" fill="#000" opacity={T.dark ? '.36' : '.1'}/>
      <path d="M120 60V38Q120 24 134 24H186Q200 24 200 38V60H184V40H136V60Z" fill="#FACC15"/>
      <rect x="148" y="42" width="24" height="22" rx="5" fill={housing}/>
      <rect x="137" y="42" width="46" height="7" rx="3.5" fill={cutoff ? '#DC2626' : '#15803D'} className={MOTION}/>
      <path d={CYLINDER} fill={`url(#${id}-steel)`}/>
      <g clipPath={`url(#${id}-tank)`}>
        <rect x="89" y="60" width="142" height="29" fill="#FACC15"/>
        <path d={CUTAWAY} fill={housing}/>
        <g clipPath={`url(#${id}-cutaway)`}>
          {fill > 0 && <g transform={`translate(0 ${level})`}>
            <path d="M152 0Q164 -4 178 0T205 0T233 0V140H152Z" fill={fluid}/>
            <path d="M153 1Q164 -3 178 1T205 1T233 1" fill="none" stroke="#FFF" strokeWidth="2" opacity=".6"/>
          </g>}
        </g>
        <path d="M152 89V203" stroke="#475569" strokeWidth="2.5" opacity=".65"/>
        <path d={`M151 ${limitY}H230`} stroke={tankInk} strokeWidth="3" strokeDasharray="4 4" opacity=".78"/>
        <path d={`M${hinge.x} ${hinge.y}L${floatX} ${floatY}`} fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round"/>
        <circle cx={hinge.x} cy={hinge.y} r="6" fill={cutoff ? '#DC2626' : '#475569'}/>
        <circle cx={floatX} cy={floatY} r="8" fill="#FACC15" stroke={tankInk} strokeWidth="2"/>
      </g>
      <path d="M246 89V205" stroke={ink} strokeOpacity=".26" strokeWidth="5" strokeLinecap="round"/>
      {fill > 0 && <path d={`M246 205V${level}`} stroke={fluid} strokeWidth="5" strokeLinecap="round"/>}
      <path d={`M235 ${limitY}h20`} stroke={ink} strokeWidth="2" strokeDasharray="3 3"/>
      <text x="260" y={limitY + 4} fill={ink} fontSize="14" fontWeight="800">80%</text>
      <path d="M137 47H108l-10 13H73" stroke={ink} strokeOpacity=".64" fill="none" strokeWidth="1.6"/>
      <text x="69" y="59" textAnchor="end" fill={ink} fontSize="13" fontWeight="850">Inlet</text>
      <text x="69" y="75" textAnchor="end" fill={ink} fontSize="12">{cutoff ? 'Closed' : 'Open'}</text>
      <rect x="102" y="210" width="116" height="10" rx="5" fill={housing}/>
      <rect x="131" y="212" width="58" height="6" rx="3" fill={cutoff ? '#DC2626' : '#15803D'}/>
    </svg>
  );
}

function DisposableDrawing({ T, a2l, turning, animate }) {
  const id = useId().replace(/:/g, '');
  const ink = T.dark ? '#F4F4F5' : '#111827';
  const color = T.dark ? '#94A3B8' : '#64748B';
  const accent = a2l ? '#DC2626' : '#0066CC';
  return (
    <svg viewBox="0 0 320 238" className="block h-auto w-full" role="img" aria-label={a2l ? 'A2L disposable cylinder: red stripe, spring-loaded relief valve, typically quarter-inch left-hand threads' : 'Typical A1 disposable cylinder: rupture disc and right-hand threads'}>
      <defs>
        <clipPath id={`${id}-body`}><path d={CYLINDER}/></clipPath>
        <linearGradient id={`${id}-metal`} x2="1" y2="0">
          <stop stopColor="#94A3B8"/><stop offset=".4" stopColor="#E5E7EB"/><stop offset=".8" stopColor="#CBD5E1"/><stop offset="1" stopColor="#94A3B8"/>
        </linearGradient>
      </defs>
      <path d="M128 60V36Q128 26 138 26H181Q191 26 191 36V60H179V39H140V60Z" fill={color}/>
      <ellipse cx="160" cy="218" rx="94" ry="10" fill="#000" opacity={T.dark ? '.36' : '.1'}/>
      <path d={CYLINDER} fill={`url(#${id}-metal)`} className={MOTION}/>
      <g clipPath={`url(#${id}-body)`}>
        <path d="M93 101Q159 113 228 101" fill="none" stroke={accent} strokeWidth={a2l ? 12 : 0} className={MOTION}/>
      </g>
      <rect x="136" y="43" width="58" height="18" rx="5" fill="#475569"/>
      <path d="M153 43V36Q153 30 159 30H170Q176 30 176 36V43" fill={a2l ? '#DC2626' : '#0066CC'} className={MOTION}/>
      <rect x="193" y="46" width="27" height="12" rx="3" fill={accent}/>
      <path d={a2l ? 'M197 49l5 6m1-6 5 6m1-6 5 6' : 'M197 55l5-6m1 6 5-6m1 6 5-6'} fill="none" stroke="#FFF" strokeWidth="1.8" strokeLinecap="round"/>
      <g key={`fitting-${a2l}-${turning}`} transform={`translate(${turning ? -16 : 0} 0)`}>
        {animate && turning > 0 && <animateTransform attributeName="transform" type="translate" values="0 0;-16 0" keyTimes="0;1" calcMode="spline" keySplines=".2 .7 .3 1" dur=".55s" fill="freeze"/>}
        <path d="M230 45h18v15h-18l-4-4v-7Z" fill={accent} stroke={ink} strokeWidth="1.5"/>
        <path d="M232 48h12m-12 8h12" stroke="#FFF" strokeWidth="1.5" strokeLinecap="round"/>
      </g>
      <circle cx="268" cy="53" r="17" fill={accent}/>
      <g key={`direction-${a2l}-${turning}`}>
        {animate && turning > 0 && <animateTransform attributeName="transform" type="rotate" from="0 268 53" to={`${a2l ? -360 : 360} 268 53`} dur=".55s" fill="freeze"/>}
        <path d={a2l ? 'M265 61a8.5 8.5 0 1 0-4-12m-1-5 1 5 5-1' : 'M271 61a8.5 8.5 0 1 1 4-12m1-5-1 5-5-1'} fill="none" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <text x="268" y="85" textAnchor="middle" fill={ink} fontSize="12" fontWeight="850">{a2l ? 'Left-hand' : 'Right-hand'}</text>
      <rect x="123" y="127" width="74" height="45" rx="16" fill={accent} className={MOTION}/>
      <text x="160" y="157" textAnchor="middle" fill="white" fontSize="23" fontWeight="900">{a2l ? 'A2L' : 'A1'}</text>
      <path d="M111 47h24" stroke={ink} strokeWidth="2" strokeDasharray="3 4"/>
      <circle cx="85" cy="47" r="20" fill={T.dark ? '#111827' : '#F8FAFC'}/>
      <text x="70" y="83" textAnchor="middle" fill={ink} fontSize="12" fontWeight="850">{a2l ? 'Relief spring' : 'Rupture disc'}</text>
      {a2l ? <path d="M85 34v3l-7 3 14 4-14 4 14 4-7 3v5" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/> : <path d="M73 47h24M85 37v20" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round"/>}
    </svg>
  );
}

function useMotionAllowed() {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setAllowed(!preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  return allowed;
}

export default function TankStage({ T, lens = 'Simple', chapter, sfx }) {
  const [section, setSection] = useState(() => Number(chapter) === 16 ? 'disposable' : 'recovery');
  const animate = useMotionAllowed();
  const selectSection = (next) => { sfx?.tap?.(); setSection(next); };
  const [fill, setFill] = useState(52);
  const [route, setRoute] = useState('recycle');
  const [a2l, setA2l] = useState(false);
  const [turning, setTurning] = useState(0);
  const simple = lens?.toLowerCase() !== 'exam';
  const status = fill > 80 ? (simple ? 'Too full' : 'Overfill demonstration') : fill === 80 ? (simple ? 'Flow stops' : 'Float shutoff') : (simple ? 'Room to spare' : 'Below limit');
  const labelId = useId();
  return (
    <section aria-label="Cylinder simulator" className={`min-w-0 space-y-3 rounded-[26px] p-3 sm:p-4 ${T.card}`}>
      <div role="group" aria-label="Choose a cylinder simulator" className={`flex min-w-0 gap-1 rounded-full p-1 ${T.well}`}>
        <button type="button" aria-pressed={section === 'recovery'} onClick={() => selectSection('recovery')} className={`${BUTTON} ${section === 'recovery' ? T.chipOn : ''}`}>{simple ? 'Refillable tank' : 'Recovery tank'}</button>
        <button type="button" aria-pressed={section === 'disposable'} onClick={() => selectSection('disposable')} className={`${BUTTON} ${section === 'disposable' ? T.chipOn : ''}`}>{simple ? 'Single-use tank' : 'Disposable'}</button>
      </div>
      {section === 'recovery' ? <>
        <div className="space-y-1">
          <h3 className="kelvin-type-headline ">{simple ? 'Leave room to expand' : 'Recovery cylinder fill'}</h3>
          <p className={`kelvin-type-callout ${T.sub}`}>{simple ? 'Like a toilet float, the yellow arm rises with the liquid and shuts off flow.' : 'The float can trigger shutoff at 80%; verify gross cylinder weight and never rely on recovery-machine pitch.'}</p>
        </div>
        <div data-illustration-light={fill > 80 ? 'warm' : 'cool'} className={`min-w-0 overflow-clip rounded-[22px] px-2 pt-2 ${T.well}`}>
          <RecoveryDrawing T={T} fill={fill}/>
          <div className="relative px-3 pb-1">
            <label htmlFor={labelId} className="kelvin-weight-semibold flex flex-wrap justify-between gap-1.5 text-sm ">{simple ? 'Raise the liquid' : 'Simulated fill'} <span className="tabular-nums">{fill}%</span></label>
            <input id={labelId} type="range" min="0" max="96" value={fill} aria-valuetext={`${fill} percent, ${status}`} onChange={e => setFill(Number(e.target.value))} className={`block h-11 w-full min-w-0 cursor-pointer ${fill > 80 ? 'accent-[#DC2626]' : 'accent-[#0066CC]'}`}/>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="kelvin-weight-medium text-sm ">{simple ? 'What the arm does' : 'Float status'}</span>
          <span className={`kelvin-weight-medium rounded-full px-3 py-1 text-xs ${(fill > 80 ? T.C.red : fill === 80 ? T.C.amber : T.C.emerald).solid}`}>{status}</span>
        </div>
        <p className={`kelvin-type-callout ${T.sub}`}>{simple ? (fill > 80 ? 'Red liquid shows what happens if the cutoff is ignored.' : fill === 80 ? 'The arm reaches the dashed line and the inlet shuts.' : 'The yellow arm rides on the liquid; the inlet is still open.') : (fill > 80 ? 'Overfill is shown for training only.' : fill === 80 ? 'The mechanical float has reached the simulated shutoff point.' : 'The mechanical float is below the shutoff point.')}</p>

        <div className={`flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-[18px] px-3 py-2.5 ${T.well}`}>
          <span className="kelvin-weight-medium text-xs ">{simple ? 'Tank and liquid on the scale' : 'Demo scale · gross weight'}</span>
          <strong className="font-mono text-lg tabular-nums">{(TARE + DEMO_CAPACITY * fill / 100).toFixed(1)} lb</strong>
        </div>
        <p className={`kelvin-type-caption ${T.muted}`}>Simulation only. Use a scale and the approved limit for the actual cylinder and refrigerant.</p>
        <StudyDisclosure T={T} label="Cylinder testing and reuse">
          <p className={`kelvin-type-caption mb-2 mt-3 ${T.sub}`}><strong>ESCO cue: 5-year hydro (&gt;15 psig).</strong> For actual service, verify the cylinder’s DOT marking and requalification interval.</p>
          <div role="group" aria-label="Choose a refrigerant reuse path" className="flex min-w-0 gap-1">
            <button type="button" aria-pressed={route === 'recycle'} className={`${BUTTON} ${route === 'recycle' ? T.chipOn : T.card}`} onClick={() => { sfx?.tap?.(); setRoute('recycle'); }}>740 · Recycle</button>
            <button type="button" aria-pressed={route === 'reclaim'} className={`${BUTTON} ${route === 'reclaim' ? T.chipOn : T.card}`} onClick={() => { sfx?.tap?.(); setRoute('reclaim'); }}>700 · Reclaim</button>
          </div>
          <p aria-live="polite" className={`kelvin-type-callout mt-2 ${T.sub}`}>{route === 'recycle' ? 'Recover → recycle to clean → reuse for the same owner. AHRI 740 is the equipment standard.' : 'Recover → EPA-certified reclaimer → verify AHRI 700 purity before resale to a new owner.'}</p>
        </StudyDisclosure>
      </> : <>
        <div className="space-y-1">
          <h3 className="kelvin-type-headline ">{simple ? 'Same shape, different turn' : 'Disposable cylinder fittings'}</h3>
          <p className={`kelvin-type-callout ${T.sub}`}>{simple ? 'Think jar lids: the regular fitting tightens one way and the red-striped one turns backward.' : 'Compare a typical A1 rupture disc and right-hand fitting with A2L pressure relief and left-hand threads.'}</p>
        </div>
        <div role="group" aria-label="Choose disposable cylinder type" className="flex min-w-0 gap-1">
          <button type="button" aria-pressed={!a2l} className={`${BUTTON} ${!a2l ? T.C.blue.solid : T.chip}`} onClick={() => { sfx?.tap?.(); setA2l(false); setTurning(0); }}>{simple ? 'Regular (A1)' : 'A1'}</button>
          <button type="button" aria-pressed={a2l} className={`${BUTTON} ${a2l ? T.C.red.solid : T.chip}`} onClick={() => { sfx?.tap?.(); setA2l(true); setTurning(0); }}>{simple ? 'Red stripe (A2L)' : 'A2L'}</button>
        </div>
        <div data-illustration-light={a2l ? 'warm' : 'cool'} className={`min-w-0 overflow-clip rounded-[22px] p-2 ${T.well}`}>
          <DisposableDrawing T={T} a2l={a2l} turning={turning} animate={animate}/>
          <button type="button" onClick={() => { sfx?.tap?.(); setTurning(value => value + 1); }} className={`${BUTTON} w-full ${a2l ? T.C.red.solid : T.C.blue.solid}`}>{a2l ? (simple ? 'Watch it tighten left' : 'Show counterclockwise tightening') : (simple ? 'Watch it tighten right' : 'Show clockwise tightening')}</button>
          <p role="status" className={`kelvin-type-caption min-h-6 px-1 pt-1.5 text-center ${T.sub}`}>{turning ? (a2l ? 'Fitting seated · Counterclockwise' : 'Fitting seated · Clockwise') : ''}</p>
        </div>
        <p className={`kelvin-type-callout ${T.sub}`}>{a2l ? (simple ? 'The red stripe flags a different tank: a spring relieves pressure and the fitting tightens to the left.' : 'A2L: red stripe, spring-loaded pressure relief, and typically a ¼-inch left-hand fitting.') : (simple ? 'The disc can burst to relieve pressure; the fitting tightens to the right.' : 'Typical A1 disposable: rupture disc and right-hand threads.')}</p>

        <p className={`kelvin-type-caption ${T.muted}`}><strong>Scrap cue: 0 psig after proper recovery.</strong> Never vent the residual refrigerant or use a disposable cylinder for recovery.</p>
      </>}
    </section>
  );
}
