import { useEffect, useId, useRef, useState } from 'react';

const STEPS = [
  { short: 'Release', humanTitle: 'Sunlight frees chlorine', label: 'UV splits CFC', simple: 'High above us, strong sunlight breaks a bond in a CFC and releases chlorine.', exam: 'UV photolysis of CFC-11 releases a chlorine radical (Cl).', equation: 'CCl₃F + UV → CCl₂F· + Cl·' },
  { short: 'Take', humanTitle: 'Chlorine takes one oxygen', label: 'Chlorine hits ozone', simple: 'Ozone is three oxygen atoms. Chlorine takes one, leaving an ordinary oxygen pair.', exam: 'A chlorine radical reacts with ozone to form chlorine monoxide and molecular oxygen.', equation: 'Cl + O₃ → ClO + O₂' },
  { short: 'Free', humanTitle: 'Chlorine goes free again', label: 'Chlorine released', simple: 'A free oxygen atom takes that oxygen back, forming a pair and freeing chlorine.', exam: 'An oxygen atom reacts with chlorine monoxide, regenerating the chlorine radical.', equation: 'ClO + O → Cl + O₂' },
  { short: 'Repeat', humanTitle: 'One atom can keep going', label: 'Cycle repeats', simple: 'The same chlorine atom is free to take oxygen from another ozone molecule.', exam: 'Regenerated chlorine can react again. Net reaction: atomic oxygen plus ozone produces two oxygen molecules.', equation: 'O + O₃ → 2 O₂' },
];

const HUMAN_FIRE = ['Flame does not spread', 'Flame spreads slowly', 'Flame can spread', 'Higher fire hazard'];

const SAFETY = [
  ['A1', 'Lower toxicity', 'No flame propagation', 'R-134a • R-410A', 0],
  ['A2L', 'Lower toxicity', 'Lower flammability • ≤10 cm/s', 'R-32 • R-454B • R-1234yf', 1],
  ['A2', 'Lower toxicity', 'Flammable', 'R-152a', 2],
  ['A3', 'Lower toxicity', 'Higher flammability', 'R-290 (propane) • R-600a', 3],
  ['B1', 'Higher toxicity', 'No flame propagation', 'R-123', 0],
  ['B2L', 'Higher toxicity', 'Lower flammability • ≤10 cm/s', 'R-717 (ammonia)', 1],
  ['B2', 'Higher toxicity', 'Flammable', 'R-40 (methyl chloride)', 2],
  ['B3', 'Higher toxicity', 'Higher flammability', 'R-1140 (vinyl chloride; historical example)', 3],
];

const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
const control = "min-w-0 min-h-11 rounded-full px-2 py-2 text-xs kelvin-weight-semibold motion-safe:transition-transform active:scale-[.97]";
const atomTone = {
  C: ['#0066CC', '#FFFFFF'],
  O: ['#DC2626', '#FFFFFF'],
  F: ['#15803D', '#FFFFFF'],
  Cl: ['#F59E0B', '#111827'],
};

function Atom({ x, y, element, r = 14 }) {
  const [fill, ink] = atomTone[element];
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <circle r={r} fill={fill} />
      <circle cx={-r * .34} cy={-r * .38} r={r * .18} fill="#FFFFFF" opacity=".24" />
      <text y="4" textAnchor="middle" fontSize={r < 14 ? 9 : 12} fontWeight="900" fill={ink}>{element}</text>
    </g>
  );
}

