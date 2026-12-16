import AnswerChoice, { answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import { ChevronDown, Gauge } from 'lucide-react';
import { StudyDisclosure } from './StudyControls.jsx';
import { useEffect, useId, useRef, useState } from 'react';

const DURATION = 8;
const LIMIT = 4800;
const VALVE = { x: 104, y: 103 };
const LESSONS = [
  { label: 'Tight & dry', human: 'Sealed and dry', shape: 'Stays low and flat', why: 'The trace stays nearly flat and below 500 µm.', plain: 'No new air gets in and there’s no water inside to turn to vapor.' },
  { label: 'Trapped moisture', human: 'Water left inside', shape: 'Rises, then levels off', why: 'The pressure rises and then levels off as trapped moisture boils off.', plain: 'Water left in the lines gives off vapor. The pressure climbs, then levels off.' },
  { label: 'System leak', human: 'Air leaking in', shape: 'Keeps climbing', why: 'Pressure keeps rising without a plateau as atmospheric air enters the system.', plain: 'A gap keeps letting fresh air in. The pressure keeps rising.' }
];

function pressure(sample, seconds) {
  if (sample === 0) return 460 + 29 * (1 - Math.exp(-seconds / 2.2));
  if (sample === 1) {
    if (seconds < 3.4) return 460 + 840 * (1 - (1 - seconds / 3.4) ** 3);
    return 1300 + Math.max(0, seconds - 6.2) * 47;
  }
  return 460 + 492 * seconds;
}

export default function VacStage({ T, lens, sfx, chapter, focused, surface: placement }) {
  const [sample, setSample] = useState(1);
  const [closed, setClosed] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [drag, setDrag] = useState(0);
  const [offerTrace, setOfferTrace] = useState(false);
  const traceGraphic = useRef(null);
  const pointer = useRef(null);
  const moved = useRef(false);
  const chartLabel = useId();
  const rigLabel = useId();
  const fillId = useId();
  const exam = lens === 'exam';
  const labLead = focused && placement === 'canvas' && chapter == null;
  const completed = seconds >= DURATION;
  const microns = Math.round(pressure(sample, seconds));
  const solution = LESSONS[sample];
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
    setOfferTrace(false);
    setClosed(false);
    setSeconds(0);
    setAnswer(null);
  }

  function turnValve() {
    sfx?.tap?.();
    setSeconds(0);
    setAnswer(null);
    const graph = traceGraphic.current;
    const dock = labLead ? document.querySelector('.kelvin-mobile-dock nav') : null;
    const dockTop = dock?.getBoundingClientRect().top;
    // Keep the valve under the finger. Only offer a jump when the graph is
    // below the usable viewport; never scroll as a side effect of turning it.
    setOfferTrace(Boolean(!closed && graph && dockTop > 0 && graph.getBoundingClientRect().bottom > dockTop + 4));
    setClosed((previous) => !previous);
  }

  function showTrace() {
    const graph = traceGraphic.current;
    if (!graph) return;
    sfx?.tap?.();
    graph.focus({ preventScroll: true });
    graph.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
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
  const capsule = "kelvin-choice-press min-w-0 min-h-11 rounded-full px-2 py-2 kelvin-type-label";
  const valveAngle = (closed ? 90 : 0) + (closed ? -drag : drag);

  return (
    <section aria-label="Standing vacuum simulator" className="kelvin-study-flow">
      {offerTrace && closed
        ? <button type="button" onClick={showTrace} aria-controls={chartLabel + '-graph'}
            className={`kelvin-choice-press kelvin-type-callout min-h-[44px] justify-self-start inline-flex items-center gap-2 rounded-full px-3 focus-visible:outline-2 focus-visible:outline-offset-2 ${T.chip}`}>
            View trace <ChevronDown size={16} aria-hidden="true" />
          </button>
        : <p className={"kelvin-type-callout " + T.sub}>{labLead ? (exam ? 'Close the isolation valve.' : 'Turn the valve to start.')
        : exam ? 'Isolate the system and watch the micron gauge.' : 'Turn the valve. Then watch what the line does.'}</p>}
      <div data-study-art-light data-illustration-light="cool" style={{ '--kelvin-light-x': closed ? '80%' : '29%', '--kelvin-light-y': '21%' }}
        className={'min-w-0 rounded-[22px] pb-2 ' + T.well}>
        <div className="relative min-w-0">
          <svg viewBox="0 0 360 150" className="block h-auto w-full select-none" role="img" aria-labelledby={rigLabel} style={{ fontFamily: 'inherit' }}>
            <title id={rigLabel}>The pump on the left draws through a short, wide hose and isolation valve. The micron gauge is on the far side of the system.</title>
            <path d="M63 103H94 M114 103H171 M233 103H289.5V76" fill="none" stroke={steel} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M114 103H171 M233 103H289.5V76" fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity={closed ? '.65' : '.9'}/>
            {!closed && <g data-vacuum-flow>
              <path d="M171 103H65" pathLength="100" fill="none" stroke={T.dark ? '#BFDBFE' : '#DBEAFE'} strokeWidth="3.5" strokeLinecap="round" className="kelvin-flow motion-reduce:hidden"/>
              <path d="m141 98-6 5 6 5m-55-10-6 5 6 5" fill="none" stroke={T.dark ? '#DBEAFE' : '#FFFFFF'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </g>}
            <rect x="63" y="95" width="12" height="16" rx="3" fill={ink}/>
            <rect x="151" y="95" width="12" height="16" rx="3" fill={ink}/>
            <rect x="23" y="85" width="40" height="32" rx="8" fill={closed ? steel : '#0066CC'}/>
            <path d="M34 85v-8h16v8m-17 21h20m-20-7h20" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
            <rect x="166" y="79" width="70" height="44" rx="10" fill={steel}/>
            {answer === null && <path d="M177 101h10l7-8 8 16 7-8h17" fill="none" stroke={surface} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>}
            {answer !== null && sample === 0 && <path d="m191 101 6 6 13-13" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>}
            {answer !== null && sample === 1 && <g fill="#FFFFFF"><path d="M194 88c-3 6-7 9-7 13a7 7 0 1 0 14 0c0-4-4-7-7-13Z"/><path d="M211 97c-2 5-5 7-5 10a5 5 0 1 0 10 0c0-3-3-5-5-10Z"/></g>}
            {answer !== null && sample === 2 && <g fill="none" stroke={red} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M193 68l2-9m7 10 7-9m-8 14 4 8-5 8 5 8"/><path d="m200 95 5 4 4-4"/></g>}
            <rect x="244" y="25" width="91" height="52" rx="13" fill={surface}/>
            <text x="289.5" y="44" textAnchor="middle" fontSize="11" fontWeight="600" fill={muted}>MICRON GAUGE</text>
            <text x="289.5" y="62" textAnchor="middle" fontSize="17" fontWeight="650" fill={ink} className="tabular-nums">{microns.toLocaleString('en-US')} µm</text>
            <text x="43" y="136" textAnchor="middle" fontSize="12.5" fontWeight="550" fill={muted}>Pump {closed ? 'off' : 'on'}</text>
            <text x="201" y="139" textAnchor="middle" fontSize="12.5" fontWeight="550" fill={muted}>System</text>
            <text x="104" y="62" textAnchor="middle" fontSize="12.5" fontWeight="550" fill={muted}>{closed ? (exam ? 'Isolated' : 'Valve closed') : (exam ? 'Isolation valve' : 'Turn valve')}</text>
          </svg>
          <button type="button" aria-label={closed ? 'Open isolation valve and reset' : 'Close isolation valve'} aria-pressed={closed}
            onClick={(event) => { if (event.detail === 0 || !moved.current) turnValve(); moved.current = false; }}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              moved.current = false;
              pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture?.(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (pointer.current?.id !== event.pointerId) return;
              const x = Math.abs(event.clientX - pointer.current.x);
              const y = Math.abs(event.clientY - pointer.current.y);
              setDrag(x > y ? Math.min(90, x * 2) : 0);
            }}
            onPointerUp={(event) => {
              if (pointer.current?.id !== event.pointerId) return;
              const x = Math.abs(event.clientX - pointer.current.x);
              const y = Math.abs(event.clientY - pointer.current.y);
              pointer.current = null;
              setDrag(0);
              moved.current = Math.max(x, y) >= 12;
              if (x >= 12 && x > y) turnValve();
            }}
            onLostPointerCapture={() => { pointer.current = null; setDrag(0); }}
            onPointerCancel={() => { pointer.current = null; setDrag(0); moved.current = true; }}
            className="group absolute grid size-[44px] -translate-x-1/2 -translate-y-1/2 touch-pan-y touch-pinch-zoom place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ left: VALVE.x / 3.6 + '%', top: VALVE.y / 1.5 + '%' }}>
            <span aria-hidden="true" className={'pointer-events-none grid size-[40px] place-items-center rounded-full shadow-md kelvin-motion-control motion-safe:group-active:scale-95 ' + (closed ? T.C.amber.solid : T.C.blue.solid)}>
              <svg viewBox="0 0 32 32" aria-hidden="true" className={'size-[28px] ' + (drag === 0 ? 'kelvin-motion-mechanism' : '')}
                style={{ transform: 'rotate(' + valveAngle + 'deg)' }}>
                <circle cx="16" cy="16" r="9.5" fill="none" stroke="currentColor" strokeWidth="2.5"/>
                <path d="M6.5 16h19" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                <circle cx="16" cy="16" r="2.2" fill="currentColor"/>
              </svg>
            </span>
          </button>
        </div>
        <p role="status" className={'px-3 pt-2 kelvin-type-caption ' + T.sub}>
          {!closed ? 'Ready to trace' : completed ? 'Trace complete' : 'Valve closed · Watch the line'}
        </p>
        <svg ref={traceGraphic} id={chartLabel + '-graph'} tabIndex={offerTrace ? -1 : undefined}
          viewBox="0 0 360 192" className="block w-full h-auto select-none focus-visible:outline-2 focus-visible:outline-offset-2" role="img" aria-labelledby={chartLabel} style={{ fontFamily: 'inherit' }}>
          <title id={chartLabel}>Simulated absolute pressure in microns over time, with a 500 micron reference and 1,300 micron moisture zone.</title>
          <defs><linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={blue} stopOpacity=".35"/><stop offset="1" stopColor={blue} stopOpacity=".04"/></linearGradient></defs>
          <text x="12" y="17" fill={muted} fontSize="13.5" fontWeight="600">{exam ? 'Pressure (µm Hg absolute)' : 'Higher pressure = weaker vacuum (µm)'}</text>
          <path d="M51 26v128h282" stroke={muted} strokeOpacity=".65" strokeWidth="1.5" fill="none"/>
          <rect x="51" y={yAt(1470)} width="282" height={yAt(1150) - yAt(1470)} rx="4" fill={amber} fillOpacity=".14"/>
          <path d={'M51 ' + yAt(500) + 'H333'} stroke={blue} strokeWidth="1.7" strokeDasharray="5 4"/>
          <path d={'M51 ' + yAt(4000) + 'H333'} stroke={muted} strokeOpacity=".35" strokeWidth="1.4" strokeDasharray="2 6"/>
          {[[0, muted], [500, blue], [1300, amber], [4000, muted]].map(([p, color]) => <text key={p} x="45" y={yAt(p) + (p === 0 ? 6 : 2)} textAnchor="end" fill={color} fontSize="13.5" fontWeight="600" className="tabular-nums">{p.toLocaleString('en-US')}</text>)}
          <path d={area} fill={'url(#' + fillId + ')'}/>
          <path d={trace} fill="none" stroke={blue} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
          {closed && <path d={'M' + currentX + ' ' + currentY + 'V154'} stroke={blue} strokeOpacity=".75" strokeWidth="1.5" strokeDasharray="4 4"/>}
          {closed && !completed && <g transform={'translate(' + currentX + ' ' + currentY + ')'} aria-hidden="true">
            <circle className="kelvin-vacuum-trace-start" r="9" fill="none" stroke={blue} strokeWidth="1.5"/>
          </g>}
          <circle data-vacuum-trace-point cx={currentX} cy={currentY} r="5.5" fill={blue} stroke={surface} strokeWidth="2"/>
          {[0, 2, 4, 6, 8].map((sec) => <text key={sec} x={xAt(sec)} y="171" textAnchor="middle" fill={muted} fontSize="13.5" fontWeight="600" className="tabular-nums">{sec}</text>)}
          <text x="192" y="189" textAnchor="middle" fill={muted} fontSize="13" fontWeight="600">{exam ? 'Time since isolation (simulated seconds)' : 'Seconds after closing the valve (simulated)'}</text>
        </svg>
      </div>
      <ul aria-label="Vacuum plot legend" className={"kelvin-scroll-anchor flex flex-wrap items-center gap-x-3 gap-y-1.5 kelvin-type-caption tabular-nums " + T.sub}>
        <li className="inline-flex items-center gap-1.5"><Gauge size={14} className="kelvin-scroll-ink shrink-0" aria-hidden="true" />{exam ? 'Target reference: 500 µm Hg absolute' : 'Blue dashed line: 500 µm target'}</li>
        <li className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: amber, opacity: '.66' }}/>{exam ? 'Example moisture zone' : 'Water vapor may level off here'}</li>
      </ul>
      {closed ? (
        <div className="space-y-2">
          {completed && <p className="kelvin-type-callout">What does the curve show?</p>}
          {completed && !exam && <p className={"kelvin-type-caption " + T.sub}>{solution.shape}.</p>}
          {completed && LESSONS.map(({ label, human }, index) => (
            <AnswerChoice T={T} surface={T.chip} outcome={answerOutcome(answer !== null, index === sample, answer === index)} key={label} aria-pressed={answer === index} onClick={() => diagnose(index)}
              className={capsule + ' w-full text-left'}>{exam ? label : human}</AnswerChoice>
          ))}
          {answer !== null && <p role="status" className={"kelvin-type-caption rounded-2xl p-3 " + answerFeedbackSurface(T, answer === sample)}>{answer === sample ? 'Correct. ' : 'Look again. '}{exam ? solution.why : solution.plain}</p>}
        </div>
      ) : (
        <p className={"kelvin-type-body " + T.sub}>{exam ? 'Watch how absolute pressure changes after the system is isolated.' : 'Water left inside releases vapor, like a wet sponge drying. A leak keeps letting new air in.'}</p>
      )}
      <div className="kelvin-copy-group">
        <p className={"kelvin-type-caption " + T.sub}>{exam ? 'Choose a simulated system' : 'Try a mystery system'}</p>
        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,4rem),1fr))] gap-1.5" role="group" aria-label="Choose a vacuum sample">
          {['Sample A', 'Sample B', 'Sample C'].map((label, index) => (
            <button type="button" key={label} aria-pressed={sample === index} onClick={() => select(index)} className={capsule + ' whitespace-normal ' + (sample === index ? T.C.blue.solid : T.chip)}>{label}</button>
          ))}
        </div>
      </div>
      <StudyDisclosure T={T} label="Recovery vs. dehydration">
        <p className="kelvin-type-caption mt-2 "><b>Recovery:</b> read psig or inches of mercury vacuum. <b>Dehydration:</b> use microns of mercury (absolute pressure). Close the isolation valve before stopping the pump; keep the gauge far from the pump, using short, large-diameter vacuum hoses and low-loss fittings. The example moisture plateau is not a universal cutoff.</p>
        <p className="kelvin-type-caption mt-2 flex min-w-0 items-center gap-2 "><svg aria-hidden="true" viewBox="0 0 55 20" className="h-5 w-12 shrink-0"><rect x="1" y="5" width="52" height="10" rx="5" fill={steel}/><rect x="19" y="5" width="15" height="10" fill={red}/></svg><span>Flammable refrigerant: look for the red marking on process tubes (at least 1 inch).</span></p>
      </StudyDisclosure>
    </section>
  );
}
