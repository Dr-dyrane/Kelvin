import { formatStudyReference, themeLabel } from './studyCopy.js';
import { Component, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Sparkles, Zap, Search, Check, ChevronRight,
  Bookmark, RotateCcw, Compass, Film, Table2, Sliders,
  ShieldAlert, Sun, Moon, Contrast, Monitor, ArrowLeftRight, WifiOff, BookOpen
} from 'lucide-react';
import { getTheme } from './kelvinTheme.js';
import { useIso, useStore, useOnlineStatus, useSystemDark, useGlobalScrollLock, useAudio } from './appHooks.js';
import ExamSheet from './ExamSheet.jsx';
import UniversalStudy from './UniversalStudy.jsx';
import UniversalExam from './UniversalExam.jsx';
import { UniversalBadgesSheet } from './UniversalRewards.jsx';
import { ALL_TYPE_PRACTICE } from './allTypePractice.js';
import { STUDY_TRAILS, TYPE_TRAILS, typeTrailStatus, universalTrailStatus } from './typeTrails.js';
import { readTypeTrailDraft } from './typeLessonDraft.js';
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
import { GlassSelection, PageFrame, LensSwitch, SegmentedSwitch, beatCopy, StudyTool, StudyTools } from './learningUI.jsx';
import RefrigerantChart from './RefrigerantChart.jsx';
import { ChapterFigure } from './LearningVisual.jsx';
import FirstVisit from './FirstVisit.jsx';
import PathMissionCard from './PathMissionCard.jsx';
import ReelFeed from './ReelFeed.jsx';
import StudyIllustration from './StudyIllustration.jsx';
import { illustrationFor } from './illustrationCatalog.js';
import StudyOptionsSheet from './StudyOptionsSheet.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import QuickRound from './QuickRound.jsx';
import PathTrail from './PathTrail.jsx';
import UniversalPath from './UniversalPath.jsx';
import UnitFieldGuide from './UnitFieldGuide.jsx';
import StoryPlayer from './StoryPlayer.jsx';
import { StoryCatalog } from './StoryShelf.jsx';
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
const DOCK_ICONS = { arrow: ChevronRight, film: Film, bookmark: Bookmark, compare: ArrowLeftRight, tools: Sliders, book: BookOpen };

