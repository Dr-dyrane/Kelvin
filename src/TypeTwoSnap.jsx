import { useRef } from 'react';
import { PackagePlus, ShieldCheck, ShieldX, Wrench } from 'lucide-react';
import { useIso } from './appHooks.js';
import { SNAP_WORK_ORDERS } from './typeTwoSnap.js';

const orderIcon = id => id === 'new' ? PackagePlus : Wrench;

export function SnapOrdersPreview() {
  const ink = 'var(--kelvin-inset-ink)';
  return <svg viewBox="0 0 300 124" className="kelvin-study-vignette" aria-hidden="true" focusable="false">
    <text x="150" y="14" textAnchor="middle" fill={ink} fontSize="12">Same end use</text>
    <path d="M75 28v-4h150v4" fill="none" stroke={ink} strokeOpacity=".35" strokeWidth="1.4" strokeLinecap="round" />
    <g data-snap-preview-orders="">
      {SNAP_WORK_ORDERS.map(({ id }, n) => {
        const Icon = orderIcon(id);
        const tone = n ? 'var(--kelvin-amber-soft-ink)' : 'var(--kelvin-blue-data)';
        return <g key={id} transform={`translate(${150 * n} 0)`} data-snap-order={id}>
          <ellipse cx="75" cy="101" rx="45" ry="5" fill={tone} opacity=".15" />
          <rect x="37" y="34" width="76" height="64" rx="11" fill={tone} fillOpacity=".19" stroke={tone} strokeOpacity=".62" />
          <path d="M61 36v-3a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v3" fill="none" stroke={tone} strokeWidth="2" strokeLinecap="round" />
          <Icon x="62" y="45" size={26} color={tone} strokeWidth={1.8} />
          <path d="M59 80h32m-27 8h22" fill="none" stroke={ink} strokeOpacity=".54" strokeWidth="1.5" strokeLinecap="round" />
        </g>;
      })}
    </g>
    <g fill={ink} fontSize="13" fontWeight="650" textAnchor="middle">
      <text x="75" y="120">New unit</text>
      <text x="225" y="120">Retrofit</text>
    </g>
  </svg>;
}

export default function TypeTwoSnap({ item, picked, revealed, lens, T, onPick }) {
  const result = useRef(null), moveFocus = useRef(false);
  useIso(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    result.current?.focus({ preventScroll: true });
  }, [picked]);
  const order = revealed && SNAP_WORK_ORDERS.find(entry => entry.id === picked);
  const Icon = picked === 'new' ? ShieldCheck : ShieldX;
  return <>
    <p className="kelvin-type-body">{lens === 'exam' ? item.exam : item.learn}</p>
    <div role="group" aria-label="Compare work orders" className="kelvin-identity-group kelvin-sheet-directory grid gap-1 p-1">
      {SNAP_WORK_ORDERS.map(({ id, title, tag }) => {
        const OrderIcon = orderIcon(id);
        return <button key={id} type="button"
        aria-pressed={picked === id} aria-controls="kelvin-snap-work-order-result"
        className={`kelvin-choice-press flex min-h-11 min-w-0 items-center gap-2 rounded-2xl px-2 py-2 text-left ${picked === id ? T.chip : ''}`}
        onClick={event => { moveFocus.current = event.detail === 0 && picked !== id; onPick(id); }}>
        <span aria-hidden="true" className={`grid size-[34px] shrink-0 place-items-center rounded-full ${T.C.blue.soft}`}><OrderIcon size={17} /></span>
        <span className="min-w-0 [overflow-wrap:anywhere]">
          <span className={`block kelvin-type-caption ${T.sub}`}>{tag}</span>
          <span className="block kelvin-type-row-title">{title}</span>
        </span>
      </button>; })}
    </div>
    <div id="kelvin-snap-work-order-result">
      {order && <div key={order.id} ref={result} tabIndex={-1} role="status" className={`kelvin-mission-reveal min-w-0 space-y-1 rounded-2xl p-3 ${T.well}`}>
        <p className="flex items-start gap-2 kelvin-type-row-title"><Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" /><span>{order.finding}</span></p>
        <p className="kelvin-type-callout">{order.explanation}</p>
      </div>}
    </div>
  </>;
}
