import { useId, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

function Fridge({ dark, choice, id }) {
  const solved = choice === 'back';
  const ink = dark ? '#F0F4FA' : '#172332';
  const cold = dark ? '#7AD9FF' : '#0066AC';
  const warm = dark ? '#FFC587' : '#A84115';
  const panel = dark ? '#172532' : '#EAF6FF';
  const steel = dark ? '#354251' : '#C8D5E0';
  return (
    <svg viewBox="0 0 340 174" role="img" aria-labelledby={`${id}-picture`} className="mx-auto block w-full max-w-[360px]">
      <title id={`${id}-picture`}>{solved ? 'The fridge takes heat out of the cold compartment and releases it into the room from the back.' : 'A cutaway refrigerator with a cold compartment and coils behind it.'}</title>
      <defs>
        <linearGradient id={`${id}-wash`} x1="0%" x2="100%">
          <stop offset="0%" stopColor={cold} stopOpacity=".15"/>
          <stop offset="56%" stopColor={cold} stopOpacity=".02"/>
          <stop offset="100%" stopColor={warm} stopOpacity={solved ? '.19' : '.04'}/>
        </linearGradient>
        <linearGradient id={`${id}-metal`} x1="0%" x2="100%">
          <stop offset="0%" stopColor={panel}/><stop offset="100%" stopColor={steel}/>
        </linearGradient>
        <marker id={`${id}-arrow`} viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4.5" markerHeight="4.5" orient="auto">
          <path d="M0 0 6 3 0 6Z" fill={warm}/>
        </marker>
      </defs>
      <rect x="1" y="1" width="338" height="172" rx="21" fill={`url(#${id}-wash)`}/>
      <path d="M39 148h248" stroke={ink} strokeOpacity=".23" strokeLinecap="round"/>
      <path d="M94 145v5m85-5v5m19-8v5" stroke={ink} strokeWidth="4" strokeLinecap="round"/>
      <path d="M180 19h22l17 12v105l-17 10h-22Z" fill={steel} stroke={ink} strokeOpacity=".74" strokeWidth="1.5"/>
      <rect x="80" y="19" width="123" height="128" rx="10" fill={`url(#${id}-metal)`} stroke={ink} strokeOpacity=".74" strokeWidth="1.5"/>
      <rect x="89" y="28" width="104" height="110" rx="6" fill={panel} stroke={cold} strokeOpacity={choice === 'inside' || solved ? '.9' : '.38'} strokeWidth={choice ? '2.5' : '1.2'}/>
      <path d="M92 70h98m-98 35h98" stroke={cold} strokeOpacity=".3" strokeWidth="1.5"/>
      <path d="M99 38v19m-8-14 16 10m0-10-16 10m8-13 0 15" transform="translate(15 0)" fill="none" stroke={cold} strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M104 96h28v7h-28Zm7-8h15v8h-15Zm37 3h15v12h-15Zm-34 24h12v18h-12Zm36-3h21v21h-21Z" fill={cold} fillOpacity=".2" stroke={cold} strokeOpacity=".55" strokeWidth="1"/>
      <path d="M219 45h14q5 0 5 5v5q0 5-5 5h-8q-5 0-5 5v5q0 5 5 5h8q5 0 5 5v5q0 5-5 5h-8q-5 0-5 5v5q0 5 5 5h8q5 0 5 5v7q0 6-6 6h-13"
        fill="none" stroke={warm} strokeWidth={solved ? '3.5' : '2'} strokeOpacity={solved ? '1' : '.48'} strokeLinecap="round"/>
      {solved && <>
        <path d="M121 65c22-1 43-2 62-9 21-8 39-19 53-16 18 3 11 22 23 29 6 4 15 3 24 3" fill="none" stroke={warm} strokeWidth="2.6" strokeLinecap="round" markerEnd={`url(#${id}-arrow)`} />
        <path d="M121 65c22-1 43-2 62-9 21-8 39-19 53-16 18 3 11 22 23 29 6 4 15 3 24 3" pathLength="100" fill="none" stroke={warm} strokeWidth="3.4" strokeLinecap="round" className="kelvin-flow" />
        <path d="M252 97q12-7 24 0m-24 11q12-7 24 0" fill="none" stroke={warm} strokeWidth="2" strokeLinecap="round" className="motion-safe:animate-pulse"/>
      </>}
      <text x="141" y="164" textAnchor="middle" fill={cold} fontSize="11" fontWeight="700">Cold inside</text>
      <text x="258" y="164" textAnchor="middle" fill={solved ? warm : ink} fontSize="11" fontWeight="700">{solved ? 'Heat into room' : 'Back coils'}</text>
    </svg>
  );
}

export default function FirstVisit({ T, sfx, onStart, onSkip }) {
  const id = useId();
  const [choice, setChoice] = useState(null);
  const solved = choice === 'back';
  const choose = (next) => {
    if (solved || choice === next) return;
    setChoice(next);
    if (next === 'back') sfx?.ok?.();
    else sfx?.tap?.();
  };
  const button = "min-h-11 rounded-full px-3 py-2 text-sm kelvin-weight-semibold focus-visible:outline-2 focus-visible:outline-offset-2";
  return (
    <div className="mx-auto w-full max-w-[440px] min-w-0 space-y-3" aria-labelledby={`${id}-question`}>
      <div>
        <p className={`kelvin-type-caption mb-1 ${T.muted}`}>Quick warm-up</p>
        <h1 id={`${id}-question`} className="kelvin-type-display text-balance ">The inside is cold. Where does the heat go?</h1>
      </div>
      <Fridge dark={T.dark} choice={choice} id={id} />
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Where does the heat go?">
        <button type="button" className={`${button} ${choice === 'inside' ? T.C.amber.soft : T.chip}`} aria-pressed={choice === 'inside'} aria-disabled={solved} onClick={() => choose('inside')}>Inside</button>
        <button type="button" className={`${button} inline-flex items-center justify-center gap-1.5 ${solved ? T.C.emerald.soft : T.chip}`} aria-pressed={solved} onClick={() => choose('back')}>{solved && <Check size={16} aria-hidden="true"/>}Out the back</button>
      </div>
      <p className={`kelvin-type-body min-h-10 ${T.sub}`} role="status">
        {choice && <span key={choice} className="kelvin-motion-answer block">{solved ? 'Exactly. The fridge moves heat out of the food compartment and releases it into the room.' : 'The food loses heat as it cools. Look at the coils behind the fridge and try again.'}</span>}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {solved && <button type="button" onClick={onStart} className={`${button} flex flex-1 items-center justify-center gap-1.5 ${T.C.blue.solid}`}>Start first lesson <ArrowRight size={16} aria-hidden="true"/></button>}
        <button type="button" onClick={onSkip} className={`${button} ${T.chip}`}>Skip warm-up</button>
      </div>
    </div>
  );
}
