import { useRef } from 'react';
import { ClipboardList, ShieldCheck, ShieldX } from 'lucide-react';
import { useIso } from './appHooks.js';
import { SNAP_WORK_ORDERS } from './typeTwoSnap.js';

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
      {SNAP_WORK_ORDERS.map(({ id, title, tag }) => <button key={id} type="button"
        aria-pressed={picked === id} aria-controls="kelvin-snap-work-order-result"
        className={`kelvin-choice-press flex min-h-11 min-w-0 items-center gap-2 rounded-2xl px-2 py-2 text-left ${picked === id ? T.chip : ''}`}
        onClick={event => { moveFocus.current = event.detail === 0 && picked !== id; onPick(id); }}>
        <span aria-hidden="true" className={`grid size-[34px] shrink-0 place-items-center rounded-full ${T.C.blue.soft}`}><ClipboardList size={17} /></span>
        <span className="min-w-0 [overflow-wrap:anywhere]">
          <span className={`block kelvin-type-caption ${T.sub}`}>{tag}</span>
          <span className="block kelvin-type-row-title">{title}</span>
        </span>
      </button>)}
    </div>
    <div id="kelvin-snap-work-order-result">
      {order && <div key={order.id} ref={result} tabIndex={-1} role="status" className={`kelvin-mission-reveal min-w-0 space-y-1 rounded-2xl p-3 ${T.well}`}>
        <p className="flex items-start gap-2 kelvin-type-row-title"><Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" /><span>{order.finding}</span></p>
        <p className="kelvin-type-callout">{order.explanation}</p>
      </div>}
    </div>
  </>;
}
