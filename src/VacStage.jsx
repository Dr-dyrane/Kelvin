import { useEffect, useId, useRef, useState } from 'react';

const DURATION = 8;
const LIMIT = 4800;
const VALVE = { x: 104, y: 103 };
const LESSONS = [
  { label: 'Tight & dry', why: 'The trace stays nearly flat and below 500 µm.' },
  { label: 'Trapped moisture', why: 'The pressure rises and then levels off as trapped moisture boils off.' },
  { label: 'System leak', why: 'Pressure keeps rising without a plateau as air enters the system.' }
];

function pressure(sample, seconds) {
  if (sample === 0) return 460 + 29 * (1 - Math.exp(-seconds / 2.2));
  if (sample === 1) {
    if (seconds < 3.4) return 460 + 840 * (1 - (1 - seconds / 3.4) ** 3);
    return 1300 + Math.max(0, seconds - 6.2) * 47;
  }
  return 460 + 492 * seconds;
}

export default function VacStage({ T, lens, sfx }) {
  const [sample, setSample] = useState(1);
  const [closed, setClosed] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [drag, setDrag] = useState(0);
  const pointer = useRef(null);
  const moved = useRef(false);
  const chartLabel = useId();
  const rigLabel = useId();
  const fillId = useId();
  const exam = lens === 'exam';
  const completed = seconds >= DURATION;
  const microns = Math.round(pressure(sample, seconds));
  const ink = T.dark ? '#F4F4F5' : '#111827';
  const muted = T.dark ? '#D4D4D8' : '#374151';
  const surface = T.dark ? '#16161A' : '#FFFFFF';
  const steel = T.dark ? '#71717A' : '#6B7280';
  const blue = T.dark ? '#60A5FA' : '#0066CC';
  const amber = T.dark ? '#FCD34D' : '#92400E';
  const red = T.dark ? '#FB7185' : '#DC2626';

  useEffect(() => {
    if (!closed) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const started = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = Math.min(DURATION, (performance.now() - started) / 1000);
      setSeconds(elapsed);
      if (elapsed >= DURATION) window.clearInterval(timer);
    }, reduceMotion ? 600 : 80);
    return () => window.clearInterval(timer);
  }, [closed, sample]);

  function select(next) {
    if (next === sample) return;
    sfx?.tap?.();
    setSample(next);
    setClosed(false);
    setSeconds(0);
    setAnswer(null);
  }

  function turnValve() {
    sfx?.tap?.();
    setSeconds(0);
    setAnswer(null);
    setClosed((previous) => !previous);
  }

  function diagnose(index) {
    if (!completed) return;
    setAnswer(index);
    if (index === sample) sfx?.ok?.();
    else sfx?.err?.();
  }

  const xAt = (s) => 51 + (s / DURATION) * 282;
  const yAt = (p) => 154 - (p / LIMIT) * 128;
  const pointCount = Math.max(1, Math.ceil(seconds * 15));
  const trace = Array.from({ length: pointCount + 1 }, (_, i) => {
    const at = (i / pointCount) * seconds;
    return (i === 0 ? 'M' : 'L') + xAt(at).toFixed(1) + ' ' + yAt(pressure(sample, at)).toFixed(1);
  }).join(' ');
  const currentX = xAt(seconds);
  const currentY = yAt(microns);
  const area = trace + ' L' + currentX + ' 154 L51 154 Z';
  const capsule = 'min-w-0 min-h-11 rounded-full px-3 py-2 text-xs font-extrabold motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]';
  const valvePressed = closed ? 88 : 0;

  return (
    <section aria-label="Standing vacuum simulator" className={'min-w-0 space-y-3 rounded-[28px] p-3 sm:p-4 ' + T.card}>
      <div>
        <p className={'text-[10px] font-black uppercase tracking-[0.15em] ' + T.muted}>Standing vacuum</p>
        <h3 className="text-lg font-black tracking-tight">Close. Watch. Diagnose.</h3>
        <p className={'text-xs font-semibold ' + T.sub}>{exam ? 'Isolate the system and observe the absolute pressure rise on a remote micron gauge.' : 'Close the valve. How the pressure rises tells you what’s inside.'}</p>
      </div>
      <div className="grid min-w-0 grid-cols-3 gap-1.5" role="group" aria-label="Choose a vacuum sample">
        {['Sample A', 'Sample B', 'Sample C'].map((label, index) => (
          <button type="button" key={label} aria-pressed={sample === index} onClick={() => select(index)} className={capsule + ' ' + (sample === index ? T.C.blue.solid : T.chip)}>{label}</button>
        ))}
      </div>
      <div className={'relative min-w-0 rounded-[22px] ' + T.well}>
        <svg viewBox="0 0 360 150" className="block h-auto w-full select-none" role="img" aria-labelledby={rigLabel} style={{ fontFamily: 'inherit' }}>
          <title id={rigLabel}>The pump on the left draws through a short, wide hose and isolation valve. The micron gauge is on the far side of the system.</title>
          <path d="M57 103H171 M233 103H285V76" fill="none" stroke={steel} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M57 103H171 M233 103H285V76" fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round" strokeDasharray={closed ? '0 1' : '5 7'}/>
          <rect x="63" y="95" width="12" height="16" rx="3" fill={ink}/>
          <rect x="151" y="95" width="12" height="16" rx="3" fill={ink}/>
          <rect x="23" y="85" width="40" height="32" rx="8" fill={closed ? steel : '#0066CC'}/>
          <path d="M34 85v-8h16v8m-17 21h20m-20-7h20" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          <rect x="166" y="79" width="70" height="44" rx="10" fill={steel}/>
          <path d="M177 101h10l7-8 8 16 7-8h17" fill="none" stroke={surface} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          <rect x="244" y="25" width="91" height="52" rx="13" fill={surface}/>
          <text x="289.5" y="44" textAnchor="middle" fontSize="10" fontWeight="800" fill={muted}>MICRON GAUGE</text>
          <text x="289.5" y="62" textAnchor="middle" fontSize="17" fontWeight="900" fill={ink} className="tabular-nums">{microns.toLocaleString('en-US')} µm</text>
          <text x="43" y="136" textAnchor="middle" fontSize="11" fontWeight="850" fill={muted}>Pump {closed ? 'off' : 'on'}</text>
          <text x="201" y="139" textAnchor="middle" fontSize="11" fontWeight="850" fill={muted}>System</text>
          <text x="104" y="57" textAnchor="middle" fontSize="11" fontWeight="850" fill={muted}>{closed ? 'Isolated' : 'Isolation valve'}</text>
        </svg>
        <button type="button" aria-label={closed ? 'Open isolation valve and reset' : 'Close isolation valve'} aria-pressed={closed}
          onClick={(event) => { if (event.detail === 0 || !moved.current) turnValve(); moved.current = false; }}
          onPointerDown={(event) => { moved.current = false; pointer.current = event.clientX; event.currentTarget.setPointerCapture?.(event.pointerId); }}
          onPointerMove={(event) => {
            if (pointer.current === null) return;
            const delta = Math.abs(event.clientX - pointer.current);
            setDrag(Math.min(80, delta * 2));
          }}
          onPointerUp={(event) => {
            if (pointer.current === null) return;
            const delta = Math.abs(event.clientX - pointer.current);
            pointer.current = null;
            setDrag(0);
            if (delta >= 12) { moved.current = true; turnValve(); }
          }}
          onPointerCancel={() => { pointer.current = null; setDrag(0); }}
          className={'absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 touch-none place-items-center rounded-full shadow-md active:scale-95 ' + (closed ? T.C.amber.solid : T.C.blue.solid)}
          style={{ left: VALVE.x / 3.6 + '%', top: VALVE.y / 1.5 + '%' }}>
          <svg viewBox="0 0 32 32" aria-hidden="true" className="h-7 w-7 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: 'rotate(' + (valvePressed + (closed ? -drag : drag)) + 'deg)' }}>
            <circle cx="16" cy="16" r="9.5" fill="none" stroke="currentColor" strokeWidth="2.5"/>
            <path d="M6.5 16h19" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
            <circle cx="16" cy="16" r="2.2" fill="currentColor"/>
          </svg>
        </button>
      </div>
      <div className={'min-w-0 rounded-[22px] px-1 pt-2 ' + T.well}>
        <svg viewBox="0 0 360 205" className="block w-full h-auto select-none" role="img" aria-labelledby={chartLabel} style={{ fontFamily: 'inherit' }}>
          <title id={chartLabel}>Simulated absolute pressure in microns over time, with a 500 micron reference and 1,300 micron moisture zone.</title>
          <defs><linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={blue} stopOpacity=".35"/><stop offset="1" stopColor={blue} stopOpacity=".04"/></linearGradient></defs>
          <text x="51" y="18" fill={muted} fontSize="12" fontWeight="800">Pressure (µm Hg absolute)</text>
          <path d="M51 26v128h282" stroke={muted} strokeOpacity=".65" strokeWidth="1.5" fill="none"/>
          <rect x="51" y={yAt(1470)} width="282" height={yAt(1150) - yAt(1470)} rx="4" fill={amber} fillOpacity=".14"/>
          <path d={'M51 ' + yAt(500) + 'H333'} stroke={blue} strokeWidth="1.7" strokeDasharray="5 4"/>
          <path d={'M51 ' + yAt(4000) + 'H333'} stroke={muted} strokeOpacity=".35" strokeWidth="1.4" strokeDasharray="2 6"/>
          {[[0, muted], [500, blue], [1300, amber], [4000, muted]].map(([p, color]) => <text key={p} x="45" y={yAt(p) + 3.6} textAnchor="end" fill={color} fontSize="11" fontWeight="800" className="tabular-nums">{p.toLocaleString('en-US')}</text>)}
          <text x="330" y={yAt(1300) - 10} textAnchor="end" fill={amber} fontSize="10.5" fontWeight="850">Example moisture zone</text>
          <path d={area} fill={'url(#' + fillId + ')'}/>
          <path d={trace} fill="none" stroke={blue} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
          {closed && <path d={'M' + currentX + ' ' + currentY + 'V154'} stroke={blue} strokeOpacity=".75" strokeWidth="1.5" strokeDasharray="4 4"/>}
          <circle cx={currentX} cy={currentY} r="5.5" fill={blue} stroke={surface} strokeWidth="2"/>
          {[0, 2, 4, 6, 8].map((sec) => <text key={sec} x={xAt(sec)} y="171" textAnchor="middle" fill={muted} fontSize="11" fontWeight="800" className="tabular-nums">{sec}</text>)}
          <text x="192" y="191" textAnchor="middle" fill={muted} fontSize="11.5" fontWeight="800">Time since isolation (simulated seconds)</text>
        </svg>
      </div>
      {closed ? (
        <div className="space-y-2">
          <p className="text-sm font-black" role="status">{completed ? 'What does the curve show?' : 'Watch the shape of the line…'}</p>
          {completed && LESSONS.map(({ label }, index) => (
            <button key={label} type="button" aria-pressed={answer === index} onClick={() => diagnose(index)}
              className={capsule + ' w-full text-left ' + (answer !== null && index === sample ? T.C.emerald.solid : answer === index ? T.C.red.solid : T.chip)}>{label}</button>
          ))}
          {answer !== null && <p role="status" className={'rounded-2xl p-3 text-xs font-bold ' + (answer === sample ? T.C.emerald.soft : T.C.amber.soft)}>{answer === sample ? 'Correct. ' : 'Compare the shapes. '}{LESSONS[sample].why}</p>}
        </div>
      ) : (
        <p className={'text-xs font-semibold ' + T.sub}>Tap or drag the blue valve to isolate the system and start the trace.</p>
      )}
      <details className={'rounded-2xl p-3 ' + T.well}>
        <summary className="cursor-pointer text-xs font-extrabold">Dive deeper</summary>
        <p className="mt-2 text-xs leading-relaxed"><b>Recovery:</b> read psig or inches of mercury vacuum. <b>Dehydration:</b> use microns of mercury (absolute pressure). Close the isolation valve before stopping the pump; keep the gauge far from the pump, using short, large-diameter vacuum hoses and low-loss fittings. The example moisture plateau is not a universal cutoff.</p>
        <p className="mt-2 flex min-w-0 items-center gap-2 text-xs leading-relaxed"><svg aria-hidden="true" viewBox="0 0 55 20" className="h-5 w-12 shrink-0"><rect x="1" y="5" width="52" height="10" rx="5" fill={steel}/><rect x="19" y="5" width="15" height="10" fill={red}/></svg><span>Flammable refrigerant: look for the red marking on process tubes (at least 1 inch).</span></p>
      </details>
    </section>
  );
}
