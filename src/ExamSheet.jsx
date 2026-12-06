import { useMemo, useState } from 'react';
import { Award, Calculator, Check, ChevronLeft, Flag, Thermometer, X } from 'lucide-react';
import { EXAM_BANK, shuffleDet } from './examBank.js';
import { CORE_CASES } from './corePracticeCases.js';
import { renderStem } from './questionText.jsx';
import { FIG6_ROWS } from './LearningVisual.jsx';
import { OfficialPtChart, StudyPtTable } from './StudyReference.jsx';
import NativeSheet from './NativeSheet.jsx';
import { StudyPicker } from './StudyControls.jsx';
import { useIso, useStore } from './appHooks.js';
import { OFFICIAL_PRACTICE, INDEPENDENT_CORE, PUBLISHER_MOCK_PDF, TYPE_OPTIONS } from './typePracticeBank.js';

import { ALL_TYPE_PRACTICE, nextExpandedTypeQuestion } from './allTypePractice.js';

const CORE_DRILLS = [...CORE_CASES, ...EXAM_BANK];

export default function ExamSheet({ open, initialMode, initialDomain, onClose, T, sfx, missedIds, setMissedIds, bestProctor, setBestProctor, onJumpCh }) {
  const [mode, setMode] = useState(initialMode || 'practice');
  const [dom, setDom] = useState(initialDomain || 'All');
  const [idx, setIdx] = useState(0);
  const [ans, setAns] = useState({});
  const [typeAnswers, setTypeAnswers] = useStore('kelvin_type_practice_v41', {});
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

  useIso(() => { if (open) { setTool(null); setShowGrid(false); if (initialMode) setMode(initialMode); if (initialDomain) { setDom(initialDomain); setIdx(initialMode === 'proctor' ? 0 : nextExpandedTypeQuestion(initialDomain, typeAnswers)); } } }, [open, initialMode, initialDomain]);
  const domains = ['All', 'New Core cases', ...TYPE_OPTIONS, 'Focus', 'PT & Math', 'Rules & Certs', 'Cycle & Gauges', 'Ozone & ASHRAE', 'Blends & Oils', 'Law & 3 R’s', 'Vacuum & Safety', 'Tanks & DOT'];

  const typeBank = mode === 'practice' && Object.hasOwn(ALL_TYPE_PRACTICE, dom) ? ALL_TYPE_PRACTICE[dom] : null;
  const pool = useMemo(() => {
    if (mode === 'proctor') return shuffleDet(EXAM_BANK, `proc_${seed}`).slice(0, 25).map((x) => x.item);
    if (typeBank) return typeBank;
    if (dom === 'New Core cases') return CORE_CASES;
    if (dom === 'Focus') { const m = CORE_DRILLS.filter((q) => missedIds.includes(q.id)); return m.length ? m : CORE_DRILLS.filter((q) => q.dom === 'PT & Math'); }
    return dom === 'All' ? CORE_DRILLS : CORE_DRILLS.filter((q) => q.dom === dom);
  }, [mode, dom, missedIds, seed, typeBank]);

  const q = pool[Math.min(idx, pool.length - 1)] || EXAM_BANK[0];
  const opts = useMemo(() => shuffleDet(q.opts, typeBank ? q.id + '_type-v1' : `${q.id}_${seed}`), [q, seed, typeBank]);
  const picked = (typeBank ? typeAnswers : ans)[q.id];
  const typedCount = typeBank?.filter(({ id }) => Number.isInteger(typeAnswers[id])).length ?? 0;

  const resetTypeSet = () => {
    if (!typeBank) return;
    const ids = new Set(typeBank.map(({ id }) => id));
    setTypeAnswers((previous) => Object.fromEntries(Object.entries(previous).filter(([id]) => !ids.has(id))));
    setIdx(0);
    sfx.tap();
  };
  const resetProctor = () => { sfx.tap(); setMode('proctor'); setSeed((s) => s + 1); setIdx(0); setAns({}); setFlags([]); setSubmitted(false); setShowGrid(false); setTool(null); };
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

  const openTool = (id) => {
    sfx.tap();
    setShowGrid(false);
    setTool((current) => current === id ? null : id);
  };
  const showingReference = Boolean(tool || (mode === 'proctor' && showGrid && !submitted));
  const clearReference = () => { setTool(null); setShowGrid(false); };

  return (
    <NativeSheet open={open} defaultFull frost showHandle={false} onClose={onClose} T={T} contentKey={tool ?? (showingReference ? 'grid' : submitted ? 'result' : q.id)}
      label={mode === 'proctor' ? 'Proctor exam' : 'Practice drills'}
      header={
        <div className="space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className={`flex min-w-0 rounded-full p-0.5 ${T.well}`}>
              <button type="button" aria-pressed={mode === 'practice'} onClick={() => { sfx.tap(); setMode('practice'); setIdx(nextExpandedTypeQuestion(dom, typeAnswers)); setSubmitted(false); clearReference(); }}
                className={`px-2.5 min-h-11 rounded-full kelvin-type-small kelvin-glass-choice`}>Drills</button>
              <button type="button" aria-pressed={mode === 'proctor'} onClick={resetProctor}
                className={`px-2.5 min-h-11 rounded-full kelvin-type-small kelvin-glass-choice`}>Proctor</button>
            </div>
            <div className={`flex items-center rounded-full ${T.glass}`}>
              <button type="button" aria-label="PT Chart" aria-pressed={tool === 'pt'} title="PT Chart" onClick={() => openTool('pt')} className="grid size-11 shrink-0 place-items-center rounded-full kelvin-glass-choice"><Thermometer className="size-4" aria-hidden="true" /></button>
              <button type="button" aria-label="Calculator" aria-pressed={tool === 'calc'} title="Calculator" onClick={() => openTool('calc')} className="grid size-11 shrink-0 place-items-center rounded-full kelvin-glass-choice"><Calculator className="size-4" aria-hidden="true" /></button>
              <button type="button" aria-label="Close assessment" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-full"><X className="size-4" aria-hidden="true" /></button>
            </div>
          </div>
          {mode === 'practice' ? (
            <StudyPicker T={T} label="Practice topic" value={dom}
              onChange={(d) => { sfx.tap(); setDom(d); setIdx(nextExpandedTypeQuestion(d, typeAnswers)); clearReference(); }}
              options={domains.map((d) => [d, d === 'Focus' ? `Focus (${missedIds.length})` : d === 'All' ? 'Core · all topics' : d])} />
          ) : !submitted && (
            <div className="flex min-w-0 items-center justify-between gap-2">
              <span className={`kelvin-type-caption ${T.sub}`}>Pass mark · 18/25</span>
              <button type="button" aria-expanded={showGrid} aria-label={showGrid ? 'Hide question list' : `Questions · ${Object.keys(ans).length}/25 answered`} onClick={() => { setTool(null); setShowGrid(!showGrid); }}
                className={`kelvin-type-small min-h-11 rounded-full px-3 ${T.chip}`}>{showGrid ? 'Hide question list' : `Questions · ${Object.keys(ans).length}/25`}</button>
            </div>
          )}
          {mode === 'practice' && !showingReference && (
            <nav aria-label="External practice resources" className={`grid min-w-0 gap-1.5 ${typeBank ? 'grid-cols-2' : 'grid-cols-3'}`}>
              <a href={OFFICIAL_PRACTICE} target="_blank" rel="noopener noreferrer"
                aria-label={typeBank ? 'ESCO’s free practice exams' : 'ESCO’s free practice exams. Choose Core under 10th Edition.'}
                className={`kelvin-type-small grid min-h-11 min-w-0 place-items-center rounded-full px-1.5 py-1 text-center ${T.chip}`}>
                {typeBank ? 'ESCO practice ↗' : 'ESCO · pick Core ↗'}
              </a>
              {!typeBank && <a href={INDEPENDENT_CORE} target="_blank" rel="noopener noreferrer"
                aria-label="Independent Core practice, EPA608PracticeTest.net"
                className={`kelvin-type-small grid min-h-11 min-w-0 place-items-center rounded-full px-1.5 py-1 text-center ${T.chip}`}>Independent Core ↗</a>}
              <a href={PUBLISHER_MOCK_PDF} target="_blank" rel="noopener noreferrer"
                aria-label="Third-party 100-question practice mock (PDF, opens in a new tab)"
                className={`kelvin-type-small grid min-h-11 min-w-0 place-items-center rounded-full px-1.5 py-1 text-center ${T.chip}`}>100-Q PDF ↗</a>
            </nav>
          )}
        </div>
      }
      footer={
        showingReference ? (
          <button type="button" onClick={clearReference} className={`kelvin-type-label min-h-11 w-full rounded-full ${T.glass}`}>{submitted && mode === 'proctor' ? 'Back to results' : 'Back to question'}</button>
        ) : mode === 'proctor' && !submitted ? (
          <div className="flex gap-2">
            <button type="button" aria-label="Previous question" onClick={() => { sfx.tap(); setIdx(Math.max(0, idx - 1)); }} className={`w-12 h-11 rounded-full flex items-center justify-center ${T.orb}`}><ChevronLeft className="w-5 h-5" /></button>
            <button type="button" onClick={() => {
              if (idx < 24) { sfx.tap(); setIdx(idx + 1); } else { sfx.ok(); setSubmitted(true); if (rightCount > bestProctor) setBestProctor(rightCount); }
            }} className={`flex-1 h-11 rounded-full kelvin-type-label ${idx < 24 ? T.C.blue.solid : T.C.emerald.solid}`}>
              {idx < 24 ? 'Next Question' : `Submit Proctor Exam (${Object.keys(ans).length}/25)`}
            </button>
          </div>
        ) : mode === 'practice' ? (
          <div className="flex gap-2">
            <button type="button" aria-label="Previous question" onClick={() => { sfx.tap(); setIdx((idx - 1 + pool.length) % pool.length); }} className={`w-12 h-11 rounded-full flex items-center justify-center ${T.orb}`}><ChevronLeft className="w-5 h-5" /></button>
            <button type="button" onClick={() => { sfx.tap(); setIdx((idx + 1) % pool.length); }} className={`flex-1 h-11 rounded-full kelvin-type-label ${T.C.blue.solid}`}>Next ({idx + 1}/{pool.length})</button>
          </div>
        ) : null
      }>
      {tool === 'pt' && (
        <section className="space-y-3">
          <OfficialPtChart T={T} />
          <StudyPtTable rows={FIG6_ROWS} variant="blend" T={T} surface="sheet" />
        </section>
      )}
      {tool === 'calc' && (
        <div className={`rounded-2xl p-3 space-y-2 ${T.well}`}>
          <div className="px-3 py-2 rounded-xl bg-black/15 text-right kelvin-type-value tabular-nums">{cDisp}</div>
          <div className="grid grid-cols-4 gap-1.5">
            {['7','8','9','÷','4','5','6','×','1','2','3','-','C','0','.','+'].map((k) => (
              <button key={k} type="button" onClick={() => pressCalc(k)} className={`h-9 rounded-full kelvin-type-small ${T.sheetCard}`}>{k}</button>
            ))}
            <button type="button" onClick={() => pressCalc('=')} className={`col-span-4 h-9 rounded-full kelvin-type-small ${T.C.emerald.solid}`}>=</button>
          </div>
        </div>
      )}
      {mode === 'proctor' && showGrid && !submitted && (
        <div className="grid grid-cols-5 gap-1.5">
          {pool.map((item, i) => (
            <button key={item.id} type="button" onClick={() => { sfx.tap(); setIdx(i); setShowGrid(false); }}
              className={`h-9 rounded-full kelvin-type-small tabular-nums ${idx === i ? T.C.blue.solid : flags.includes(item.id) ? T.C.amber.solid : ans[item.id] !== undefined ? T.C.emerald.soft : T.well}`}>
              {i + 1}{flags.includes(item.id) ? '⚑' : ''}
            </button>
          ))}
        </div>
      )}
      {!showingReference && (mode === 'proctor' && submitted ? (
        <div className={`rounded-[28px] p-5 space-y-4 text-center ${T.sheetCard}`}>
          <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${rightCount >= 18 ? T.C.emerald.solid : T.C.red.solid}`}><Award className="w-8 h-8 text-white" /></div>
          <div className="text-3xl font-black tabular-nums">{rightCount} / 25 ({Math.round((rightCount / 25) * 100)}%)</div>
          <p className="kelvin-type-label">{rightCount >= 18 ? 'Practice test passed' : 'Below the pass mark. Review missed topics and try again.'}</p>
          <button type="button" onClick={resetProctor} className={`w-full h-11 rounded-full kelvin-type-label ${T.C.blue.solid}`}>Start a new practice test</button>
        </div>
      ) : (
        <div className={`rounded-[28px] p-4 sm:p-5 space-y-3.5 ${T.sheetCard}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`px-3 py-1 rounded-full kelvin-type-small tabular-nums ${T.C.blue.soft}`}>{q.dom} • Q{idx + 1}/{pool.length}</span>
            {typeBank ? <span className={`kelvin-type-caption tabular-nums ${T.sub}`}>{typedCount}/{typeBank.length} answered</span> : mode === 'practice' ? (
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
          <h3 className="kelvin-type-headline">{renderStem(q.stem, mode === 'practice')}</h3>
          <div className="space-y-2">
            {opts.map((o, i) => {
              const sel = picked === i, reveal = mode === 'practice' && picked !== undefined;
              const cls = reveal ? (o.ok ? T.C.emerald.solid : sel ? T.C.red.solid : T.well) : sel ? T.C.blue.solid : T.well;
              return (
                <button key={o.item} type="button" aria-pressed={sel} onClick={() => {
                  if (reveal) return;
                  if (typeBank) {
                    setTypeAnswers((previous) => Object.hasOwn(previous, q.id) ? previous : ({ ...previous, [q.id]: i }));
                    o.ok ? sfx.ok() : sfx.err();
                    return;
                  }
                  setAns((a) => ({ ...a, [q.id]: i }));
                  if (mode === 'practice') {
                    if (o.ok && conf === 'sure') { sfx.ok(); setMissedIds((m) => m.filter((x) => x !== q.id)); }
                    else { o.ok ? sfx.pair() : sfx.err(); setMissedIds((m) => (m.includes(q.id) ? m : [...m, q.id])); }
                  } else sfx.tap();
                }} className={`w-full min-h-11 p-3.5 rounded-2xl text-left kelvin-type-callout flex items-center justify-between gap-2 ${cls}`}>
                  <span>{o.item}</span>{reveal && o.ok && <Check className="w-4 h-4 shrink-0 text-white" />}
                </button>
              );
            })}
          </div>
          {mode === 'practice' && picked !== undefined && (
            <div className={`rounded-2xl p-3.5 space-y-2 text-xs font-bold ${T.C.amber.soft}`}>
              <div>{q.trap}</div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {q.source && <a href={q.source.url} target="_blank" rel="noopener noreferrer"
                  className="kelvin-type-small inline-flex min-h-11 items-center underline underline-offset-4">{q.source.label} ↗</a>}
                {q.chNum && <button type="button" onClick={() => { onClose(); onJumpCh(`ch${q.chNum}`); }} className={`min-h-11 px-3.5 rounded-full kelvin-type-small ${T.C.blue.solid}`}>Open Chapter {q.chNum}</button>}
              </div>
            </div>
          )}
          {typeBank && typedCount === typeBank.length && <button type="button" onClick={resetTypeSet}
            className={`kelvin-type-label min-h-11 rounded-full px-3 ${T.chip}`}>Practice this set again</button>}
        </div>
      ))}
    </NativeSheet>
  );
}

// ============================================================================
// 6. MAIN APP (`KelvinApp` — iOS 26 NAVIGATION + ZERO HORIZONTAL OVERFLOW)
// ============================================================================