function ChemistryCanvas({ step, moving, T, exam }) {
  const grad = useId();
  const foreground = T.dark ? '#F5F5F7' : '#111827';
  const quiet = T.dark ? '#A1A1AA' : '#4B5563';
  const action = T.dark ? '#FDBA74' : '#92400E';
  const shift = moving ? <animateTransform attributeName="transform" type="translate" values="-17 0;0 0;0 0" keyTimes="0;.35;1" dur="3s" fill="freeze" /> : null;
  return (
    <svg key={String(step) + String(moving)} viewBox="0 0 320 126" aria-hidden="true"
      className="w-full min-w-0 h-auto block overflow-hidden rounded-[22px]">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor={T.dark ? '#222946' : '#DCF0FF'} />
          <stop offset="1" stopColor={T.dark ? '#26262C' : '#E5E7EB'} />
        </linearGradient>
      </defs>
      <rect width="320" height="126" rx="22" fill={'url(#' + grad + ')'} />
      <path d="M-20 120 Q130 49 345 98" fill="none" stroke={T.dark ? '#6495ED' : '#0066CC'} strokeWidth="10" opacity=".08" />
      <path d="M134 66h32m-7-6 7 6-7 6" fill="none" stroke={quiet} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {step === 0 ? <>
        <path d="m19 35 9 5-5 6 14 7 6-4" fill="none" stroke={action} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="7 3">
          {moving && <animate attributeName="stroke-dashoffset" values="12;0" dur=".62s" repeatCount="indefinite" />}
        </path>
        <path d="m71 67-19-21m19 21 24 10m-24-10-18 22m18-22 13-23M204 67l20 16m-20-16-17 20m17-20 2-25" fill="none" stroke={quiet} strokeWidth="4" strokeLinecap="round" opacity=".55" />
        <Atom x={54} y={46} element="Cl" r={11} /><Atom x={94} y={76} element="Cl" r={11} />
        <Atom x={53} y={88} element="F" r={10} /><Atom x={85} y={43} element="Cl" r={11} />
        <Atom x={71} y={66} element="C" r={13} />
        <Atom x={188} y={86} element="F" r={10} /><Atom x={224} y={82} element="Cl" r={11} />
        <Atom x={205} y={43} element="Cl" r={11} /><Atom x={204} y={66} element="C" r={13} />
        <g>{shift}<Atom x={276} y={55} element="Cl" r={17} /></g>
      </> : step === 1 || step === 3 ? <>
        <g>{shift}<Atom x={47} y={65} element={step === 1 ? 'Cl' : 'O'} r={14} /></g>
        <path d="m88 62 12-16 15 20" fill="none" stroke={quiet} strokeWidth="4" />
        <Atom x={85} y={67} element="O" r={11} /><Atom x={102} y={47} element="O" r={11} /><Atom x={114} y={67} element="O" r={11} />
        <g>{shift}
          <path d="M196 57h23m34 16h25" fill="none" stroke={quiet} strokeWidth="4" />
          <Atom x={195} y={57} element={step === 1 ? 'Cl' : 'O'} r={13} /><Atom x={216} y={57} element="O" r={12} />
          <Atom x={252} y={73} element="O" r={12} /><Atom x={274} y={73} element="O" r={12} />
        </g>
      </> : <>
        <path d="M45 64h25" fill="none" stroke={quiet} strokeWidth="4" />
        <Atom x={46} y={64} element="Cl" r={13} /><Atom x={67} y={64} element="O" r={12} />
        <g>{shift}<Atom x={110} y={56} element="O" r={13} /></g>
        <g>{shift}<Atom x={202} y={64} element="Cl" r={17} /></g>
        <path d="M249 69h26" fill="none" stroke={quiet} strokeWidth="4" />
        <Atom x={249} y={69} element="O" r={12} /><Atom x={273} y={69} element="O" r={12} />
      </>}
      <g fontSize="11" fontWeight="800" fill={foreground} textAnchor="middle">
        <text x="74" y="109">{exam ? 'REACTANTS' : 'BEFORE'}</text><text x="237" y="109">{exam ? 'PRODUCTS' : 'AFTER'}</text>
      </g>
    </svg>
  );
}

function FlameCanvas({ level, T }) {
  const flame = useId();
  const scale = [0, .44, .72, 1][level];
  const quiet = T.dark ? '#A1A1AA' : '#4B5563';
  return (
    <svg viewBox="0 0 320 106" aria-hidden="true" className="w-full h-auto block rounded-[22px]">
      <defs>
        <linearGradient id={flame} x2="0" y2="1">
          <stop stopColor="#F59E0B" /><stop offset="1" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <path d="M34 88h252m-238 0v-7m56 7v-7m56 7v-7m56 7v-7m56 7v-7" fill="none" stroke={quiet} opacity=".55" strokeWidth="2" strokeLinecap="round" />
      <path d="M151 82h18l-4-9h-10Z" fill={quiet} />
      <g style={{ transformOrigin: '160px 74px', transform: 'scaleY(' + scale + ')', transitionTimingFunction: ease }}
        className="motion-safe:transition-transform motion-safe:duration-300">
        <path d="M160 5c7 18 34 28 33 47-.3 14-14 23-33 23s-33-9-33-23c0-15 17-24 20-34 6 5 10 13 13 16 4-9 3-18 0-29Z" fill={'url(#' + flame + ')'} />
        <path d="M161 38c2 10 15 14 15 24s-8 13-16 13-16-4-16-13c0-9 9-16 17-24Z" fill="#FACC15" />
      </g>
      {level === 0 && <path d="M154 63h12" stroke={quiet} strokeWidth="3" strokeLinecap="round" />}
    </svg>
  );
}

