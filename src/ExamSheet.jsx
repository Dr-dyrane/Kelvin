import { useEffect, useMemo, useState } from 'react';
import { Award, Calculator, Check, ChevronLeft, Flag, Thermometer, X } from 'lucide-react';
import { EXAM_BANK, shuffleDet } from './examBank.js';
import { renderStem } from './questionText.jsx';
import { FIG6_ROWS } from './LearningVisual.jsx';
import { OfficialPtChart, StudyPtTable } from './StudyReference.jsx';
import NativeSheet from './NativeSheet.jsx';

export default function ExamSheet({ open, initialMode, initialDomain, onClose, T, sfx, missedIds, setMissedIds, bestProctor, setBestProctor, onJumpCh }) {
  const [mode, setMode] = useState(initialMode || 'practice');
  const [dom, setDom] = useState(initialDomain || 'All');
  const [idx, setIdx] = useState(0);
  const [ans, setAns] = useState({});
  const [conf, setConf] = useState('sure');
  const [flags, setFlags] = useState([]);
  const [showGrid, setShowGrid] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [tool, setTool] = useState(null);
  const [seed, setSeed] = useState(1);
  const [cDisp, setCDisp] = useState('0');
  const [cMem, setCMem] = useState(null);
  const [cOp, setCOp] = useState(null);
  const [cFresh, setCFresh] = useState(true);

  useEffect(() => { if (open) { if (initialMode) setMode(initialMode); if (initialDomain) { setDom(initialDomain); setIdx(0); } } }, [open, initialMode, initialDomain]);
  const domains = ['All', 'Focus', 'PT & Math', 'Rules & Certs', 'Cycle & Gauges', 'Ozone & ASHRAE', 'Blends & Oils', 'Law & 3 R’s', 'Vacuum & Safety', 'Tanks & DOT'];

  const pool = useMemo(() => {
    if (mode === 'proctor') return shuffleDet(EXAM_BANK, `proc_${seed}`).slice(0, 25).map((x) => x.item);
    if (dom === 'Focus') { const m = EXAM_BANK.filter((q) => missedIds.includes(q.id)); return m.length ? m : EXAM_BANK.filter((q) => q.dom === 'PT & Math'); }
    return dom === 'All' ? EXAM_BANK : EXAM_BANK.filter((q) => q.dom === dom);
  }, [mode, dom, missedIds, seed]);

  const q = pool[Math.min(idx, pool.length - 1)] || EXAM_BANK[0];
  const opts = useMemo(() => shuffleDet(q.opts, `${q.id}_${seed}`), [q, seed]);
  const resetProctor = () => { sfx.tap(); setMode('proctor'); setSeed((s) => s + 1); setIdx(0); setAns({}); setFlags([]); setSubmitted(false); setShowGrid(false); };
  const rightCount = useMemo(() => pool.reduce((acc, item) => acc + (ans[item.id] !== undefined && shuffleDet(item.opts, `${item.id}_${seed}`)[ans[item.id]]?.ok ? 1 : 0), 0), [pool, ans, seed]);

  const pressCalc = (k) => {
    sfx.tap();
    if (k === 'C') { setCDisp('0'); setCMem(null); setCOp(null); setCFresh(true); return; }
    if ('0123456789.'.includes(k)) {
      if (cFresh) { setCDisp(k === '.' ? '0.' : k); setCFresh(false); } else if (!(k === '.' && cDisp.includes('.'))) setCDisp(cDisp + k);
      return;
    }
    const cur = parseFloat(cDisp) || 0;
    if (k === '=') {
      if (cOp && cMem !== null) {
        const res = cOp === '+' ? cMem + cur : cOp === '-' ? cMem - cur : cOp === '×' ? cMem * cur : cur !== 0 ? cMem / cur : 0;
        setCDisp(String(Math.round(res * 10000) / 10000)); setCMem(null); setCOp(null); setCFresh(true);
      }
      return;
    }
    setCMem(cur); setCOp(k); setCFresh(true);
  };

  return (
    <NativeSheet open={open} defaultFull onClose={onClose} T={T}
      header={
        <div className="space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className={`flex rounded-full p-1 ${T.well}`}>
              <button type="button" onClick={() => { sfx.tap(); setMode('practice'); setIdx(0); setSubmitted(false); }}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold ${mode === 'practice' ? T.C.blue.solid : ''}`}>Drills ({EXAM_BANK.length})</button>
              <button type="button" onClick={resetProctor}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold ${mode === 'proctor' ? T.C.amber.solid : ''}`}>25-Q Proctor</button>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button type="button" onClick={() => { sfx.tap(); setTool(tool === 'pt' ? null : 'pt'); }} className={`w-9 h-9 rounded-full flex items-center justify-center ${tool === 'pt' ? T.C.blue.solid : T.chip}`} title="PT Chart"><Thermometer className="w-4 h-4" /></button>
              <button type="button" onClick={() => { sfx.tap(); setTool(tool === 'calc' ? null : 'calc'); }} className={`w-9 h-9 rounded-full flex items-center justify-center ${tool === 'calc' ? T.C.emerald.solid : T.chip}`} title="Calculator"><Calculator className="w-4 h-4" /></button>
              <button type="button" onClick={onClose} className={`w-9 h-9 rounded-full flex items-center justify-center ${T.chip}`}><X className="w-4 h-4" /></button>
            </div>
          </div>
          {mode === 'practice' ? (
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {domains.map((d) => (
                <button key={d} type="button" onClick={() => { sfx.tap(); setDom(d); setIdx(0); }}
                  className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-extrabold ${dom === d ? T.chipOn : T.chip}`}>
                  {d === 'Focus' ? `Focus (${missedIds.length})` : d}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>Core practice • Pass mark: 18/25</span>
              <button type="button" onClick={() => setShowGrid(!showGrid)} className={`px-3 py-1 rounded-full ${T.chip}`}>{showGrid ? 'Hide Grid' : `Grid • ${Object.keys(ans).length}/25`}</button>
            </div>
          )}
        </div>
      }
      footer={
        mode === 'proctor' && !submitted ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => { sfx.tap(); setIdx(Math.max(0, idx - 1)); }} className={`w-12 h-11 rounded-full flex items-center justify-center ${T.chip}`}><ChevronLeft className="w-5 h-5" /></button>
            <button type="button" onClick={() => {
              if (idx < 24) { sfx.tap(); setIdx(idx + 1); } else { sfx.ok(); setSubmitted(true); if (rightCount > bestProctor) setBestProctor(rightCount); }
            }} className={`flex-1 h-11 rounded-full text-xs font-extrabold ${idx < 24 ? T.C.blue.solid : T.C.emerald.solid}`}>
              {idx < 24 ? 'Next Question' : `Submit Proctor Exam (${Object.keys(ans).length}/25)`}
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button type="button" onClick={() => { sfx.tap(); setIdx((idx - 1 + pool.length) % pool.length); }} className={`w-12 h-11 rounded-full flex items-center justify-center ${T.chip}`}><ChevronLeft className="w-5 h-5" /></button>
            <button type="button" onClick={() => { sfx.tap(); setIdx((idx + 1) % pool.length); }} className={`flex-1 h-11 rounded-full text-xs font-extrabold ${T.C.blue.solid}`}>Next ({idx + 1}/{pool.length})</button>
          </div>
        )
      }>
      {tool === 'pt' && (
        <section className="space-y-3">
          <OfficialPtChart T={T} />
          <StudyPtTable rows={FIG6_ROWS} variant="blend" T={T} surface="sheet" />
        </section>
      )}
      {tool === 'calc' && (
        <div className={`rounded-2xl p-3 space-y-2 ${T.well}`}>
          <div className="px-3 py-2 rounded-xl bg-black/15 text-right text-lg font-black tabular-nums">{cDisp}</div>
          <div className="grid grid-cols-4 gap-1.5">
            {['7','8','9','÷','4','5','6','×','1','2','3','-','C','0','.','+'].map((k) => (
              <button key={k} type="button" onClick={() => pressCalc(k)} className={`h-9 rounded-full text-xs font-black ${T.sheetCard}`}>{k}</button>
            ))}
            <button type="button" onClick={() => pressCalc('=')} className={`col-span-4 h-9 rounded-full text-xs font-black ${T.C.emerald.solid}`}>=</button>
          </div>
        </div>
      )}
      {mode === 'proctor' && showGrid && !submitted && (
        <div className="grid grid-cols-5 gap-1.5">
          {pool.map((item, i) => (
            <button key={item.id} type="button" onClick={() => { sfx.tap(); setIdx(i); setShowGrid(false); }}
              className={`h-9 rounded-full text-xs font-black tabular-nums ${idx === i ? T.C.blue.solid : flags.includes(item.id) ? T.C.amber.solid : ans[item.id] !== undefined ? T.C.emerald.soft : T.well}`}>
              {i + 1}{flags.includes(item.id) ? '⚑' : ''}
            </button>
          ))}
        </div>
      )}
      {mode === 'proctor' && submitted ? (
        <div className={`rounded-[28px] p-5 space-y-4 text-center ${T.sheetCard}`}>
          <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${rightCount >= 18 ? T.C.emerald.solid : T.C.red.solid}`}><Award className="w-8 h-8 text-white" /></div>
          <div className="text-3xl font-black tabular-nums">{rightCount} / 25 ({Math.round((rightCount / 25) * 100)}%)</div>
          <p className="text-xs font-extrabold">{rightCount >= 18 ? 'Practice test passed' : 'Below the pass mark. Review missed topics and try again.'}</p>
          <button type="button" onClick={resetProctor} className={`w-full h-11 rounded-full text-xs font-extrabold ${T.C.blue.solid}`}>Start a new practice test</button>
        </div>
      ) : (
        <div className={`rounded-[28px] p-4 sm:p-5 space-y-3.5 ${T.sheetCard}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${T.C.blue.soft}`}>{q.dom} • Q{idx + 1}/{pool.length}</span>
            {mode === 'practice' ? (
              <div className={`flex rounded-full p-0.5 ${T.well}`}>
                <button type="button" onClick={() => setConf('sure')} className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${conf === 'sure' ? T.C.emerald.solid : ''}`}>Sure</button>
                <button type="button" onClick={() => setConf('guess')} className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${conf === 'guess' ? T.C.amber.solid : ''}`}>Guessing</button>
              </div>
            ) : (
              <button type="button" onClick={() => { sfx.tap(); setFlags((f) => f.includes(q.id) ? f.filter((x) => x !== q.id) : [...f, q.id]); }}
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 ${flags.includes(q.id) ? T.C.amber.solid : T.chip}`}>
                <Flag className="w-3 h-3" /><span>{flags.includes(q.id) ? 'Flagged' : 'Flag'}</span>
              </button>
            )}
          </div>
          <h3 className="text-base font-black leading-snug">{renderStem(q.stem, mode === 'practice')}</h3>
          <div className="space-y-2">
            {opts.map((o, i) => {
              const sel = ans[q.id] === i, reveal = mode === 'practice' && ans[q.id] !== undefined;
              const cls = reveal ? (o.ok ? T.C.emerald.solid : sel ? T.C.red.solid : T.well) : sel ? T.C.blue.solid : T.well;
              return (
                <button key={o.item} type="button" onClick={() => {
                  if (reveal) return;
                  setAns((a) => ({ ...a, [q.id]: i }));
                  if (mode === 'practice') {
                    if (o.ok && conf === 'sure') { sfx.ok(); setMissedIds((m) => m.filter((x) => x !== q.id)); }
                    else { o.ok ? sfx.pair() : sfx.err(); setMissedIds((m) => (m.includes(q.id) ? m : [...m, q.id])); }
                  } else sfx.tap();
                }} className={`w-full p-3.5 rounded-2xl text-left text-xs font-extrabold flex items-center justify-between gap-2 ${cls}`}>
                  <span>{o.item}</span>{reveal && o.ok && <Check className="w-4 h-4 shrink-0 text-white" />}
                </button>
              );
            })}
          </div>
          {mode === 'practice' && ans[q.id] !== undefined && (
            <div className={`rounded-2xl p-3.5 space-y-2 text-xs font-bold ${T.C.amber.soft}`}>
              <div>{q.trap}</div>
              <button type="button" onClick={() => { onClose(); onJumpCh(`ch${q.chNum}`); }} className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold ${T.C.blue.solid}`}>Open Chapter {q.chNum}</button>
            </div>
          )}
        </div>
      )}
    </NativeSheet>
  );
}

// ============================================================================
// 6. MAIN APP (`KelvinApp` — iOS 26 NAVIGATION + ZERO HORIZONTAL OVERFLOW)
// ============================================================================
