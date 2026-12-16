import { answerFeedbackSurface } from './AnswerChoice.jsx';
import { useId, useRef } from 'react';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import { CHARGE_CHOICES, CHARGE_EXAMPLE } from './typeTwoCharge.js';

function ChargeDrawing({ full }) {
  const id = useId();
  const hue = full ? 'var(--kelvin-blue-data)' : 'var(--kelvin-amber-soft-ink)';
  const ink = 'var(--kelvin-inset-ink)';
  return <>
    <defs><linearGradient id={id} x2="0" y2="1">
      <stop stopColor={hue} stopOpacity=".64"/><stop offset="1" stopColor={hue} stopOpacity=".24"/>
    </linearGradient></defs>
    <ellipse cx="34" cy="39" rx="25" ry="4" fill={hue} opacity=".16"/>
    {full ? <>
      <path d="M11 16l9-7h40l-8 7z" fill={hue} opacity=".58"/>
      <path d="m52 16 8-7v21l-8 8z" fill={hue} opacity=".32"/>
      <rect x="11" y="16" width="41" height="22" rx="4" fill={`url(#${id})`}/>
      <circle cx="39" cy="27" r="5" fill="none" stroke={ink} strokeOpacity=".65"/>
      <path d="M17 22h10m-10 5h10m-10 5h10m12-5 2-2" stroke={ink} strokeOpacity=".66" strokeLinecap="round" strokeWidth="1.6"/>
    </> : <>
      <path d="M20 8h28v30l-4-3-5 3-5-3-5 3-5-3-4 3z" fill={`url(#${id})`}/>
      <path d="M26 15h16m-16 6h16m-16 6h11" fill="none" stroke={ink} strokeOpacity=".61" strokeWidth="1.7" strokeLinecap="round"/>
    </>}
  </>;
}

function ChargeStamp({ full }) {
  return <svg viewBox="0 0 68 46" aria-hidden="true" className="size-11 shrink-0">
    <ChargeDrawing full={full} />
  </svg>;
}

export function ChargeComparisonPreview() {
  return <svg viewBox="0 0 300 114" className="kelvin-study-vignette" aria-hidden="true" focusable="false">
    <g data-charge-preview-objects="">
      <g data-charge-kind="full" transform="translate(10.4 2) scale(1.9)"><ChargeDrawing full /></g>
      <g data-charge-kind="added" transform="translate(160.4 2) scale(1.9)"><ChargeDrawing /></g>
    </g>
    <path d="M150 21v61" stroke="var(--kelvin-inset-ink)" strokeOpacity=".26" strokeDasharray="2 5" />
    <g fill="var(--kelvin-inset-ink)" fontSize="13" fontWeight="650" textAnchor="middle">
      <text x="75" y="103">Full charge</text>
      <text x="225" y="103">Added today</text>
    </g>
  </svg>;
}

export default function TypeTwoCharge({ item, picked, revealed, T, lens, onPick, onReset }) {
  const prompt = useRef(null), status = useRef(null), moveFocus = useRef(false);
  const { added, full, refillPercent } = CHARGE_EXAMPLE;
  useIso(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (revealed ? status.current : prompt.current)?.focus({ preventScroll: true });
  }, [revealed]);

  return <>
    {!revealed && <p ref={prompt} tabIndex={-1} className="kelvin-type-body">The rack normally holds {full} lb. Today’s refill added {added} lb. Divide {added} by {full} to find the share replaced today. Tap either reading to see the calculation.</p>}
    {!revealed ? <div role="group" aria-label="Explore the two charge readings" className="grid gap-2">
      {CHARGE_CHOICES.map(({ id, label }) => <button key={id} type="button"
        className={`kelvin-choice-press kelvin-canvas-control min-h-11 w-full min-w-0 rounded-[20px] px-2 py-1.5 flex items-center gap-2 text-start ${T.sheetCard}`}
        onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>
        <ChargeStamp full={id === 'full'} />
        <span className="flex-1 min-w-0 kelvin-type-label">{label}</span>
        <span className="kelvin-type-label tabular-nums me-1 shrink-0">{CHARGE_EXAMPLE[id]} lb</span>
      </button>)}
    </div> : <>
      <figure className="kelvin-mission-preview kelvin-core-bench rounded-[23px] p-3 space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-1">
          <p className="kelvin-type-label">Share of full charge</p>
          <p className="kelvin-type-value tabular-nums">{refillPercent}%</p>
        </div>
        <svg aria-hidden="true" focusable="false" viewBox="0 0 240 16" className="block w-full h-auto">
          <rect x="0" y="1" height="14" width="240" rx="7" fill="var(--kelvin-inset)"/>
          <rect x="0" y="1" height="14" width="240" rx="7" fill="var(--kelvin-blue-data)" fillOpacity=".24"/>
          <rect x="0" y="1" height="14" width={240 * refillPercent / 100} rx="7" fill="var(--kelvin-amber-soft-ink)" className="kelvin-mission-reveal"/>
        </svg>
        <figcaption className="kelvin-type-caption tabular-nums">{added} lb added ÷ {full} lb full charge × 100</figcaption>
      </figure>
      <p ref={status} tabIndex={-1} role="status" className={`kelvin-type-callout rounded-2xl p-3 ${answerFeedbackSurface(T, picked === 'full')}`}>
        {picked === 'full' ? 'Right. ' : ''}Divide by what the system normally holds, not what you added. That’s the share replaced on this visit, not the annual leak rate.
      </p>
      <StudyDisclosure T={T} label={lens === 'exam' ? 'Exam wording' : 'How full charge is determined'}>
        <p className="kelvin-type-callout">{item.exam}</p>
        <figure aria-label="Example rooftop equipment nameplate" className={`rounded-2xl p-3 kelvin-copy-group ${T.well}`}>
          <p className="kelvin-type-label">Packaged rooftop unit</p>
          <dl className="kelvin-type-caption min-w-0 grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-1 tabular-nums">
            <dt>Refrigerant</dt><dd>R-32</dd>
            <dt>Factory charge</dt><dd>8 lb</dd>
          </dl>
          <figcaption className={`kelvin-type-caption ${T.sub}`}>Illustrative label. Read both fields. On a field-piped system, document any charge required for the piping and added components; the outdoor unit’s factory charge alone may not be the full charge.</figcaption>
        </figure>
        <ul className="kelvin-type-caption list-disc ps-5 space-y-1">
          <li>Manufacturer’s determination</li>
          <li>System calculations from the piping and components</li>
          <li>Measurements of refrigerant added or removed</li>
          <li>Midpoint of a range based on normal operating data</li>
        </ul>
        <section aria-label="Worked example: the normal operating range" className={`rounded-2xl p-3 kelvin-copy-group ${T.well}`}>
          <h3 className="kelvin-type-headline">Use the normal range</h3>
          <p className="kelvin-type-callout">A service record establishes a normal range of 60–84 lb. The range method uses the midpoint, not a reading from startup or the amount added today.</p>
          <p className="kelvin-type-callout tabular-nums">(60 + 84) ÷ 2 = 72 lb of full charge.</p>
        </section>
      </StudyDisclosure>
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { moveFocus.current = event.detail === 0; onReset(); }}>Try the comparison again</button>
    </>}
  </>;
}