function ChemistryCues({ T, exam }) {
  return (
    <details className={'rounded-[22px] px-3 py-2 ' + T.well}>
      <summary className="kelvin-type-label min-h-11 flex cursor-pointer items-center ">＋ {exam ? 'HFO bond, seals & oil' : 'Why seals and oil matter'}</summary>
      <div className="kelvin-weight-medium space-y-2 pb-1 text-xs leading-relaxed">
        <div className={'flex items-center gap-3 rounded-[18px] p-2 ' + T.sheetCard}>
          <svg viewBox="0 0 100 46" className="w-24 h-auto shrink-0" role="img" aria-label="Carbon-to-carbon double bond">
            <path d="M32 19h36m-36 8h36" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
            <Atom x={21} y={23} element="C" /><Atom x={79} y={23} element="C" />
          </svg>
          <p className="kelvin-type-callout min-w-0"><strong>HFO: C=C.</strong> Two carbon atoms share a double bond.</p>
        </div>
        <p><strong>No silicone seals:</strong> ESCO flags silicone elastomers as incompatible with HFOs. Match seals to the equipment maker’s specifications.</p>
        <p><strong>Hygroscopic POE oil:</strong> It absorbs water from air. Keep containers closed and use only the equipment maker’s approved oil.</p>
      </div>
    </details>
  );
}

