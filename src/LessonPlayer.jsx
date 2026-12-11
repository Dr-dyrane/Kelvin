import { LessonTopicsAction } from './UnitTopicsSheet.jsx';
import { NavigationGlyph } from './SheetNavigation.jsx';
import { LessonSurface } from './lessonDepth.jsx';
import { useLegacyOverlay } from './useLegacyOverlay.js';
import { StudyDisclosure } from './StudyControls.jsx';
import { useState, useEffect, useMemo, useRef } from 'react';
import { BookOpen, Check, Delete, X } from 'lucide-react';
import { useIso } from './appHooks.js';
import { usePhaseReveal } from './usePhaseReveal.js';
import { LensSwitch, SegmentedSwitch, StudyTools } from './learningUI.jsx';
import { LessonDiagram, LessonFooter, LessonReading } from './LessonReading.jsx';
import { STUDY_NOTES } from './studySupplements.js';
import { StudyNotes } from './StudyReference.jsx';
import { LESSON_WORDS } from './humanLessons.js';
import { HUMAN_CHAPTERS, HUMAN_MATCHES, HUMAN_NUMBERS } from './humanPractice.js';
import { shuffleDet } from './examBank.js';
import { renderStem } from './questionText.jsx';
import { FIRST_MISSION, firstTransferResult } from './firstMission.js';
import { EQUIPMENT_TRANSFERS } from './lessonProgress.js';
import FirstLesson from './FirstLesson.jsx';
import CoreTransfer, { hasCoreTransfer } from './CoreTransfer.jsx';

