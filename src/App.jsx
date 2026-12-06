import { Component, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Sparkles, Zap, Search, X, Check, ChevronRight, Play, Pause,
  Bookmark, RotateCcw, Compass, Film, Table2, Sliders,
  ShieldAlert, Sun, Moon, Contrast, Monitor, ArrowLeftRight, WifiOff, BookOpen, CircleAlert, Droplets, Flame, Hash
} from 'lucide-react';
import { getTheme, SCRIM_BLUR } from './kelvinTheme.js';
import { useIso, useStore, useOnlineStatus, useSystemDark, useGlobalScrollLock, useAudio } from './appHooks.js';
import NativeSheet from './NativeSheet.jsx';
import ExamSheet from './ExamSheet.jsx';
import UniversalStudy from './UniversalStudy.jsx';
import UniversalExam from './UniversalExam.jsx';
import { UniversalBadgesSheet } from './UniversalRewards.jsx';
import { ALL_TYPE_PRACTICE } from './allTypePractice.js';
import LessonModal from './LessonPlayer.jsx';
import { useLessonDepth } from './lessonDepth.jsx';
import { CompareGasSheet } from './SmartCompareCard.jsx';
import { CHAPTERS, CORE_PATH } from './syllabus.js';
import { shuffleDet } from './examBank.js';
import { selectStories, selectReelFeed, selectRefrigerants, selectSearchHits, selectStudyProgress, STUDY_UNITS } from './studySelectors.js';
import { dockAction, STUDY_TABS } from './studyNavigation.js';
import SearchSheet from './SearchSheet.jsx';
import GasSummary from './GasSummary.jsx';
import MobileDock, { useDockMinimized } from './MobileDock.jsx';
import { GlassSelection, PageFrame, LensSwitch, beatCopy } from './learningUI.jsx';
import RefrigerantChart from './RefrigerantChart.jsx';
import { ChapterFigure } from './LearningVisual.jsx';
import FirstVisit from './FirstVisit.jsx';
import PathMissionCard from './PathMissionCard.jsx';
import ReelFeed from './ReelFeed.jsx';
import ReelIllustration, { REEL_CUES } from './ReelIllustration.jsx';
import StudyOptionsSheet from './StudyOptionsSheet.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import QuickRound from './QuickRound.jsx';
import PathTrail from './PathTrail.jsx';
import { useLegacyOverlay } from './useLegacyOverlay.js';
import { useTabScroll } from './useTabScroll.js';
import { isQuickEntry, stripQuickEntry } from './quickEntry.js';
import CourseMission from './CourseMission.jsx';
import { getCourseMission, recommendPath, usesCourseMission } from './courseMissions.js';
import { FIRST_MISSION, firstMissionFocus, finishFirstMission } from './firstMission.js';
import LabPage from './LabPage.jsx';
import { finishLesson, reviewLesson, EQUIPMENT_REVIEW } from './lessonProgress.js';
import { HUMAN_CHAPTERS, HUMAN_UNITS } from './humanPractice.js';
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
          <h2 className="kelvin-type-title">Kelvin couldn’t load this screen</h2>
          <p className="kelvin-type-row-detail opacity-80">Try opening your study session again.</p>
          <button type="button" onClick={() => this.setState({ err: null })}
            className="w-full h-11 rounded-full bg-[#0066CC] text-white kelvin-type-label flex items-center justify-center gap-2">
            <RotateCcw className="w-4 h-4 text-white" /><span>Try again</span>
          </button>
        </div>
      </div>
    );
  }
}

