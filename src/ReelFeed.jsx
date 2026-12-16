import CompressionBoiling from './CompressionBoiling.jsx';
import HeatTransferModes from './HeatTransferModes.jsx';
import PressureZeros from './PressureZeros.jsx';
import ChartClampExample from './ChartClampExample.jsx';
import { WORKSHEET_SUPERHEAT } from './worksheetReels.js';
import { isWorksheetReel } from './worksheetReelIds.js';
import VesselLines from './VesselLines.jsx';
import CondenserAirflow from './CondenserAirflow.jsx';
import SuctionClues from './SuctionClues.jsx';
import { HeatAndRefrigeration } from './RefrigerationFoundations.jsx';
import { REELS_LABEL, STUDY_NAV_ICON_SIZE } from './studyNavigation.js';
import AnswerChoice, { answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import StudyNarration, { coreNarrationId } from './StudyNarration.jsx';
import { useIconTurn } from './useIconTurn.js';
import { formatStudyReference } from './studyCopy.js';
import { Bookmark, BookOpen, Layers3, Pause, Share2, Volume2, Zap } from 'lucide-react';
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
import { REEL_FILTER_IDENTITIES } from './studyIdentity.js';
import StudyIllustration from './StudyIllustration.jsx';
import { illustrationFor } from './illustrationCatalog.js';
import { attachReelSwipe } from './pathSwipe.js';

// The mask follows the moving toolbar, but the landing line stays put.
// Otherwise a card can become "unaligned" merely because chrome hid.
function reelSnapStart(scroller) {
  const style = getComputedStyle(scroller);
  const maskInset = parseFloat(style.scrollPaddingTop) || 0;
  const readingInset = parseFloat(style.getPropertyValue('--kelvin-reel-content-inset')) || 0;
  return scroller.getBoundingClientRect().top + Math.max(maskInset, readingInset);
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
  const [learn, exam, reason] = entry.review ?? [];
  const [prompt, ...options] = lens === 'exam'
    ? exam ?? entry.gate : learn ?? HUMAN_REEL_CHECKS[gateIndex % HUMAN_REEL_CHECKS.length];
  return <article tabIndex={-1} className={`kelvin-reel-card kelvin-feature-card p-3 sm:p-5 flex flex-col justify-center gap-4`}>
    <header className="kelvin-copy-heading kelvin-story-copy">
      <p className={`kelvin-type-caption ${T.sub}`}>Quick check</p>
      <h2 className="kelvin-type-question">{prompt}</h2>
    </header>
    {options.map((label, index) => <AnswerChoice T={T} outcome={answerOutcome(selected !== undefined, index === 0, selected === index)} key={label} aria-pressed={selected === index}
      onClick={() => { onChoose(index); index === 0 ? sfx.ok() : sfx.err(); }}
      className={choice}>{label}</AnswerChoice>)}
    <ReelFeedback T={T} answered={selected !== undefined} correct={selected === 0} why={reason ?? reelGateWhy(gateIndex)} />
  </article>;
}

function ReelShortcut({ label, icon: Icon, buttonRef, filled, className = '', ...props }) {
  return <button ref={buttonRef} type="button" aria-label={label} title={label} {...props}
    className={`kelvin-reel-shortcut kelvin-choice-press ${className}`}>
    <Icon size={STUDY_NAV_ICON_SIZE} strokeWidth={2} fill={filled ? 'currentColor' : 'none'} aria-hidden="true" />
  </button>;
}

function ReelCard({ beat, T, lens, sfx, saved, onSave, onManual, checks, onDismissUnavailable }) {
  const [check, setCheck] = useState(() => checks.current.get(beat.id) ?? null);
  const quiz = check !== null;
  const pick = check?.pick ?? null;
  function updateCheck(next) {
    if (next === null) checks.current.delete(beat.id);
    else checks.current.set(beat.id, next);
    setCheck(next);
  }
  const [caption, setCaption] = useState(null);
  const [shareStatus, setShareStatus] = useState('');
  const [manualShareLink, setManualShareLink] = useState('');
  const shareOpener = useRef(null);
  const [diagram, setDiagram] = useState(false);
  const diagramOpener = useRef(null);
  const equipmentCheck = useRef(null);
  const quizControl = useRef(null);
  const focusQuizControl = useRef(false);
  useLayoutEffect(() => {
    if (!focusQuizControl.current) return;
    focusQuizControl.current = false;
    (quizControl.current ?? equipmentCheck.current)?.focus({ preventScroll: true });
  }, [quiz]);
  const worksheet = isWorksheetReel(beat.id);
  const staticDiagram = (worksheet && beat.artId?.startsWith('worksheet_')) || ['c5_airflow', 'c15_2', 'c16_1', 'c6_fixed_volume', 'c5_coil_water'].includes(beat.artId) || beat.id === 'reel-dew-for-superheat';
  const worksheetSuperheat = beat.id === 'reel-worksheet-superheat';
  const compressionBoiling = beat.artId === 'worksheet_compression_boiling';
  const transferModes = beat.artId === 'worksheet_heat_transfer';
  const convectionPreview = beat.artId === 'c5_airflow';
  const pressureZeros = beat.artId === 'worksheet_pressure_zeros';
  const suctionClues = beat.artId === 'worksheet_suction_clues';
  const condenserAir = beat.artId === 'worksheet_condenser_air';
  const vesselLines = beat.artId === 'worksheet_vessel_lines';
  const heatPlot = beat.artId === 'c5_heating';
  const showLive = !staticDiagram && !worksheetSuperheat && LIVE_REEL_CHAPTERS.has(beat.num);
  const hasDiagram = heatPlot || worksheetSuperheat || staticDiagram || showLive || REEL_FIGURES.has(beat.num);
  const [title, hook] = beatCopy(beat, lens);
  const narration = beat.artId ? null : coreNarrationId(beat.id, lens);
  const reference = formatStudyReference(beat.page);
  const options = quiz ? shuffleDet(beat.qOpts, beat.id) : [];
  const isEquipment = beat.id === 'c2_1';
  const takeaway = lens === 'exam' || beat.artId ? hook : illustrationFor({ id: beat.id })?.[0] ?? hook;
  const diagramTakeaway = <p className={`kelvin-type-callout rounded-2xl px-3 py-2 ${T.sheetCard}`}>{takeaway}</p>;
  const openQuiz = value => { focusQuizControl.current = true; sfx.tap(); updateCheck(value ? { pick: null } : null); };
  async function shareReel() {
    const link = new URL(window.location.pathname, window.location.origin);
    link.searchParams.set('reel', beat.id);
    const url = link.href;
    if (navigator.share) {
      try { await navigator.share({ title, url }); return; }
      catch (error) { if (error?.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus('Reel link copied.');
    } catch {
      setManualShareLink(url);
    }
  }
  const rail = !quiz && <div className="kelvin-reel-card-actions" role="group" aria-label="Reel shortcuts">
    {isEquipment
      ? <ReelShortcut buttonRef={equipmentCheck} label="Try a chapter question" icon={Zap} onClick={() => openQuiz(true)} />
      : <ReelShortcut buttonRef={diagramOpener} label={hasDiagram ? 'Diagram' : 'Details'} icon={Layers3}
        aria-haspopup="dialog" aria-expanded={diagram} onClick={() => { sfx.tap(); setDiagram(true); }} className="kelvin-reel-diagram" />}
    <ReelShortcut label="Manual notes" icon={BookOpen} aria-haspopup="dialog"
      onClick={event => { sfx.tap(); onManual(event.currentTarget); }} />
    {narration && <StudyNarration key={narration} id={narration} T={T} label="Read aloud" onCaption={setCaption}
      control={({ active, text, toggle }) => <ReelShortcut label={text} icon={active ? Pause : Volume2} onClick={toggle} />} />}
    <ReelShortcut label={saved ? 'Unsave reel' : 'Save reel'} icon={Bookmark} filled={saved} onClick={onSave} />
    {worksheet && <ReelShortcut label="Share reel" icon={Share2} buttonRef={shareOpener} onClick={shareReel} />}
  </div>;
  return <article tabIndex={-1} data-reel-id={beat.id} aria-describedby={onDismissUnavailable ? 'kelvin-worksheet-unavailable' : undefined} className="kelvin-reel-card kelvin-feature-card p-3 sm:p-5 flex min-w-0 flex-col gap-2">
    {onDismissUnavailable && <div className={`flex min-w-0 items-center justify-between gap-2 rounded-2xl p-2 ${T.well}`}>
      <p id="kelvin-worksheet-unavailable" role="status" className={`kelvin-type-caption min-w-0 wrap-anywhere ${T.sub}`}>Reel unavailable. Class worksheets are below.</p>
      <NavigationButton direction="close" label="Dismiss unavailable Reel notice" onClick={event => {
        event.currentTarget.closest('article')?.focus({ preventScroll:true });
        onDismissUnavailable();
      }} />
    </div>}
    {worksheet && <span role="status" className="sr-only">{shareStatus}</span>}
    {worksheet && <ChoiceSheet T={T} open={Boolean(manualShareLink)} label="Share reel" side="bottom"
      onClose={() => setManualShareLink('')} returnFocusRef={shareOpener}>
      <label className="kelvin-copy-group">
        <span className="kelvin-type-caption">Copy this link to share this Reel.</span>
        <input value={manualShareLink} readOnly aria-label="Reel link" onFocus={event => event.currentTarget.select()}
          className={`min-h-11 w-full rounded-xl px-3 kelvin-type-caption ${T.well}`} />
      </label>
    </ChoiceSheet>}
    {quiz && <div className="kelvin-reel-card-header">
      <NavigationButton buttonRef={quizControl} label="Back to reel" onClick={() => openQuiz(false)} />
      <span className={`kelvin-reel-context kelvin-type-caption flex-1 text-center ${T.sub}`}>Quick check</span>
      <span aria-hidden="true" className="w-[44px] shrink-0" />
    </div>}
    <ChoiceSheet glide fadeEdges T={T} open={diagram} side="right" roomy containPageScroll onClose={() => setDiagram(false)}
      label={heatPlot ? 'Warming and melting' : worksheetSuperheat ? 'Chart and pipe temperature' : compressionBoiling ? 'Compare pressure and boiling' : transferModes ? 'Compare heat transfer' : pressureZeros ? 'Pressure starts in two places' : suctionClues ? 'Two low-suction clues' : condenserAir ? 'Where to read outdoor air' : vesselLines ? 'Trace the two lines' : hasDiagram ? (showLive ? 'Live diagram' : 'Study diagram') : title} returnFocusRef={diagramOpener}>
      {diagram && <>
        {!heatPlot && !transferModes && !convectionPreview && !compressionBoiling && !pressureZeros && !condenserAir && !suctionClues && !worksheetSuperheat && !vesselLines && diagramTakeaway}
        {worksheetSuperheat ? <ChartClampExample T={T} readings={WORKSHEET_SUPERHEAT} refrigerant={null} compactResult /> : compressionBoiling ? <CompressionBoiling T={T} sfx={sfx} lead={diagramTakeaway} /> : transferModes ? <HeatTransferModes T={T} sfx={sfx} lead={diagramTakeaway} /> : pressureZeros ? <PressureZeros T={T} sfx={sfx} /> : suctionClues ? <SuctionClues T={T} sfx={sfx} lead={diagramTakeaway} /> : condenserAir ? <CondenserAirflow T={T} sfx={sfx} lead={diagramTakeaway} /> : vesselLines ? <VesselLines T={T} sfx={sfx} /> : heatPlot ? <HeatAndRefrigeration T={T} sfx={sfx} heading={false} /> : staticDiagram
          ? <StudyIllustration id={beat.artId} dark={T.dark} contrast={T.contrast} /> : hasDiagram && (showLive
          ? <InteractiveStage kind={beat.stage} chapter={beat.num} T={T} sfx={sfx} lens={lens} focused guide={[5, 7].includes(beat.num)} />
          : <ChapterFigure chapter={beat.num} T={T} sfx={sfx} lens={lens} surface="sheet" oneFigure />)}
        {(convectionPreview || pressureZeros || worksheetSuperheat || vesselLines) && diagramTakeaway}
      </>}
    </ChoiceSheet>
    {quiz ? <section className="kelvin-view-enter my-auto kelvin-study-flow">
      <h2 className="kelvin-type-question kelvin-story-copy">{renderStem(beat.qStem, true)}</h2>
      {options.map((option, index) =>
        <AnswerChoice T={T} outcome={answerOutcome(pick !== null, option.ok, pick === index)} key={option.item} aria-pressed={pick === index}
          className={choice}
          onClick={() => { updateCheck({ pick: index }); option.ok ? sfx.ok() : sfx.err(); }}>{option.item}</AnswerChoice>)}
      <ReelFeedback T={T} answered={pick !== null} correct={options[pick]?.ok} why={beat.why ?? REEL_ANSWER_WHY[beat.num]} />
    </section> : isEquipment ? null : <section className="kelvin-view-enter kelvin-scroll-anchor kelvin-reel-reading">
      <div className="kelvin-reel-visual kelvin-canvas-art">
        <div className="kelvin-reel-art"><StudyIllustration reel id={beat.artId ?? beat.id} dark={T.dark} contrast={T.contrast} /></div>
      </div>
      <div className="kelvin-reel-footer">
        <div className="kelvin-reel-copy">
          <p className={`kelvin-reel-context kelvin-type-caption ${T.sub}`}>Chapter {beat.num} · {reference}</p>
          <h2 className="kelvin-type-reading-title">{title}</h2>
          {takeaway !== title && <p className={`kelvin-reel-takeaway ${T.sub}`}>{takeaway}</p>}
          {caption && <p className={`kelvin-type-caption ${T.sub}`}>{caption}</p>}
          <button ref={quizControl} type="button" className={`${pill} kelvin-choice-press inline-flex items-center justify-center gap-2 ${T.primary}`} onClick={() => openQuiz(true)}>
            <Zap size={16} aria-hidden="true" /> Check yourself
          </button>
        </div>
        {rail}
      </div>
    </section>}
    {isEquipment && <div hidden={quiz} className="kelvin-reel-equipment-wrap"><ReelEquipmentCase T={T} lens={lens} sfx={sfx} rail={rail} caption={caption} /></div>}
  </article>;
}

export default function ReelFeed({ feed, compact, scrollRef, searchJump, shareJump, overlayOpen, filter, onFilter, T, lens, sfx, savedBeats,
  onSave, onManual, solvedGates, onSolve, checks, onDismissUnavailable }) {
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
  useLayoutEffect(() => {
    if (overlayOpen || !searchJump.current) return undefined;
    // Land after closing the native search dialog and restoring its focus,
    // then place the matched card using the same reading line as a swipe.
    const frame = requestAnimationFrame(() => {
      const el = scrollRef.current;
      const target = searchJump.current;
      const shared = shareJump.current === target;
      const card = [...(el?.children ?? [])].find(node => node.dataset.reelId === target);
      searchJump.current = null;
      shareJump.current = null;
      if (!card) return;
      const start = reelSnapStart(el);
      const cardTop = card.getBoundingClientRect().top;
      let offset = cardTop - start;
      // A shared link should announce its topic on arrival, even when
      // enlarged text puts the title below the artwork and floating dock.
      // Normal feed browsing and Search keep their standard card alignment.
      const heading = shared && card.querySelector('.kelvin-reel-copy h2');
      if (heading) {
        const dock = document.querySelector('nav[aria-label="Kelvin tabs"]');
        const safeEnd = Math.min(el.getBoundingClientRect().bottom,
          dock?.getBoundingClientRect().top || window.innerHeight);
        const box = heading.getBoundingClientRect();
        if (box.bottom - offset > safeEnd - 8 && safeEnd - start > 48) {
          offset = Math.max(offset, box.top - start - 8);
        }
      }
      el.scrollTo({ top: el.scrollTop + offset, behavior: 'instant' });
      card.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [feed, overlayOpen, scrollRef, searchJump, shareJump]);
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
            options={ [['All','All reels'], ['Saved',`Saved (${savedBeats.length})`], ['Heat','Heat & cooling'], ['Worksheet','Class worksheet'], ['Intro','Intro'], ['Core','Core']] } />
        </div>
        {hasMore && <button type="button" disabled={atEnd} onClick={nextReel} aria-label="Next reel" title="Next reel"
          className={`kelvin-choice-press kelvin-reel-next min-h-11 rounded-full disabled:opacity-50 ${T.orb}`}>
          <span className="kelvin-type-caption kelvin-reel-next-label">Next</span>
          <span className="kelvin-reel-next-icon" aria-hidden="true">
            <span ref={nextTurn.ref} className="kelvin-turn-glyph"><NavigationGlyph direction="down" size={17} /></span>
          </span>
        </button>}
    </StudyPageHeader>
    <div ref={scrollRef} className="kelvin-reel-scroll no-scrollbar" tabIndex={0} role="region" aria-label={filter === 'Saved' ? 'Saved reels' : filter === 'Worksheet' ? 'Class worksheet reels' : REELS_LABEL}
      data-has-more={hasMore || undefined} onScroll={updateScroll}>
      {feed.length === 0 && <div className={`kelvin-reel-card kelvin-feature-card kelvin-story-reading p-5 space-y-3`}>
        <Bookmark size={24} aria-hidden="true" className="mx-auto" />
        <h2 className={titleClass}>No saved reels yet</h2>
        <button ref={browseReels} type="button" onClick={() => { restoreReelFocus.current = true; onFilter('All'); }} className={`${pill} kelvin-story-action ${T.primary}`}>Browse all reels</button>
      </div>}
      {feed.map((entry,index) => entry.type === 'gate'
        ? <ReelGate key={entry.gateId} entry={entry} lens={lens} T={T} sfx={sfx} selected={solvedGates[entry.gateId]} onChoose={index => onSolve(entry.gateId, index)} />
        : <ReelCard key={entry.beat.id} beat={entry.beat} checks={checks} T={T} lens={lens} sfx={sfx} saved={savedBeats.includes(entry.beat.id)}
          onDismissUnavailable={index === 0 && filter === 'Worksheet' ? onDismissUnavailable : undefined}
          onSave={() => {
            if (filter === 'Saved') restoreReelFocus.current = true;
            onSave(entry.beat.id);
          }} onManual={opener => onManual(entry.beat.chId, opener)} />)}
    </div>
  </section>;
}