function KelvinApp({ themeMode, setThemeMode, T }) {
  const online = useOnlineStatus();
  const [showWarmup, setShowWarmup] = useState(false);
  const [tab, setTab] = useStore('kelvin_tab_v41', 'path');
  const [trailView, setTrailView] = useStore('kelvin_trail_v41', 'core');
  const [typeCompleted, setTypeCompleted] = useStore('kelvin_type_lessons_v41', {});
  const typeTrail = Object.hasOwn(TYPE_TRAILS, trailView) ? TYPE_TRAILS[trailView] : null;
  const universalTrail = trailView === 'universal';
  const [lens, setLens] = useStore('kelvin_lens_v41', 'simple');
  const human = lens === 'simple';
  const [mastery, setMastery] = useStore('kelvin_mastery_v41', {});
  const [drafts, setDrafts] = useStore('kelvin_lesson_drafts_v41', {});
  const [result, setResult] = useState(null);
  const [reviewId, setReviewId] = useState(null);
  const reviewOpener = useRef(null);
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
  const focusTrailAction = useRef(false);
  const [pathActionVisible, setPathActionVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchLaunch = useRef(null);
  const assessmentLaunch = useRef(null);
  const studyOptionsLaunch = useRef(null);
  const [searchQ, setSearchQ] = useState('');
  const [searchScope, setSearchScope] = useState('All');

  const [activeChId, setActiveChId] = useState(null);
  const [trailChapter, setTrailChapter] = useState(null);
  const trailOpener = useRef(null);
  const guideOpener = useRef(null);
  const [guideId, setGuideId] = useState(null);
  const dismissLesson = useCallback(() => setActiveChId(null), []);
  const lessonDepth = useLessonDepth(activeChId, dismissLesson, pathAction);
  const [storyState, setStoryState] = useState(null);
  const [storyCatalog, setStoryCatalog] = useState(null);
  const storiesOpener = useRef(null);
  const [verbatimCh, setVerbatimCh] = useState(null);
  const manualOpener = useRef(null);
  const [universal, setUniversal] = useState(null);
  const [typeStudyEntry, setTypeStudyEntry] = useState(null);
  const [typeStudyLesson, setTypeStudyLesson] = useState(null);
  const typeTrailLaunch = useRef(null);
  const typeDraft = typeTrail ? readTypeTrailDraft(typeTrail.section) : null;
  const trailProgress = typeTrailStatus(typeTrail, typeCompleted, typeDraft);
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
  const anyModal = Boolean(activeChId || storyState || storyCatalog || verbatimCh || examOpen || universal || studyOptions || quickRoundOpen || trailChapter || guideId || reviewId || searchOpen || detailRef || compareOpen);
  // Browser top-layer sheets already make the page inert. Keep the fixed-body
  // workaround for legacy overlays only; it destabilizes iOS standalone insets
  // when a top-layer sheet closes.
  useGlobalScrollLock(Boolean(activeChId || universal === 'study'));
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
    const onKey = (e) => {
      if (!e.defaultPrevented && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'
        && !anyModal && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        searchLaunch.current = document.activeElement;
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [anyModal]);


  const { doneCount, dueList, reviewChapter, resumed, missionTarget } =
    useMemo(() => selectStudyProgress({ mastery, drafts, nowMs, reviewId }), [mastery, drafts, nowMs, reviewId]);
  const journey = universalTrail ? universalTrailStatus({ total: CORE_PATH.length, finished: doneCount,
    next: missionTarget.id, resuming: Boolean(resumed) }, typeCompleted, readTypeTrailDraft) : null;
  const journeyLabel = !journey?.next ? 'Practice Universal exam'
    : `${journey.next.resuming || journey.next.finished ? 'Continue' : 'Start'} ${journey.next.name}`;
  const recommendation = recommendPath({ resumed, dueList, missionTarget, deferred, completed: doneCount === CORE_PATH.length });
  const nextReview = recommendation.type === 'recall' ? recommendation.chapter : dueList.find((c) => !deferred.includes(c.id));
  const focus = recommendation.type === 'recall' || recommendation.type === 'complete' ? recommendation.type : firstMissionFocus({ resumed, missionTarget });
  const primaryRecall = focus === 'recall';
  useIso(() => {
    if (!focusTrailAction.current) return;
    focusTrailAction.current = false;
    pathAction.current?.focus();
  }, [trailView]);
  useEffect(() => {
    if (tab !== 'path') { setPathActionVisible(true); return undefined; }
    const button = pathAction.current;
    if (!button || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setPathActionVisible(entry.isIntersecting),
      { rootMargin: '0px 0px -72px 0px', threshold: 0 });
    observer.observe(button);
    return () => observer.disconnect();
  }, [tab, trailView]);
  const missionLabel = missionTarget.id === FIRST_MISSION.id ? FIRST_MISSION.title
    : (usesCourseMission(missionTarget.id, drafts[missionTarget.id]) ? getCourseMission(missionTarget.id).title : null)
      ?? (human ? HUMAN_CHAPTERS[missionTarget.num - 1] : missionTarget.label);
  function openGuide(id, opener) {
    sfx.tap();
    guideOpener.current = opener;
    setGuideId(id);
  }
  function openManual(chapter, opener = document.activeElement) {
    manualOpener.current = opener;
    setVerbatimCh(chapter);
  }
  function openRecall(chapter, opener) {
    if (!chapter) return;
    sfx.tap();
    reviewOpener.current = opener;
    setReviewId(chapter.id);
    setReviewPick(null);
  }
  function startRecall(event) {
    openRecall(nextReview, event?.currentTarget ?? pathAction.current);
  }
  function openRecallFromDrills() {
    if (!dueList.length) return;
    setExamOpen(false);
    setInitialQuestionId(null);
    openRecall(dueList[0], assessmentLaunch.current);
  }
  function closeRecall() {
    if (reviewPick === null && reviewId && !deferred.includes(reviewId)) setDeferred(prior => [...prior, reviewId]);
    setReviewId(null);
    setReviewPick(null);
  }
  function openSearch(event) {
    searchLaunch.current = event?.currentTarget ?? document.activeElement;
    sfx.tap();
    setSearchOpen(true);
  }
  function openDrills(event) {
    assessmentLaunch.current = event.currentTarget;
    sfx.tap();
    setInitialQuestionId(null);
    setExamMode('practice');
    setExamDom('All');
    setExamOpen(true);
  }
  function openTypePractice(section, questionId = null) {
    assessmentLaunch.current = (universal === 'study' ? typeTrailLaunch.current : null) ?? studyOptionsLaunch.current;
    setInitialQuestionId(questionId);
    setTypeStudyEntry(questionId ? section : null);
    setTypeStudyLesson(null);
    sfx.tap(); setUniversal(null); setExamMode('practice'); setExamDom(section); setExamOpen(true);
  }
  function openUniversal(which, opener) {
    if (which === 'exam') assessmentLaunch.current = opener ?? studyOptionsLaunch.current ?? assessmentLaunch.current;
    setTypeStudyEntry(null);
    setTypeStudyLesson(null);
    typeTrailLaunch.current = null;
    sfx.tap(); setUniversal(which);
  }
  function openTypeTrail(lessonId, opener, section = typeTrail?.section) {
    if (!section) return;
    typeTrailLaunch.current = opener;
    setTypeStudyEntry(section);
    setTypeStudyLesson(lessonId ?? null);
    sfx.tap();
    setUniversal('study');
  }
  function openProctor(opener = studyOptionsLaunch.current) {
    assessmentLaunch.current = opener;
    setInitialQuestionId(null); sfx.tap(); setExamMode('proctor'); setExamOpen(true);
  }
  function openPathLesson(id, opener) {
    lessonDepth.liftFrom(opener);
    setActiveChId(id);
  }
  function openMission(event) {
    if (!resumed && doneCount === CORE_PATH.length) { openProctor(event?.currentTarget ?? pathAction.current); return; }
    sfx.tap(); openPathLesson(missionTarget.id, event?.currentTarget ?? pathAction.current);
  }
  function openUniversalMission(event) {
    const opener = event?.currentTarget ?? pathAction.current;
    if (!journey.next) openUniversal('exam', opener);
    else if (journey.next.id === 'core') {
      sfx.tap();
      openPathLesson(journey.next.next, opener);
    } else openTypeTrail(journey.next.next, opener, journey.next.name);
  }
  function selectTrail(value) {
    sfx.tap();
    setTrailView(value);
  }
  function openTrailDirectoryItem(value) {
    focusTrailAction.current = true;
    selectTrail(value);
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
  const dockShortcut = tab === 'path' && universalTrail
    ? { label: journeyLabel, Icon: ChevronRight, onPress: openUniversalMission }
    : tab === 'path' && typeTrail
    ? { label: trailProgress.next ? `Continue ${typeTrail.section}` : `Review ${typeTrail.section}`, Icon: ChevronRight, onPress: event => openTypeTrail(trailProgress.next, event.currentTarget) }
    : action ? {
    ...action,
    Icon: DOCK_ICONS[action.icon],
    onPress: event => {
      if (action.command === 'lesson' || action.command === 'proctor') openMission(event);
      else if (action.command === 'recall') startRecall(event);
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
  const openStory = (deck, opener) => {
    sfx.tap();
    setStoryCatalog(null);
    setStoryState({ deck, opener });
  };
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
                <div className="min-w-0"><div className="kelvin-weight-medium text-sm truncate">Kelvin</div><div className={`kelvin-weight-medium text-[10px] ${T.muted}`}>EPA 608 study guide</div></div>
              </div>
              <button type="button" onClick={cycleTheme} className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${T.chip}`} title={`Appearance: ${themeLabel(themeMode)}`} aria-label={`Appearance: ${themeLabel(themeMode)}`}><ThemeIcon size={16} aria-hidden="true" /></button>
            </div>
            <button type="button" onClick={openSearch}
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
            <button type="button" onClick={openDrills} aria-haspopup="dialog"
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
            <div className="relative kelvin-header-target">
              <button type="button" onClick={cycleTheme} aria-label="Appearance" title={themeLabel(themeMode)} className={`kelvin-motion-touch kelvin-header-target rounded-full flex items-center justify-center ${T.orb}`}>
                <ThemeIcon size={16} aria-hidden="true" />
              </button>
              {!online && <span role="status" title="Offline; your study material is still available"
                className={`pointer-events-none absolute -bottom-0.5 -right-0.5 size-5 grid place-items-center rounded-full ${T.C.amber.soft}`}>
                <WifiOff size={12} aria-hidden="true" /><span className="sr-only">Offline</span>
              </span>}
            </div>
            <LensSwitch T={T} lens={lens} setLens={setLens} sfx={sfx} />
            <button type="button" onClick={openDrills} aria-haspopup="dialog" aria-label="Drills & Proctor"
              aria-describedby={dueBadge > 0 ? 'kelvin-review-count' : undefined}
              className={`kelvin-motion-touch relative kelvin-header-target rounded-full flex items-center justify-center ${T.orb}`}>
              <Zap size={16} aria-hidden="true" />
              {dueBadge > 0 && <>
                <span aria-hidden="true" className={`kelvin-weight-semibold absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] tabular-nums flex items-center justify-center ${T.C.amber.solid}`}>{dueBadge}</span>
                <span className="sr-only" id="kelvin-review-count">{dueBadge} to review</span>
              </>}
            </button>
        </header>

        {/* TAB 1: PATH */}
        {tab === 'path' && (
          <PageFrame tab="path">
            <SegmentedSwitch T={T} label="Study trail" surface="trail" options={STUDY_TRAILS}
              active={typeTrail || universalTrail ? trailView : 'core'} onChange={selectTrail} />
            {universalTrail ? <UniversalPath T={T} journey={journey} label={journeyLabel} actionRef={pathAction}
              onOpen={openUniversalMission} onSelect={openTrailDirectoryItem} /> : typeTrail ? <>
              <section aria-label={`${typeTrail.section} study`} className={`space-y-3 rounded-[26px] p-4 ${T.canvasCard}`}>
                <div className="flex min-w-0 items-baseline flex-wrap justify-between gap-1">
                  <h1 className="kelvin-type-title">{typeTrail.label}</h1>
                  <span className={`kelvin-type-caption tabular-nums ${T.sub}`}>{trailProgress.finished}/{typeTrail.lessons.length} finished</span>
                </div>
                <button type="button" ref={pathAction} onClick={event => openTypeTrail(trailProgress.next, event.currentTarget)}
                  className={`kelvin-choice-press min-h-11 w-full rounded-full px-3 kelvin-type-label ${T.primary}`}>
                  {trailProgress.resuming ? 'Continue lesson' : trailProgress.next ? 'Next lesson' : `Review ${typeTrail.section}`}
                </button>
              </section>
              <PathTrail key={trailView} T={T} units={typeTrail.units} human={false} typeName={typeTrail.section} mastery={trailProgress.mastery}
                nowMs={nowMs} missionId={trailProgress.next} onChapter={(chapter, opener) => openTypeTrail(chapter.id, opener)} />
            </> : <>
            <PathMissionCard T={T} focus={focus} label={missionLabel}
              chapter={missionTarget} resumed={resumed} step={drafts[missionTarget.id]?.step ?? 0}
              done={doneCount} total={CORE_PATH.length} actionRef={pathAction}
              result={result} onOpen={openMission} onRecall={startRecall} onSkipRecall={skipRecall}
              recallChapter={nextReview} draft={drafts[missionTarget.id]}
              onRetry={e => { sfx.tap(); openPathLesson(result?.id ?? FIRST_MISSION.id, e.currentTarget); }} />

            {result && result.id !== FIRST_MISSION.id && !result.courseMission && <section aria-label="Lesson result" className={`rounded-[24px] p-4 space-y-2 ${result.needsPractice ? T.C.amber.soft : T.C.emerald.soft}`}>
              <p role="status" className="kelvin-type-callout ">{result.needsPractice ? 'Finished · Practice again' : 'Lesson finished'}</p>
              <p className="kelvin-type-caption ">{result.needsPractice ? 'Review this one when you’re ready. You can keep going now.' : 'Try a short memory check on a later visit to see what stuck.'}</p>
              {result.needsPractice && <button type="button" onClick={() => { sfx.tap(); setActiveChId(result.id); }} className={`kelvin-weight-semibold min-h-11 rounded-full px-4 text-xs ${T.well}`}>Practice again</button>}
            </section>}

            {nextReview && !primaryRecall && <button type="button" onClick={startRecall} aria-haspopup="dialog"
              className={`kelvin-choice-press flex min-h-11 w-full items-center justify-between rounded-2xl px-3 py-2 text-left kelvin-type-callout ${T.canvasCard}`}>
              Quick Memory Refresh <ChevronRight size={15} aria-hidden="true" />
            </button>}

            <StudyTools label="Study shortcuts">
              <StudyTool identity="diagrams" aria-haspopup="dialog" aria-label="Browse study diagrams"
                onClick={event => openGuide('index', event.currentTarget)}>Diagrams</StudyTool>
              <StudyTool identity="exam" aria-haspopup="dialog" aria-label="Study options"
                onClick={event => { studyOptionsLaunch.current = event.currentTarget; sfx.tap(); setStudyOptions(true); }}>Study</StudyTool>
              <StudyTool identity="chapter" aria-haspopup="dialog" aria-label="All stories"
                onClick={event => { storiesOpener.current = event.currentTarget; sfx.tap(); setStoryCatalog(event.currentTarget); }}>Stories</StudyTool>
            </StudyTools>

            <PathTrail key="core" T={T} units={STUDY_UNITS} human={human} labels={HUMAN_CHAPTERS} unitLabels={HUMAN_UNITS}
              mastery={mastery} nowMs={nowMs} missionId={missionTarget.id}
              onGuide={openGuide}
              onChapter={(chapter, opener) => { sfx.tap(); trailOpener.current = opener; setTrailChapter(chapter); }} />
            </>}
          </PageFrame>
        )}

        {/* TAB 2: REEL */}
        {tab === 'reel' && (
          <PageFrame tab="reel">
            <ReelFeed feed={reelFeed} scrollRef={reelScrollRef} filter={reelFilter} onFilter={changeReelFilter}
              T={T} lens={lens} sfx={sfx} savedBeats={savedBeats} solvedGates={solvedGates}
              onSolve={(id, choice) => setSolvedGates(solved => ({ ...solved, [id]: choice }))}
              onSave={id => { sfx.tap(); setSavedBeats(saved => saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]); }}
              onManual={(id, opener) => openManual(CHAPTERS.find(chapter => chapter.id === id), opener)} />
          </PageFrame>
        )}

        {/* TAB 3: CHART */}
        {tab === 'chart' && (
          <PageFrame tab="chart">
            <RefrigerantChart T={T} lens={lens} rows={filteredChart} query={chartQ} setQuery={setChartQ}
              filter={chartFilter} setFilter={(value) => { sfx.tap(); setChartFilter(value); }}
              onCompare={openCompare} onDetail={(row) => { sfx.tap(); setDetailRef(row); }}
              onOpenPressureChart={event => openGuide('pt', event.currentTarget)}
              boilingReference={<BoilingPointReference rows={BOILING_POINT_REFERENCE} T={T} shortcut />} />
          </PageFrame>
        )}

        {tab === 'lab' && <LabPage T={T} tool={labTab} onTool={changeLabTool}
          figure={labFigure} onFigure={setLabFigure} lens={lens} sfx={sfx}
          pair={comparePair} onPair={setComparePair} />}

        <span className="kelvin-home-edge-wash" aria-hidden="true" />
        <MobileDock T={T} items={NAV_ITEMS} tab={tab} minimized={dockMinimized} expand={expandDock}
          setTab={(id) => { if (tab !== id) { sfx.tap(); navigateTab(id); } }}
          action={tab === 'path' && pathActionVisible ? null : dockShortcut}
          onSearch={openSearch} />
      </div>

      {/* ==================================================================== */}
      {/* HEAVY BLURRED OVERLAYS & OPAQUE LEGIBLE SHEETS                        */}
      {/* ==================================================================== */}

      <SearchSheet returnFocusRef={searchLaunch} open={searchOpen} onClose={() => setSearchOpen(false)}
        T={T} sfx={sfx} query={searchQ} setQuery={setSearchQ} scope={searchScope} setScope={setSearchScope} hits={searchHits} human={human}
        onChoose={(hit) => {
          sfx.tap();
          setSearchOpen(false);
          if (hit.kind === 'ch') setActiveChId(hit.id);
          else if (hit.kind === 'ref') { detailFromSearch.current = true; navigateTab('chart', { top: true }); setDetailRef(hit.ref); }
          else { assessmentLaunch.current = searchLaunch.current; setInitialQuestionId(hit.id); setExamMode('practice'); setExamDom(hit.dom); setExamOpen(true); }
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

      {verbatimCh && <ChoiceSheet T={T} side="right" roomy containPageScroll
        label="Manual notes" onClose={() => setVerbatimCh(null)} returnFocusRef={manualOpener}>
        <div className={`rounded-2xl p-4 space-y-2 ${T.sheetCard}`}>
          <p className={`kelvin-type-caption ${T.muted}`}>Chapter {verbatimCh.num} · {formatStudyReference(verbatimCh.page)}</p>
          <h3 className="kelvin-type-headline">{verbatimCh.label}</h3>
          {verbatimCh.aimNote && <div className={`kelvin-type-caption rounded-xl p-2.5 ${T.C.amber.solid}`}>{verbatimCh.aimNote}</div>}
          <p className="kelvin-type-callout">{formatStudyReference(verbatimCh.source)}</p>
        </div>
        <StudyNotes notes={STUDY_NOTES[verbatimCh.num]} T={T} surface="sheet" />
        <ChapterFigure key={verbatimCh.num} chapter={verbatimCh.num} T={T} lens={lens} sfx={sfx} surface="sheet" />
        <p className={`kelvin-type-callout rounded-2xl p-3.5 ${T.C.blue.soft}`}>{verbatimCh.bayCue}</p>
      </ChoiceSheet>}

      {storyCatalog && <StoryCatalog T={T} decks={allStories} returnFocusRef={storiesOpener} onClose={() => setStoryCatalog(null)}
        onChoose={deck => openStory(deck, storyCatalog)} />}

      {storyState && <StoryPlayer deck={storyState.deck} chapters={CHAPTERS} opener={storyState.opener}
        tap={sfx.tap} contrast={T.contrast}
        onClose={() => setStoryState(null)}
        onChapter={id => { openPathLesson(id, storyState.opener); setStoryState(null); }} />}

      {/* 7. Active 4-Step Lesson */}
      {activeChId && (usesCourseMission(activeChId, drafts[activeChId]) ? (
        <CourseMission key={activeChId} chapter={CHAPTERS.find((c) => c.id === activeChId)}
          T={T} sfx={sfx} lens={lens} setLens={setLens} draft={drafts[activeChId]} attempt={mastery[activeChId]?.transferRuns ?? 0}
          onSave={saveDraft} onFinish={completeLesson} onClose={lessonDepth.close} depth={lessonDepth} onShowVerbatim={openManual}
          onClassic={() => saveDraft(activeChId, { kind: 'classic', step: 0 })} />
      ) : (
        <LessonModal key={activeChId} ch={CHAPTERS.find((c) => c.id === activeChId)} T={T} sfx={sfx} lens={lens} setLens={setLens} draft={drafts[activeChId]} missionAttempt={mastery[activeChId]?.transferRuns ?? 0} onSave={saveDraft}
          onFinish={completeLesson} onMiss={(qid) => setMissedIds((m) => (m.includes(qid) ? m : [...m, qid]))}
          onClose={lessonDepth.close} depth={lessonDepth} onShowVerbatim={openManual} />
      ))}

      {reviewChapter && reviewWords && <ChoiceSheet T={T} side="right" containPageScroll
        label={reviewChapter.id === FIRST_MISSION.id || missionRecall ? 'One fresh example' : 'Quick Memory Refresh'}
        returnFocusRef={reviewOpener} onClose={closeRecall}
        footer={<button type="button" onClick={closeRecall} className={`kelvin-type-label min-h-11 rounded-full w-full px-4 ${T.chip}`}>{reviewPick === null ? 'Not now' : 'Done'}</button>}>
        <p className="kelvin-type-callout">{reviewWords.stem}</p>
        {reviewWords.options.map((option, index) => <button key={option.item} type="button" disabled={reviewPick !== null}
          onClick={() => answerReview(index)} className={`kelvin-type-callout min-h-11 w-full rounded-2xl p-3 text-left ${reviewPick === null ? T.well : option.ok ? T.C.emerald.solid : reviewPick === index ? T.C.amber.solid : T.well}`}>{option.item}</button>)}
        {reviewPick !== null && <p role="status" className={`kelvin-type-caption p-2 ${T.sub}`}>{reviewWords.options[reviewPick].ok ? (reviewChapter.id === FIRST_MISSION.id || missionRecall ? 'Remembered. ' : 'Remembered later. ') : 'Worth another look. '}{reviewWords.why}</p>}
      </ChoiceSheet>}
      {guideId && <UnitFieldGuide key={guideId} guideId={guideId} T={T} lens={lens} sfx={sfx} onChoose={id => { sfx.tap(); setGuideId(id); }}
        returnFocusRef={guideOpener} onClose={() => setGuideId(null)} />}
      {trailChapter && <ChoiceSheet T={T} side="center" containPageScroll returnFocusRef={trailOpener} label={human ? HUMAN_CHAPTERS[trailChapter.num - 1] : trailChapter.label}
        icon={Compass} onClose={() => setTrailChapter(null)}>
        <div className={`space-y-3 rounded-[20px] p-4 ${T.sheetCard}`}>
          <p className={`kelvin-type-caption ${T.sub}`}>Chapter {trailChapter.num} · {formatStudyReference(trailChapter.page)}</p>
          <StudyIllustration chapter={trailChapter.num} />
          <p className="kelvin-type-body">{human
            ? (illustrationFor({ chapter: trailChapter.num })?.[0] ?? trailChapter.beats[0].sHook)
            : beatCopy(trailChapter.beats[0], lens)[1]}</p>
        </div>
        <button type="button" onClick={() => { sfx.tap(); openPathLesson(trailChapter.id, trailOpener.current); setTrailChapter(null); }}
          className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-4 ${T.primary}`}>
          {drafts[trailChapter.id] ? 'Continue lesson' : mastery[trailChapter.id]?.ts ? 'Review lesson' : 'Open lesson'}
        </button>
      </ChoiceSheet>}
      {studyOptions && <StudyOptionsSheet T={T} sfx={sfx} returnFocusRef={studyOptionsLaunch} onClose={() => setStudyOptions(false)}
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
      {universal === 'study'  && <UniversalStudy T={T} sfx={sfx} lens={lens} initialSection={typeStudyEntry} initialLesson={typeStudyLesson}
        completed={typeCompleted} setCompleted={setTypeCompleted} returnFocusRef={typeTrailLaunch.current ? typeTrailLaunch : studyOptionsLaunch}
        onClose={() => { setUniversal(null); setTypeStudyEntry(null); setTypeStudyLesson(null); }} onPractice={openTypePractice} onExam={() => openUniversal('exam', typeTrailLaunch.current)} />}
      {universal === 'badges' && <UniversalBadgesSheet T={T} onClose={() => setUniversal(null)} />}
      {universal === 'exam' && <UniversalExam open returnFocusRef={assessmentLaunch} T={T} sfx={sfx} typeBanks={ALL_TYPE_PRACTICE}
        onClose={() => setUniversal(null)} />}

      {/* 8. Drills & 25-Q Closed-Book Proctor Sheet */}
      <ExamSheet open={examOpen} returnFocusRef={assessmentLaunch} initialMode={examMode} initialDomain={examDom} initialQuestionId={initialQuestionId}
        dueLessonCount={dueList.length} onRecallDue={openRecallFromDrills}
        onClose={() => {
          setExamOpen(false);
          if (typeStudyEntry && typeStudyEntry === examDom && initialQuestionId) setUniversal('study');
          setInitialQuestionId(null);
        }} T={T} sfx={sfx}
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