const NAV_ICONS = { path: Compass, reel: Film, chart: Table2, lab: Sliders };
const NAV_ITEMS = STUDY_TABS.map((tab) => ({ ...tab, Icon: NAV_ICONS[tab.id] }));
const STORY_ICONS = { traps: CircleAlert, nums: Hash, a2l: Flame, glide: Droplets, focus: RotateCcw };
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
  const pathAction = useRef(null);
  const [pathActionVisible, setPathActionVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchScope, setSearchScope] = useState('All');

  const [activeChId, setActiveChId] = useState(null);
  const [trailChapter, setTrailChapter] = useState(null);
  const trailOpener = useRef(null);
  const dismissLesson = useCallback(() => setActiveChId(null), []);
  const lessonDepth = useLessonDepth(activeChId, dismissLesson, pathAction);
  const [storyState, setStoryState] = useState(null);
  const storyOverlay = useRef(null);
  useLegacyOverlay(Boolean(storyState), storyOverlay, () => setStoryState(null));
  const [storyQuiz, setStoryQuiz] = useState(false);
  const [verbatimCh, setVerbatimCh] = useState(null);
  const [universal, setUniversal] = useState(null);
  const [studyOptions, setStudyOptions] = useState(false);
  const quickEntry = useRef(typeof window !== 'undefined' && isQuickEntry(window.location.search));
  const [quickRoundOpen, setQuickRoundOpen] = useState(quickEntry.current);
  const [initialQuestionId, setInitialQuestionId] = useState(null);
  const [examOpen, setExamOpen] = useState(false);
  const [examMode, setExamMode] = useState('practice');
  const [examDom, setExamDom] = useState('All');

  const [reelFilter, setReelFilter] = useState('All');
  const [solvedGates, setSolvedGates] = useState({});
  const [chartFilter, setChartFilter] = useState('All');
  const [chartQ, setChartQ] = useState('');
  const [detailRef, setDetailRef] = useState(null);
  const detailFromSearch = useRef(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [comparePair, setComparePair] = useState(['R-410A', 'R-454B']);
  const [labTab, setLabTab] = useState('pt');
  const lastLabTool = useRef('pt');
  const [labFigure, setLabFigure] = useState(5);

  const sfx = useAudio(muted);
  useEffect(() => { document.title = 'Kelvin'; }, []);
  const anyModal = Boolean(activeChId || storyState || verbatimCh || examOpen || universal || studyOptions || quickRoundOpen || trailChapter || searchOpen || detailRef || compareOpen);
  // Browser top-layer sheets already make the page inert. Keep the fixed-body
  // workaround for legacy overlays only; it destabilizes iOS standalone insets
  // when a top-layer sheet closes.
  useGlobalScrollLock(Boolean(activeChId || storyState || verbatimCh || examOpen || (universal && universal !== 'badges')));
  const navigateTab = useTabScroll(tab, setTab, reelScrollRef, anyModal);
  // An incoming class link opens one sheet over Path, not a new navigation
  // state that reappears every time the learner hits Back or reloads.
  useIso(() => {
    if (!quickEntry.current) return;
    quickEntry.current = false;
    navigateTab('path', { top: true });
    window.history.replaceState(window.history.state, '', stripQuickEntry(window.location.href));
  });


  const [dockMinimized, expandDock] = useDockMinimized(tab, anyModal, reelScrollRef, reelFilter);

  useEffect(() => {
    const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]') && (!anyModal || searchOpen)) { e.preventDefault(); setSearchOpen((s) => !s); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [anyModal, searchOpen]);

  useEffect(() => {
    if (!storyState || storyState.paused || storyQuiz) return undefined;
    const id = setTimeout(() => setStoryState((s) => (s && s.idx + 1 < s.deck.items.length ? { ...s, idx: s.idx + 1 } : null)), 5200);
    return () => clearTimeout(id);
  }, [storyState, storyQuiz]);

  const { doneCount, dueList, reviewChapter, resumed, missionTarget } =
    useMemo(() => selectStudyProgress({ mastery, drafts, nowMs, reviewId }), [mastery, drafts, nowMs, reviewId]);
  const recommendation = recommendPath({ resumed, dueList, missionTarget, deferred, completed: doneCount === CORE_PATH.length });
  const nextReview = recommendation.type === 'recall' ? recommendation.chapter : dueList.find((c) => !deferred.includes(c.id));
  const focus = recommendation.type === 'recall' || recommendation.type === 'complete' ? recommendation.type : firstMissionFocus({ resumed, missionTarget });
  const primaryRecall = focus === 'recall' || Boolean(reviewChapter && !resumed);
  const hasPathAction = !(primaryRecall && reviewChapter);
  useEffect(() => {
    if (tab !== 'path' || !hasPathAction) { setPathActionVisible(true); return undefined; }
    const button = pathAction.current;
    if (!button || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setPathActionVisible(entry.isIntersecting),
      { rootMargin: '0px 0px -72px 0px', threshold: 0 });
    observer.observe(button);
    return () => observer.disconnect();
  }, [tab, hasPathAction]);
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
    setInitialQuestionId(null);
    sfx.tap(); setUniversal(null); setExamMode('practice'); setExamDom(section); setExamOpen(true);
  }
  function openUniversal(which) {
    sfx.tap(); setUniversal(which);
  }
  function openProctor() { setInitialQuestionId(null); sfx.tap(); setExamMode('proctor'); setExamOpen(true); }
  function openPathLesson(id, opener) {
    lessonDepth.liftFrom(opener);
    setActiveChId(id);
  }
  function openMission(event) {
    if (!resumed && doneCount === CORE_PATH.length) { openProctor(); return; }
    sfx.tap(); openPathLesson(missionTarget.id, event?.currentTarget ?? pathAction.current);
  }
  function skipRecall(event) {
    if (nextReview) setDeferred((prior) => [...prior, nextReview.id]);
    openMission(event);
  }
  function changeReelFilter(filter) {
    if (filter === reelFilter) return;
    sfx.tap();
    setReelFilter(filter);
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
    onPress: event => {
      if (action.command === 'lesson' || action.command === 'proctor') openMission(event);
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
    navigateTab('path', { top: true });
    setActiveChId(null);
  };
  const exitWarmup = (start) => {
    setShowWarmup(false);
    navigateTab('path', { top: true });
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
      <aside data-kelvin-background className="hidden md:flex flex-col w-56 shrink-0 sticky top-0 h-[100dvh] p-4">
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
            <nav aria-label="Kelvin sidebar" className="kelvin-glass-switch kelvin-glass-switch-vertical grid gap-1"
              style={{ '--kelvin-switch-index': Math.max(0, NAV_ITEMS.findIndex(({ id }) => id === tab)) }}>
              <GlassSelection />
              {NAV_ITEMS.map(({ id, label, Icon }) => (
                <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => { sfx.tap(); navigateTab(id); }}
                  className="kelvin-glass-button kelvin-type-label w-full h-11 rounded-full px-3.5 flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2">
                  <Icon className="w-4 h-4 shrink-0" /><span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
          <div className="space-y-2">
            <LensSwitch T={T} lens={lens} setLens={setLens} surface="desktop" />
            {!online && <span role="status" className={`kelvin-type-caption block ${T.sub}`}>Offline</span>}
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
      <div data-kelvin-background className="flex-1 min-w-0 max-w-full overflow-x-clip relative flex flex-col">
        {/* Mobile Top Bar (`<768px`, Bounded `grid-cols-[44px_1fr_44px]`) */}
        <header className={`kelvin-mobile-header grid md:hidden sticky top-0 kelvin-layer-chrome ${T.topMask}`}>
            <div className="relative size-11">
              <button type="button" onClick={cycleTheme} aria-label="Appearance" className={`kelvin-motion-touch w-11 h-11 rounded-full flex items-center justify-center ${T.orb}`}>
                <ThemeIcon className="w-4 h-4" />
              </button>
              {!online && <span role="status" title="Offline; your study material is still available"
                className={`pointer-events-none absolute -bottom-0.5 -right-0.5 size-5 grid place-items-center rounded-full ${T.C.amber.soft}`}>
                <WifiOff size={12} aria-hidden="true" /><span className="sr-only">Offline</span>
              </span>}
            </div>
            <LensSwitch T={T} lens={lens} setLens={setLens} sfx={sfx} />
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
              done={doneCount} total={CORE_PATH.length} actionRef={pathAction}
              result={result} onOpen={openMission} onRecall={startRecall} onSkipRecall={skipRecall}
              recallChapter={nextReview} draft={drafts[missionTarget.id]}
              onRetry={e => { sfx.tap(); openPathLesson(result?.id ?? FIRST_MISSION.id, e.currentTarget); }} />}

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

            <button type="button" onClick={() => { sfx.tap(); setStudyOptions(true); }}
              className={`kelvin-choice-press flex w-full min-w-0 items-center gap-3 rounded-[24px] px-4 py-3 text-left ${T.canvasCard}`}>
              <BookOpen size={18} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block kelvin-type-label">Study options</span>
                <span className={`block kelvin-type-caption ${T.sub}`}>Practice, Types I–III, and exam prep</span>
              </span>
              <ChevronRight size={17} className="shrink-0" aria-hidden="true" />
            </button>

            <section className="kelvin-rail justify-between [--kelvin-rail-gap:.5rem]" aria-label="Story decks">
              {allStories.map((deck) => {
                const StoryGlyph = STORY_ICONS[deck.id] ?? BookOpen;
                return (
                  <button key={deck.id} type="button" aria-label={`${deck.label}, ${deck.items.length} cards`}
                    onClick={() => { sfx.tap(); setStoryQuiz(false); setStoryState({ deck, idx: 0, paused: false }); }}
                    className="kelvin-motion-touch shrink-0 flex flex-col items-center gap-1.5">
                    <span aria-hidden="true" className={`size-14 rounded-full p-[3px] bg-gradient-to-tr ${deck.ring}`}>
                      <span className={`size-full rounded-full grid place-items-center ${T.card}`}><StoryGlyph size={20} /></span>
                    </span>
                    <span className="kelvin-type-caption">{deck.label}</span>
                  </button>
                );
              })}
            </section>

            <PathTrail T={T} units={STUDY_UNITS} human={human} labels={HUMAN_CHAPTERS} unitLabels={HUMAN_UNITS}
              mastery={mastery} nowMs={nowMs} missionId={missionTarget.id}
              onChapter={(chapter, opener) => { sfx.tap(); trailOpener.current = opener; setTrailChapter(chapter); }} />
          </PageFrame>
        )}

        {/* TAB 2: REEL */}
        {tab === 'reel' && (
          <PageFrame tab="reel">
            <ReelFeed feed={reelFeed} scrollRef={reelScrollRef} filter={reelFilter} onFilter={changeReelFilter}
              T={T} lens={lens} sfx={sfx} savedBeats={savedBeats} solvedGates={solvedGates}
              onSolve={(id, choice) => setSolvedGates(solved => ({ ...solved, [id]: choice }))}
              onSave={id => { sfx.tap(); setSavedBeats(saved => saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]); }}
              onManual={id => setVerbatimCh(CHAPTERS.find(chapter => chapter.id === id))} />
          </PageFrame>
        )}

        {/* TAB 3: CHART */}
        {tab === 'chart' && (
          <PageFrame tab="chart">
            <RefrigerantChart T={T} lens={lens} rows={filteredChart} query={chartQ} setQuery={setChartQ}
              filter={chartFilter} setFilter={(value) => { sfx.tap(); setChartFilter(value); }}
              onCompare={openCompare} onDetail={(row) => { sfx.tap(); setDetailRef(row); }}
              onOpenPressureChart={() => { sfx.tap(); setLabFigure(6); setLabTab('figures'); navigateTab('lab', { top: true }); }} />
            <BoilingPointReference rows={BOILING_POINT_REFERENCE} T={T} />
          </PageFrame>
        )}

        {tab === 'lab' && <LabPage T={T} tool={labTab} onTool={changeLabTool}
          figure={labFigure} onFigure={setLabFigure} lens={lens} sfx={sfx}
          pair={comparePair} onPair={setComparePair} />}

        <span className="kelvin-home-edge-wash" aria-hidden="true" />
        <MobileDock T={T} items={NAV_ITEMS} tab={tab} minimized={dockMinimized} expand={expandDock}
          setTab={(id) => { if (tab !== id) { sfx.tap(); navigateTab(id); } }}
          action={tab === 'path' && pathActionVisible ? null : dockShortcut}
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
          else if (hit.kind === 'ref') { detailFromSearch.current = true; navigateTab('chart', { top: true }); setDetailRef(hit.ref); }
          else { setInitialQuestionId(hit.id); setExamMode('practice'); setExamDom(hit.dom); setExamOpen(true); }
        }} />

      {compareOpen && <CompareGasSheet pair={comparePair} setPair={setComparePair} T={T} sfx={sfx} lens={lens}
        onClose={() => setCompareOpen(false)} />}

      {detailRef && <GasSummary key={detailRef.ref} gas={detailRef} T={T} lens={lens} sfx={sfx}
        onClose={() => {
          setDetailRef(null);
          if (!detailFromSearch.current) return;
          detailFromSearch.current = false;
          const ref = detailRef.ref;
          requestAnimationFrame(() => {
            const row = document.getElementById(`chart-gas-${ref}`);
            if (row) row.focus();
            else document.getElementById('chart-directory-title')?.focus({ preventScroll: true });
          });
        }} />}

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
        <div ref={storyOverlay} data-kelvin-overlay tabIndex={-1} role="dialog" aria-modal="true" aria-label={storyState.deck.label} style={T.dark && !T.contrast ? undefined : SCRIM_BLUR}
          className={`kelvin-story fixed inset-0 kelvin-layer-overlay text-white flex flex-col gap-3 ${T.dark && !T.contrast ? 'kelvin-frost-overlay' : 'bg-black/78'}`}>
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
          onSave={saveDraft} onFinish={completeLesson} onClose={lessonDepth.close} depth={lessonDepth} onShowVerbatim={setVerbatimCh}
          onClassic={() => saveDraft(activeChId, { kind: 'classic', step: 0 })} />
      ) : (
        <LessonModal key={activeChId} ch={CHAPTERS.find((c) => c.id === activeChId)} T={T} sfx={sfx} lens={lens} setLens={setLens} draft={drafts[activeChId]} missionAttempt={mastery[activeChId]?.transferRuns ?? 0} onSave={saveDraft}
          onFinish={completeLesson} onMiss={(qid) => setMissedIds((m) => (m.includes(qid) ? m : [...m, qid]))}
          onClose={lessonDepth.close} depth={lessonDepth} onShowVerbatim={setVerbatimCh} />
      ))}

      {trailChapter && <ChoiceSheet T={T} side="center" label={human ? HUMAN_CHAPTERS[trailChapter.num - 1] : trailChapter.label}
        icon={Compass} onClose={() => setTrailChapter(null)}>
        <div className={`space-y-3 rounded-[20px] p-4 ${T.sheetCard}`}>
          <p className={`kelvin-type-caption ${T.sub}`}>Chapter {trailChapter.num} · {trailChapter.page}</p>
          <ReelIllustration chapter={trailChapter.num} />
          <p className="kelvin-type-body">{human
            ? (REEL_CUES[trailChapter.num === 2 ? 'c2_2' : trailChapter.beats[0].id]?.[0] ?? trailChapter.beats[0].sHook)
            : beatCopy(trailChapter.beats[0], lens)[1]}</p>
        </div>
        <button type="button" onClick={() => { sfx.tap(); openPathLesson(trailChapter.id, trailOpener.current); setTrailChapter(null); }}
          className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-4 ${T.primary}`}>
          {drafts[trailChapter.id] ? 'Continue lesson' : mastery[trailChapter.id]?.ts ? 'Review lesson' : 'Open lesson'}
        </button>
      </ChoiceSheet>}
      {studyOptions && <StudyOptionsSheet T={T} sfx={sfx} onClose={() => setStudyOptions(false)}
        onSelect={id => {
          setStudyOptions(false);
          switch (id) {
            case 'round': sfx.tap(); setQuickRoundOpen(true); break;
            case 'drills': openTypePractice('All'); break;
            case 'proctor': openProctor(); break;
            case 'typeLessons': openUniversal('study'); break;
            case 'typeDrills': openTypePractice('Type I'); break;
            case 'universal': openUniversal('exam'); break;
            case 'badges': openUniversal('badges'); break;
            case 'about': sfx.tap(); setActiveChId('ch1'); break;
            case 'warmup': sfx.tap(); setShowWarmup(true); break;
          }
        }} />}
      {quickRoundOpen && <QuickRound T={T} sfx={sfx} missedIds={missedIds} onClose={() => setQuickRoundOpen(false)}
        onResult={(id, correct) => setMissedIds(ids => correct ? ids.filter(old => old !== id) : ids.includes(id) ? ids : [...ids, id])} />}
      {universal === 'study'  && <UniversalStudy T={T} sfx={sfx} lens={lens}
        onClose={() => setUniversal(null)} onPractice={openTypePractice} onExam={() => openUniversal('exam')} />}
      {universal === 'badges' && <UniversalBadgesSheet T={T} onClose={() => setUniversal(null)} />}
      {universal === 'exam' && <UniversalExam open T={T} sfx={sfx} typeBanks={ALL_TYPE_PRACTICE}
        onClose={() => setUniversal(null)} />}

      {/* 8. Drills & 25-Q Closed-Book Proctor Sheet */}
      <ExamSheet open={examOpen} initialMode={examMode} initialDomain={examDom} initialQuestionId={initialQuestionId}
        onClose={() => { setExamOpen(false); setInitialQuestionId(null); }} T={T} sfx={sfx}
        missedIds={missedIds} setMissedIds={setMissedIds} bestProctor={bestProctor} setBestProctor={setBestProctor}
        onJumpCh={(id) => setActiveChId(id)} onNextType={() => openUniversal('study')} />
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
    delete root.dataset.kelvinLoading;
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
