import { REELS_LABEL } from './studyNavigation.js';
import AnswerChoice, { answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import StudyNarration, { coreNarrationId } from './StudyNarration.jsx';
import { useIconTurn } from './useIconTurn.js';
import { formatStudyReference } from './studyCopy.js';
import { Bookmark, Ellipsis, Layers3, Zap } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { beatCopy, StudyPageHeader } from './learningUI.jsx';
import { shuffleDet } from './examBank.js';
import { renderStem } from './questionText.jsx';
import { HUMAN_REEL_CHECKS } from './humanPractice.js';
import { REEL_ANSWER_WHY, reelGateWhy } from './reelFeedback.js';
import { ChapterFigure, FIGURE_CHAPTERS, InteractiveStage } from './LearningVisual.jsx';
import { ReelEquipmentCase } from './RulesStage.jsx';
import { StudyPicker } from './StudyControls.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import { NavigationButton, NavigationGlyph } from './SheetNavigation.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { REEL_FILTER_IDENTITIES } from './studyIdentity.js';
import StudyIllustration from './StudyIllustration.jsx';
import { illustrationFor } from './illustrationCatalog.js';
import { attachReelSwipe } from './pathSwipe.js';

// The feed paints under compact controls, but card navigation still aims
// for the visible reading line below them.
function reelSnapStart(scroller) {
  const inset = parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;
  return scroller.getBoundingClientRect().top + inset;
}

const pill = 'min-h-11 rounded-full px-4 kelvin-reel-primary';
const titleClass = 'kelvin-type-title';
const LIVE_REEL_CHAPTERS = new Set([5, 6, 7, 8]);
const REEL_FIGURES = new Set(FIGURE_CHAPTERS.map(([chapter]) => chapter));
const choice = 'kelvin-choice-press min-h-11 min-w-0 w-full rounded-2xl px-3 py-2 text-left kelvin-type-callout';

function ReelFeedback({ T, answered, correct, why }) {
  return <div role="status" aria-atomic="true" className={answered ? `kelvin-motion-answer rounded-2xl p-3 ${answerFeedbackSurface(T, correct)}` : "sr-only"}>
    {answered && <p className={`kelvin-type-callout ${T.sub}`}>
      <strong>{correct ? 'That’s right.' : 'Not quite.'}</strong> {why}
    </p>}
  </div>;
}

function ReelGate({ entry, T, lens, sfx, selected, onChoose }) {
  const gateIndex = Math.floor(Number(entry.gateId.slice(2)) / 4);
  const [prompt, ...options] = lens === 'exam'
    ? entry.gate : HUMAN_REEL_CHECKS[gateIndex % HUMAN_REEL_CHECKS.length];
  return <article tabIndex={-1} className={`kelvin-reel-card kelvin-feature-card p-3 sm:p-5 flex flex-col justify-center gap-4`}>
    <header className="kelvin-copy-heading kelvin-story-copy">
      <p className={`kelvin-type-caption ${T.sub}`}>Quick check</p>
      <h2 className="kelvin-type-question">{prompt}</h2>
    </header>
    {options.map((label, index) => <AnswerChoice T={T} outcome={answerOutcome(selected !== undefined, index === 0, selected === index)} key={label} aria-pressed={selected === index}
      onClick={() => { onChoose(index); index === 0 ? sfx.ok() : sfx.err(); }}
      className={choice}>{label}</AnswerChoice>)}
    <ReelFeedback T={T} answered={selected !== undefined} correct={selected === 0} why={reelGateWhy(gateIndex)} />
  </article>;
}

function ReelCard({ beat, T, lens, sfx, saved, onSave, onManual }) {
  const [quiz, setQuiz] = useState(false);
  const [pick, setPick] = useState(null);
  const [actions, setActions] = useState(false);
  const [diagram, setDiagram] = useState(false);
  const diagramOpener = useRef(null);
  const actionsOpener = useRef(null);
  const quizControl = useRef(null);
  const focusQuizControl = useRef(false);
  useLayoutEffect(() => {
    if (!focusQuizControl.current) return;
    focusQuizControl.current = false;
    (quizControl.current ?? actionsOpener.current)?.focus({ preventScroll: true });
  }, [quiz]);
  const showLive = LIVE_REEL_CHAPTERS.has(beat.num);
  const hasDiagram = showLive || REEL_FIGURES.has(beat.num);
  const [title, hook] = beatCopy(beat, lens);
  const narration = coreNarrationId(beat.id, lens);
  const options = quiz ? shuffleDet(beat.qOpts, beat.id) : [];
  const isEquipment = beat.id === 'c2_1';
  const takeaway = lens === 'exam' ? hook : illustrationFor({ id: beat.id })?.[0] ?? hook;
  const openQuiz = value => { focusQuizControl.current = true; sfx.tap(); setPick(null); setQuiz(value); setActions(false); };
  return <article tabIndex={-1} className={`kelvin-reel-card kelvin-feature-card p-3 sm:p-5 flex min-w-0 flex-col gap-2`}>
    <div className="kelvin-reel-card-header">
      {quiz && <NavigationButton buttonRef={quizControl} label="Back to reel" onClick={() => openQuiz(false)} />}
      <span className={`kelvin-reel-context kelvin-type-caption ${T.sub} ${quiz ? 'flex-1 text-center' : ''}`}>{isEquipment && !quiz ? 'Match the machine' : quiz ? 'Quick check' : `Chapter ${beat.num}`}</span>
      {quiz ? <span aria-hidden="true" className="w-[44px] shrink-0" /> : <div className="kelvin-reel-card-actions">
          {!isEquipment && <button ref={diagramOpener} type="button" aria-label={hasDiagram ? 'Diagram' : 'Details'} title={hasDiagram ? 'Diagram' : 'Details'} aria-haspopup="dialog" aria-expanded={diagram} onClick={() => { sfx.tap(); setDiagram(true); }}
            className="kelvin-choice-press kelvin-glass-clear kelvin-canvas-control kelvin-reel-diagram min-h-11 rounded-full px-3 flex items-center gap-1.5 kelvin-type-caption">
            <Layers3 size={15} className="shrink-0" aria-hidden="true" /> <span className="kelvin-reel-diagram-label">{hasDiagram ? 'Diagram' : 'Details'}</span>
          </button>}
          <button ref={actionsOpener} type="button" aria-label="Reel actions" aria-haspopup="dialog" aria-expanded={actions}
            className="kelvin-choice-press kelvin-glass-clear kelvin-canvas-control size-[44px] shrink-0 rounded-full grid place-items-center"
            onClick={() => { sfx.tap(); setActions(value => !value); }}><Ellipsis size={20} aria-hidden="true" /></button>
        </div>}
    </div>
    <ChoiceSheet T={T} open={diagram} side="right" roomy containPageScroll onClose={() => setDiagram(false)}
      label={hasDiagram ? (showLive ? 'Live diagram' : 'Study diagram') : title} returnFocusRef={diagramOpener}>
      {diagram && <>
        <p className={`kelvin-type-callout rounded-2xl px-3 py-2 ${T.sheetCard}`}>{takeaway}</p>
        {hasDiagram && (showLive
          ? <InteractiveStage kind={beat.stage} chapter={beat.num} T={T} sfx={sfx} lens={lens} focused guide={[5, 7].includes(beat.num)} />
          : <ChapterFigure chapter={beat.num} T={T} sfx={sfx} lens={lens} surface="sheet" oneFigure />)}
      </>}
    </ChoiceSheet>
    <ChoiceSheet glide fadeEdges material="clear" T={T} open={actions} side="right" containPageScroll returnFocusRef={actionsOpener} onClose={() => setActions(false)} label="Reel actions">
      <p className={`kelvin-type-caption px-1 ${T.sub}`}>Chapter {beat.num} · {formatStudyReference(beat.page)}</p>
      <div className="kelvin-identity-group kelvin-sheet-directory">
        <IdentityRow T={T} identity="saved" title={saved ? 'Unsave reel' : 'Save reel'} current={saved} affordance={false} onClick={onSave} />
        <IdentityRow T={T} identity="chapter" title="Manual notes" onClick={() => { setActions(false); onManual(actionsOpener.current); }} />
        {actions && <StudyNarration key={narration} id={narration} T={T} label="Read aloud"
          control={({ active, text, toggle }) => <IdentityRow T={T} identity="audio" title={text}
            current={active} affordance={false} onClick={toggle} />} />}
        {isEquipment && !quiz && <IdentityRow T={T} identity="question" title="Try a chapter question" onClick={() => openQuiz(true)} />}
      </div>
    </ChoiceSheet>
    {quiz ? <section className="kelvin-view-enter my-auto kelvin-study-flow">
      <h2 className="kelvin-type-question kelvin-story-copy">{renderStem(beat.qStem, true)}</h2>
      {options.map((option, index) =>
        <AnswerChoice T={T} outcome={answerOutcome(pick !== null, option.ok, pick === index)} key={option.item} aria-pressed={pick === index}
          className={choice}
          onClick={() => { setPick(index); option.ok ? sfx.ok() : sfx.err(); }}>{option.item}</AnswerChoice>)}
      <ReelFeedback T={T} answered={pick !== null} correct={options[pick]?.ok} why={REEL_ANSWER_WHY[beat.num]} />
    </section> : isEquipment ? null : <section className="kelvin-view-enter kelvin-scroll-anchor kelvin-study-flow kelvin-story-reading my-auto pb-3">
      <div className="kelvin-reel-copy kelvin-story-copy">
        <h2 className="kelvin-type-reading-title">{title}</h2>
        {takeaway !== title && <p className={`kelvin-type-body ${T.sub}`}>{takeaway}</p>}
      </div>
      <div className="kelvin-reel-art kelvin-canvas-art"><StudyIllustration id={beat.id} /></div>
      <button ref={quizControl} type="button" className={`${pill} kelvin-story-action kelvin-choice-press inline-flex items-center justify-center gap-2 ${T.primary}`} onClick={() => openQuiz(true)}>
        <Zap size={16} aria-hidden="true" /> Check yourself
      </button>
    </section>}
    {isEquipment && <div hidden={quiz} className="my-auto"><ReelEquipmentCase T={T} lens={lens} sfx={sfx} /></div>}
  </article>;
}

export default function ReelFeed({ feed, compact, scrollRef, filter, onFilter, T, lens, sfx, savedBeats,
  onSave, onManual, solvedGates, onSolve }) {
  const [atEnd, setAtEnd] = useState(false);
  const nextTurn = useIconTurn();
  const browseReels = useRef(null);
  const restoreReelFocus = useRef(false);
  useLayoutEffect(() => {
    if (!restoreReelFocus.current) return;
    restoreReelFocus.current = false;
    (browseReels.current ?? scrollRef.current)?.focus({ preventScroll: true });
  }, [feed, scrollRef]);
  useEffect(() => {
    const phone = window.matchMedia('(width < 48rem) and (any-pointer: coarse)');
    let detach;
    function setUp() {
      detach?.();
      detach = feed.length > 1 ? attachReelSwipe(scrollRef.current, reelSnapStart) : undefined;
    }
    setUp();
    phone.addEventListener?.('change', setUp);
    return () => { detach?.(); phone.removeEventListener?.('change', setUp); };
  }, [scrollRef, feed]);
  const updateScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const last = el.lastElementChild;
    const remainder = el.scrollHeight - el.scrollTop;
    setAtEnd(remainder <= el.clientHeight + 3 ||
      (remainder <= el.clientHeight * 3 && last?.tagName === 'ARTICLE' &&
        last.getBoundingClientRect().top <= reelSnapStart(el) + 8));
  };
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScroll();
    const layout = el.parentElement;
    const toolbar = layout?.querySelector(':scope > .kelvin-study-page-header');
    const mobile = window.matchMedia('(width < 48rem)');
    function updateOverlap() {
      if (!layout || !toolbar || !mobile.matches) return;
      const box = toolbar.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(layout).rowGap) || 0;
      const toolbarEnd = Math.max(0, box.bottom + gap) + 'px';
      layout.style.setProperty('--kelvin-reel-top-bleed', toolbarEnd);
      layout.style.setProperty('--kelvin-reel-toolbar-top', Math.max(0, box.top) + 'px');
      // The controls can slide away without moving the content under a finger.
      // The reading line still follows the visible toolbar for the next reel.
      if (!layout.closest('[data-study-chrome="compact"]')) {
        layout.style.setProperty('--kelvin-reel-content-inset', toolbarEnd);
      }
    }
    updateOverlap();
    if (typeof ResizeObserver === 'undefined') return undefined;
    let expandedHeight = 0;
    let measuredWidth = el.clientWidth;
    function measure() {
      updateOverlap();
      updateScroll();
      // Keep the snap points from the expanded feed when the compact bar
      // gives the reader more space. Resizing doesn't change the active reel.
      if (el.closest('[data-study-chrome="compact"]')) {
        if (el.clientWidth !== measuredWidth) el.style.removeProperty('--kelvin-reel-reading-height');
        return;
      }
      measuredWidth = el.clientWidth;
      const height = el.clientHeight - (parseFloat(getComputedStyle(el).paddingTop) || 0);
      if (height > 0 && height !== expandedHeight) {
        expandedHeight = height;
        el.style.setProperty('--kelvin-reel-reading-height', height + 'px');
      }
    }
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    if (toolbar) resize.observe(toolbar);
    // Card growth (e.g. feedback) can change what fits, without resizing the scroller.
    for (const card of el.children) resize.observe(card);
    return () => resize.disconnect();
  }, [feed, scrollRef, compact]);
  function nextReel() {
    const el = scrollRef.current;
    if (!el) return;
    const top = reelSnapStart(el);
    const next = [...el.querySelectorAll(':scope > article')].find(card => card.getBoundingClientRect().top > top + 8);
    if (!next) return;
    nextTurn.play();
    sfx.tap();
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    el.scrollTo({ top: el.scrollTop + next.getBoundingClientRect().top - top, behavior });
    next.focus({ preventScroll: true });
  }
  const hasMore = feed.length > 1;
  return <section className="kelvin-reel-layout min-w-0">
    <StudyPageHeader title={REELS_LABEL}>
        <div className="kelvin-reel-filter min-w-0">
          <StudyPicker T={T} label="Filter reels" value={filter} onChange={onFilter} concise iconOnly side="left" identities={REEL_FILTER_IDENTITIES}
            options={ [['All','All reels'], ['Saved',`Saved (${savedBeats.length})`], ['Intro','Intro'], ['Core','Core']] } />
        </div>
        {hasMore && <button type="button" disabled={atEnd} onClick={nextReel} aria-label="Next reel" title="Next reel"
          className={`kelvin-choice-press kelvin-reel-next min-h-11 rounded-full disabled:opacity-50 ${T.orb}`}>
          <span className="kelvin-type-caption kelvin-reel-next-label">Next</span>
          <span className="kelvin-reel-next-icon" aria-hidden="true">
            <svg className="kelvin-reel-travel" viewBox="0 0 44 44">
              <circle cx="22" cy="22" r="19" pathLength="1" />
            </svg>
            <span ref={nextTurn.ref} className="kelvin-turn-glyph"><NavigationGlyph direction="down" size={17} /></span>
          </span>
        </button>}
    </StudyPageHeader>
    <div ref={scrollRef} className="kelvin-reel-scroll no-scrollbar" tabIndex={0} role="region" aria-label={REELS_LABEL}
      data-has-more={hasMore || undefined} onScroll={updateScroll}>
      {feed.length === 0 && <div className={`kelvin-reel-card kelvin-feature-card kelvin-story-reading p-5 space-y-3`}>
        <Bookmark size={24} aria-hidden="true" className="mx-auto" />
        <h2 className={titleClass}>No saved reels yet</h2>
        <button ref={browseReels} type="button" onClick={() => { restoreReelFocus.current = true; onFilter('All'); }} className={`${pill} kelvin-story-action ${T.primary}`}>Browse all reels</button>
      </div>}
      {feed.map(entry => entry.type === 'gate'
        ? <ReelGate key={entry.gateId} entry={entry} lens={lens} T={T} sfx={sfx} selected={solvedGates[entry.gateId]} onChoose={index => onSolve(entry.gateId, index)} />
        : <ReelCard key={entry.beat.id} beat={entry.beat} T={T} lens={lens} sfx={sfx} saved={savedBeats.includes(entry.beat.id)}
          onSave={() => {
            if (filter === 'Saved') restoreReelFocus.current = true;
            onSave(entry.beat.id);
          }} onManual={opener => onManual(entry.beat.chId, opener)} />)}
    </div>
  </section>;
}
