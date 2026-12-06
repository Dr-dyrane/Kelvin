import { Component, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Sparkles, Zap, Search, X, Check, ChevronRight, Play, Pause,
  Volume2, Bookmark, RotateCcw, Compass, Film, Table2, Sliders,
  ShieldAlert, Sun, Moon, Contrast, Monitor, ArrowLeftRight, WifiOff, BookOpen
} from 'lucide-react';
import { getTheme, SCRIM_BLUR } from './kelvinTheme.js';
import { useIso, useStore, useOnlineStatus, useSystemDark, useGlobalScrollLock, useAudio } from './appHooks.js';
import NativeSheet from './NativeSheet.jsx';
import ExamSheet from './ExamSheet.jsx';
import UniversalStudy from './UniversalStudy.jsx';
import UniversalExam from './UniversalExam.jsx';
import { ALL_TYPE_PRACTICE } from './allTypePractice.js';
import LessonModal from './LessonPlayer.jsx';
import SmartCompareCard from './SmartCompareCard.jsx';
import { renderStem } from './questionText.jsx';
import { CHAPTERS, CORE_PATH } from './syllabus.js';
import { shuffleDet } from './examBank.js';
import { selectStories, selectReelFeed, selectRefrigerants, selectSearchHits, selectStudyProgress, STUDY_UNITS } from './studySelectors.js';
import { dockAction, STUDY_TABS } from './studyNavigation.js';
import SearchSheet from './SearchSheet.jsx';
import GasSummary from './GasSummary.jsx';
import MobileDock, { useDockMinimized } from './MobileDock.jsx';
import { PageFrame, LensSwitch, BeatCopy, beatCopy } from './learningUI.jsx';
import RefrigerantChart from './RefrigerantChart.jsx';
import { ChapterFigure, InteractiveStage } from './LearningVisual.jsx';
import FirstVisit from './FirstVisit.jsx';
import PathMissionCard from './PathMissionCard.jsx';
import CourseMission from './CourseMission.jsx';
import { getCourseMission, recommendPath, usesCourseMission } from './courseMissions.js';
import { FIRST_MISSION, firstMissionFocus, finishFirstMission } from './firstMission.js';
import LabPage from './LabPage.jsx';
import { lessonStatus, finishLesson, reviewLesson, EQUIPMENT_REVIEW } from './lessonProgress.js';
import { HUMAN_CHAPTERS, HUMAN_UNITS, HUMAN_REEL_CHECKS } from './humanPractice.js';
import { StudyNotes, BoilingPointReference } from './StudyReference.jsx';
import { STUDY_NOTES, BOILING_POINT_REFERENCE } from './studySupplements.js';

// ============================================================================
// App shell and recovery
// ============================================================================
class KelvinErrorBoundary extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (!this.state.err) return this.props.children;
    const d = this.props.dark;
    return (
      <div className={`min-h-[100dvh] flex items-center justify-center p-6 ${d ? 'bg-[#000000] text-[#F5F5F7]' : 'bg-[#F2F3F7] text-[#111114]'}`}>
        <div className={`max-w-sm w-full rounded-[34px] p-7 text-center space-y-4 ${d ? 'bg-[#16161A] shadow-2xl' : 'bg-[#FFFFFF] shadow-xl'}`}>
          <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center bg-[#DC2626] text-white">
            <ShieldAlert className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-xl font-black tracking-tight">Kelvin couldn’t load this screen</h2>
          <p className="text-xs opacity-80 leading-relaxed">Try opening your study session again.</p>
          <button type="button" onClick={() => this.setState({ err: null })}
            className="w-full h-11 rounded-full bg-[#0066CC] text-white text-sm font-extrabold flex items-center justify-center gap-2">
            <RotateCcw className="w-4 h-4 text-white" /><span>Try again</span>
          </button>
        </div>
      </div>
    );
  }
}

const NAV_ICONS = { path: Compass, reel: Film, chart: Table2, lab: Sliders };
const NAV_ITEMS = STUDY_TABS.map((tab) => ({ ...tab, Icon: NAV_ICONS[tab.id] }));
const DOCK_ICONS = { arrow: ChevronRight, film: Film, bookmark: Bookmark, compare: ArrowLeftRight, tools: Sliders, book: BookOpen };

