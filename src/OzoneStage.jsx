import { StudyDisclosure } from './StudyControls.jsx';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

const STEPS = [
  { short: 'Split', humanTitle: 'Sunlight frees chlorine', label: 'UV splits CFC', simple: 'High above us, strong sunlight breaks a bond in a CFC and releases chlorine.', exam: 'UV photolysis of CFC-11 releases a chlorine radical (Cl).', equation: 'CCl₃F + UV → CCl₂F· + Cl·' },
  { short: 'Take', humanTitle: 'Chlorine takes one oxygen', label: 'Chlorine hits ozone', simple: 'Ozone is three oxygen atoms. Chlorine takes one, forming chlorine monoxide (ClO) and leaving an oxygen pair (O₂).', exam: 'A chlorine radical reacts with ozone to form chlorine monoxide and molecular oxygen.', equation: 'Cl + O₃ → ClO + O₂' },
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

const control = "kelvin-choice-press min-w-0 min-h-11 justify-center rounded-full px-2 py-2 kelvin-type-label";
const atomTone = {
  C: ['#0066CC', '#FFFFFF'],
  O: ['#DC2626', '#FFFFFF'],
  F: ['#15803D', '#FFFFFF'],
  Cl: ['#F59E0B', '#111827'],
};

const oxygenTone = ['#B91C1C', '#FFFFFF'];
const chlorineTone = ['#F59E0B', '#111827'];
const transferInk = 'var(--kelvin-amber-soft-ink)';

// Each frame maps the same marked atom across the reaction, not just the same element.
const REACTION_FRAMES = [
  { before: [[46,73,'C'],[24,53,'Cl'],[73,55,'Cl'],[26,91,'F'],[65,95,'Cl',true]], leftBonds: [[0,1],[0,2],[0,3],[0,4]],
    after: [[213,72,'C'],[191,53,'Cl'],[236,55,'Cl'],[192,92,'F'],[282,83,'Cl',true]], rightBonds: [[0,1],[0,2],[0,3]],
    labels: ['CFC-11','CFC fragment + chlorine'], trace: 'M65 95C114 18 205 19 282 83', movingAtom: 'Cl', cue: 'Chlorine leaves the CFC' },
  { before: [[33,72,'Cl'],[82,57,'O',true],[105,71,'O'],[82,88,'O']], leftBonds: [[1,2],[2,3]],
    after: [[200,77,'Cl'],[223,77,'O',true],[265,77,'O'],[288,77,'O']], rightBonds: [[0,1],[2,3]],
    labels: ['Chlorine + ozone','ClO + oxygen pair'], trace: 'M82 57C122 31 177 37 223 77', movingAtom: 'O', cue: 'One oxygen atom changes partners' },
  { before: [[35,72,'Cl',true],[59,72,'O'],[107,72,'O']], leftBonds: [[0,1]],
    after: [[207,77,'Cl',true],[263,77,'O'],[286,77,'O']], rightBonds: [[1,2]],
    labels: ['ClO + oxygen atom','Chlorine + oxygen pair'], trace: 'M35 72C86 17 159 30 207 77', movingAtom: 'Cl', cue: 'The same chlorine is free again' },
  { before: [[33,72,'O'],[82,57,'O',true],[105,71,'O'],[82,88,'O']], leftBonds: [[1,2],[2,3]],
    after: [[200,77,'O'],[223,77,'O',true],[265,77,'O'],[288,77,'O']], rightBonds: [[0,1],[2,3]],
    labels: ['Oxygen atom + ozone','Two oxygen pairs'], trace: 'M82 57C122 31 177 37 223 77', movingAtom: 'O', cue: 'Overall: two oxygen pairs replace ozone' },
];

function Atom({ x, y, element, r = 14, marked = false }) {
  const [fill, ink] = atomTone[element];
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {marked && <circle r={r + 4} fill="none" stroke={transferInk} strokeWidth="1.6" strokeDasharray="2.5 2.5" />}
      <circle r={r} fill={fill} />
      <circle cx={-r * .32} cy={-r * .36} r={r * .16} fill="#FFFFFF" opacity=".28" />
      <text y="0.5" textAnchor="middle" dominantBaseline="middle" fontSize={r < 13 ? 10 : 12} fontWeight="700" fill={ink}>{element}</text>
    </g>
  );
}

