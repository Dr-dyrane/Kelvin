import { AnswerBadge, answerSurface, answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import { SuccessMark } from './StudySuccess.jsx';
import { NavigationGlyph } from './SheetNavigation.jsx';
import { useMemo, useRef, useState } from 'react';
import { Award, BookOpen, Calculator, Flag, Thermometer, X } from 'lucide-react';
import { coreAssessmentEvidence } from './examReadiness.js';
import { EXAM_BANK, shuffleDet } from './examBank.js';
import { answeredIncorrectCoreIds, corePracticePool, findCoreDrillLaunch } from './coreDrills.js';
import { renderStem } from './questionText.jsx';
import { FIG6_ROWS } from './LearningVisual.jsx';
import { OfficialPtChart, StudyPtTable } from './StudyReference.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import { StudyPicker } from './StudyControls.jsx';
import { useIso, useStore } from './appHooks.js';
import { useStudyFeedback } from './useStudyFeedback.js';
import PracticeResources from './PracticeResources.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { TYPE_OPTIONS } from './typePracticeBank.js';

import { ALL_TYPE_PRACTICE, TYPE_STUDY_PRACTICE, exactTypePracticeIndex, nextExpandedTypeQuestion } from './allTypePractice.js';

export default function ExamSheet({ open, resumePractice, initialMode, initialDomain, initialQuestionId, dueLessonCount = 0, onRecallDue, dueMemoryCount = 0, onMemoryDue, onClose, T, sfx, missedIds, setMissedIds, bestProctor, setBestProctor, onJumpCh, onJumpType, onNextType, onTypeMiss, onComplete, returnFocusRef }) {
  const [mode, setMode] = useState(initialMode || 'practice');
  const [dom, setDom] = useState(initialDomain || 'All');
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [proctorIdx, setProctorIdx] = useState(0);
  const idx = mode === 'proctor' ? proctorIdx : practiceIdx;
  const setIdx = mode === 'proctor' ? setProctorIdx : setPracticeIdx;
  const [ans, setAns] = useState({});
  const [practiceAnswers, setPracticeAnswers] = useState({});
  const [missingQuestion, setMissingQuestion] = useState(false);
  const [attemptReview, setAttemptReview] = useState(null);
  const [typeAnswers, setTypeAnswers] = useStore('kelvin_type_practice_v41', {});
  const [conf, setConf] = useState('sure');
  const [flags, setFlags] = useState([]);
  const [showGrid, setShowGrid] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const restartTitle = useRef(null);
  const restartTrigger = useRef(null);
  const questionListTrigger = useRef(null);
  const restoreFocus = useRef(null);
  const [submitted, setSubmitted] = useState(false);
  const [tool, setTool] = useState(null);
  const resourcesTrigger = useRef(null);
  const resourcesHeading = useRef(null);
  const referenceTrigger = useRef(null);
  const resourcesReturn = useRef(null);
  const questionHeading = useRef(null);
  const chapterLink = useRef(null);
  const drillReturn = useRef(null);
  const beforeRetry = useRef(null);
  const finishRetry = useRef(false);
  const focusRetriedQuestion = useRef(false);
  const [seed, setSeed] = useState(1);
  const startedAt = useRef(Date.now());
  const [cDisp, setCDisp] = useState('0');
  const [cMem, setCMem] = useState(null);
  const [cOp, setCOp] = useState(null);
  const [cFresh, setCFresh] = useState(true);

  useIso(() => {
    if (!open) return;
    setTool(null);
    setShowGrid(false);
    setConfirmRestart(false);
    restoreFocus.current = null;
    resourcesReturn.current = null;
    focusRetriedQuestion.current = false;
    if (resumePractice && initialMode === 'practice') {
      setMode('practice');
      setMissingQuestion(false);
      return;
    }
    setMissingQuestion(false);
    setAttemptReview(null);
    if (initialMode === 'practice' && initialQuestionId != null && Object.hasOwn(TYPE_STUDY_PRACTICE, initialDomain)) {
      const index = exactTypePracticeIndex(initialDomain, initialQuestionId);
      setMode('practice');
      setDom(initialDomain);
      setPracticeIdx(index >= 0 ? index : nextExpandedTypeQuestion(initialDomain, typeAnswers));
      return;
    }
    if (initialMode === 'practice' && initialQuestionId != null) {
      const launch = findCoreDrillLaunch(initialQuestionId);
      setMode('practice');
      setDom(launch?.domain ?? 'All');
      setPracticeIdx(launch?.index ?? 0);
      setMissingQuestion(!launch);
      setConf('sure');
      setPracticeAnswers((previous) => {
        if (!Object.hasOwn(previous, initialQuestionId)) return previous;
        const next = { ...previous };
        delete next[initialQuestionId];
        return next;
      });
      return;
    }
    if (initialMode === 'practice' && initialDomain === 'Focus' && missedIds.length) {
      beforeRetry.current = { dom: dom === 'Focus' ? 'All' : dom, idx: practiceIdx, conf };
      setMode('practice');
      setDom('Focus');
      focusRetriedQuestion.current = true;
      setAttemptReview([...missedIds]);
      setPracticeIdx(0);
      setConf('sure');
      setPracticeAnswers(previous => Object.fromEntries(Object.entries(previous).filter(([id]) => !missedIds.includes(id))));
      return;
    }
    if (initialMode) setMode(initialMode);
    if (initialDomain) {
      setDom(initialDomain);
      if (initialMode !== 'proctor') setPracticeIdx(nextExpandedTypeQuestion(initialDomain, typeAnswers));
    }
  }, [open, resumePractice, initialMode, initialDomain, initialQuestionId]);
  useIso(() => {
    if (!open) return;
    if (confirmRestart) restartTitle.current?.focus({ preventScroll: true });
    else if (restoreFocus.current) {
      restoreFocus.current.current?.focus({ preventScroll: true });
      restoreFocus.current = null;
    }
  }, [open, confirmRestart]);

  const domains = ['All', 'New Core cases', ...TYPE_OPTIONS, ...((attemptReview ?? missedIds).length ? ['Focus'] : []), 'PT & Math', 'Rules & Certs', 'Cycle & Gauges', 'Ozone & ASHRAE', 'Blends & Oils', 'Law & 3 R’s', 'Vacuum & Safety', 'Tanks & DOT'];

  const typeBank = mode === 'practice' && Object.hasOwn(TYPE_STUDY_PRACTICE, dom) ? TYPE_STUDY_PRACTICE[dom] : null;
  const pool = useMemo(() => {
    if (mode === 'proctor') return shuffleDet(EXAM_BANK, `proc_${seed}`).slice(0, 25).map((x) => x.item);
    return typeBank ?? corePracticePool(dom, attemptReview ?? missedIds);
  }, [mode, dom, missedIds, seed, typeBank, attemptReview]);

  const q = pool[Math.min(idx, pool.length - 1)] || EXAM_BANK[0];
  const choiceSeed = mode === 'proctor' ? seed : 1;
  const opts = useMemo(() => shuffleDet(q.opts, typeBank ? q.id + '_type-v1' : `${q.id}_${choiceSeed}`), [q, choiceSeed, typeBank]);
  const picked = (typeBank ? typeAnswers : mode === 'practice' ? practiceAnswers : ans)[q.id];
  const typedCount = typeBank?.filter(({ id }) => Number.isInteger(typeAnswers[id])).length ?? 0;

  const resetTypeSet = () => {
    if (!typeBank) return;
    const ids = new Set(typeBank.map(({ id }) => id));
    setTypeAnswers((previous) => Object.fromEntries(Object.entries(previous).filter(([id]) => !ids.has(id))));
    setIdx(0);
    sfx.tap();
  };
  const resetProctor = () => {
    sfx.tap();
    if (confirmRestart) restoreFocus.current = questionListTrigger;
    setConfirmRestart(false);
    setMode('proctor');
    setSeed(s => s + 1);
    startedAt.current = Date.now();
    setProctorIdx(0);
    setAns({});
    setFlags([]);
    setSubmitted(false);
    setShowGrid(false);
    setTool(null);
    setMissingQuestion(false);
    setCDisp('0');
    setCMem(null);
    setCOp(null);
    setCFresh(true);
  };
  const switchMode = (next) => {
    if (mode === next) return;
    sfx.tap();
    setMode(next);
    setMissingQuestion(false);
    clearReference();
  };
  const keepAttempt = () => {
    restoreFocus.current = restartTrigger;
    setConfirmRestart(false);
  };
  const rightCount = useMemo(() => pool.reduce((acc, item) => acc + (ans[item.id] !== undefined && shuffleDet(item.opts, `${item.id}_${seed}`)[ans[item.id]]?.ok ? 1 : 0), 0), [pool, ans, seed]);

  const attemptMistakes = mode === 'proctor' && submitted && rightCount < 18
    ? answeredIncorrectCoreIds(pool, ans, seed)
    : [];
  const reviewAttemptMistakes = () => {
    const ids = attemptMistakes;
    sfx.tap();
    setAttemptReview(ids);
    setMissingQuestion(false);
    setMode('practice');
    setDom('Focus');
    setPracticeIdx(0);
    setConf('sure');
    setPracticeAnswers((previous) => {
      const next = { ...previous };
      ids.forEach((id) => { delete next[id]; });
      return next;
    });
    clearReference();
  };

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

  const openTool = (id, event) => {
    referenceTrigger.current = event?.currentTarget?.getAttribute('aria-label') ?? null;
    sfx.tap();
    setShowGrid(false);
    setTool((current) => current === id ? null : id);
  };
  const showingResources = mode === 'practice' && tool === 'resources';
  useIso(() => {
    if (!open) return;
    if (showingResources) resourcesHeading.current?.focus({ preventScroll: true });
    else if (resourcesReturn.current?.restore) {
      const button = resourcesTrigger.current;
      const body = button?.closest('dialog')?.querySelector('.kelvin-choice-sheet-body');
      if (body) body.scrollTop = resourcesReturn.current.scrollTop;
      button?.focus({ preventScroll: true });
      resourcesReturn.current = null;
    }
  }, [open, showingResources]);

  function openResources() {
    const body = resourcesTrigger.current?.closest('dialog')?.querySelector('.kelvin-choice-sheet-body');
    resourcesReturn.current = { scrollTop: body?.scrollTop ?? 0 };
    openTool('resources');
  }
  function backFromResources() {
    if (resourcesReturn.current) resourcesReturn.current.restore = true;
    clearReference();
  }
  const canReviewMissed = attemptMistakes.length > 0;
  const canStartTypeI = rightCount >= 18 && Boolean(onNextType);
  const showingReference = Boolean(tool || (mode === 'proctor' && showGrid && !submitted));
  const feedback = useStudyFeedback(open && mode === 'practice' && !showingReference && !missingQuestion && picked !== undefined, q.id, picked);
  useIso(() => {
    if (!open || !resumePractice || mode !== 'practice' || drillReturn.current?.id !== q.id) return;
    const { top, action } = drillReturn.current;
    const frame = requestAnimationFrame(() => {
      const heading = questionHeading.current;
      const body = heading?.closest('[data-kelvin-sheet-scroll]');
      if (!body) return;
      const link = action ? body.querySelector(`[data-identity-action="${action}"]`) : chapterLink.current;
      drillReturn.current = null;
      body.scrollTop = top;
      if (link) link.focus({ preventScroll: true });
      else heading.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open, resumePractice, mode, q.id]);

  function openReviewShortcut(event, action, launch) {
    drillReturn.current = { id: q.id, action, top: event.currentTarget.closest('[data-kelvin-sheet-scroll]')?.scrollTop ?? 0 };
    launch();
  }

  function viewChapter() {
    drillReturn.current = { id: q.id, top: chapterLink.current?.closest('[data-kelvin-sheet-scroll]')?.scrollTop ?? 0 };
    if (q.lesson) onJumpType(dom, q.lesson);
    else { sfx.tap(); onJumpCh(`ch${q.chNum}`); }
  }

  const referenceTitle = tool === 'pt' ? 'Pressure–temperature chart' : tool === 'calc' ? 'Calculator' : showingResources ? 'Practice resources' : 'Questions';
  useIso(() => {
    if (!open) { referenceTrigger.current = null; return; }
    if (showingReference) resourcesHeading.current?.focus({ preventScroll: true });
    else if (referenceTrigger.current) {
      const label = referenceTrigger.current;
      referenceTrigger.current = null;
      const target = label === 'question-grid' ? questionListTrigger.current
        : [...(questionHeading.current?.closest('dialog')?.querySelectorAll('button[aria-label]') ?? [])]
          .find(el => el.getAttribute('aria-label') === label);
      (target ?? questionHeading.current)?.focus({ preventScroll: true });
    }
  }, [open, showingReference, tool]);
  const showDue = mode === 'practice' && !showingReference && !missingQuestion && initialQuestionId == null
    && ((dom === 'All' && (dueMemoryCount > 0 || dueLessonCount > 0)) || (dom !== 'Focus' && missedIds.length > 0));
  useIso(() => {
    if (!open || !focusRetriedQuestion.current) return;
    focusRetriedQuestion.current = false;
    questionHeading.current?.focus({ preventScroll: true });
  }, [open, dom]);
  function openMissedReview() {
    // Keep this round stable while confident correct answers remove entries
    // from the saved queue. A new round can then start with what's left.
    const ids = [...missedIds];
    if (!ids.length) return;
    sfx.tap();
    beforeRetry.current = { dom, idx: practiceIdx, conf };
    focusRetriedQuestion.current = true;
    setAttemptReview(ids);
    setDom('Focus');
    setPracticeIdx(0);
    setConf('sure');
    setPracticeAnswers(previous => {
      const next = { ...previous };
      ids.forEach(id => { delete next[id]; });
      return next;
    });
  }
  const clearReference = () => { setTool(null); setShowGrid(false); };
  const focusedRetry = mode === 'practice' && dom === 'Focus';
  const canGoBackInRetry = idx > 0;
  const canGoNextInRetry = idx < pool.length - 1;
  function closeAssessment() {
    const done = finishRetry.current;
    finishRetry.current = false;
    if (focusedRetry && (done || (pool.length > 0 && pool.every(item => Number.isInteger(practiceAnswers[item.id]))))) {
      const previous = beforeRetry.current;
      beforeRetry.current = null;
      setDom(previous?.dom ?? 'All');
      setPracticeIdx(previous?.idx ?? 0);
      setConf(previous?.conf ?? 'sure');
      setAttemptReview(null);
    }
    onClose();
  }

  return (
    <ChoiceSheet open={open} studyHeight containPageScroll={mode === 'practice'} className={mode === 'practice' ? `kelvin-practice-sheet ${!showingReference && !missingQuestion ? 'kelvin-practice-bleed' : ''}` : 'kelvin-proctor-sheet'} onEscape={showingResources ? backFromResources : undefined} returnFocusRef={returnFocusRef} onClose={closeAssessment} onDismiss={confirmRestart ? keepAttempt : undefined} T={T} contentKey={confirmRestart ? 'restart' : tool ?? (showingReference ? 'grid' : mode === 'proctor' && submitted ? 'result' : missingQuestion ? 'missing-question' : q.id)}
      label={!confirmRestart && showingReference ? referenceTitle : confirmRestart ? 'Restart practice test' : mode === 'proctor' ? 'Proctor exam' : 'Practice drills'}
      onBack={!confirmRestart && showingReference ? showingResources ? backFromResources : clearReference : undefined}
      backLabel={submitted && mode === 'proctor' && !showingResources ? 'Back to results' : 'Back to question'}
      titleRef={resourcesHeading} closeLabel="Close assessment"
      header={!confirmRestart && showingReference ? undefined : (dismiss) => !confirmRestart && (
        <div className={`min-w-0 ${mode === 'practice' ? 'kelvin-practice-header' : 'space-y-2.5'}`}>
          <div className="kelvin-assessment-toolbar flex items-center justify-between gap-2">
            <div className={`flex min-w-0 rounded-full p-0.5 ${T.well}`}>
              <button type="button" aria-pressed={mode === 'practice'} onClick={() => switchMode('practice')}
                className={`rounded-full kelvin-type-small kelvin-glass-choice ${mode === 'practice' ? 'kelvin-practice-mode' : 'px-2.5 min-h-11'}`}>Drills</button>
              <button type="button" aria-pressed={mode === 'proctor'} onClick={() => switchMode('proctor')}
                className={`rounded-full kelvin-type-small kelvin-glass-choice ${mode === 'practice' ? 'kelvin-practice-mode' : 'px-2.5 min-h-11'}`}>Proctor</button>
            </div>
            <div className={`kelvin-assessment-tools flex items-center rounded-full ${T.glass}`}>
              <button type="button" aria-label="PT Chart" aria-pressed={tool === 'pt'} title="PT Chart" onClick={e => openTool('pt', e)} className={`grid ${mode === 'practice' ? 'kelvin-header-target' : 'size-11'} shrink-0 place-items-center rounded-full kelvin-glass-choice`}><Thermometer className="size-4" aria-hidden="true" /></button>
              <button type="button" aria-label="Calculator" aria-pressed={tool === 'calc'} title="Calculator" onClick={e => openTool('calc', e)} className={`grid ${mode === 'practice' ? 'kelvin-header-target' : 'size-11'} shrink-0 place-items-center rounded-full kelvin-glass-choice`}><Calculator className="size-4" aria-hidden="true" /></button>
              <button type="button" aria-label="Close assessment" onClick={dismiss} className={`grid ${mode === 'practice' ? 'kelvin-header-target' : 'size-11'} shrink-0 place-items-center rounded-full`}><X className="size-4" aria-hidden="true" /></button>
            </div>
          </div>
          {mode === 'proctor' && !submitted && (
            <div className="flex min-w-0 items-center justify-between gap-2">
              <span className={`kelvin-type-caption ${T.sub}`}>Pass mark · 18/25</span>
              <button ref={questionListTrigger} type="button" aria-expanded={showGrid} aria-label={showGrid ? 'Hide question list' : `Questions · ${Object.keys(ans).length}/25 answered`} onClick={() => { referenceTrigger.current = 'question-grid'; setTool(null); setShowGrid(!showGrid); }}
                className={`kelvin-type-small min-h-11 rounded-full px-3 ${T.chip}`}>{showGrid ? 'Hide question list' : `Questions · ${Object.keys(ans).length}/25`}</button>
            </div>
          )}

        </div>
      )}
      footer={dismiss =>
        confirmRestart || showingReference ? null : mode === 'proctor' && !submitted ? (
          <div className="flex gap-2">
            <button type="button" aria-label="Previous question" onClick={() => { sfx.tap(); setIdx(Math.max(0, idx - 1)); }} className={`w-12 h-11 rounded-full flex items-center justify-center ${T.orb}`}><NavigationGlyph direction="previous" size={20} /></button>
            <button type="button" onClick={() => {
              if (idx < 24) { sfx.tap(); setIdx(idx + 1); } else { sfx.ok(); setSubmitted(true); onComplete?.(`${startedAt.current}-${seed}`, rightCount, coreAssessmentEvidence(pool, ans, seed)); if (rightCount > bestProctor) setBestProctor(rightCount); }
            }} className={`flex-1 h-11 rounded-full kelvin-type-label ${idx < 24 ? T.C.blue.solid : T.C.emerald.solid}`}>
              {idx < 24 ? 'Next Question' : `Submit Proctor Exam (${Object.keys(ans).length}/25)`}
            </button>
          </div>
        ) : focusedRetry && !missingQuestion && pool.length > 0 ? (
          canGoBackInRetry || canGoNextInRetry || picked !== undefined ? <div className="flex gap-2">
            {canGoBackInRetry && <button type="button" aria-label="Previous question"
              onClick={() => { sfx.tap(); setIdx(idx - 1); }}
              className={`kelvin-choice-press kelvin-practice-prev rounded-full grid place-items-center ${T.orb}`}>
              <NavigationGlyph direction="previous" size={20} />
            </button>}
            {(canGoNextInRetry || picked !== undefined) && <button type="button"
              onClick={() => { sfx.tap(); if (canGoNextInRetry) setIdx(idx + 1); else { finishRetry.current = true; dismiss(); } }}
              className={`kelvin-choice-press flex-1 min-w-0 min-h-11 rounded-full px-3 kelvin-type-label ${T.primary}`}>
              {canGoNextInRetry ? 'Next' : 'Done'}
            </button>}
          </div> : null
        ) : mode === 'practice' && !missingQuestion && !focusedRetry ? (
          <div className="flex gap-2">
            <button type="button" aria-label="Previous question" onClick={() => { sfx.tap(); setIdx((idx - 1 + pool.length) % pool.length); }} className={`kelvin-choice-press kelvin-practice-prev rounded-full grid place-items-center ${T.orb}`}><NavigationGlyph direction="previous" size={20} /></button>
            <button type="button" onClick={() => { sfx.tap(); setIdx((idx + 1) % pool.length); }} className={`kelvin-choice-press flex-1 min-w-0 min-h-[44px] rounded-full px-3 kelvin-type-label ${T.primary}`}>Next</button>
          </div>
        ) : null
      }>
      {confirmRestart ? (
        <section className={`rounded-2xl p-4 space-y-3 ${T.sheetCard}`}>
          <h3 ref={restartTitle} tabIndex={-1} className="kelvin-type-title">Restart this test?</h3>
          <p className={`kelvin-type-callout ${T.sub}`}>This clears your answers and flags for this attempt and starts a new question set.</p>
          <button type="button" onClick={keepAttempt}
            className={`kelvin-type-label min-h-11 w-full rounded-full ${T.primary}`}>Keep my attempt</button>
          <button type="button" onClick={resetProctor}
            className={`kelvin-type-label min-h-11 w-full rounded-full ${T.C.red.soft}`}>Restart test</button>
        </section>
      ) : <>
        {showDue && <section aria-label="Ready to review" className="kelvin-identity-group kelvin-sheet-directory kelvin-practice-review">
          {dom === 'All' && dueMemoryCount > 0 && <IdentityRow T={T} compact identity="lessonReview" title="Memory checks"
            value={dueMemoryCount} label={`Memory checks · ${dueMemoryCount} ready`} actionId="drill-memory-checks"
            onClick={event => openReviewShortcut(event, "drill-memory-checks", onMemoryDue)} />}
          {dom === 'All' && dueLessonCount > 0 && <IdentityRow T={T} compact identity="lessonReview" title="Quick Memory Refresh"
            value={dueLessonCount} label={`Quick Memory Refresh · ${dueLessonCount} ${dueLessonCount === 1 ? 'lesson' : 'lessons'} due`}
            actionId="drill-lesson-recall" onClick={event => openReviewShortcut(event, "drill-lesson-recall", onRecallDue)} />}
          {dom !== 'Focus' && missedIds.length > 0 && <IdentityRow T={T} compact identity="lessonReview" title="Retry missed questions"
            value={missedIds.length} label={`Retry missed questions · ${missedIds.length} to review`}
            onClick={openMissedReview} />}
        </section>}
        {mode === 'practice' && !showingReference && <div className="kelvin-practice-shortcuts">
            <StudyPicker T={T} concise shortLabel="Topics" label="Practice topic" value={dom}
              onChange={(d) => { if (d === 'Focus') { if (!focusedRetry) openMissedReview(); return; } sfx.tap(); setDom(d); setIdx(nextExpandedTypeQuestion(d, typeAnswers)); setMissingQuestion(false); setAttemptReview(null); clearReference(); }}
              options={domains.map((d) => [d, d === 'Focus' ? `Review misses (${(attemptReview ?? missedIds).length})` : d === 'All' ? 'Core · all topics' : d])} />
            <button ref={resourcesTrigger} type="button" aria-label="Practice resources" onClick={openResources}
              className="kelvin-choice-press kelvin-practice-resources kelvin-type-caption">
              <BookOpen size={16} aria-hidden="true" /> <span>Resources</span>
            </button>
          </div>}
        {showingResources && <PracticeResources T={T} section={dom} />}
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
                <button key={k} type="button" onClick={() => pressCalc(k)} className={`h-9 rounded-full kelvin-type-label ${T.sheetCard}`}>{k}</button>
              ))}
              <button type="button" onClick={() => pressCalc('=')} className={`col-span-4 h-9 rounded-full kelvin-type-label ${T.C.emerald.solid}`}>=</button>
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
        {mode === 'proctor' && showGrid && !submitted && (
          <button ref={restartTrigger} type="button" onClick={() => { sfx.tap(); setConfirmRestart(true); }}
            className={`kelvin-type-label min-h-11 w-full rounded-full ${T.chip}`}>Restart practice test</button>
        )}
        {!showingReference && (mode === 'proctor' && submitted ? (
          <div className={`rounded-[28px] p-5 space-y-4 text-center kelvin-proctor-reading ${T.sheetCard}`}>
            <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${rightCount >= 18 ? T.C.emerald.solid : T.C.red.solid}`}><Award className="w-8 h-8 text-white" /></div>
            <div className="kelvin-type-score">{rightCount} / 25 ({Math.round((rightCount / 25) * 100)}%)</div>
            <p className="kelvin-type-label">{rightCount >= 18 ? 'Practice test passed' : 'Below the pass mark. Review missed topics and try again.'}</p>
            {canReviewMissed ? (
              <button type="button" onClick={reviewAttemptMistakes} className={`w-full min-h-11 rounded-full kelvin-type-label ${T.C.blue.solid}`}>Review missed questions</button>
            ) : canStartTypeI && (
              <button type="button" onClick={() => { onClose(); onNextType(); }} className={`w-full min-h-11 rounded-full kelvin-type-label ${T.C.blue.solid}`}>Choose a Type to study</button>
            )}
            <button type="button" onClick={resetProctor} className={`w-full h-11 rounded-full kelvin-type-label ${canReviewMissed || canStartTypeI ? T.chip : T.C.blue.solid}`}>Start a new practice test</button>
          </div>
        ) : missingQuestion ? (
          <div className={`rounded-[28px] p-4 space-y-3 ${T.sheetCard}`}>
            <h3 className="kelvin-type-headline">Question not available</h3>
            <p className={`kelvin-type-callout ${T.sub}`}>This question may have moved. Choose a topic or browse all Core drills.</p>
            <button type="button" onClick={() => { sfx.tap(); setDom('All'); setIdx(0); setMissingQuestion(false); }}
              className={`min-h-11 w-full rounded-full kelvin-type-label ${T.C.blue.solid}`}>Browse Core drills</button>
          </div>
        ) : (
          <div className={`rounded-[28px] ${mode === 'practice' ? 'kelvin-practice-question' : 'p-4 sm:p-5 space-y-3.5 kelvin-proctor-reading'} ${T.sheetCard}`}>
            {mode === 'practice' ? (
              <div className={`kelvin-practice-progress flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 kelvin-type-caption tabular-nums ${T.sub}`}>
                <span>{q.dom}</span>
                <span><span className="sr-only">Question </span>{idx + 1}<span aria-hidden="true"> / </span><span className="sr-only"> of </span>{pool.length}</span>
                {typeBank && <span>{typedCount}/{typeBank.length} answered</span>}
                {typeBank && idx < ALL_TYPE_PRACTICE[dom].length &&
                  <button type="button" onClick={() => {
                    const start = ALL_TYPE_PRACTICE[dom].length;
                    const next = typeBank.findIndex((item, i) => i >= start && !Number.isInteger(typeAnswers[item.id]));
                    sfx.tap(); setIdx(next >= 0 ? next : start);
                    requestAnimationFrame(() => questionHeading.current?.focus({ preventScroll: true }));
                  }} className={`kelvin-choice-press min-h-11 px-3 rounded-full ${T.chip}`}>New {dom} cases</button>}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`px-3 py-1 rounded-full kelvin-type-small tabular-nums ${T.C.blue.soft}`}>{q.dom} • Q{idx + 1}/{pool.length}</span>
                <button type="button" onClick={() => { sfx.tap(); setFlags((f) => f.includes(q.id) ? f.filter((x) => x !== q.id) : [...f, q.id]); }}
                  className={`kelvin-type-label min-h-11 px-3 rounded-full flex items-center gap-1 ${flags.includes(q.id) ? T.C.amber.solid : T.chip}`}>
                  <Flag className="w-3 h-3" /><span>{flags.includes(q.id) ? 'Flagged' : 'Flag'}</span>
                </button>
              </div>
            )}
            <h3 ref={mode === 'practice' ? questionHeading : undefined} tabIndex={mode === 'practice' ? -1 : undefined} className="kelvin-type-question">{renderStem(q.stem, mode === 'practice')}</h3>
            {mode === 'practice' && !typeBank && <div role="group" aria-label="Answer confidence"
              className="kelvin-practice-confidence">
              <span className={`kelvin-type-caption ${T.sub}`}>Confidence</span>
              <div className={`flex flex-wrap rounded-full p-0.5 ${T.well}`}>
                <button type="button" aria-pressed={conf === 'sure'} onClick={() => setConf('sure')}
                  className="kelvin-type-caption kelvin-glass-choice min-h-[44px] px-2.5 rounded-full">Sure</button>
                <button type="button" aria-pressed={conf === 'guess'} onClick={() => setConf('guess')}
                  className="kelvin-type-caption kelvin-glass-choice min-h-[44px] px-2.5 rounded-full">Guessing</button>
              </div>
            </div>}
            <div className="space-y-2">
              {opts.map((o, i) => {
                const sel = picked === i, reveal = mode === 'practice' && picked !== undefined;
                const wrong = reveal && sel && !o.ok;
                const correct = reveal && o.ok;
                const outcome = answerOutcome(reveal, o.ok, sel);
                const cls = reveal ? answerSurface(T, outcome) : sel ? T.C.blue.solid : T.well;
                return (
                  <button key={o.item} type="button" aria-pressed={sel} aria-describedby={correct || wrong ? `kelvin-drill-answer-state-${i}` : undefined}
                    aria-label={correct || wrong ? o.item : undefined} onClick={() => {
                    if (reveal) return;
                    if (typeBank) {
                      setTypeAnswers((previous) => Object.hasOwn(previous, q.id) ? previous : ({ ...previous, [q.id]: i }));
                      if (o.ok) sfx.ok();
                      else { sfx.err(); onTypeMiss?.(q.id); }
                      return;
                    }
                    if (mode === 'practice') {
                      setPracticeAnswers((a) => ({ ...a, [q.id]: i }));
                      if (o.ok && conf === 'sure') { sfx.ok(); setMissedIds((m) => m.filter((x) => x !== q.id)); }
                      else { o.ok ? sfx.pair() : sfx.err(); setMissedIds((m) => (m.includes(q.id) ? m : [...m, q.id])); }
                    } else {
                      setAns((a) => ({ ...a, [q.id]: i }));
                      sfx.tap();
                    }
                  }} className={`w-full min-h-11 p-3.5 rounded-2xl text-left kelvin-type-callout flex items-center justify-between gap-2 ${mode === 'practice' ? `min-w-0 ${reveal ? '' : 'kelvin-choice-press'}` : ''} ${cls}`}>
                    <span className={mode === 'practice' ? 'min-w-0 wrap-anywhere' : undefined}>
                      {o.item}{(correct || wrong) && <span id={`kelvin-drill-answer-state-${i}`} className="sr-only">{correct ? 'Correct answer' : 'Your answer, incorrect'}</span>}
                    </span>
                    <AnswerBadge T={T} outcome={outcome} />
                  </button>
                );
              })}
            </div>
            {mode === 'practice' && picked !== undefined && (
              <div ref={feedback} role="status" className={`kelvin-type-row-detail rounded-2xl p-3.5 space-y-2 ${answerFeedbackSurface(T, opts[picked]?.ok)}`}>
                {opts[picked]?.ok ? <p className="kelvin-type-label flex items-center gap-2"><SuccessMark />That’s right</p>
                  : <p className="kelvin-type-label">Here’s the clue</p>}
                <p className={`wrap-anywhere ${T.sub}`}>{q.cue && <>Key detail: <strong className="kelvin-weight-medium">“{q.cue}”</strong>. </>}{q.trap}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {q.source && <a href={q.source.url} target="_blank" rel="noopener noreferrer"
                    className="kelvin-type-small inline-flex min-h-11 items-center underline underline-offset-4">{q.source.label} ↗</a>}
                  {((q.lesson && onJumpType) || q.chNum) && <button type="button" ref={chapterLink} onClick={viewChapter} className={`min-h-11 px-3.5 rounded-full kelvin-type-small kelvin-choice-press ${T.chip}`}>{q.lesson ? 'Review this lesson' : `Open Chapter ${q.chNum}`}</button>}
                </div>
              </div>
            )}
            {typeBank && typedCount === typeBank.length && <button type="button" onClick={resetTypeSet}
              className={`kelvin-type-label min-h-11 rounded-full px-3 ${T.chip}`}>Practice this set again</button>}
          </div>
        ))}
      </>}
    </ChoiceSheet>
  );
}

// ============================================================================
// 6. MAIN APP (`KelvinApp` — iOS 26 NAVIGATION + ZERO HORIZONTAL OVERFLOW)
// ============================================================================