export default function OzoneStage({ T, lens = 'simple', sfx, chapter }) {
  const [mode, setMode] = useState(() => [10, 12].includes(Number(chapter)) ? 'safety' : 'ozone');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [group, setGroup] = useState(1);
  const stage = useRef(null);
  const exam = lens === 'exam';
  const moving = visible && playing && !reduced && mode === 'ozone';
  const note = STEPS[step];
  const [code, toxicity, flame, examples, level] = SAFETY[group];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const changed = () => setReduced(mq.matches);
    mq.addEventListener?.('change', changed);
    return () => mq.removeEventListener?.('change', changed);
  }, []);

  useEffect(() => {
    const node = stage.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .18 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!moving) return undefined;
    const timer = setTimeout(() => setStep((previous) => (previous + 1) % STEPS.length), 3200);
    return () => clearTimeout(timer);
  }, [moving, step]);

  function tap() { sfx?.tap?.(); }

  return (
    <section ref={stage} aria-label="Ozone and refrigerant safety" className={'w-full min-w-0 space-y-2.5 rounded-[28px] p-3 ' + T.card}>
      {!exam && <div className="min-w-0 space-y-1 px-1">
        <h3 className="kelvin-type-headline ">{mode === 'ozone' ? 'A leak can reach the sky' : 'Read the label before you open a line'}</h3>
        <p className={"kelvin-type-caption " + T.sub}>
          {mode === 'ozone'
            ? 'Imagine an old cooler leaks a CFC. Far above us, sunlight frees chlorine that can damage Earth’s UV shield again and again.'
            : 'Two cylinders can look alike and carry different hazards. Read the letter for toxicity, then the number for how readily flame spreads.'}
        </p>
      </div>}
      <div role="group" aria-label="Illustration mode" className="grid grid-cols-2 gap-1.5 min-w-0">
        <button type="button" aria-pressed={mode === 'ozone'} onClick={() => { tap(); setMode('ozone'); }}
          className={control + ' ' + (mode === 'ozone' ? T.C.blue.solid : T.chip)}>{exam ? 'Ozone cycle' : 'Follow the leak'}</button>
        <button type="button" aria-pressed={mode === 'safety'} onClick={() => { tap(); setMode('safety'); }}
          className={control + ' ' + (mode === 'safety' ? T.C.blue.solid : T.chip)}>{exam ? 'ASHRAE 34' : 'Read a safety label'}</button>
      </div>
      {mode === 'ozone' ? <>
        <ChemistryCanvas step={step} moving={moving} T={T} exam={exam} />
        <div className={'min-w-0 rounded-[20px] px-3 py-2 ' + T.well}>
          <div className="kelvin-weight-medium text-sm ">{exam ? note.label : note.humanTitle}</div>
          <div className="kelvin-weight-medium mt-0.5 text-xs leading-relaxed">{exam ? note.exam : note.simple}</div>
          {exam
            ? <div className={"kelvin-weight-semibold mt-1 break-words text-xs tabular-nums " + T.sub}>{note.equation}</div>
            : <details className={'mt-1 text-xs font-semibold ' + T.sub}>
              <summary className="kelvin-type-label min-h-11 flex cursor-pointer items-center ">＋ See the chemical reaction</summary>
              <p className="kelvin-type-callout break-words pb-1 tabular-nums">{note.equation}</p>
            </details>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1" role="group" aria-label="Ozone animation controls">
          <div className={exam ? 'flex flex-wrap gap-1' : 'grid w-full min-w-0 grid-cols-4 gap-1'}>
            {STEPS.map((beat, idx) => <button key={beat.label} type="button" aria-label={'Step ' + (idx + 1) + ': ' + (exam ? beat.label : beat.humanTitle)} aria-pressed={step === idx}
              onClick={() => { tap(); setPlaying(false); setStep(idx); }}
              className={control + (exam ? ' w-11 !px-1 tabular-nums ' : ' !px-0 text-[11px] ') + (step === idx ? T.C.blue.solid : T.chip)}>{exam ? idx + 1 : beat.short}</button>)}
          </div>
          {!reduced && <button type="button" onClick={() => { tap(); setPlaying((value) => !value); }} className={control + ' px-3 ' + T.chip}>{playing ? (exam ? 'Pause' : 'Pause animation') : (exam ? 'Play' : 'Play animation')}</button>}
        </div>
        <details className={'rounded-[20px] px-3 py-1 ' + T.well}>
          <summary className="kelvin-type-label min-h-11 flex cursor-pointer items-center ">＋ {exam ? 'ODP vs. GWP' : 'Ozone loss vs. climate warming'}</summary>
          <div className="kelvin-weight-medium space-y-2 pb-2 text-xs leading-relaxed">
            <p>EPA: one chlorine atom can destroy over 100,000 ozone molecules before removal. Stable CFCs persist low in the atmosphere and reach the stratosphere.</p>
            <div className={'rounded-[14px] p-2 ' + T.sheetCard}><strong className="tabular-nums">CFC-11 (R-11) • ODP 1</strong><br />Ozone depletion benchmark.<div aria-hidden="true" className="mt-1.5 h-1.5 w-full rounded-full bg-[#0066CC]" /></div>
            <div className={'rounded-[14px] p-2 ' + T.sheetCard}><strong className="tabular-nums">CO₂ (R-744) • GWP 1</strong><br />Global warming benchmark. GWP is not an ozone rating.<div aria-hidden="true" className="mt-1.5 h-1.5 w-full rounded-full bg-[#15803D]" /></div>
          </div>
        </details>
      </> : <>
        <div className="space-y-1.5" role="group" aria-label="Eight refrigerant safety classifications">
          {(exam ? ['Lower toxicity (A)', 'Higher toxicity (B)'] : ['A · Lower toxicity', 'B · Higher toxicity']).map((row, rowIdx) => <div key={row} className="min-w-0">
            <div className={"kelvin-weight-medium mb-1 text-[11px] " + T.sub}>{row}</div>
            <div className="grid grid-cols-4 gap-1">
              {SAFETY.slice(rowIdx * 4, rowIdx * 4 + 4).map(([label, tox, description], col) => {
                const index = rowIdx * 4 + col;
                return <button key={label} type="button" aria-pressed={group === index} aria-label={label + ', ' + tox + ', ' + description} onClick={() => { tap(); setGroup(index); }}
                  className={control + ' !px-0 tabular-nums ' + (group === index ? T.C.blue.solid : T.chip)}>{label}</button>;
              })}
            </div>
          </div>)}
        </div>
        <div aria-live="polite" className={'min-w-0 rounded-[22px] px-3 pb-2 ' + T.well}>
          <FlameCanvas level={level} T={T} />
          <div className="kelvin-weight-medium text-sm ">{code} · {exam ? flame : HUMAN_FIRE[level]}</div>
          <p className="kelvin-type-caption mt-0.5 ">{examples}</p>
          <p className={"kelvin-type-small mt-1 " + T.sub}>{exam
            ? toxicity + '. Flame illustration is qualitative; classifications use standardized tests.'
            : level === 0 ? 'The flame does not spread under the test conditions.' : level === 1 ? 'If it ignites, the flame spreads more slowly.' : 'The flame can spread. Higher classes mean greater flammability hazards.'}</p>
        </div>
        <ChemistryCues T={T} exam={exam} />
      </>}
    </section>
  );
}