function Molecule({ atoms, bonds }) {
  return <>
    {bonds.map(([a,b]) => <line key={a + '-' + b} x1={atoms[a][0]} y1={atoms[a][1]} x2={atoms[b][0]} y2={atoms[b][1]}
      stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" opacity=".45" />)}
    {atoms.map(([x,y,element,marked]) => <Atom key={x + '-' + y} {...{x,y,element,marked}} r={11} />)}
  </>;
}

function ChemistryCanvas({ step, moving, replay, exam }) {
  const id = useId();
  const frame = REACTION_FRAMES[step];
  const [fill,ink] = frame.movingAtom === 'Cl' ? chlorineTone : oxygenTone;
  return (
    <svg key={step + ':' + Number(moving) + ':' + replay} viewBox="0 0 320 170" role="img"
      aria-labelledby={id} focusable="false" className="w-full min-w-0 h-auto block rounded-[22px]">
      <title id={id}>{frame.labels[0] + ' before; ' + frame.labels[1] + ' after. ' + frame.cue + '.'}</title>
      <rect x="8" y="8" width="141" height="125" rx="16" fill="var(--kelvin-blue-data)" opacity=".075" />
      <rect x="171" y="8" width="141" height="125" rx="16" fill="var(--kelvin-emerald-data)" opacity=".075" />
      <g fill="currentColor" fontSize="12" fontWeight="650" textAnchor="middle">
        <text x="78" y="29">{exam ? 'Reactants' : 'Before'}</text>
        <text x="241" y="29">{exam ? 'Products' : 'After'}</text>
        <text x="78" y="119">{frame.labels[0]}</text>
        <text x="240" y="119">{frame.labels[1]}</text>
      </g>
      <path d={frame.trace} fill="none" stroke={transferInk} strokeWidth="1.7" strokeDasharray="3 4" opacity=".50" />
      <path d="M151 79h18m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity=".72" />
      {step === 0 && <g transform="translate(117 72)" stroke={transferInk} fill="none" strokeLinecap="round">
        <circle r="6" strokeWidth="2" />
        <path d="M0-13v3m0 20v3M-13 0h3m20 0h3M-9-9l2 2m14 14 2 2m0-18-2 2m-14 14-2 2" strokeWidth="1.6" />
      </g>}
      <Molecule atoms={frame.before} bonds={frame.leftBonds} />
      <Molecule atoms={frame.after} bonds={frame.rightBonds} />
      {moving && <g opacity="0">
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.14;.82;1" dur="1.45s" begin=".12s" />
        <animateMotion path={frame.trace} dur="1.45s" begin=".12s" fill="freeze" />
        <circle r="12" fill={fill} />
        <text textAnchor="middle" dominantBaseline="middle" y="0.5" fontWeight="700" fontSize="11" fill={ink}>{frame.movingAtom}</text>
      </g>}
      <g aria-hidden="true">
        <circle cx="20" cy="151" r="6" fill="none" stroke={transferInk} strokeWidth="1.6" strokeDasharray="2 2" />
        <text x="32" y="155" fill="currentColor" fontSize="12" fontWeight="600">{frame.cue}</text>
      </g>
    </svg>
  );
}

function FlameCanvas({ level, T, reduced }) {
  const id = useId();
  const ext = [0,42,86,122][level];
  const stroke = T.dark ? '#FBBF24' : '#92400E';
  const fronts = [0,24,52,80,108].flatMap((distance) =>
    distance <= ext ? (distance === 0 ? [160] : [160-distance,160+distance]) : []);
  return (
    <svg key={level} viewBox="0 0 320 114" aria-hidden="true" className="w-full h-auto block rounded-[22px]">
      <defs><linearGradient id={id} x2="0" y2="1">
        <stop stopColor="#FBBF24" /><stop offset="1" stopColor="#DC2626" />
      </linearGradient></defs>
      <path d="M30 75H290m-252 0v-6m28 6v-6m28 6v-6m28 6v-6m38 6v-6m38 6v-6m28 6v-6m28 6v-6m28 6v-6" fill="none" stroke="currentColor" opacity=".24" strokeWidth="1.75" strokeLinecap="round" />
      {level > 0 ? <>
        <path d={'M' + (160-ext) + ' 75h' + 2*ext} stroke={stroke} strokeWidth="4" strokeLinecap="round" opacity=".56" />
        {fronts.map(x => <g key={x} transform={'translate(' + x + ' 0)'}>
          <path d="M0 32c0 10 12 15 12 26 0 8-5 12-12 12s-12-4-12-12c0-6 4-11 9-16 1 4 2 5 5 7 1-6-2-10-2-17Z" fill={'url(#' + id + ')'} opacity={reduced ? 1 : .12}>
            {!reduced && <animate attributeName="opacity" values=".12;.95;1" dur=".48s" begin={(Math.abs(160-x) / 140) + 's'} fill="freeze" />}
          </path>
        </g>)}
      </> : <g stroke={stroke} strokeWidth="2.5" strokeLinecap="round">
        <path d="M154 50l12 12m0-12-12 12" /><circle cx="160" cy="56" r="13" fill="none" />
      </g>}
      <circle cx="160" cy="75" r="4.6" fill={stroke} />
      <text x="160" y="99" fill="currentColor" fontSize="12" fontWeight="650" textAnchor="middle">
        {level === 0 ? 'No visible spread' : 'Ignition point'}
      </text>
    </svg>
  );
}

function ChemistryCues({ T, exam }) {
  return (
    <StudyDisclosure T={T} label={exam ? 'HFO bond, seals & oil' : 'Why seals and oil matter'}>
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
    </StudyDisclosure>
  );
}

export default function OzoneStage({ T, lens = 'simple', sfx, chapter, surface }) {
  const [mode, setMode] = useState(() => [10, 12].includes(Number(chapter)) ? 'safety' : 'ozone');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageActive, setPageActive] = useState(() => typeof document === 'undefined' || !document.hidden);
  const [replay, setReplay] = useState(0);
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [group, setGroup] = useState(1);
  const stage = useRef(null);
  const safetyArt = useRef(null);
  const safetyGrid = useRef(null);
  const switchToSafety = useRef(false);
  const labCanvas = surface === 'canvas';
  useLayoutEffect(() => {
    if (!switchToSafety.current || mode !== 'safety') return;
    switchToSafety.current = false;
    const art = safetyArt.current, grid = safetyGrid.current;
    const dock = document.querySelector('.kelvin-mobile-dock nav');
    if (!art || !grid || !dock?.getClientRects().length) return;
    const header = art.closest('main')?.querySelector(':scope > .kelvin-study-page-header');
    const safe = parseFloat(getComputedStyle(art).getPropertyValue('--safe-top')) || 0;
    const topInset = safe + (header?.getBoundingClientRect().height || 0) + 16;
    const bottom = dock.getBoundingClientRect().top - 8;
    const artTop = art.getBoundingClientRect().top;
    const gridBottom = grid.getBoundingClientRect().bottom;
    // Only follow the explicit mode change when the whole activity fits.
    if (gridBottom > bottom && gridBottom - artTop <= bottom - topInset) {
      window.scrollBy({ top: Math.ceil(gridBottom - bottom), behavior: 'instant' });
      grid.querySelector('button[aria-pressed="true"]')?.focus({ preventScroll: true });
    }
  }, [mode]);
  const exam = lens === 'exam';
  const canAnimate = visible && pageActive && !reduced && mode === 'ozone';
  const advancing = canAnimate && playing;
  const moving = canAnimate && (playing || replay > 0);
  const note = STEPS[step];
  const [code, toxicity, flame, examples, level] = SAFETY[group];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const changed = () => setReduced(mq.matches);
    mq.addEventListener?.('change', changed);
    return () => mq.removeEventListener?.('change', changed);
  }, []);

  useEffect(() => {
    const changed = () => setPageActive(!document.hidden);
    document.addEventListener('visibilitychange', changed);
    return () => document.removeEventListener('visibilitychange', changed);
  }, []);

  useEffect(() => {
    if (mode !== 'ozone') return undefined;
    const node = stage.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .18 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [mode]);

  useEffect(() => {
    if (!advancing) return undefined;
    const timer = setTimeout(() => setStep((previous) => (previous + 1) % STEPS.length), 3200);
    return () => clearTimeout(timer);
  }, [advancing, step]);

  function tap() { sfx?.tap?.(); }

  return (
    <section aria-label="Ozone and refrigerant safety" data-ozone-stage className="kelvin-study-flow">
      <div role="group" aria-label="Illustration mode" className="grid grid-cols-2 gap-1.5 min-w-0">
        <button type="button" aria-pressed={mode === 'ozone'} onClick={() => { tap(); setMode('ozone'); }}
          className={control + ' !text-[length:var(--kelvin-size-small)] ' + (mode === 'ozone' ? T.C.blue.solid : T.chip)}>{exam ? 'Ozone cycle' : 'Follow the leak'}</button>
        <button type="button" aria-pressed={mode === 'safety'} onClick={() => { tap(); switchToSafety.current = labCanvas && mode !== 'safety'; setVisible(false); setReplay(0); setMode('safety'); }}
          className={control + ' !text-[length:var(--kelvin-size-small)] ' + (mode === 'safety' ? T.C.blue.solid : T.chip)}>{exam ? 'ASHRAE 34' : 'Read a safety label'}</button>
      </div>
      {mode === 'ozone' ? <>
        <div ref={stage} data-study-art-light data-illustration-light="cool" className={`min-w-0 rounded-[22px] ${T.well}`}>
          <ChemistryCanvas {...{step,moving,replay,exam}} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1" role="group" aria-label="Ozone animation controls" data-ozone-shown-controls>
          <div className="grid w-full min-w-0 grid-cols-4 gap-1.5">
            {STEPS.map((beat, idx) => <button key={beat.label} type="button" aria-label={'Step ' + (idx + 1) + ': ' + (exam ? beat.label : beat.humanTitle)} aria-pressed={step === idx}
              onClick={() => { tap(); setPlaying(false); setStep(idx); setReplay((previous) => previous + 1); }}
              className={control + ' !px-0 !text-[length:var(--kelvin-size-small)] tabular-nums ' + (step === idx ? T.C.blue.solid : T.chip)}><span className="min-w-0 break-words">{exam ? idx + 1 : beat.short}</span></button>)}
          </div>
          {!reduced && <button type="button" onClick={() => { tap(); setReplay(0); setPlaying((value) => !value); }} className={control + ' px-3 ' + T.chip}>{playing ? (exam ? 'Pause' : 'Pause animation') : (exam ? 'Play' : 'Play animation')}</button>}
        </div>
        <div className="kelvin-copy-group">
          <h3 className="kelvin-type-reading-title">{exam ? note.label : note.humanTitle}</h3>
          <p className={`kelvin-type-body ${T.sub}`}>{exam ? note.exam : note.simple}</p>
          {!exam && step === 0 && <p className={`kelvin-type-caption ${T.sub}`}>Chlorine from a CFC leak can reach the upper atmosphere and damage Earth’s UV shield again and again.</p>}
          {exam
            ? <p className={`kelvin-type-label break-words tabular-nums ${T.sub}`}>{note.equation}</p>
            : <StudyDisclosure T={T} label="See the chemical reaction" side="center">
              <p className="kelvin-type-callout break-words pb-1 tabular-nums">{note.equation}</p>
            </StudyDisclosure>}
        </div>
        <StudyDisclosure T={T} label={exam ? 'ODP vs. GWP' : 'Ozone loss vs. climate warming'}>
          <div className="kelvin-weight-medium space-y-2 pb-2 text-xs leading-relaxed">
            <p>Stable CFCs can reach the stratosphere, where UV light releases chlorine. The same chlorine atom can act many times; there is no fixed reaction count or lifetime.</p>
            <div className={'rounded-[14px] p-2 ' + T.sheetCard}><strong className="tabular-nums">CFC-11 (R-11) • ODP 1</strong><br />Ozone depletion benchmark.<div aria-hidden="true" className="mt-1.5 h-1.5 w-full rounded-full bg-[#0066CC]" /></div>
            <div className={'rounded-[14px] p-2 ' + T.sheetCard}><strong className="tabular-nums">CO₂ (R-744) • GWP 1</strong><br />Global warming benchmark. GWP is not an ozone rating.<div aria-hidden="true" className="mt-1.5 h-1.5 w-full rounded-full bg-[#15803D]" /></div>
          </div>
        </StudyDisclosure>
      </> : <>
        <div ref={safetyArt} data-study-art-light data-illustration-light="warm" className={`min-w-0 rounded-[22px] ${T.well}`}>
          <FlameCanvas {...{level,T,reduced}} />
        </div>
        <div ref={safetyGrid} className="space-y-1.5" role="group" aria-label="Eight refrigerant safety classifications" data-ozone-shown-controls data-lab-safety-grid={labCanvas || undefined}>
          {(exam ? ['Lower toxicity (A)', 'Higher toxicity (B)'] : ['A · Lower toxicity', 'B · Higher toxicity']).map((row, rowIdx) => <div key={row} className="min-w-0">
            <div className={"kelvin-type-caption mb-1 " + T.sub}>{row}</div>
            <div className="grid grid-cols-4 gap-1">
              {SAFETY.slice(rowIdx * 4, rowIdx * 4 + 4).map(([label, tox, description], col) => {
                const index = rowIdx * 4 + col;
                return <button key={label} type="button" aria-pressed={group === index} aria-label={label + ', ' + tox + ', ' + description} onClick={() => { tap(); setGroup(index); }}
                  className={control + ' !px-0 tabular-nums ' + (group === index ? T.C.blue.solid : T.chip)}>{label}</button>;
              })}
            </div>
          </div>)}
        </div>
        <div aria-live="polite" className="kelvin-copy-group">
          <h3 className="kelvin-type-reading-title">{code} · {exam ? flame : HUMAN_FIRE[level]}</h3>
          <p className={`kelvin-type-label ${T.sub}`}>{examples}</p>
          <p className={"kelvin-type-body " + T.sub}>{exam
            ? toxicity + '. Flame illustration is qualitative; classifications use standardized tests.'
            : level === 0 ? 'The flame does not spread under the test conditions.' : level === 1 ? 'If it ignites, the flame spreads more slowly.' : 'The flame can spread. Higher classes mean greater flammability hazards.'}</p>
        </div>
        <p className={`kelvin-type-caption ${T.sub}`}>ASHRAE Standard 34: read toxicity from the letter and flammability from the number and any suffix.{level === 1 && ' The L means lower burning velocity: at most 10 cm/s at 23°C and 101.3 kPa. A 2L refrigerant can still ignite.'}</p>
        <ChemistryCues T={T} exam={exam} />
      </>}
    </section>
  );
}