function RapidLinkBeat({ pairs, T, sfx, step, onStep }) {
  const [wrongIdx, setWrongIdx] = useState(null);
  useEffect(() => { setWrongIdx(null); }, [pairs]);
  const cur = pairs[Math.min(step, pairs.length - 1)];
  const choices = useMemo(() => shuffleDet(pairs.map((p) => p[1]), `lk_${cur[0]}_${step}`), [pairs, cur, step]);
  return (
    <div className={`rounded-[30px] p-5 space-y-4 min-w-0 ${T.card}`}>
      <div className="flex items-center justify-between">
        <span className={`kelvin-weight-medium px-3 py-1 rounded-full text-xs ${T.C.blue.soft}`}>Quick Match • Step 3 of 4</span>
        <div className="flex gap-1.5">
          {pairs.map((_, i) => <span key={i} className={`h-2.5 rounded-full transition-all ${i < step ? 'w-2.5 bg-[#16A34A]' : i === step ? 'w-6 bg-[#0066CC]' : `w-2.5 ${T.well}`}`} />)}
        </div>
      </div>
      {step >= pairs.length ? (
        <div className={`rounded-2xl p-6 text-center space-y-2 ${T.C.emerald.soft}`}>
          <Check className="w-8 h-8 mx-auto" />
          <div className="kelvin-weight-medium text-base ">You matched all four.</div>
        </div>
      ) : (
        <>
          <div className={`rounded-2xl p-5 text-center space-y-1 ${T.C.blue.soft}`}>
            <div className="kelvin-weight-medium text-[10px] uppercase opacity-75">Match {step + 1} of 4</div>
            <div className="kelvin-type-headline ">{cur[0]}</div>
          </div>
          <div className="space-y-2">
            {wrongIdx !== null && <p role="status" className={`kelvin-type-callout rounded-2xl p-3 ${T.C.amber.soft}`}>This one matches <strong>{cur[1]}</strong>. Tap it to make the connection.</p>}
            {choices.map((c, i) => (
              <button key={c.item} type="button" onClick={() => {
                if (c.item === cur[1]) { sfx.pair(); setWrongIdx(null); if (step + 1 >= pairs.length) sfx.ok(); onStep(step + 1); }
                else { sfx.err(); setWrongIdx(i); }
              }} className={`kelvin-weight-semibold w-full p-3.5 rounded-full text-left px-5 text-xs sm:text-sm flex items-center justify-between active:scale-98 ${wrongIdx === i ? T.C.red.solid : T.well}`}>
                <span>{c.item}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function NumericRecallGate({ gate, T, sfx, onSolved }) {
  const [prompt, target, unit, maxVal, hint] = gate;
  const [val, setVal] = useState('');
  const [status, setStatus] = useState('idle');
  const [showHint, setShowHint] = useState(false);
  useEffect(() => { setVal(''); setStatus('idle'); setShowHint(false); }, [gate]);
  const circ = 2 * Math.PI * 34;
  const dash = circ - (Math.min(100, Math.round(((Number(val) || 0) / (maxVal || 100)) * 100)) / 100) * circ;
  const press = (k) => {
    if (status === 'ok') return;
    if (k === 'del') { sfx.tap(); setVal((v) => v.slice(0, -1)); setStatus('idle'); return; }
    if (k === 'ok') { if (val === target) { sfx.ok(); setStatus('ok'); onSolved(); } else { sfx.err(); setStatus('err'); setShowHint(true); } return; }
    if (val.length < 4) {
      const next = val + k; sfx.key(k); setVal(next); setStatus('idle');
      if (next === target) { sfx.ok(); setStatus('ok'); onSolved(); }
    }
  };
  return (
    <div className="space-y-3">
      <p className="kelvin-type-callout ">{prompt}</p>
      <div className={`rounded-2xl p-3.5 flex items-center justify-between gap-3 ${status === 'ok' ? T.C.emerald.soft : status === 'err' ? T.C.red.soft : T.well}`}>
        <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
          <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="7" />
            <circle cx="40" cy="40" r="34" fill="none" stroke={status === 'ok' ? '#16A34A' : '#0A84FF'} strokeWidth="7"
              strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={dash} className="kelvin-motion-dash" />
          </svg>
          <span className="kelvin-type-value absolute tabular-nums">{val || '—'}</span>
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="kelvin-weight-medium text-xs opacity-75">Unit</div>
          <div className="kelvin-weight-medium text-base truncate">{unit}</div>
          {showHint && status !== 'ok' && <div className="kelvin-weight-medium text-xs ">{hint}</div>}
          <button type="button" onClick={() => setShowHint(!showHint)} className="kelvin-weight-semibold text-[11px] underline opacity-80">{showHint ? 'Hide Hint' : 'Need Hint?'}</button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 max-w-[252px] mx-auto">
        {['1','2','3','4','5','6','7','8','9','del','0','ok'].map((k) => (
          <button key={k} type="button" onClick={() => press(k)}
            className={`kelvin-weight-semibold h-11 rounded-full text-sm flex items-center justify-center active:scale-95 ${k === 'ok' ? T.C.blue.solid : T.chip}`}>
            {k === 'del' ? <Delete className="w-4 h-4" /> : k === 'ok' ? <Check className="w-4 h-4 text-white" /> : k}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 5. LESSON PLAYER & OPAQUE FROSTED DRILL / PROCTOR SHEET
// ============================================================================
function WordsUnlocked({ words, T, compact = false }) {
  return <StudyDisclosure T={T} label="Plain-English words" shortcut={compact ? 'glossary' : undefined} shortcutLabel="Words">
    <div className="px-3 pb-2 pt-3">
      <h3 className="kelvin-type-headline mb-2 ">Words to know</h3>
      <dl className="space-y-2">{words.map(([word, meaning]) => <div key={word} className={`rounded-xl px-3 py-2 ${T.well}`}>
        <dt className="kelvin-weight-medium text-xs ">{word}</dt><dd className={`kelvin-weight-medium mt-0.5 text-xs leading-relaxed ${T.sub}`}>{meaning}</dd>
      </div>)}</dl>
    </div>
  </StudyDisclosure>;
}

export default function LessonModal({ ch, T, sfx, lens, setLens, draft, missionAttempt = 0, onSave, onFinish, onMiss, onClose, depth, onShowVerbatim, onTopics }) {
  const guided = ch.num === 2;
  const total = guided ? 3 : 4;
  const transfer = EQUIPMENT_TRANSFERS[missionAttempt % EQUIPMENT_TRANSFERS.length];
  const [step, setStep] = useState(() => Math.max(0, Math.min(total - 1, draft?.step ?? 0)));
  const [links, setLinks] = useState(draft?.links ?? 0);
  const [finalSub, setFinalSub] = useState(draft?.finalSub ?? 'num');
  const [numDone, setNumDone] = useState(draft?.numDone ?? false);
  const [conf, setConf] = useState(draft?.conf ?? 'sure');
  const [picked, setPicked] = useState(draft?.picked ?? null);
  const [missed, setMissed] = useState(draft?.missed ?? false);
  const [visualChoice, setVisualChoice] = useState(() =>
    guided && step === 1 && draft?.missionVersion !== 1 ? null : draft?.visualChoice ?? null);
  const [firstPass, setFirstPass] = useState(draft?.missionFirstPass === true);
  const scroller = useRef(null);
  const overlay = useRef(null);
  useLegacyOverlay(true, overlay, onClose);
  const lessonBody = useRef(null);
  usePhaseReveal(lessonBody, step, { depth: step });

  const beat = guided && step === 2 ? ch.beats[3] : ch.beats[step];
  const human = lens === 'simple';
  const numberGate = useMemo(() => {
    if (!human) return ch.numGate;
    const [question, unit, hint] = HUMAN_NUMBERS[ch.num - 1];
    return [question, ch.numGate[1], unit, ch.numGate[3], hint];
  }, [human, ch]);
  const pairs = human ? HUMAN_MATCHES[ch.num - 1] : ch.pairs;
  const quizOpts = useMemo(() => shuffleDet(ch.qOpts, ch.id), [ch]);
  useIso(() => {
    onSave(ch.id, { kind: 'classic', step, links, finalSub, numDone, conf, picked, missed, visualChoice,
      ...(guided ? { missionVersion: 1, missionFirstPass: firstPass } : {}) });
  }, [ch.id, step, links, finalSub, numDone, conf, picked, missed, visualChoice, guided, firstPass, onSave]);
  const canNext = beat.kind === 'teach' ? !guided || visualChoice !== null
    : beat.kind === 'link' ? links >= pairs.length : (guided ? picked !== null : numDone || picked !== null);
  const correct = picked !== null && (guided ? picked === transfer.answer : Boolean(quizOpts[picked]?.ok));
  const setAnswer = (index, ok) => {
    if (guided) setFirstPass(firstTransferResult(picked, firstPass, ok && missionAttempt < EQUIPMENT_TRANSFERS.length));
    setPicked(index);
    if (ok) sfx.ok();
    else { sfx.err(); setMissed(true); onMiss(`q_ch${ch.num}`); }
  };
  useIso(() => { scroller.current?.focus({ preventScroll: true }); }, [step]);
  const advance = () => {
    sfx.tap();
    if (step === total - 1) {
      onFinish(ch.id, missed || !correct || conf === 'guess', guided && correct && firstPass);
      return;
    }
    setStep(step + 1);
    setVisualChoice(null);
    scroller.current?.scrollTo(0, 0);
  };

  return (
    <LessonSurface ref={overlay} depth={depth} label={`Chapter ${ch.num}: ${human ? HUMAN_CHAPTERS[ch.num - 1] : ch.label}`}>
      <div className="shrink-0 max-w-xl w-full mx-auto px-4 pt-3 pb-2 grid grid-cols-[44px_minmax(0,1fr)_44px] items-center">
        <button type="button" onClick={onClose} className={`kelvin-header-target rounded-full grid place-items-center ${T.orb}`} aria-label="Save and close"><X className="w-5 h-5" /></button>
        <LensSwitch T={T} lens={lens} setLens={setLens} sfx={sfx} surface="lesson" />
        <button type="button" onClick={event => onShowVerbatim(ch, event.currentTarget)} className={`kelvin-header-target rounded-full grid place-items-center ${T.orb}`} aria-label="Manual notes"><BookOpen className="w-4 h-4" /></button>
      </div>
      <div className="kelvin-lesson-context">
      {guided ? (
        <ol aria-label="Mission steps" className="flex gap-1 min-w-0">
          {FIRST_MISSION.beats.map((beatName, i) => <li key={beatName} aria-current={i === step ? 'step' : undefined}
            className={`kelvin-mission-step kelvin-type-small flex-1 min-w-0 rounded-full px-1 py-2 text-center ${i < step ? T.sub : T.muted}`}>
            {i < step ? '✓ ' : ''}{beatName}
          </li>)}
        </ol>
      ) : <div role="progressbar" aria-label="Lesson steps" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}
        className="grid grid-cols-4 gap-1.5">
        {Array.from({ length: total }, (_, i) => <div key={i} className={`kelvin-motion-step-marker h-2 rounded-full ${i <= step ? T.C.blue.solid : T.well}`} />)}
      </div>}
        <LessonTopicsAction onOpen={onTopics} />
      </div>
      <div ref={scroller} tabIndex={-1} className="kelvin-lesson-scroll kelvin-lesson-scroll-contained flex-1 min-h-0 overscroll-contain overflow-y-auto overflow-x-clip">
        <div ref={lessonBody} className="max-w-xl mx-auto space-y-2">
          {guided && <FirstLesson T={T} lens={lens} sfx={sfx} beat={step} selected={visualChoice} onSelect={setVisualChoice}
            picked={picked} onAnswer={setAnswer} firstPass={firstPass} transfer={transfer} />}
          {beat.kind === 'teach' && !guided && (
            <>
              <LessonReading chapter={ch} beat={beat} lens={lens} T={T} sfx={sfx} visual={!hasCoreTransfer(ch.num, step)} />
              {hasCoreTransfer(ch.num, step) && <CoreTransfer chapter={ch.num} step={step} selected={visualChoice}
                onSelect={setVisualChoice} T={T} lens={lens} sfx={sfx} />}
              <StudyTools label="Lesson tools">
                <LessonDiagram key={ch.num + ':' + step} chapter={ch} T={T} sfx={sfx} lens={lens} />
                <WordsUnlocked key={ch.id} words={LESSON_WORDS[ch.num]} T={T} compact />
                {!human && <StudyDisclosure T={T} shortcut="shopNotes" shortcutLabel="Shop notes" label="Shop notes">
                  <p className={`kelvin-type-body ${T.sub}`}>{ch.bayCue}</p>
                  <p className={`kelvin-type-callout rounded-2xl p-3 ${T.C.amber.soft}`}>{ch.trap}</p>
                  {ch.aimNote && <p className={`kelvin-type-caption ${T.sub}`}>{ch.aimNote}</p>}
                </StudyDisclosure>}
              </StudyTools>
              {!human && step === 1 && <StudyNotes notes={STUDY_NOTES[ch.num]} T={T} />}
            </>
          )}
          {(!guided && beat.kind !== 'teach' || guided && step === 2 && picked !== null) && <WordsUnlocked key={ch.id} words={LESSON_WORDS[ch.num]} T={T} />}
          {beat.kind === 'link' && <RapidLinkBeat pairs={pairs} T={T} sfx={sfx} step={links} onStep={setLinks} />}
          {beat.kind === 'final' && !guided && (
            <div className={`rounded-[30px] p-5 space-y-4 ${T.card}`}>
              <SegmentedSwitch T={T} surface="wide" label="Lesson check" options={[[ 'num', 'Keypad' ], [ 'quiz', 'Exam check' ]]}
                active={finalSub} onChange={value => { sfx.tap(); setFinalSub(value); }} />
              {finalSub === 'num' ? (
                <NumericRecallGate gate={numberGate} T={T} sfx={sfx} onSolved={() => { setNumDone(true); setFinalSub('quiz'); }} />
              ) : (
                <div className="space-y-3">
                  {human && <p className={`kelvin-type-caption ${T.sub}`}>Try it the way it’s asked on test day.</p>}
                  <h2 className="kelvin-type-title">{renderStem(ch.qStem, true)}</h2>
                  <SegmentedSwitch T={T} surface="wide" label="Answer confidence" options={[[ 'sure', '100% Sure' ], [ 'guess', 'Guessing' ]]}
                    active={conf} onChange={setConf} />
                  <div className="space-y-2">
                    {quizOpts.map((o, i) => (
                      <button key={o.item} type="button" disabled={correct}
                        onClick={() => setAnswer(i, o.ok)}
                        className={`kelvin-weight-semibold w-full p-3.5 rounded-2xl text-left text-xs sm:text-sm flex items-center justify-between gap-2 ${picked === null ? T.well : correct && o.ok ? T.C.emerald.solid : picked === i ? T.C.amber.solid : T.well}`}>
                        <span>{o.item}</span>{correct && o.ok && <Check className="w-4 h-4 shrink-0 text-white" />}
                      </button>
                    ))}
                  </div>
                  {picked !== null && <div className={`kelvin-weight-medium rounded-2xl p-3 text-xs ${T.C.blue.soft}`}>{ch.trap}</div>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <LessonFooter T={T} disabled={!canNext} onClick={advance}>
        <span>{guided && step === 0 ? 'Spot the clue' : guided && step === 1 ? 'Try a new machine' : step < total - 1 ? 'Continue' : picked !== null && !correct ? 'Finish for now' : guided ? 'Finish mission' : 'Finish lesson'}</span>
        <NavigationGlyph direction={step < total - 1 ? "next" : "done"} size={16} />
      </LessonFooter>
    </LessonSurface>
  );
}