function KelvinApp({ themeMode, setThemeMode, T }) {
  const online = useOnlineStatus();
  const [showWarmup, setShowWarmup] = useState(false);
  const [tab, setTab] = useStore('kelvin_tab_v41', 'path');
  const [lens, setLens] = useStore('kelvin_lens_v41', 'simple');
  const human = lens === 'simple';
  const [mastery, setMastery] = useStore('kelvin_mastery_v41', {});
  const [drafts, setDrafts] = useStore('kelvin_lesson_drafts_v41', {});
  const [result, setResult] = useState(null);
  const [reviewId, setReviewId] = useState(null);
  const [reviewPick, setReviewPick] = useState(null);
  const [deferred, setDeferred] = useState([]);
  const [nowMs, setNowMs] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const id = window.setInterval(tick, 60000);
    window.addEventListener('focus', tick);
    return () => { window.clearInterval(id); window.removeEventListener('focus', tick); };
  }, []);
  const [savedBeats, setSavedBeats] = useStore('kelvin_saved_v41', []);
  const [missedIds, setMissedIds] = useStore('kelvin_missed_v41', []);
  const [bestProctor, setBestProctor] = useStore('kelvin_best_proc_v41', 0);
  const [muted, setMuted] = useStore('kelvin_mute_v41', false);

  const reelScrollRef = useRef(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchScope, setSearchScope] = useState('All');

  const [activeChId, setActiveChId] = useState(null);
  const [popChId, setPopChId] = useState(null);
  const [storyState, setStoryState] = useState(null);
  const [storyQuiz, setStoryQuiz] = useState(false);
  const [verbatimCh, setVerbatimCh] = useState(null);
  const [universal, setUniversal] = useState(null);
  const [examOpen, setExamOpen] = useState(false);
  const [examMode, setExamMode] = useState('practice');
  const [examDom, setExamDom] = useState('All');

  const [reelFilter, setReelFilter] = useState('All');
  const [reelQuizId, setReelQuizId] = useState(null);
  const [reelPick, setReelPick] = useState(null);
  const [solvedGates, setSolvedGates] = useState({});
  const [chartFilter, setChartFilter] = useState('All');
  const [chartQ, setChartQ] = useState('');
  const [detailRef, setDetailRef] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [comparePair, setComparePair] = useState(['R-410A', 'R-454B']);
  const [labTab, setLabTab] = useState('pt');
  const lastLabTool = useRef('pt');
  const [labFigure, setLabFigure] = useState(5);

  const sfx = useAudio(muted);
  useEffect(() => { document.title = 'Kelvin'; }, []);
  const anyModal = Boolean(activeChId || storyState || verbatimCh || examOpen || universal || searchOpen || detailRef || compareOpen);
  useGlobalScrollLock(anyModal);

  const [dockMinimized, expandDock] = useDockMinimized(tab, anyModal, reelScrollRef, reelFilter);

  useEffect(() => {
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen((s) => !s); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!storyState || storyState.paused || storyQuiz) return undefined;
    const id = setTimeout(() => setStoryState((s) => (s && s.idx + 1 < s.deck.items.length ? { ...s, idx: s.idx + 1 } : null)), 5200);
    return () => clearTimeout(id);
  }, [storyState, storyQuiz]);

  const { doneCount, rememberedCount, dueList, reviewChapter, resumed, missionTarget, completionPct } =
    useMemo(() => selectStudyProgress({ mastery, drafts, nowMs, reviewId }), [mastery, drafts, nowMs, reviewId]);
  const recommendation = recommendPath({ resumed, dueList, missionTarget, deferred, completed: doneCount === CORE_PATH.length });
  const nextReview = recommendation.type === 'recall' ? recommendation.chapter : dueList.find((c) => !deferred.includes(c.id));
  const focus = recommendation.type === 'recall' || recommendation.type === 'complete' ? recommendation.type : firstMissionFocus({ resumed, missionTarget });
  const primaryRecall = focus === 'recall' || Boolean(reviewChapter && !resumed);
  const missionLabel = missionTarget.id === FIRST_MISSION.id ? FIRST_MISSION.title
    : (usesCourseMission(missionTarget.id, drafts[missionTarget.id]) ? getCourseMission(missionTarget.id).title : null)
      ?? (human ? HUMAN_CHAPTERS[missionTarget.num - 1] : missionTarget.label);
  function startRecall() {
    if (!nextReview) return;
    sfx.tap();
    setReviewId(nextReview.id);
    setReviewPick(null);
    window.scrollTo(0, 0);
  }
  function openTypePractice(section) {
    sfx.tap(); setUniversal(null); setExamMode('practice'); setExamDom(section); setExamOpen(true);
  }
  function openUniversal(which) {
    sfx.tap(); setUniversal(which);
  }
  function openProctor() { sfx.tap(); setExamMode('proctor'); setExamOpen(true); }
  function openMission() {
    if (!resumed && doneCount === CORE_PATH.length) { openProctor(); return; }
    sfx.tap(); setActiveChId(missionTarget.id);
  }
  function skipRecall() {
    if (nextReview) setDeferred((prior) => [...prior, nextReview.id]);
    openMission();
  }
  function changeReelFilter(filter) {
    if (filter === reelFilter) return;
    sfx.tap();
    setReelFilter(filter);
    setReelQuizId(null);
    setReelPick(null);
    reelScrollRef.current?.scrollTo(0, 0);
  }
  function openCompare() { sfx.tap(); setCompareOpen(true); }
  function changeLabTool(tool, resetScroll = false) {
    if (tool === labTab) return;
    sfx.tap();
    if (tool !== 'figures') lastLabTool.current = tool;
    setLabTab(tool);
    if (resetScroll) window.scrollTo(0, 0);
  }
  const action = dockAction(tab, { resumed: Boolean(resumed), doneCount, total: CORE_PATH.length, missionLabel,
    reelFilter, labTab, lastLabTool: lastLabTool.current, recall: focus === 'recall' && !reviewChapter, complete: focus === 'complete' });
  const dockShortcut = action ? {
    ...action,
    Icon: DOCK_ICONS[action.icon],
    onPress: () => {
      if (action.command === 'lesson' || action.command === 'proctor') openMission();
      else if (action.command === 'recall') startRecall();
      else if (action.command === 'reelFilter') changeReelFilter(action.value);
      else if (action.command === 'compare') openCompare();
      else if (action.command === 'labTool') changeLabTool(action.value, true);
    },
  } : null;

  const saveDraft = useCallback((id, state) => {
    setDrafts((previous) => ({ ...previous, [id]: { ...state, updatedAt: Date.now() } }));
  }, [setDrafts]);
  const completeLesson = (id, needsPractice, applied = false, courseMission = false) => {
    const now = Date.now();
    needsPractice = Boolean(needsPractice);
    setMastery((all) => ({ ...all, [id]: id === FIRST_MISSION.id || courseMission
      ? finishFirstMission(all[id], now, needsPractice, applied)
      : finishLesson(all[id], now, needsPractice) }));
    setDrafts((all) => { const { [id]: removed, ...rest } = all; return removed ? rest : all; });
    setResult({ id, needsPractice, courseMission, applied: applied && !needsPractice && !mastery[id]?.appliedAt });
    if (!needsPractice) setMissedIds((all) => all.filter((qid) => qid !== `q_${id}`));
    setTab('path');
    setActiveChId(null);
    window.requestAnimationFrame(() => window.scrollTo(0, 0));
  };
  const exitWarmup = (start) => {
    setShowWarmup(false);
    setTab('path');
    if (start) setActiveChId('ch2');
  };
  const missionRecall = reviewChapter && getCourseMission(reviewChapter.id)?.recall;
  const reviewWords = !reviewChapter ? null : missionRecall
    ? { stem: missionRecall.prompt, options: missionRecall.options.map((item, index) => ({ item, ok: index === missionRecall.answer })), why: missionRecall.why }
    : reviewChapter.num === 2
      ? { stem: EQUIPMENT_REVIEW.stem[human ? 0 : 1], options: EQUIPMENT_REVIEW.options.map((o, index) => ({ item: o[human ? 0 : 1], ok: index === 0 })).reverse(), why: EQUIPMENT_REVIEW.why[human ? 0 : 1] }
      : { stem: reviewChapter.qStem, options: shuffleDet(reviewChapter.qOpts, 'later-' + reviewChapter.id), why: reviewChapter.trap };
  function answerReview(index) {
    if (reviewPick !== null || !reviewChapter) return;
    const ok = reviewWords.options[index].ok;
    setReviewPick(index);
    setMastery((all) => ({ ...all, [reviewId]: reviewLesson(all[reviewId], Date.now(), ok) }));
    if (ok) { sfx.ok(); setMissedIds((all) => all.filter((qid) => qid !== `q_${reviewId}`)); }
    else sfx.err();
  }

  const allStories = useMemo(() => selectStories(dueList, missedIds, human), [dueList, missedIds, human]);
  const reelFeed = useMemo(() => selectReelFeed(reelFilter, savedBeats), [reelFilter, savedBeats]);
  const filteredChart = useMemo(() => selectRefrigerants(chartFilter, chartQ), [chartFilter, chartQ]);
  const searchHits = useMemo(() => selectSearchHits(searchScope, searchQ, human), [searchScope, searchQ, human]);

  const cycleTheme = () => { const order = ['auto', 'light', 'dark', 'tinted']; sfx.tap(); setThemeMode(order[(order.indexOf(themeMode) + 1) % 4]); };
  const ThemeIcon = themeMode === 'light' ? Sun : themeMode === 'dark' ? Moon : themeMode === 'tinted' ? Contrast : Monitor;
  const dueBadge = dueList.length + missedIds.length;

  if (showWarmup) return (
    <main className={`kelvin-first-screen kelvin-motion-page kelvin-atmosphere min-h-[100dvh] w-full min-w-0 overflow-x-clip ${T.bg}`}>
      <div className="mx-auto grid min-h-[100dvh] w-full max-w-lg min-w-0 content-center px-4 py-5">
        <FirstVisit T={T} sfx={sfx} onStart={() => exitWarmup(true)} onSkip={() => exitWarmup(false)} />
      </div>
    </main>
  );

  return (
    <div data-kelvin-destination={tab} className={`kelvin-mobile-shell kelvin-atmosphere w-full max-w-[100vw] min-h-[100dvh] overflow-x-clip flex ${T.bg} selection:bg-[#0066CC] selection:text-white`}>
      {/* Desktop / iPad Left Sidebar (`>=768px`) */}
      <aside inert={activeChId ? '' : undefined} className="hidden md:flex flex-col w-56 shrink-0 sticky top-0 h-[100dvh] p-4">
        <div className={`flex-1 rounded-[32px] p-3.5 flex flex-col justify-between ${T.glass}`}>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1 pt-1 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${T.C.blue.solid}`}><Sparkles className="w-4 h-4 text-white" /></div>
                <div className="min-w-0"><div className="kelvin-weight-medium text-sm truncate">Kelvin</div><div className={`kelvin-weight-medium text-[10px] ${T.muted}`}>v4.1 • EPA 608</div></div>
              </div>
              <button type="button" onClick={cycleTheme} className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${T.chip}`} title={`Theme: ${themeMode}`}><ThemeIcon className="w-4 h-4" /></button>
            </div>
            <button type="button" onClick={() => { sfx.tap(); setSearchOpen(true); }}
              className={`kelvin-weight-semibold w-full h-10 rounded-full px-3.5 flex items-center gap-2.5 text-xs ${T.chip}`}>
              <Search className="w-4 h-4 shrink-0" /><span className="truncate">Search (⌘K)</span>
            </button>
            <nav className="space-y-1 pt-1">
              {NAV_ITEMS.map(({ id, label, Icon }) => (
                <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => { sfx.tap(); setTab(id); }}
                  className={`kelvin-weight-semibold w-full h-11 rounded-full px-3.5 flex items-center gap-3 text-xs ${tab === id ? T.C.blue.solid : T.chip}`}>
                  <Icon className="w-4 h-4 shrink-0" /><span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
          <div className="space-y-2">
            <LensSwitch T={T} lens={lens} setLens={setLens} surface="desktop" />
            <button type="button" onClick={() => setMuted(!muted)} className={`kelvin-weight-semibold w-full h-9 rounded-full text-xs ${muted ? T.C.amber.solid : T.chip}`}>{muted ? 'Sound: Off' : 'Sound: On'}</button>
            <button type="button" onClick={() => { sfx.tap(); setExamMode('practice'); setExamOpen(true); }}
              className={`kelvin-weight-semibold w-full h-11 rounded-full px-3 flex items-center justify-center gap-2 text-xs ${T.chip}`}>
              <Zap className="w-4 h-4 shrink-0" aria-hidden="true" /><span>Drills &amp; Proctor</span>
              {dueBadge > 0 && <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${T.C.amber.solid}`} aria-label={`${dueBadge} to review`}>{dueBadge}</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div inert={activeChId ? '' : undefined} className="flex-1 min-w-0 max-w-full overflow-x-clip relative flex flex-col">
        {/* Mobile Top Bar (`<768px`, Bounded `grid-cols-[44px_1fr_44px]`) */}
        <header className={`kelvin-mobile-header grid md:hidden sticky top-0 z-30 ${T.topMask}`}>
            <button type="button" onClick={cycleTheme} aria-label="Appearance" className={`w-11 h-11 rounded-full flex items-center justify-center ${T.orb}`}>
              <ThemeIcon className="w-4 h-4" />
            </button>
            {!online ? (
              <div role="group" aria-label="Learn or Exam" className={`kelvin-weight-medium w-[152px] mx-auto h-10 rounded-full flex items-center justify-center gap-1.5 text-xs ${T.C.amber.solid}`}>
                <WifiOff className="w-3.5 h-3.5 text-[#111827]" /><span>Offline</span>
              </div>
            ) : (
              <LensSwitch T={T} lens={lens} setLens={setLens} sfx={sfx} />
            )}
            <button type="button" onClick={() => { sfx.tap(); setExamMode('practice'); setExamDom('All'); setExamOpen(true); }} aria-label="Drills & Proctor"
              aria-describedby={dueBadge > 0 ? 'kelvin-review-count' : undefined}
              className={`kelvin-motion-touch relative w-11 h-11 rounded-full flex items-center justify-center ${T.orb}`}>
              <Zap className="w-4 h-4" aria-hidden="true" />
              {dueBadge > 0 && <>
                <span aria-hidden="true" className={`kelvin-weight-semibold absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] tabular-nums flex items-center justify-center ${T.C.amber.solid}`}>{dueBadge}</span>
                <span className="sr-only" id="kelvin-review-count">{dueBadge} to review</span>
              </>}
            </button>
        </header>

        {/* TAB 1: PATH */}
        {tab === 'path' && (
          <PageFrame tab="path">
            {!(primaryRecall && reviewChapter) && <PathMissionCard T={T} focus={focus} label={missionLabel}
              chapter={missionTarget} resumed={resumed} step={drafts[missionTarget.id]?.step ?? 0}
              done={doneCount} total={CORE_PATH.length} pct={completionPct} remembered={rememberedCount}
              result={result} onOpen={openMission} onRecall={startRecall} onSkipRecall={skipRecall}
              recallChapter={nextReview} draft={drafts[missionTarget.id]}
              onRetry={() => { sfx.tap(); setActiveChId(result?.id ?? FIRST_MISSION.id); }} />}

            {result && result.id !== FIRST_MISSION.id && !result.courseMission && <section aria-label="Lesson result" className={`rounded-[24px] p-4 space-y-2 ${result.needsPractice ? T.C.amber.soft : T.C.emerald.soft}`}>
              <p role="status" className="kelvin-type-callout ">{result.needsPractice ? 'Finished · Practice again' : 'Lesson finished'}</p>
              <p className="kelvin-type-caption ">{result.needsPractice ? 'Review this one when you’re ready. You can keep going now.' : 'Try a short memory check on a later visit to see what stuck.'}</p>
              {result.needsPractice && <button type="button" onClick={() => { sfx.tap(); setActiveChId(result.id); }} className={`kelvin-weight-semibold min-h-11 rounded-full px-4 text-xs ${T.well}`}>Practice again</button>}
            </section>}

            {(reviewChapter || nextReview && !primaryRecall) && <section className={`rounded-[24px] p-4 space-y-2 ${T.canvasCard}`} aria-label="Quick Memory Refresh">
              <h2 className="kelvin-type-title ">{reviewChapter?.id === FIRST_MISSION.id || missionRecall ? 'One fresh example' : 'Quick Memory Refresh'}</h2>
              {reviewChapter ? <>
                <p className="kelvin-type-callout ">{reviewWords.stem}</p>
                {reviewWords.options.map((option, index) => <button key={option.item} type="button" disabled={reviewPick !== null}
                  onClick={() => answerReview(index)} className={`kelvin-weight-semibold min-h-11 w-full rounded-2xl p-3 text-left text-xs ${reviewPick === null ? T.well : option.ok ? T.C.emerald.solid : reviewPick === index ? T.C.amber.solid : T.well}`}>{option.item}</button>)}
                {reviewPick !== null && <p role="status" className={`kelvin-type-caption p-2 ${T.sub}`}>{reviewWords.options[reviewPick].ok ? reviewChapter.id === FIRST_MISSION.id || missionRecall ? 'Remembered. ' : 'Remembered later. ' : 'Worth another look. '}{reviewWords.why}</p>}
                <button type="button" onClick={() => { if (reviewPick === null && reviewId) setDeferred((prior) => [...prior, reviewId]); setReviewId(null); setReviewPick(null); }} className={`kelvin-weight-semibold min-h-11 rounded-full px-4 text-xs ${T.chip}`}>{reviewPick === null ? 'Not now' : 'Done'}</button>
              </> : <button type="button" onClick={startRecall} className={`kelvin-weight-semibold min-h-11 rounded-full px-4 text-xs ${T.chip}`}>Try one question</button>}
            </section>}

            <details className={`rounded-[24px] p-3 ${T.canvasCard}`}>
              <summary className="kelvin-type-label min-h-11 cursor-pointer rounded-full px-2 py-3 focus-visible:underline">About the ESCO Exam &amp; Certification</summary>
              <div className="space-y-2 px-2 pb-2">
                <p className={`kelvin-type-caption ${T.sub}`}>Chapter 1 of the manual is here whenever you want it. You don’t need to finish it to keep learning.</p>
                <button type="button" onClick={() => { sfx.tap(); setActiveChId('ch1'); }} className={`kelvin-weight-semibold min-h-11 rounded-full px-4 text-xs ${T.chip}`}>{drafts.ch1 ? 'Continue Chapter 1' : 'Open Chapter 1'}</button>
              </div>
            </details>

            <div className="flex min-w-0 flex-wrap gap-2">
              <button type="button" onClick={() => { sfx.tap(); setExamMode('practice'); setExamDom('All'); setExamOpen(true); }} className={`kelvin-weight-semibold min-h-11 rounded-full px-4 text-xs ${T.chip}`}>Core drills</button>
              <button type="button" onClick={() => { sfx.tap(); setShowWarmup(true); }} className={`kelvin-weight-semibold min-h-11 rounded-full px-4 text-xs ${T.chip}`}>Fridge warm-up</button>
              <button type="button" onClick={() => { sfx.tap(); setExamMode('proctor'); setExamOpen(true); }} className={`kelvin-weight-semibold min-h-11 rounded-full px-4 text-xs ${T.chip}`}>25-Q Proctor</button>
            </div>
            <section aria-label="After Core" className={`rounded-[24px] p-4 space-y-2 ${T.canvasCard}`}>
              <h2 className="kelvin-type-headline">Choose your equipment</h2>
              <p className={`kelvin-type-caption ${T.sub}`}>Go from a dorm fridge to the chiller that cools a whole building. Pick up with Types I, II, or III.</p>
              <div className="flex min-w-0 flex-wrap gap-2">
                <button type="button" onClick={() => openUniversal('study')} className={`kelvin-type-label min-h-11 rounded-full px-4 ${T.chip}`}>Types I–III lessons</button>
                <button type="button" onClick={() => openUniversal('exam')} className={`kelvin-type-label min-h-11 rounded-full px-4 ${T.chip}`}>Universal practice exam</button>
              </div>
            </section>
            <details className={`rounded-[20px] px-3 ${T.canvasCard}`}>
              <summary className="kelvin-type-label min-h-11 cursor-pointer rounded-full px-2 py-3 focus-visible:underline">More practice</summary>
              <div className="min-w-0 flex flex-wrap gap-2 px-2 pb-2">
                <button type="button" onClick={() => openTypePractice('Type I')}
                  className={`kelvin-weight-semibold min-h-11 rounded-full px-4 text-xs ${T.chip}`}>Type I–III practice</button>
              </div>
            </details>

            <section className="kelvin-rail justify-between [--kelvin-rail-gap:.5rem]" aria-label="Story decks">
              {allStories.map((deck) => (
                <button key={deck.id} type="button" onClick={() => { sfx.tap(); setStoryQuiz(false); setStoryState({ deck, idx: 0, paused: false }); }}
                  className="shrink-0 flex flex-col items-center gap-1.5 active:scale-95 transition-transform">
                  <div className={`w-14 h-14 rounded-full p-[3px] bg-gradient-to-tr ${deck.ring}`}>
                    <div className={`kelvin-weight-medium w-full h-full rounded-full flex items-center justify-center text-xs ${T.card}`}>{deck.items.length}</div>
                  </div>
                  <span className="kelvin-weight-medium text-[11px] ">{deck.label}</span>
                </button>
              ))}
            </section>

            {STUDY_UNITS.map((u) => {
              const doneU = u.chs.filter((c) => mastery[c.id]).length;
              return (
                <section key={u.uId} className="space-y-5">
                  <div className={`rounded-full px-4 py-2 flex items-center justify-between ${T.C[u.tone].soft}`}>
                    <span className="kelvin-weight-medium text-xs ">{human ? HUMAN_UNITS[u.uId] : u.title}</span>
                    <span className="kelvin-weight-semibold text-xs tabular-nums">{doneU}/{u.chs.length}</span>
                  </div>
                  <div className="flex flex-col items-center space-y-5">
                    {u.chs.map((c, idx) => {
                      const shift = [0, -34, 0, 34][idx % 4];
                      const state = lessonStatus(mastery[c.id], nowMs);
                      const isTarget = missionTarget.id === c.id, pop = popChId === c.id;
                      const applied = Boolean(mastery[c.id]?.appliedAt);
                      const earned = state === 'remembered' || applied;
                      const cls = earned ? T.C.emerald.solid : state === 'practice' ? T.C.amber.solid : isTarget ? T.C[u.tone].solid : T.card;
                      return (
                        <div key={c.id} style={{ transform: `translateX(${shift}px)` }} className="flex flex-col items-center">
                          <div className="relative">
                            {isTarget && <div className="absolute -inset-2 rounded-full motion-safe:animate-pulse opacity-35" style={{ backgroundColor: T.C.blue.hex }} />}
                            <button type="button" aria-expanded={pop} aria-label={`Chapter ${c.num}: ${human ? HUMAN_CHAPTERS[c.num - 1] : c.label}`} onClick={() => { sfx.tap(); setPopChId(pop ? null : c.id); }}
                              className={`kelvin-weight-semibold relative w-16 h-16 rounded-full flex items-center justify-center text-base active:scale-95 transition-transform ${cls}`}>
                              {earned ? <Check className="w-6 h-6 text-white" /> : state === 'practice' ? <RotateCcw className="w-5 h-5 text-[#111827]" /> : <span>{c.num}</span>}
                            </button>
                          </div>
                          <span className="kelvin-weight-medium mt-1.5 text-xs ">{human ? HUMAN_CHAPTERS[c.num - 1] : c.label}</span>
                          {state !== 'new' && <span className={`kelvin-weight-medium text-[10px] ${T.sub}`}>{state === 'remembered' ? 'Remembered' : applied ? (c.id === FIRST_MISSION.id ? 'Clue found' : 'Applied') : state === 'practice' ? 'Practice again' : 'Finished'}</span>}
                          {pop && (
                            <div className={`mt-2 rounded-full p-1.5 pl-3.5 flex items-center gap-2 ${T.glass}`}>
                              <span className="kelvin-weight-medium text-[11px] ">{c.page}</span>
                              <button type="button" onClick={() => { sfx.ok(); setPopChId(null); setActiveChId(c.id); }}
                                className={`kelvin-weight-semibold px-3.5 py-1.5 rounded-full text-xs ${T.C.blue.solid}`}>{drafts[c.id] ? 'Continue' : state === 'new' ? 'Start' : 'Review'}</button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </PageFrame>
        )}

        {/* TAB 2: REEL */}
        {tab === 'reel' && (
          <PageFrame tab="reel">
            <div role="group" aria-label="Reel filters" className="kelvin-rail">
              {['All', 'Saved', 'Intro', 'Core'].map((f) => (
                <button key={f} type="button" aria-pressed={reelFilter === f} onClick={() => changeReelFilter(f)}
                  className={`kelvin-weight-semibold shrink-0 px-3.5 py-1.5 rounded-full text-xs kelvin-rail-choice kelvin-glass-choice`}>
                  {f === 'Saved' ? `Saved (${savedBeats.length})` : f}
                </button>
              ))}
            </div>
            {reelFeed.length === 0 ? (
              <div className={`rounded-[32px] p-8 text-center space-y-3 ${T.canvasCard}`}>
                <Bookmark className="w-8 h-8 mx-auto opacity-60" />
                <h3 className="kelvin-type-headline ">No Saved Reels Yet</h3>
                <button type="button" onClick={() => changeReelFilter('All')} className={`kelvin-weight-semibold px-5 py-2.5 rounded-full text-xs ${T.C.blue.solid}`}>Browse all lessons</button>
              </div>
            ) : (
              <div ref={reelScrollRef} className="h-[calc(100dvh-205px)] overflow-y-auto snap-y snap-mandatory space-y-4 no-scrollbar">
                {reelFeed.map((entry) => {
                  if (entry.type === 'gate') {
                    const [prompt, a, b] = human ? HUMAN_REEL_CHECKS[Math.floor(Number(entry.gateId.slice(2)) / 4)] : entry.gate, picked = solvedGates[entry.gateId];
                    return (
                      <article key={entry.gateId} className={`snap-start min-h-[calc(100dvh-215px)] rounded-[34px] p-6 flex flex-col items-center justify-center text-center space-y-4 ${T.canvasCard}`}>
                        <span className={`kelvin-weight-medium px-3.5 py-1 rounded-full text-xs ${T.C.amber.solid}`}>Quick check</span>
                        <h3 className="kelvin-type-headline max-w-[26ch] ">{prompt}</h3>
                        <div className="w-full max-w-xs space-y-2.5">
                          {[a, b].map((choice, cIdx) => (
                            <button key={choice} type="button" onClick={() => { setSolvedGates((s) => ({ ...s, [entry.gateId]: cIdx })); cIdx === 0 ? sfx.ok() : sfx.err(); }}
                              className={`kelvin-weight-semibold w-full h-12 rounded-full px-5 text-sm ${picked === undefined ? T.orb : cIdx === 0 ? T.C.emerald.solid : picked === cIdx ? T.C.red.solid : T.well}`}>{choice}</button>
                          ))}
                        </div>
                      </article>
                    );
                  }
                  const b = entry.beat, saved = savedBeats.includes(b.id), flipped = reelQuizId === b.id;
                  const chObj = CHAPTERS.find((c) => c.id === b.chId), rOpts = shuffleDet(b.qOpts, b.id);
                  return (
                    <article key={b.id} className={`snap-start min-h-[calc(100dvh-215px)] rounded-[34px] p-5 flex flex-col justify-between relative ${T.canvasCard}`}>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`kelvin-weight-medium px-3 py-1 rounded-full text-[11px] ${T.C[b.tone].soft}`}>Ch {b.num} • {b.page}</span>
                          <span className="kelvin-weight-medium text-[11px] opacity-60">Swipe ↑↓</span>
                        </div>
                        {!flipped ? (
                          <>
                            <div className="min-w-0 space-y-2 pt-1">
                              <BeatCopy beat={b} lens={lens} />
                            </div>
                            <InteractiveStage kind={b.stage} chapter={b.num} T={T} sfx={sfx} lens={lens} />
                          </>
                        ) : (
                          <div className="kelvin-motion-reel min-w-0 space-y-2 pt-1">
                            <span className={`kelvin-weight-medium px-3 py-1 rounded-full text-[11px] ${T.C.amber.solid}`}>Quiz Flip</span>
                            <h3 className="kelvin-type-headline ">{renderStem(b.qStem, true)}</h3>
                            {rOpts.map((o, i) => (
                              <button key={o.item} type="button" onClick={() => { setReelPick(i); o.ok ? sfx.ok() : sfx.err(); }}
                                className={`kelvin-weight-semibold w-full p-3 rounded-2xl text-left text-xs ${reelPick !== null ? (o.ok ? T.C.emerald.solid : reelPick === i ? T.C.red.solid : T.well) : T.well}`}>
                                {o.item}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className={`mt-4 flex w-fit max-w-full self-end gap-0.5 rounded-full p-1 ${T.glass}`} aria-label="Reel actions" role="group">
                        <button type="button" aria-label="Quiz flip" aria-pressed={flipped} onClick={() => { sfx.tap(); setReelPick(null); setReelQuizId(flipped ? null : b.id); }} className="kelvin-glass-choice kelvin-motion-touch size-11 rounded-full grid place-items-center"><Zap className="size-4" /></button>
                        <button type="button" aria-label="Manual notes" onClick={() => setVerbatimCh(chObj)} className="kelvin-motion-touch size-11 rounded-full grid place-items-center"><BookOpen className="size-4" /></button>
                        <button type="button" aria-label={saved ? 'Unsave reel' : 'Save reel'} aria-pressed={saved} onClick={() => { sfx.tap(); setSavedBeats((s) => (saved ? s.filter((x) => x !== b.id) : [...s, b.id])); }} className="kelvin-glass-choice kelvin-motion-touch size-11 rounded-full grid place-items-center"><Bookmark className={`size-4 ${saved ? 'fill-current' : ''}`} /></button>
                        <button type="button" aria-label="Speak reel" aria-pressed={sfx.speaking === b.id} onClick={() => sfx.speak(b.id, beatCopy(b, lens).join('. '))} className="kelvin-glass-choice kelvin-motion-touch size-11 rounded-full grid place-items-center"><Volume2 className="size-4" /></button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </PageFrame>
        )}

        {/* TAB 3: CHART */}
        {tab === 'chart' && (
          <PageFrame tab="chart">
            <RefrigerantChart T={T} lens={lens} rows={filteredChart} query={chartQ} setQuery={setChartQ}
              filter={chartFilter} setFilter={(value) => { sfx.tap(); setChartFilter(value); }}
              onCompare={openCompare} onDetail={(row) => { sfx.tap(); setDetailRef(row); }}
              onOpenPressureChart={() => { sfx.tap(); setLabFigure(6); setLabTab('figures'); setTab('lab'); window.scrollTo(0, 0); }} />
            <BoilingPointReference rows={BOILING_POINT_REFERENCE} T={T} />
          </PageFrame>
        )}

        {tab === 'lab' && <LabPage T={T} tool={labTab} onTool={changeLabTool}
          figure={labFigure} onFigure={setLabFigure} lens={lens} sfx={sfx}
          pair={comparePair} onPair={setComparePair} />}

        <MobileDock T={T} items={NAV_ITEMS} tab={tab} minimized={dockMinimized} expand={expandDock}
          setTab={(id) => { if (tab !== id) { sfx.tap(); setTab(id); } }}
          action={dockShortcut}
          expandedAccessory={tab === 'path' && resumed ? { label: `Continue: ${missionLabel}`, onPress: openMission, onGuide: () => { sfx.tap(); setShowWarmup(true); } } : undefined}
          onSearch={() => { sfx.tap(); setSearchOpen(true); }} />
      </div>

      {/* ==================================================================== */}
      {/* HEAVY BLURRED OVERLAYS & OPAQUE LEGIBLE SHEETS                        */}
      {/* ==================================================================== */}

      <SearchSheet NativeSheet={NativeSheet} open={searchOpen} onClose={() => setSearchOpen(false)}
        T={T} sfx={sfx} query={searchQ} setQuery={setSearchQ} scope={searchScope} setScope={setSearchScope} hits={searchHits} human={human}
        onChoose={(hit) => {
          sfx.tap();
          setSearchOpen(false);
          if (hit.kind === 'ch') setActiveChId(hit.id);
          else if (hit.kind === 'ref') { setTab('chart'); setDetailRef(hit.ref); }
          else { setExamMode('practice'); setExamDom(hit.dom); setExamOpen(true); }
        }} />

      {/* 3. Refrigerant comparison Sheet */}
      <NativeSheet motion frost open={compareOpen} onClose={() => setCompareOpen(false)} T={T}
        header={<div className="flex items-center justify-between"><h2 className="kelvin-type-title">Compare Gases</h2><button type="button" aria-label="Close comparison" onClick={() => setCompareOpen(false)} className={`w-9 h-9 rounded-full flex items-center justify-center ${T.chip}`}><X className="w-4 h-4" /></button></div>}>
        <SmartCompareCard pair={comparePair} setPair={setComparePair} T={T} sfx={sfx} lens={lens} inSheet />
      </NativeSheet>

      {/* 4. Gas Detail Sheet */}
      <NativeSheet motion frost open={Boolean(detailRef)} onClose={() => setDetailRef(null)} T={T}
        header={<div className="flex items-center justify-between"><h2 className="kelvin-type-title">{detailRef?.ref}</h2><button type="button" aria-label="Close refrigerant details" onClick={() => setDetailRef(null)} className={`w-9 h-9 rounded-full flex items-center justify-center ${T.chip}`}><X className="w-4 h-4" /></button></div>}
        footer={detailRef && (
          <button type="button" onClick={() => { const r = detailRef.ref; setDetailRef(null); setComparePair([r === 'R-410A' ? 'R-454B' : 'R-410A', r]); setCompareOpen(true); }}
            className={`kelvin-weight-semibold w-full h-11 rounded-full text-xs flex items-center justify-center gap-1.5 ${T.C.blue.solid}`}>
            <ArrowLeftRight className="w-4 h-4 text-white" /><span>+ Compare {detailRef.ref}</span>
          </button>
        )}>
        {detailRef && <GasSummary gas={detailRef} T={T} />}
      </NativeSheet>

      {/* 5. Verbatim Manual Sheet */}
      <NativeSheet motion frost open={Boolean(verbatimCh)} onClose={() => setVerbatimCh(null)} T={T}
        header={<div className="flex items-center justify-between"><span className="kelvin-weight-medium text-sm ">Manual notes • {verbatimCh?.page}</span><button type="button" aria-label="Close manual notes" onClick={() => setVerbatimCh(null)} className={`w-9 h-9 rounded-full flex items-center justify-center ${T.chip}`}><X className="w-4 h-4" /></button></div>}>
        {verbatimCh && (
          <div className="space-y-3 text-xs sm:text-sm">
            <div className={`rounded-2xl p-4 space-y-2 ${T.sheetCard}`}>
              <h3 className="kelvin-type-headline ">Ch {verbatimCh.num}: {verbatimCh.label}</h3>
              {verbatimCh.aimNote && <div className={`kelvin-weight-medium rounded-xl p-2.5 text-xs ${T.C.amber.solid}`}>{verbatimCh.aimNote}</div>}
              <p className="kelvin-type-callout ">{verbatimCh.source}</p>
            </div>
            <StudyNotes notes={STUDY_NOTES[verbatimCh.num]} T={T} surface="sheet" />
            <ChapterFigure key={verbatimCh.num} chapter={verbatimCh.num} T={T} lens={lens} sfx={sfx} surface="sheet" />
            <p className={`kelvin-type-callout rounded-2xl p-3.5 ${T.C.blue.soft}`}>{verbatimCh.bayCue}</p>
          </div>
        )}
      </NativeSheet>

      {/* 6. Heavy Blurred Story Ring Player */}
      {storyState && (
        <div role="dialog" aria-modal="true" aria-label={storyState.deck.label} style={T.dark && !T.contrast ? undefined : SCRIM_BLUR}
          className={`kelvin-story fixed inset-0 z-50 text-white flex flex-col gap-3 ${T.dark && !T.contrast ? 'kelvin-frost-overlay' : 'bg-black/78'}`}>
          <div className="shrink-0 max-w-md w-full mx-auto space-y-3">
            <div className="flex gap-1.5">
              {storyState.deck.items.map((_, i) => <div key={i} className={`h-1 flex-1 rounded-full ${i <= storyState.idx ? 'bg-white' : 'bg-white/25'}`} />)}
            </div>
            <div className="flex items-center justify-between">
              <span className="kelvin-weight-medium text-xs ">{storyState.deck.label} • {storyState.idx + 1}/{storyState.deck.items.length}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setStoryQuiz(!storyQuiz)} className="kelvin-weight-semibold px-3 h-9 rounded-full bg-[#F59E0B] text-[#111827] text-xs ">{storyQuiz ? 'Story' : 'Quiz Flip'}</button>
                <button type="button" onClick={() => setStoryState((s) => ({ ...s, paused: !s.paused }))} aria-label={storyState.paused ? 'Play story' : 'Pause story'} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                  {storyState.paused ? <Play className="w-4 h-4 text-white" /> : <Pause className="w-4 h-4 text-white" />}
                </button>
                <button type="button" onClick={() => setStoryState(null)} aria-label="Close story" className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"><X className="w-4 h-4 text-white" /></button>
              </div>
            </div>
          </div>
          <div className="min-h-0 flex-1 overscroll-contain overflow-y-auto flex flex-col max-w-md w-full mx-auto text-center px-3">
            <div className="my-auto space-y-4">
            {!storyQuiz ? (
              <>
                <span className="kelvin-weight-medium px-3.5 py-1 rounded-full bg-white/15 text-xs ">Chapter {storyState.deck.items[storyState.idx][2]}</span>
                <h2 className="kelvin-type-title ">{storyState.deck.items[storyState.idx][0]}</h2>
                <p className="kelvin-type-callout text-white/90">{storyState.deck.items[storyState.idx][1]}</p>
              </>
            ) : (
              <div className="rounded-[28px] p-5 bg-[#1D1D24] text-left space-y-2.5">
                <div className="kelvin-weight-medium text-sm ">{CHAPTERS[storyState.deck.items[storyState.idx][2] - 1].qStem}</div>
                <div className="kelvin-weight-medium p-3 rounded-2xl bg-[#15803D] text-white text-xs ">{CHAPTERS[storyState.deck.items[storyState.idx][2] - 1].qOpts[0]}</div>
              </div>
            )}
            </div>
          </div>
          <div className="shrink-0 max-w-md w-full mx-auto flex gap-2">
            <button type="button" onClick={() => { setStoryQuiz(false); setStoryState((s) => ({ ...s, idx: Math.max(0, s.idx - 1) })); }} className="kelvin-weight-semibold h-11 px-4 rounded-full bg-white/15 text-xs ">Prev</button>
            <button type="button" onClick={() => { const n = storyState.deck.items[storyState.idx][2]; setStoryState(null); setActiveChId(`ch${n}`); }}
              className="kelvin-weight-semibold flex-1 h-11 rounded-full bg-[#0066CC] text-white text-xs ">Open Chapter {storyState.deck.items[storyState.idx][2]}</button>
            <button type="button" onClick={() => { setStoryQuiz(false); setStoryState((s) => (s.idx + 1 < s.deck.items.length ? { ...s, idx: s.idx + 1 } : null)); }} className="kelvin-weight-semibold h-11 px-4 rounded-full bg-white/15 text-xs ">Next</button>
          </div>
        </div>
      )}

      {/* 7. Active 4-Step Lesson */}
      {activeChId && (usesCourseMission(activeChId, drafts[activeChId]) ? (
        <CourseMission key={activeChId} chapter={CHAPTERS.find((c) => c.id === activeChId)}
          T={T} sfx={sfx} lens={lens} setLens={setLens} draft={drafts[activeChId]} attempt={mastery[activeChId]?.transferRuns ?? 0}
          onSave={saveDraft} onFinish={completeLesson} onClose={() => setActiveChId(null)} onShowVerbatim={setVerbatimCh}
          onClassic={() => saveDraft(activeChId, { kind: 'classic', step: 0 })} />
      ) : (
        <LessonModal key={activeChId} ch={CHAPTERS.find((c) => c.id === activeChId)} T={T} sfx={sfx} lens={lens} setLens={setLens} draft={drafts[activeChId]} missionAttempt={mastery[activeChId]?.transferRuns ?? 0} onSave={saveDraft}
          onFinish={completeLesson} onMiss={(qid) => setMissedIds((m) => (m.includes(qid) ? m : [...m, qid]))}
          onClose={() => setActiveChId(null)} onShowVerbatim={setVerbatimCh} />
      ))}

      {universal === 'study' && <UniversalStudy T={T} sfx={sfx} lens={lens}
        onClose={() => setUniversal(null)} onPractice={openTypePractice} onExam={() => openUniversal('exam')} />}
      {universal === 'exam' && <UniversalExam open T={T} sfx={sfx} typeBanks={ALL_TYPE_PRACTICE}
        onClose={() => setUniversal(null)} />}

      {/* 8. Drills & 25-Q Closed-Book Proctor Sheet */}
      <ExamSheet open={examOpen} initialMode={examMode} initialDomain={examDom} onClose={() => setExamOpen(false)} T={T} sfx={sfx}
        missedIds={missedIds} setMissedIds={setMissedIds} bestProctor={bestProctor} setBestProctor={setBestProctor}
        onJumpCh={(id) => setActiveChId(id)} />
    </div>
  );
}

export default function App() {
  const [themeMode, setThemeMode] = useStore('kelvin_theme_v41', 'auto');
  const sysDark = useSystemDark();
  const dark = themeMode === 'dark' || themeMode === 'tinted' || (themeMode === 'auto' && sysDark);
  const T = useMemo(() => getTheme(dark, themeMode === 'tinted'), [dark, themeMode]);
  useIso(() => {
    const root = document.documentElement;
    root.dataset.kelvinAppearance = T.appearance;
    root.style.colorScheme = dark ? 'dark' : 'light';
    const rootColors = getComputedStyle(root);
    const surface = rootColors.getPropertyValue('--kelvin-home-edge').trim()
      || rootColors.getPropertyValue('--kelvin-surface').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', surface);
  }, [dark, T.appearance]);

  return (
    <KelvinErrorBoundary dark={dark}>
      <KelvinApp themeMode={themeMode} setThemeMode={setThemeMode} T={T} />
    </KelvinErrorBoundary>
  );
}
