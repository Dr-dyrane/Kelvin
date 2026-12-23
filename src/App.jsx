import { UNIVERSAL_LESSONS } from './universalLessons.js';
import { WORKSHEET_REEL_IDS, worksheetReelEntry } from './worksheetReelIds.js';
import AnswerChoice, { answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import { typeReviewTarget } from './typeReviewTargets.js';
import { selectTargetedReview } from './targetedReview.js';
import { formatStudyReference } from './studyCopy.js';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Sparkles, Zap, Search, Check,
  Gauge, SlidersHorizontal, WifiOff
} from 'lucide-react';
import { getTheme } from './kelvinTheme.js';
import KelvinErrorBoundary from './KelvinErrorBoundary.jsx';
import { useIso, useStore, useOnlineStatus, useSystemDark, useGlobalScrollLock, useAudio, db } from './appHooks.js';
import PathNotice from './PathNotice.jsx';
import ExamSheet from './ExamSheet.jsx';
import UniversalStudy from './UniversalStudy.jsx';
import UniversalExam from './UniversalExam.jsx';
import { UniversalBadgesSheet } from './UniversalRewards.jsx';
import { ALL_TYPE_PRACTICE, TYPE_STUDY_PRACTICE } from './allTypePractice.js';
import { CORE_DRILLS } from './coreDrills.js';
import { selectExamReadiness } from './examReadiness.js';
import { UNIVERSAL_KEY } from './universalExam.js';
import { STUDY_TRAILS, TYPE_TRAILS, typeTrailStatus, nextStudyTrack } from './typeTrails.js';
import { listTypeLessonDrafts } from './typeLessonDraft.js';
import LessonModal from './LessonPlayer.jsx';
import { useLessonDepth } from './lessonDepth.jsx';
import { CompareGasSheet } from './SmartCompareCard.jsx';
import { CHAPTERS, CORE_PATH } from './syllabus.js';
import { shuffleDet } from './examBank.js';
import { selectStories, selectReelFeed, selectRefrigerants, selectSearchHits, selectStudyProgress, STUDY_UNITS } from './studySelectors.js';
import { isReelsEntry, studySection, STUDY_TABS } from './studyNavigation.js';
import SearchSheet from './SearchSheet.jsx';
import GasSummary from './GasSummary.jsx';
import useHeaderSpace from './useHeaderSpace.js';
import MobileDock, { StudyNavIcon, useCompactStudyChrome } from './MobileDock.jsx';
import { GlassSelection, PageFrame, LensSwitch, beatCopy } from './learningUI.jsx';
import RefrigerantChart from './RefrigerantChart.jsx';
import ManualNotesSheet from './ManualNotesSheet.jsx';
import FirstVisit from './FirstVisit.jsx';
import PathMissionCard, { TypePathMissionCard } from './PathMissionCard.jsx';
import ReelFeed from './ReelFeed.jsx';
import StudyIllustration from './StudyIllustration.jsx';
import { illustrationFor } from './illustrationCatalog.js';
import StudyOptionsSheet from './StudyOptionsSheet.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import { HubNavigation, ProfileOrb, StudyHub } from './StudyHub.jsx';
import { actionableReview, addStudyScore, PROFILE_KEY, SCORES_KEY } from './studyHubData.js';
import { parseReviewTarget } from './reminderPlan.js';
import { useStudyReminders } from './studyReminders.jsx';
import QuickRound from './QuickRound.jsx';
import NextDayRecallSheet from './NextDayRecallSheet.jsx';
import { NEXT_DAY_RECALL_KEY, dueRecallItems, latestRemembered, recordRecallAnswer, recordRecallMiss, restoreRecall } from './nextDayRecall.js';
import { recallSection, recallTitle } from './recallCases.js';
import { typeRecallId } from './learningRecall.js';
import { localDay, PRACTICE_DAYS_KEY, practiceWeek, recordPracticeDay } from './dailyPractice.js';
import { BADGES_KEY, earnBadge } from './universalReview.js';
import PathTrail, { TrailIndex, TrailTool } from './PathTrail.jsx';
import { PathStart } from './PathStart.jsx';
import PathHeroStack from './PathHeroStack.jsx';
import UnitFieldGuide from './UnitFieldGuide.jsx';
import UnitTopicsSheet from './UnitTopicsSheet.jsx';
import { BASICS_ENTRY, BASICS_PROGRESS_KEY, EMPTY_BASICS_PROGRESS, advanceBasics, basicsRecallId, basicsIsPrimary, isBasicsEntry, restoreBasicsProgress, stripBasicsEntry } from './refrigerationBasics.js';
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
import { BoilingPointTable } from './StudyReference.jsx';
import { BOILING_POINT_REFERENCE } from './studySupplements.js';

import ServiceCallGate from './serviceCall/ServiceCallGate.jsx';

const ASSISTANT_DIAGRAMS = new Set(['index','pages34','machines','cycle','pt','gauges','ozone','safety','blend','recovery','vacuum','cylinders']);

function KelvinApp({ themeMode, baseMode, sysDark, changeBase, toggleContrast, T }) {
  const online = useOnlineStatus();
  const [scores, setScores] = useStore(SCORES_KEY, []);
  const logScore = (kind, id, score, evidence) => setScores(previous => addStudyScore(previous, { kind, id: String(id), score, at: Date.now(), ...(evidence ? { evidence } : {}) }));
  const [profile, setProfile] = useStore(PROFILE_KEY, { name: '', examDate: '' });
  const [hubPage, setHubPage] = useState(null);
  const [hubParents, setHubParents] = useState([]);
  const [studyMenuOpen, setStudyMenuOpen] = useState(false);
  const [serviceCallOpen,setServiceCallOpen] = useState(() => new URLSearchParams(window.location.search).get('fieldLab') === '1');
  const serviceCallOpener = useRef(null);
  const [incomingReview, setIncomingReview] = useState(() => typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('review') : null);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('review') || new URLSearchParams(window.location.search).has('fieldLab')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('review');
      url.searchParams.delete('fieldLab');
      window.history.replaceState(window.history.state, '', url);
    }
    const accept = event => { if (event.data?.type === 'kelvin-review') setIncomingReview(event.data.target || 'study'); };
    navigator.serviceWorker?.addEventListener('message', accept);
    return () => navigator.serviceWorker?.removeEventListener('message', accept);
  }, []);
  const hubOpener = useRef(null);
  const hubReviewReturn = useRef(null);
  const [wide, setWide] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(min-width: 48rem)').matches);
  useEffect(() => {
    const query = matchMedia('(min-width: 48rem)');
    const update = () => { setWide(query.matches); if (query.matches) setStudyMenuOpen(false); };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const [showWarmup, setShowWarmup] = useState(false);
  const mobileHeader = useHeaderSpace(showWarmup);
  const [tab, setTab] = useStore('kelvin_tab_v41', 'path');
  const [trailView, setTrailView] = useStore('kelvin_trail_v41', 'core');
  const [typeCompleted, setTypeCompleted] = useStore('kelvin_type_lessons_v41', {});
  const typeTrail = Object.hasOwn(TYPE_TRAILS, trailView) ? TYPE_TRAILS[trailView] : null;
  const activeTrail = typeTrail ? trailView : 'core';
  const [lens, setLens] = useStore('kelvin_lens_v41', 'exam');
  const human = lens === 'simple';
  const [mastery, setMastery] = useStore('kelvin_mastery_v41', {});
  const [drafts, setDrafts] = useStore('kelvin_lesson_drafts_v41', {});
  const [result, setResult] = useState(null);
  const [reviewId, setReviewId] = useState(null);
  const reviewOpener = useRef(null);
  const reviewStudyReturn = useRef(null);
  const [reviewPick, setReviewPick] = useState(null);
  const reviewFeedback = useRef(null);
  useIso(() => {
    const feedback = reviewFeedback.current;
    if (reviewPick === null || !feedback) return;
    // The selected answer becomes disabled. Keep focus in the sheet and
    // reveal the start of the explanation, including when it needs scrolling.
    feedback.focus({ preventScroll: true });
    const pane = feedback.closest('[data-kelvin-sheet-scroll]');
    if (pane) {
      const offset = feedback.getBoundingClientRect().top - pane.getBoundingClientRect().top;
      pane.scrollTop += offset - 8;
    }
  }, [reviewId, reviewPick]);
  const [deferred, setDeferred] = useState([]);
  const [pathDismissals, setPathDismissals] = useStore('kelvin_path_dismissals_v1', {});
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
  const [practiceDays, setPracticeDays] = useStore(PRACTICE_DAYS_KEY, []);
  const week = practiceWeek(Array.isArray(practiceDays) ? practiceDays : [], nowMs);
  const [recallSaved, setRecallSaved] = useStore(NEXT_DAY_RECALL_KEY, {});
  const recallLog = useMemo(() => restoreRecall(recallSaved), [recallSaved]);
  const [memoryCheck, setMemoryCheck] = useState(null);
  const memoryOpener = useRef(null);
  const [muted, setMuted] = useStore('kelvin_mute_v41', false);

  const reelScrollRef = useRef(null);
  const savedReelsFocus = useRef(false);
  const worksheetEntry = useRef(worksheetReelEntry(window.location.search));
  const [unavailableWorksheet, setUnavailableWorksheet] = useState(worksheetEntry.current.unavailable);
  const reelSearchJump = useRef(worksheetEntry.current.id ?? (worksheetEntry.current.unavailable ? WORKSHEET_REEL_IDS[0] : null));
  const reelShareJump = useRef(worksheetEntry.current.id);
  const pathAction = useRef(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchLaunch = useRef(null);
  const assessmentLaunch = useRef(null);
  const assessmentStudyReturn = useRef(null);
  const universalStudyReturn = useRef(null);
  const studyOptionsLaunch = useRef(null);
  const quickRoundLaunch = useRef(null);
  const [searchQ, setSearchQ] = useState('');
  const [searchScope, setSearchScope] = useState('All');

  const [activeChId, setActiveChId] = useState(null);
  const [lessonReadFirst, setLessonReadFirst] = useState(false);
  const [trailChapter, setTrailChapter] = useState(null);
  const trailOpener = useRef(null);
  const guideOpener = useRef(null);
  const guideFromDirectory = useRef(false);
  const [topicsUnit, setTopicsUnit] = useState(null);
  const topicsOpener = useRef(null);
  const guideReturn = useRef(null);
  const basicsEntry = useRef(typeof window !== 'undefined' && isBasicsEntry(window.location.search));
  const [guideId, setGuideId] = useState(basicsEntry.current ? BASICS_ENTRY : null);
  const [basicsSaved, setBasicsProgress] = useStore(BASICS_PROGRESS_KEY, EMPTY_BASICS_PROGRESS);
  const [basicsReplay, setBasicsReplay] = useState(null);
  const basicsProgress = useMemo(() => restoreBasicsProgress(basicsSaved), [basicsSaved]);
  const returnToDrill = useRef(false);
  const returnToStudyAbout = useRef(false);
  const dismissLesson = useCallback(() => {
    setLessonReadFirst(false);
    setActiveChId(null);
    if (returnToStudyAbout.current) {
      returnToStudyAbout.current = false;
      setStudyOptions('about');
    }
    if (returnToDrill.current) {
      returnToDrill.current = false;
      setExamResume(true);
      setExamOpen(true);
    }
  }, []);
  const lessonDepth = useLessonDepth(activeChId, dismissLesson, pathAction);
  const [storyState, setStoryState] = useState(null);
  const [storyCatalog, setStoryCatalog] = useState(null);
  const storiesOpener = useRef(null);
  const [verbatimCh, setVerbatimCh] = useState(null);
  const manualOpener = useRef(null);
  const [universal, setUniversal] = useState(null);
  const [typeStudyEntry, setTypeStudyEntry] = useState(null);
  const [typeStudyLesson, setTypeStudyLesson] = useState(null);
  const [typeStudyDetail, setTypeStudyDetail] = useState(null);
  const [typeEntryFromHandoff, setTypeEntryFromHandoff] = useState(false);
  const typeTrailLaunch = useRef(null);
  const returnToTypeDrill = useRef(false);
  const resumableTypeDraft = section => listTypeLessonDrafts(section).find(draft => !typeCompleted[draft.lessonId]);
  const typeDraft = typeTrail ? resumableTypeDraft(typeTrail.section) : null;
  const trailProgress = typeTrailStatus(typeTrail, typeCompleted, typeDraft);
  const [studyOptions, setStudyOptions] = useState(false);
  const quickEntry = useRef(typeof window !== 'undefined' && isQuickEntry(window.location.search));
  const [quickRoundOpen, setQuickRoundOpen] = useState(quickEntry.current && !basicsEntry.current);
  const [initialQuestionId, setInitialQuestionId] = useState(null);
  const [examOpen, setExamOpen] = useState(false);
  const [examMode, setExamMode] = useState('practice');
  const [examDom, setExamDom] = useState('All');
  const [examResume, setExamResume] = useState(false);

  const [reelFilter, setReelFilter] = useState(() => worksheetEntry.current.collection || worksheetEntry.current.id ? 'Worksheet' : 'All');
  // Unscored checks survive tab changes, but not a fresh app launch.
  const reelChecks = useRef(new Map());
  const [solvedGates, setSolvedGates] = useState({});
  const [chartFilter, setChartFilter] = useState('All');
  const [chartQ, setChartQ] = useState('');
  const [detailRef, setDetailRef] = useState(null);
  const detailFromSearch = useRef(null);
  const gasDetailOpener = useRef(null);
  const compareOpener = useRef(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [comparePair, setComparePair] = useState(['R-410A', 'R-454B']);
  const [labTab, setLabTab] = useState('pt');
  const [labFigure, setLabFigure] = useState(5);
  const labPtReading = useRef(null);

  const sfx = useAudio(muted);
  useEffect(() => { document.title = 'Kelvin'; }, []);
  const anyModal = Boolean(activeChId || storyState || storyCatalog || verbatimCh || examOpen || universal || studyOptions || quickRoundOpen || memoryCheck || trailChapter || guideId || topicsUnit || reviewId || searchOpen || detailRef || compareOpen || studyMenuOpen || (hubPage && !wide));
  // Browser top-layer sheets already make the page inert. Keep the fixed-body
  // workaround for legacy overlays only; it destabilizes iOS standalone insets
  // when a top-layer sheet closes.
  useGlobalScrollLock(Boolean(activeChId || universal === 'study'));
  const navigateTab = useTabScroll(tab, setTab, reelScrollRef, anyModal);
  useIso(() => {
    if (!savedReelsFocus.current || tab !== 'reel' || anyModal || hubPage) return;
    // Let the closing Study sheet restore its opener first.
    const frame = requestAnimationFrame(() => {
      savedReelsFocus.current = false;
      reelScrollRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [tab, anyModal, hubPage]);
  useIso(() => {
    // A native dialog keeps the directory inert until React removes it.
    if (detailRef || !detailFromSearch.current) return;
    const ref = detailFromSearch.current;
    detailFromSearch.current = null;
    const frame = requestAnimationFrame(() => {
      const row = document.getElementById(`chart-gas-${ref}`);
      if (row) row.focus();
      else document.getElementById('chart-directory-title')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [detailRef]);
  // Class links are one-shot entry points. Once opened, the dock and
  // ordinary reload behavior control where a learner goes.
  useIso(() => {
    const reels = isReelsEntry(window.location.search) || worksheetEntry.current.collection || Boolean(worksheetEntry.current.id);
    const startOnPath = quickEntry.current || basicsEntry.current;
    if (!startOnPath && !reels) return;
    let url = window.location.href;
    if (quickEntry.current) url = new URL(stripQuickEntry(url), url).href;
    if (basicsEntry.current) url = new URL(stripBasicsEntry(url), url).href;
    if (reels) {
      const clean = new URL(url);
      clean.searchParams.delete('reels');
      clean.searchParams.delete('reel');
      url = clean.href;
    }
    worksheetEntry.current = { collection:false, id:null, unavailable:false };
    basicsEntry.current = false;
    quickEntry.current = false;
    if (startOnPath || !incomingReview) navigateTab(startOnPath ? 'path' : 'reel', { top: true });
    window.history.replaceState(window.history.state, '', url);
  });


  const [compactChrome, pathNearStart] = useCompactStudyChrome(tab, anyModal, reelScrollRef, reelFilter);
  const section = studySection(tab);
  const navFocus = useRef(null);
  useIso(() => {
    if (anyModal || !navFocus.current || navFocus.current.tab !== tab) return;
    const id = navFocus.current.id;
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.focus({ preventScroll: true });
      navFocus.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [anyModal, tab]);

  function openLab() {
    if (tab === 'lab') return;
    sfx.tap();
    navFocus.current = { tab: 'lab', id: 'kelvin-lab-title' };
    navigateTab('lab', { top: true });
  }
  function navigateSection(id) {
    if (tab === 'lab' && id === 'path') navFocus.current = { tab: 'path', id: 'kelvin-path-lab' };
    if (tab !== id || hubPage) {
      sfx.tap();
      closeHub();
      navigateTab(id);
    }
  }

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
  const memoryItems = useMemo(() => dueRecallItems(recallLog, nowMs), [recallLog, nowMs]);
  const reviewQueue = useMemo(() => actionableReview(dueList, missedIds, memoryItems), [dueList, missedIds, memoryItems]);
  const futureReview = CORE_PATH.flatMap(chapter => {
    const record = mastery[chapter.id];
    return record?.ts ? [{ id:chapter.id, due:Math.max(record.ts, record.reviewAt ?? 0, record.rememberedAt ?? 0) + 86400000 }] : [];
  }).sort((a,b)=>a.due-b.due)[0];
  const notificationReview = reviewQueue.lessons[0] ? `lesson:${reviewQueue.lessons[0].id}`
    : reviewQueue.questions[0] ? `question:${reviewQueue.questions[0]}` : futureReview ? `lesson:${futureReview.id}` : null;
  const reminders = useStudyReminders(notificationReview, reviewQueue.lessons.length || reviewQueue.questions.length ? 0 : futureReview?.due ?? null);
  useEffect(() => {
    if (!incomingReview || anyModal || hubPage || showWarmup) return;
    const target = parseReviewTarget(incomingReview);
    setIncomingReview(null);
    if (target?.kind === 'lesson') {
      const chapter = reviewQueue.lessons.find(ch => ch.id === target.id);
      if (chapter) { openRecall(chapter, null); return; }
    }
    if (target?.kind === 'question' && reviewQueue.questions.includes(target.id)) {
      setExamResume(false);
      setInitialQuestionId(target.id);
      setExamMode('practice');
      setExamDom('All');
      setExamOpen(true);
      return;
    }
    setHubParents([]);
    setHubPage('study');
  }, [incomingReview, anyModal, hubPage, showWarmup, reviewQueue]);
  const handoffTrack = nextStudyTrack(activeTrail, { total: CORE_PATH.length, finished: doneCount,
    next: missionTarget.id, resuming: Boolean(resumed) }, typeCompleted, resumableTypeDraft);
  const handoff = handoffTrack
    ? { label: `${handoffTrack.resuming ? 'Continue' : 'Start'} ${handoffTrack.name}`,
        detail: `Next up: ${handoffTrack.name}.` }
    : { label: 'Practice Universal exam', detail: 'Put all four tracks together in Universal practice.' };
  const pathDay = localDay(new Date(nowMs));
  const pathNoticeHidden = key => pathDismissals?.[activeTrail + ':' + key] === pathDay;
  const visiblePathReviews = pathNoticeHidden('recall') ? [] : dueList;
  const recommendation = recommendPath({ resumed, dueList: visiblePathReviews, missionTarget, deferred, completed: doneCount === CORE_PATH.length });
  const nextReview = recommendation.type === 'recall' ? recommendation.chapter : visiblePathReviews.find((c) => !deferred.includes(c.id));
  const focus = recommendation.type === 'recall' || recommendation.type === 'complete' ? recommendation.type : firstMissionFocus({ resumed, missionTarget });
  const primaryRecall = focus === 'recall';
  const memorySection = typeTrail?.section ?? 'Core';
  const dueMemory = memoryItems.find(item => recallSection(item.id) === memorySection);
  const recalledId = latestRemembered(recallLog, memorySection);
  const remembered = pathNoticeHidden('remembered') ? undefined : recallTitle(recalledId);
  const basicsPrimary = !typeTrail && basicsIsPrimary(basicsProgress, doneCount, resumed);
  const basicsActionLabel = basicsProgress.phase === 'overview' ? 'Start basics' : 'Continue basics';
  const canContinueBasics = Boolean(resumed) || doneCount < CORE_PATH.length;
  const missionLabel = missionTarget.id === FIRST_MISSION.id ? FIRST_MISSION.title
    : (usesCourseMission(missionTarget.id, drafts[missionTarget.id]) ? getCourseMission(missionTarget.id).title : null)
      ?? (human ? HUMAN_CHAPTERS[missionTarget.num - 1] : missionTarget.label);
  function openGuide(id, opener) {
    sfx.tap();
    guideOpener.current = opener;
    guideFromDirectory.current = false;
    guideReturn.current = null;
    setGuideId(id);
  }
  function openUnitTopics(unitId, opener) {
    topicsOpener.current = opener;
    sfx.tap();
    setTopicsUnit(unitId);
  }
  function selectUnitLesson(id) {
    setTopicsUnit(null);
    if (id === activeChId) return;
    sfx.tap();
    // A lesson already on screen has a persisted draft and an original
    // return target. Switch the chapter, not the trail or the return target.
    if (activeChId) {
      setLessonReadFirst(true);
      setActiveChId(id);
    } else openPathLesson(id, topicsOpener.current, true);
  }
  const lessonChapter = CHAPTERS.find(chapter => chapter.id === activeChId);
  const showLessonTopics = lessonChapter && lessonChapter.num !== 1
    ? event => openUnitTopics(lessonChapter.uId, event.currentTarget) : undefined;
  function closeGuide() {
    const opener = guideOpener.current;
    if (guideId === BASICS_ENTRY && tab === 'path' && !opener?.isConnected) {
      requestAnimationFrame(() => pathAction.current?.focus({ preventScroll: true }));
    }
    setGuideId(null);
    setBasicsReplay(null);
  }
  function finishBasics() {
    if (tab !== 'path') navigateTab('path', { top: true });
    closeGuide();
  }
  function continueBasics() {
    if (tab !== 'path') navigateTab('path', { top: true });
    if (typeTrail) setTrailView('core');
    const backTo = pathAction.current;
    closeGuide();
    if (canContinueBasics) {
      sfx.tap();
      openPathLesson(missionTarget.id, backTo);
    }
  }
  function openManual(chapter, opener = document.activeElement) {
    manualOpener.current = opener;
    setVerbatimCh(chapter);
  }
  function openRecall(chapter, opener, studyReturn = null) {
    if (!chapter) return;
    sfx.tap();
    reviewOpener.current = opener;
    reviewStudyReturn.current = studyReturn;
    setReviewId(chapter.id);
    setReviewPick(null);
  }
  function startRecall(event) {
    openRecall(nextReview, event?.currentTarget ?? pathAction.current);
  }
  function openStudyOptions(event) {
    studyOptionsLaunch.current = event.currentTarget;
    sfx.tap();
    setStudyOptions(true);
  }
  function openRecallFromDrills() {
    if (!dueList.length) return;
    setExamOpen(false);
    openRecall(dueList[0], null, { drills: true });
  }
  function closeRecall() {
    if (reviewPick === null && reviewId && !deferred.includes(reviewId)) setDeferred(prior => [...prior, reviewId]);
    setReviewId(null);
    setReviewPick(null);
    const returnTo = reviewStudyReturn.current;
    reviewStudyReturn.current = null;
    if (returnTo?.drills) resumeDrills();
    else if (returnTo) restoreStudyReturn(returnTo);
  }
  function resumeDrills() {
    setExamResume(true);
    setExamOpen(true);
  }
  function openSearch(event) {
    searchLaunch.current = event?.currentTarget ?? document.activeElement;
    sfx.tap();
    setSearchOpen(true);
  }
  function openDrills(event, domain = null, studyReturn = null) {
    assessmentStudyReturn.current = studyReturn;
    assessmentLaunch.current = event.currentTarget;
    sfx.tap();
    setInitialQuestionId(null);
    setExamMode('practice');
    setExamResume(domain === null);
    if (domain !== null) setExamDom(domain);
    setExamOpen(true);
  }
  function openDrillChapter(id) {
    returnToDrill.current = true;
    setExamOpen(false);
    openPathLesson(id, null, true);
  }
  function openTypeReviewFromDrills(section, lessonId) {
    returnToTypeDrill.current = true;
    setExamOpen(false);
    openTypeTrail(lessonId, null, section);
  }
  function closeTypeStudy() {
    setUniversal(null);
    setTypeStudyEntry(null);
    setTypeStudyLesson(null);
    setTypeStudyDetail(null);
    if (returnToTypeDrill.current) {
      returnToTypeDrill.current = false;
      setExamResume(true);
      setExamOpen(true);
    }
  }
  function openTypePractice(section, questionId = null) {
    returnToTypeDrill.current = false;
    assessmentStudyReturn.current = null;
    setExamResume(false);
    assessmentLaunch.current = (universal === 'study' ? (typeEntryFromHandoff ? pathAction.current : typeTrailLaunch.current) : null) ?? studyOptionsLaunch.current;
    setInitialQuestionId(questionId);
    setTypeStudyEntry(questionId ? section : null);
    setTypeStudyLesson(null);
    setTypeStudyDetail(null);
    sfx.tap(); setUniversal(null); setExamMode('practice'); setExamDom(section); setExamOpen(true);
  }
  function openUniversal(which, opener) {
    universalStudyReturn.current = null;
    returnToTypeDrill.current = false;
    if (which === 'exam') assessmentLaunch.current = opener ?? studyOptionsLaunch.current ?? assessmentLaunch.current;
    setTypeStudyEntry(null);
    setTypeStudyLesson(null);
    setTypeStudyDetail(null);
    setTypeEntryFromHandoff(false);
    typeTrailLaunch.current = null;
    sfx.tap(); setUniversal(which);
  }
  function openTypeTrail(lessonId, opener, section = typeTrail?.section, fromHandoff = false, detail = null) {
    if (!section) return;
    typeTrailLaunch.current = opener;
    setTypeStudyEntry(section);
    setTypeStudyLesson(lessonId ?? null);
    setTypeStudyDetail(detail);
    setTypeEntryFromHandoff(fromHandoff);
    sfx.tap();
    setUniversal('study');
  }
  function openQuickRound(opener, afterFirstLesson = false) {
    quickRoundLaunch.current = opener;
    sfx.tap();
    setQuickRoundOpen(afterFirstLesson ? 'first-lesson' : true);
  }

  function openDailyPractice(event) {
    quickRoundLaunch.current = event.currentTarget;
    sfx.tap();
    setQuickRoundOpen('daily');
  }
  function openMemoryCheck(event) {
    if (!dueMemory) return;
    memoryOpener.current = event.currentTarget;
    sfx.tap();
    setMemoryCheck({ item: dueMemory });
  }
  function captureStudyReturn(event, action) {
    const scroll = event?.currentTarget?.closest('[data-kelvin-sheet-scroll]');
    return { page: hubPage ?? 'study', parents: hubParents, action, top: scroll?.scrollTop, fallbackToPrimary: true };
  }
  function restoreStudyReturn(returnTo) {
    hubReviewReturn.current = returnTo;
    setHubParents(returnTo.parents);
    setHubPage(returnTo.page);
  }
  function openMemoryDirectory(source, event) {
    if (!memoryItems.length) return;
    const opener = event?.currentTarget;
    const studyReturn = source === 'study' ? captureStudyReturn(event, 'memoryChecks') : null;
    const fromDrills = source === 'drills';
    memoryOpener.current = fromDrills ? null : opener ?? hubOpener.current;
    if (fromDrills) setExamOpen(false);
    else closeHub();
    sfx.tap();
    setMemoryCheck({ item: null, studyReturn, fromDrills });
  }
  function closeMemoryCheck() {
    setMemoryCheck(null);
    const returnTo = memoryCheck?.studyReturn;
    if (memoryCheck?.fromDrills) resumeDrills();
    else if (returnTo) restoreStudyReturn(returnTo);
    else if (!memoryOpener.current?.isConnected) {
      requestAnimationFrame(() => pathAction.current?.focus({ preventScroll:true }));
    }
  }
  function answerMemoryCheck(item, correct) {
    const at = Date.now();
    const next = recordRecallAnswer(recallLog, item, correct, at);
    if (next === recallLog) return false;
    setRecallSaved(next);
    setNowMs(at);
    if (item.id.startsWith('core-case-')) {
      if (correct) setMissedIds(ids => ids.filter(id => id !== item.id));
      else setMissedIds(ids => ids.includes(item.id) ? ids : [...ids, item.id]);
    }
    return true;
  }
  function logQuickAnswer(id, correct) {
    setMissedIds(ids => correct ? ids.filter(old => old !== id) : ids.includes(id) ? ids : [...ids, id]);
    if (correct) return;
    queueLearningMiss(id);
  }
  function queueLearningMiss(id) {
    const at = Date.now();
    setRecallSaved(value => recordRecallMiss(restoreRecall(value), id, at));
    setNowMs(at);
  }
  function completeQuickRound(id, score) {
    logScore('quick', id, score);
    const at = Date.now();
    setPracticeDays(days => recordPracticeDay(days, at));
    setNowMs(at);
  }
  function correctQuickMiss(id) {
    const badges = db.get(BADGES_KEY, {});
    const earned = earnBadge(badges, 'correction');
    db.set(BADGES_KEY, earned);
    setMissedIds(ids => ids.filter(old => old !== id));
    return earned !== badges;
  }

  function openProctor(opener = studyOptionsLaunch.current) {
    assessmentStudyReturn.current = null;
    assessmentLaunch.current = opener;
    setExamResume(false); setInitialQuestionId(null); sfx.tap(); setExamMode('proctor'); setExamOpen(true);
  }
  function openPathLesson(id, opener, readFirst = false) {
    lessonDepth.liftFrom(opener);
    setLessonReadFirst(readFirst);
    setActiveChId(id);
  }
  function startBasicsLesson(opener) {
    // Explicit lesson launches open the explanation; shared links and replay can still show the overview.
    setBasicsProgress(saved => advanceBasics(restoreBasicsProgress(saved), { type: 'start' }));
    openGuide(BASICS_ENTRY, opener);
  }
  function openMission(event) {
    if (basicsPrimary) {
      startBasicsLesson(event?.currentTarget ?? pathAction.current);
      return;
    }
    openCoreMission(event);
  }
  function openCoreMission(event) {
    if (!resumed && doneCount === CORE_PATH.length) { advanceTrack(event); return; }
    sfx.tap(); openPathLesson(missionTarget.id, event?.currentTarget ?? pathAction.current);
  }
  function advanceTrack(event) {
    const opener = event?.currentTarget ?? pathAction.current;
    if (!handoffTrack) { openUniversal('exam', opener); return; }
    setTrailView(handoffTrack.id);
    if (handoffTrack.id === 'core') {
      sfx.tap();
      openPathLesson(handoffTrack.next, opener);
    } else openTypeTrail(handoffTrack.next, opener, handoffTrack.name, true);
  }
  function openTypeMission(event) {
    if (!trailProgress.next) { advanceTrack(event); return; }
    openTypeTrail(trailProgress.next, event.currentTarget);
  }
  function selectTrail(value) {
    sfx.tap();
    setTrailView(value);
  }
  function dismissPathNotice(key, event) {
    sfx.tap();
    setPathDismissals(prior => ({ ...prior, [activeTrail + ':' + key]: pathDay }));
    if (event.detail === 0) requestAnimationFrame(() => pathAction.current?.focus({ preventScroll: true }));
  }
  function dismissPathResult(event) {
    sfx.tap();
    setResult(prior => prior && { ...prior, dismissed: true });
    if (event.detail === 0) requestAnimationFrame(() => pathAction.current?.focus({ preventScroll: true }));
  }
  function changeReelFilter(filter) {
    if (filter === reelFilter) return;
    sfx.tap();
    setReelFilter(filter);
    setUnavailableWorksheet(false);
    reelScrollRef.current?.scrollTo(0, 0);
  }
  function openCompare(event) {
    compareOpener.current = event.currentTarget;
    sfx.tap(); setCompareOpen(true);
  }
  function changeLabTool(tool) {
    if (tool === labTab) return;
    sfx.tap();
    setLabTab(tool);
  }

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
    returnToStudyAbout.current = false;
    dismissLesson();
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

  const dueBadge = reviewQueue.total;
  function closeHub(restoreFocus = false) {
    setHubParents([]);
    setHubPage(null);
    if (wide && restoreFocus) requestAnimationFrame(() => hubOpener.current?.focus({ preventScroll: true }));
  }
  function replayFirstVisit() {
    closeHub();
    navigateTab('path', { top: true });
    setBasicsReplay(EMPTY_BASICS_PROGRESS);
    openGuide(BASICS_ENTRY, pathAction.current ?? hubOpener.current);
  }
  const hubParent = hubParents.at(-1);
  function goDeeperInHub(page) {
    setHubParents(stack => [...stack, hubPage]);
    setHubPage(page);
  }
  function goBackInHub() {
    sfx.tap();
    if (hubPage === 'readiness' && hubParent === 'study') hubReviewReturn.current = { page: 'study', action: 'readiness' };
    setHubParents(stack => stack.slice(0, -1));
    setHubPage(hubParent === 'menu' ? null : hubParent);
    if (hubParent === 'menu') setStudyMenuOpen(true);
  }
  function chooseHub(page, event) {
    if(page==='serviceCall'){
      serviceCallOpener.current=event?.currentTarget;
      setStudyMenuOpen(false);setServiceCallOpen(true);sfx.tap();return;
    }
    setStudyMenuOpen(false);
    sfx.tap();
    if (wide && event?.currentTarget) hubOpener.current = event.currentTarget;
    if (page === 'saved') {
      savedReelsFocus.current = true;
      closeHub();
      changeReelFilter('Saved');
      navigateTab('reel', { top: true });
    } else {
      if (wide) window.scrollTo(0, 0);
      setHubParents(wide ? [] : ['menu']);
      setHubPage(page);
    }
  }
  function openKelvinGuide(event) {
    hubOpener.current = event.currentTarget;
    setStudyMenuOpen(false);
    setHubParents([]);
    setHubPage('guide');
    sfx.tap();
  }
  function followGuide(action) {
    const currentTarget = hubOpener.current;
    const { id, value } = action ?? {};
    switch (id) {
      case 'study': case 'settings': case 'reminders':
        sfx.tap(); goDeeperInHub(id); return;
      case 'continue':
        continueFromHub(); return;
      case 'lab':
        closeHub();
        if (value === 'pt') {
          sfx.tap();
          setLabTab('pt');
          navFocus.current = { tab:'lab', id:'kelvin-lab-title' };
          navigateTab('lab', { top:true });
        } else openLab();
        return;
      case 'path': case 'reel': case 'chart':
        sfx.tap(); closeHub(); navigateTab(id, { top: true }); return;
      case 'trail':
        if (!STUDY_TRAILS.some(([id]) => id === value)) return;
        closeHub(); selectTrail(value); navigateTab('path', { top: true }); return;
      case 'typeLesson':
        if (!UNIVERSAL_LESSONS[action.section]?.lessons.some(lesson => lesson.id === value)) return;
        closeHub(); openTypeTrail(value, currentTarget, action.section, false, action.detail); return;
      case 'lesson':
        if (!CORE_PATH.some(ch => ch.id === value)) return;
        sfx.tap(); closeHub(); openPathLesson(value, currentTarget); return;
      case 'diagram':
        closeHub();
        if (value === BASICS_ENTRY) startBasicsLesson(currentTarget);
        else openGuide(ASSISTANT_DIAGRAMS.has(value) ? value : 'index', currentTarget);
        return;
      case 'search':
        closeHub(); setSearchScope('All'); setSearchQ(typeof value === 'string' ? value.slice(0, 100) : ''); openSearch({ currentTarget }); return;
      case 'drills':
        closeHub(); openDrills({ currentTarget }); return;
      case 'quick':
        closeHub(); openQuickRound(currentTarget); return;
      case 'proctor':
        closeHub(); openProctor(currentTarget); return;
      case 'universal':
        closeHub(); openUniversal('exam', currentTarget); return;
      default: return;
    }
  }
  function continueFromHub() {
    closeHub();
    navigateTab('path', { top: true });
    const opener = hubOpener.current;
    if (typeTrail) openTypeMission({ currentTarget: opener });
    else openMission({ currentTarget: opener });
  }
  function reviewFromHub(event) {
    const chapter = reviewQueue.lessons[0];
    if (!chapter) return;
    const returnTo = captureStudyReturn(event, 'lessonsDue');
    closeHub();
    openRecall(chapter, null, returnTo);
  }
  function missedFromHub(event) {
    const returnTo = captureStudyReturn(event, 'missedQuestions');
    closeHub();
    openDrills(event, 'Focus', returnTo);
  }
  function readinessAction(action, event) {
    const returnTo = captureStudyReturn(event, event.currentTarget.dataset.identityAction);
    if (action.kind === 'memory') {
      const item = memoryItems.find(item => item.id === action.id);
      if (!item) return;
      memoryOpener.current = null;
      closeHub();
      sfx.tap();
      setMemoryCheck({ item, studyReturn: returnTo, fromDrills: false });
      return;
    }
    if (action.kind !== 'drill') return;
    const bank = action.section === 'Core' ? CORE_DRILLS : TYPE_STUDY_PRACTICE[action.section];
    const question = bank?.find(q => q.id === action.id);
    if (!question) return;
    closeHub();
    setTypeStudyEntry(null);
    openDrills(event, action.section === 'Core' ? question.dom : action.section, returnTo);
    setInitialQuestionId(question.id);
  }
  function readinessExam(event) {
    const returnTo = captureStudyReturn(event, event.currentTarget.dataset.identityAction);
    closeHub();
    openUniversal('exam', hubOpener.current);
    universalStudyReturn.current = returnTo;
  }
  const tracks = [{ id: 'core', title: 'Core', done: doneCount, total: CORE_PATH.length },
    ...Object.entries(TYPE_TRAILS).map(([id, track]) => ({ id, title: track.section,
      total: track.lessons.length, done: typeTrailStatus(track, typeCompleted, null).finished }))];

  const hubPrimaryLabel = basicsPrimary ? basicsActionLabel : (typeTrail ? trailProgress.resuming : Boolean(resumed)) ? 'Continue lesson'
    : (typeTrail ? trailProgress.next : doneCount < CORE_PATH.length) ? 'Start next lesson' : handoff.label;

  if (showWarmup) return (
    <main className={`kelvin-first-screen kelvin-motion-page kelvin-atmosphere min-h-[100dvh] w-full min-w-0 overflow-x-clip ${T.bg}`}>
      <div className="mx-auto grid min-h-[100dvh] w-full max-w-lg min-w-0 content-center px-4 py-5">
        <FirstVisit T={T} sfx={sfx} onStart={() => exitWarmup(true)} onSkip={() => exitWarmup(false)} />
      </div>
    </main>
  );

  return (
    <div data-kelvin-destination={tab} data-study-chrome={tab !== 'path' ? (tab !== 'lab' && compactChrome ? 'compact' : 'full') : undefined} data-path-chrome={tab === 'path' ? (compactChrome ? 'track' : pathNearStart ? 'start' : 'controls') : undefined}
      className={`kelvin-mobile-shell kelvin-atmosphere w-full max-w-[100vw] min-h-[100dvh] overflow-x-clip flex ${T.bg} selection:bg-[#0066CC] selection:text-white`}>
      {/* Desktop / iPad Left Sidebar (`>=768px`) */}
      <aside data-kelvin-background className="hidden md:flex flex-col w-56 shrink-0 sticky top-0 h-[100dvh] p-4">
        <div className={`flex-1 rounded-[32px] p-3.5 flex flex-col justify-between gap-4 kelvin-personal-sidebar ${T.glass}`}>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1 pt-1 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${T.C.blue.solid}`}><Sparkles className="w-4 h-4 text-white" /></div>
                <div className="min-w-0"><div className="kelvin-weight-medium text-sm truncate">Kelvin</div><div className={`kelvin-weight-medium text-[10px] ${T.muted}`}>EPA 608 study guide</div></div>
              </div>
            </div>
            <button type="button" onClick={openSearch}
              className={`kelvin-weight-semibold w-full h-10 rounded-full px-3.5 flex items-center gap-2.5 text-xs ${T.chip}`}>
              <Search className="w-4 h-4 shrink-0" /><span className="truncate">Search (⌘K)</span>
            </button>
            <nav aria-label="Kelvin sidebar" className="kelvin-glass-switch kelvin-glass-switch-vertical grid gap-1"
              style={{ '--kelvin-switch-index': Math.max(0, STUDY_TABS.findIndex(({ id }) => id === section)) }}>
              <GlassSelection />
              {STUDY_TABS.map(({ id, label }) => (
                <button key={id} type="button" aria-current={!hubPage && section === id ? 'page' : undefined} onClick={() => navigateSection(id)}
                  className="kelvin-glass-button kelvin-type-label w-full h-11 rounded-full px-3.5 flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2">
                  <StudyNavIcon id={id} size={17} /><span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
          <div className="space-y-2">
            <HubNavigation T={T} current={hubPage === 'reminders' || hubPage === 'appearance' ? 'settings' : hubPage} onChoose={chooseHub} />
            <LensSwitch T={T} lens={lens} setLens={setLens} surface="desktop" />
            {!online && <span role="status" className={`kelvin-type-caption block ${T.sub}`}>Offline</span>}
            <button type="button" onClick={openDrills} aria-haspopup="dialog" aria-label="Drills & Proctor"
              aria-describedby={dueBadge > 0 ? 'kelvin-desktop-review-count' : undefined}
              className={`kelvin-weight-semibold w-full h-11 rounded-full px-3 flex items-center justify-center gap-2 text-xs ${T.chip}`}>
              <Zap className="w-4 h-4 shrink-0" aria-hidden="true" /><span>Drills &amp; Proctor</span>
              {dueBadge > 0 && <>
                <span aria-hidden="true" className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${T.C.amber.solid}`}>{dueBadge}</span>
                <span className="sr-only" id="kelvin-desktop-review-count">{dueBadge} to review</span>
              </>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div data-kelvin-background className="flex-1 min-w-0 max-w-full overflow-x-clip relative flex flex-col">
        {/* Mobile top bar */}
        <header ref={mobileHeader} className="kelvin-mobile-header grid md:hidden sticky top-0 kelvin-layer-chrome">
            <div className="relative kelvin-header-target">
              <ProfileOrb name={profile?.name} onClick={event => { hubOpener.current = event.currentTarget; sfx.tap(); setStudyMenuOpen(true); }} />
              {!online && <span role="status" title="Offline; your study material is still available"
                className={`pointer-events-none absolute -bottom-0.5 -right-0.5 size-5 grid place-items-center rounded-full ${T.C.amber.soft}`}>
                <WifiOff size={12} aria-hidden="true" /><span className="sr-only">Offline</span>
              </span>}
            </div>
            <LensSwitch T={T} lens={lens} setLens={setLens} sfx={sfx} />
            <div className="kelvin-mobile-header-actions">
              <button type="button" aria-label="Search Kelvin" aria-haspopup="dialog" onClick={openSearch}
                className={`kelvin-motion-touch kelvin-header-target rounded-full grid place-items-center ${T.orb}`}>
                <Search size={19} aria-hidden="true" />
              </button>
              <button type="button" onClick={openDrills} aria-haspopup="dialog" aria-label="Drills & Proctor"
                aria-describedby={dueBadge > 0 ? 'kelvin-review-count' : undefined}
                className={`kelvin-motion-touch relative kelvin-header-target rounded-full flex items-center justify-center ${T.orb}`}>
                <Zap size={16} aria-hidden="true" />
                {dueBadge > 0 && <>
                  <span aria-hidden="true" className={`kelvin-weight-semibold absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] tabular-nums flex items-center justify-center ${T.C.amber.solid}`}>{dueBadge}</span>
                  <span className="sr-only" id="kelvin-review-count">{dueBadge} to review</span>
                </>}
              </button>
            </div>
        </header>

        {(hubPage || (studyMenuOpen && !wide)) && <StudyHub T={T} page={hubPage ?? 'menu'} wide={wide} opener={hubOpener} returnTo={hubReviewReturn}
          onClose={() => { setStudyMenuOpen(false); closeHub(true); }} onChange={goDeeperInHub} onChoose={chooseHub}
          onBack={hubParent ? goBackInHub : undefined} backLabel={`Back to ${({ menu: 'Study menu', study: 'My Study', settings: 'Settings', progressSettings: 'Study progress', resetProgress: 'Reset study progress', guide: 'Kelvin Guide' })[hubParent] ?? 'study'}`}
          profile={profile ?? { name: '', examDate: '' }} setProfile={setProfile} themeMode={themeMode} baseMode={baseMode} sysDark={sysDark} changeBase={changeBase} toggleContrast={toggleContrast}
          muted={muted} setMuted={setMuted} reminders={reminders} tracks={tracks} scores={scores} week={week} best={bestProctor} review={reviewQueue} targetReview={selectTargetedReview(reviewQueue.questions, memoryItems)} onTargetedAnswer={logQuickAnswer}
          onMemoryAnswer={answerMemoryCheck} sfx={sfx} lens={lens} savedCount={savedBeats.length}
          readiness={hubPage === 'readiness' ? selectExamReadiness({ tracks, review: reviewQueue, scores, typeAnswers: db.get('kelvin_type_practice_v41', {}), savedUniversal: db.get(UNIVERSAL_KEY, null) }) : null}
          onReadinessAction={readinessAction} onReadinessExam={readinessExam}
          primaryLabel={hubPrimaryLabel} showGuideHistory={hubParents.includes('guide')} onGuideAction={followGuide} guideContext={{ activeTrail, doneCount,
            currentView: tab, labTool: labTab, labFigure, nextTypeLesson: trailProgress?.next,
            assessmentLocked: (examOpen && examMode === 'proctor') || universal === 'exam',
            completed: activeTrail === 'core' ? doneCount : trailProgress.finished, dueCount: dueBadge,
            hasReview: dueBadge > 0, primaryLabel: hubPrimaryLabel, basicsPrimary, basicsStarted: basicsProgress.phase !== 'overview', online,
            coreChapter: missionTarget.num, nextTitle: typeTrail?.lessons.find(lesson => lesson.id === trailProgress?.next)?.title ?? (!typeTrail && doneCount < CORE_PATH.length ? missionLabel : undefined) }}
          onFeedback={sfx.tap} onReplayBasics={replayFirstVisit} onContinue={continueFromHub} onReview={reviewFromHub} onMemory={event => openMemoryDirectory("study", event)} onMissed={missedFromHub} onSaved={() => chooseHub('saved')}
          onBadges={() => { closeHub(); openUniversal('badges', hubOpener.current); }} />}
        <div className={wide && hubPage ? 'hidden' : 'contents'}>
        {/* TAB 1: PATH */}
        {tab === 'path' && (
          <PageFrame tab="path">
            <PathStart T={T} tracks={tracks} active={activeTrail} onSelect={selectTrail} onLab={openLab} />
            <PathHeroStack compact={typeTrail ? Boolean(trailProgress.resuming) : Boolean(resumed && !basicsPrimary)} hero={<>
              {typeTrail ? (
                <TypePathMissionCard T={T} paged={!wide} track={typeTrail} progress={trailProgress} draft={typeDraft} human={human} handoff={handoff}
                  actionRef={pathAction} onOpen={openTypeMission} onGuide={openKelvinGuide}
                  onMemoryCheck={dueMemory && !trailProgress.resuming && !pathNoticeHidden('practice') ? openMemoryCheck : undefined} remembered={remembered}
                  onDismissReminder={event => dismissPathNotice('practice', event)} onDismissRemembered={event => dismissPathNotice('remembered', event)} />
              ) : <>
                <PathMissionCard T={T} paged={!wide} focus={focus} label={missionLabel}
                  chapter={missionTarget} resumed={resumed} lens={lens} step={drafts[missionTarget.id]?.step ?? 0}
                  actionRef={pathAction}
                  onDaily={doneCount > 0 && !week.today && !resumed && !pathNoticeHidden('practice') ? openDailyPractice : undefined} practiceWeek={week}
                  onMemoryCheck={dueMemory && !resumed && !pathNoticeHidden('practice') ? openMemoryCheck : undefined}
                  remembered={remembered} onDismissRemembered={event => dismissPathNotice('remembered', event)}
                  onDismissReminder={event => dismissPathNotice('practice', event)}
                  showPracticeGoal={!pathNoticeHidden('goal')} onDismissPracticeGoal={event => dismissPathNotice('goal', event)}
                  onGuide={openKelvinGuide}
                  basicsPrimary={basicsPrimary} basicsActionLabel={basicsActionLabel}
                  result={result} onQuickRound={event => openQuickRound(event.currentTarget, true)} onOpen={openMission} onRecall={startRecall} onDismissRecall={event => dismissPathNotice('recall', event)} onDismissResult={dismissPathResult}
                  recallChapter={nextReview} draft={drafts[missionTarget.id]} handoff={handoff}
                  onRetry={e => { sfx.tap(); openPathLesson(result?.id ?? FIRST_MISSION.id, e.currentTarget); }} />

                {result && !result.dismissed && result.id !== FIRST_MISSION.id && !result.courseMission &&
                  <PathNotice T={T} identity={result.needsPractice ? "lessonReview" : "lessonRemembered"} status={!result.needsPractice}
                    title={result.needsPractice ? 'Practice again' : 'Lesson finished'}
                    detail={result.needsPractice ? 'Review this one when you’re ready.' : 'A memory check will help you see what stuck.'}
                    onOpen={result.needsPractice ? event => { sfx.tap(); openPathLesson(result.id, event.currentTarget); } : undefined}
                    onDismiss={dismissPathResult} />}

                {nextReview && !primaryRecall && <PathNotice T={T} identity="lessonReview" title="Quick Memory Refresh"
                  onOpen={startRecall} onDismiss={event => dismissPathNotice('recall', event)} />}


              </>}
            </>}>
                <TrailTools T={T} title={typeTrail ? typeTrail.section + ' trail' : 'Core trail'} onOpen={openStudyOptions}
                  units={typeTrail?.units ?? STUDY_UNITS} labels={!typeTrail && human ? HUMAN_CHAPTERS : undefined}
                  unitLabels={!typeTrail && human ? HUMAN_UNITS : undefined} mastery={typeTrail ? trailProgress.mastery : mastery}
                  onWalkthrough={!typeTrail ? event => openGuide('pages34', event.currentTarget) : undefined} />
              {typeTrail ? (
                <PathTrail key={trailView} paged={!wide} T={T} units={typeTrail.units} human={false} typeName={typeTrail.section} mastery={trailProgress.mastery}
                  nowMs={nowMs} missionId={trailProgress.next}
                  resumePreviewId={trailProgress.resuming ? typeTrail.units[0]?.chs[0]?.id : undefined} onChapter={(chapter, opener) => openTypeTrail(chapter.id, opener)} />
              ) : (
              <PathTrail key="core" paged={!wide} T={T} units={STUDY_UNITS} human={human} labels={HUMAN_CHAPTERS} unitLabels={HUMAN_UNITS}
                mastery={mastery} nowMs={nowMs} missionId={basicsPrimary ? undefined : missionTarget.id} resumePreviewId={resumed && !basicsPrimary && focus !== 'recall' && focus !== 'complete' ? 'ch2' : undefined}
                onGuide={openGuide} onTopics={openUnitTopics}
                onChapter={(chapter, opener) => { sfx.tap(); trailOpener.current = opener; setTrailChapter(chapter); }} />
              )}
            </PathHeroStack>
          </PageFrame>
        )}

        {/* TAB 2: REEL */}
        {tab === 'reel' && (
          <PageFrame tab="reel">
            <ReelFeed feed={reelFeed} compact={compactChrome} scrollRef={reelScrollRef} searchJump={reelSearchJump} shareJump={reelShareJump} overlayOpen={anyModal} checks={reelChecks} filter={reelFilter} onFilter={changeReelFilter}
              onDismissUnavailable={unavailableWorksheet ? () => setUnavailableWorksheet(false) : undefined}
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
              onCompare={openCompare} onDetail={(row, opener) => { gasDetailOpener.current = opener; sfx.tap(); setDetailRef(row); }}
              onOpenPressureChart={event => openGuide('pt-reference', event.currentTarget)}
              boilingReference={<BoilingPointTable rows={BOILING_POINT_REFERENCE} T={T} />} />
          </PageFrame>
        )}

        {tab === 'lab' && <LabPage T={T} tool={labTab} onTool={changeLabTool}
          figure={labFigure} onFigure={setLabFigure} ptReading={labPtReading} lens={lens} sfx={sfx} onBack={() => navigateSection('path')}
          pair={comparePair} onPair={setComparePair} />}

        <span className="kelvin-home-edge-wash" aria-hidden="true" />
        <MobileDock T={T} items={STUDY_TABS} section={section} onNavigate={navigateSection} />
        </div>
      </div>

      {/* ==================================================================== */}
      {/* HEAVY BLURRED OVERLAYS & OPAQUE LEGIBLE SHEETS                        */}
      {/* ==================================================================== */}

      <SearchSheet returnFocusRef={searchLaunch} open={searchOpen} onClose={() => setSearchOpen(false)}
        T={T} sfx={sfx} query={searchQ} setQuery={setSearchQ} scope={searchScope} setScope={setSearchScope} hits={searchHits} human={human}
        onAsk={() => { setSearchOpen(false); openKelvinGuide({ currentTarget: searchLaunch.current }); }}
        onBrowse={() => { setSearchOpen(false); navigateTab('path', { top:true }); }}
        onChoose={(hit) => {
          sfx.tap();
          setSearchOpen(false);
          if (hit.kind === 'ch') openPathLesson(hit.id, searchLaunch.current);
          else if (hit.kind === 'typeLesson') openTypeTrail(hit.id, searchLaunch.current, hit.section, false, hit.detail);
          else if (hit.kind === 'ref') { gasDetailOpener.current = null; detailFromSearch.current = hit.ref.ref; navigateTab('chart', { top: true }); setDetailRef(hit.ref); }
          else if (hit.kind === 'reel') {
            reelSearchJump.current = hit.id;
            if (!reelFeed.some(entry => entry.beat?.id === hit.id)) setReelFilter('All');
            navigateTab('reel');
          } else { assessmentStudyReturn.current = null; assessmentLaunch.current = searchLaunch.current; setExamResume(false); setInitialQuestionId(hit.id); setExamMode('practice'); setExamDom(hit.dom); setExamOpen(true); }
        }} />

      {compareOpen && <CompareGasSheet pair={comparePair} setPair={setComparePair} T={T} sfx={sfx} lens={lens} returnFocusRef={compareOpener}
        onClose={() => setCompareOpen(false)} />}

      {detailRef && <GasSummary key={detailRef.ref} gas={detailRef} T={T} lens={lens} sfx={sfx} returnFocusRef={gasDetailOpener}
        onClose={() => setDetailRef(null)} />}

      {verbatimCh && <ManualNotesSheet key={verbatimCh.num} chapter={verbatimCh} T={T} lens={lens} sfx={sfx}
        opener={manualOpener} onClose={() => setVerbatimCh(null)} />}

      {storyCatalog && <StoryCatalog T={T} decks={allStories} returnFocusRef={storiesOpener} onClose={() => setStoryCatalog(null)}
        onChoose={deck => openStory(deck, storyCatalog)} />}

      {storyState && <StoryPlayer deck={storyState.deck} chapters={CHAPTERS} opener={storyState.opener}
        tap={sfx.tap} contrast={T.contrast}
        onClose={() => setStoryState(null)}
        onChapter={id => { openPathLesson(id, storyState.opener); setStoryState(null); }} />}

      {/* 7. Active 4-Step Lesson */}
      {lessonChapter && (usesCourseMission(activeChId, drafts[activeChId]) ? (
        <CourseMission key={activeChId} chapter={lessonChapter} readFirst={lessonReadFirst}
          T={T} sfx={sfx} lens={lens} setLens={setLens} draft={drafts[activeChId]} attempt={mastery[activeChId]?.transferRuns ?? 0}
          onSave={saveDraft} onFinish={completeLesson} onClose={lessonDepth.close} depth={lessonDepth} onShowVerbatim={openManual}
          onTopics={showLessonTopics}
          onClassic={() => saveDraft(activeChId, { kind: 'classic', step: 0 })} />
      ) : (
        <LessonModal key={activeChId} ch={lessonChapter} readFirst={lessonReadFirst} T={T} sfx={sfx} lens={lens} setLens={setLens} draft={drafts[activeChId]} missionAttempt={mastery[activeChId]?.transferRuns ?? 0} onSave={saveDraft}
          onFinish={completeLesson} onMiss={(qid) => setMissedIds((m) => (m.includes(qid) ? m : [...m, qid]))}
          onClose={lessonDepth.close} depth={lessonDepth} onShowVerbatim={openManual}
          onTopics={showLessonTopics} />
      ))}

      {reviewChapter && reviewWords && <ChoiceSheet T={T} side="right" containPageScroll
        label={reviewChapter.id === FIRST_MISSION.id || missionRecall ? 'One fresh example' : 'Quick Memory Refresh'}
        returnFocusRef={reviewOpener} onClose={closeRecall}
        footer={<button type="button" onClick={closeRecall} className={`kelvin-type-label min-h-[44px] rounded-full w-full px-4 ${T.chip}`}>{reviewPick === null ? 'Not now' : 'Done'}</button>}>
        <p className="kelvin-type-callout">{reviewWords.stem}</p>
        {reviewWords.options.map((option, index) => <AnswerChoice T={T} outcome={answerOutcome(reviewPick !== null, option.ok, reviewPick === index)} key={option.item} disabled={reviewPick !== null}
          onClick={() => answerReview(index)} className={`kelvin-type-callout min-h-11 w-full rounded-2xl p-3 text-left`}>{option.item}</AnswerChoice>)}
        {reviewPick !== null && <p ref={reviewFeedback} tabIndex={-1} role="status" className={`kelvin-type-caption rounded-2xl p-3 ${answerFeedbackSurface(T, reviewWords.options[reviewPick].ok)}`}>{reviewWords.options[reviewPick].ok ? (reviewChapter.id === FIRST_MISSION.id || missionRecall ? 'Remembered. ' : 'Remembered later. ') : 'Worth another look. '}{reviewWords.why}</p>}
      </ChoiceSheet>}
      {topicsUnit && <UnitTopicsSheet unitId={topicsUnit} currentId={activeChId} T={T} lens={lens}
        drafts={drafts} mastery={mastery} opener={topicsOpener} onSelect={selectUnitLesson} onClose={() => setTopicsUnit(null)} />}
      {guideId && <UnitFieldGuide key={guideId} guideId={guideId} T={T} lens={lens} sfx={sfx}
        onChoose={id => { sfx.tap(); guideFromDirectory.current = true; setGuideId(id); }}
        onBack={guideId !== 'index' && guideFromDirectory.current ? () => { sfx.tap(); guideReturn.current = guideId; setGuideId('index'); } : undefined}
        restoreGuide={guideReturn.current} returnFocusRef={guideOpener} onClose={closeGuide}
        basicsProgress={basicsReplay ?? basicsProgress} onBasicsProgress={basicsReplay ? setBasicsReplay : setBasicsProgress} onFinishBasics={finishBasics}
        onContinueBasics={basicsReplay || !canContinueBasics ? undefined : continueBasics} onBasicsMiss={basicsReplay ? undefined : id => queueLearningMiss(basicsRecallId(id))} />}
      {trailChapter && <ChoiceSheet material="clear" T={T} side="center" containPageScroll returnFocusRef={trailOpener} label={human ? HUMAN_CHAPTERS[trailChapter.num - 1] : trailChapter.label}
        subtitle={`Chapter ${trailChapter.num} · ${formatStudyReference(trailChapter.page)}`} className="kelvin-content-sheet"
        onClose={() => setTrailChapter(null)}
        footer={<button type="button" onClick={() => { sfx.tap(); openPathLesson(trailChapter.id, trailOpener.current); setTrailChapter(null); }}
          className="kelvin-choice-press kelvin-type-label kelvin-canvas-control kelvin-glass-clear kelvin-path-lesson-glass min-h-11 w-full rounded-full px-4">
          {drafts[trailChapter.id] ? 'Continue lesson' : mastery[trailChapter.id]?.ts ? 'Review lesson' : 'Open lesson'}
        </button>}>
        <div className="kelvin-checkpoint-summary min-w-0">
          <StudyIllustration chapter={trailChapter.num} compact />
          <p className="kelvin-type-body">{human
            ? (illustrationFor({ chapter: trailChapter.num })?.[0] ?? trailChapter.beats[0].sHook)
            : beatCopy(trailChapter.beats[0], lens)[1]}</p>
        </div>
      </ChoiceSheet>}
      {studyOptions && <StudyOptionsSheet T={T} sfx={sfx} initialPage={studyOptions === 'about' ? 'about' : null} returnFocusRef={studyOptionsLaunch} onClose={() => setStudyOptions(false)}
        onSelect={(id, opener) => {
          setStudyOptions(false);
          switch (id) {
            case 'round': openQuickRound(studyOptionsLaunch.current); break;
            case 'drills': openTypePractice('All'); break;
            case 'proctor': openProctor(); break;
            case 'typeLessons': openUniversal('study'); break;
            case 'typeDrills': openTypePractice('Type I'); break;
            case 'universal': openUniversal('exam'); break;
            case 'badges': openUniversal('badges'); break;
            case 'about':
              sfx.tap();
              returnToStudyAbout.current = true;
              openPathLesson('ch1', opener ?? studyOptionsLaunch.current);
              break;
            case 'warmup': sfx.tap(); setShowWarmup(true); break;
            case 'diagrams': openGuide('index', studyOptionsLaunch.current); break;
            case 'stories': storiesOpener.current = studyOptionsLaunch.current; sfx.tap(); setStoryCatalog(studyOptionsLaunch.current); break;
          }
        }} />}
      {memoryCheck && <NextDayRecallSheet T={T} initialItem={memoryCheck.item} items={memoryItems} lens={lens} sfx={sfx} opener={memoryOpener}
        onClose={closeMemoryCheck} onAnswer={answerMemoryCheck} />}
      {quickRoundOpen && <QuickRound T={T} sfx={sfx} missedIds={missedIds} afterFirstLesson={quickRoundOpen === 'first-lesson'}
        daily={quickRoundOpen === 'daily' ? { dueChapter: nextReview?.num, nextChapter: missionTarget.num, basics: week.count === 0 } : undefined}
        week={week} onCorrectMiss={correctQuickMiss} returnFocusRef={quickRoundLaunch}
        onComplete={completeQuickRound} onClose={() => {
          const restorePath = quickRoundOpen === 'daily' && week.today;
          setQuickRoundOpen(false);
          if (restorePath) requestAnimationFrame(() => pathAction.current?.focus({ preventScroll:true }));
        }}
        onResult={logQuickAnswer} />}
      {universal === 'study'  && <UniversalStudy T={T} sfx={sfx} lens={lens} initialSection={typeStudyEntry} initialLesson={typeStudyLesson} initialDetail={typeStudyDetail} readFirst={returnToTypeDrill.current}
        completed={typeCompleted} setCompleted={setTypeCompleted} onMiss={id => queueLearningMiss(typeRecallId(id))} returnFocusRef={typeEntryFromHandoff ? pathAction : typeTrailLaunch.current ? typeTrailLaunch : studyOptionsLaunch}
        onClose={closeTypeStudy} onPractice={openTypePractice}
        onExam={() => openUniversal('exam', typeEntryFromHandoff ? pathAction.current : typeTrailLaunch.current)} />}
      {universal === 'badges' && <UniversalBadgesSheet T={T} onClose={() => setUniversal(null)} />}
      {universal === 'exam' && <UniversalExam open returnFocusRef={assessmentLaunch} T={T} sfx={sfx} typeBanks={ALL_TYPE_PRACTICE} onComplete={(id, score, evidence) => logScore('universal', id, score, evidence)}
        onClose={() => { setUniversal(null); const returnTo = universalStudyReturn.current; universalStudyReturn.current = null; if (returnTo) restoreStudyReturn(returnTo); }} />}

      {serviceCallOpen && <ServiceCallGate onClose={()=>{setServiceCallOpen(false);if(!wide)setStudyMenuOpen(true);requestAnimationFrame(()=>{const target=serviceCallOpener.current?.isConnected?serviceCallOpener.current:hubOpener.current;target?.focus({preventScroll:true});});}}/>}

      {/* 8. Drills & 25-Q Closed-Book Proctor Sheet */}
      <ExamSheet open={examOpen} resumePractice={examResume} returnFocusRef={assessmentLaunch} initialMode={examMode} initialDomain={examDom} initialQuestionId={initialQuestionId}
        dueLessonCount={reviewQueue.lessons.length} onRecallDue={openRecallFromDrills}
        dueMemoryCount={memoryItems.length} onMemoryDue={() => openMemoryDirectory("drills")}
        onClose={() => {
          setExamOpen(false);
          const returnTo = assessmentStudyReturn.current;
          assessmentStudyReturn.current = null;
          if (returnTo) restoreStudyReturn(returnTo);
          else if (typeStudyEntry && typeStudyEntry === examDom && initialQuestionId) setUniversal('study');
          setInitialQuestionId(null);
        }} T={T} sfx={sfx}
        onComplete={(id, score, evidence) => logScore('core', id, score, evidence)} missedIds={reviewQueue.questions} setMissedIds={setMissedIds} bestProctor={bestProctor} setBestProctor={setBestProctor}
        onTypeMiss={id => { const target = typeReviewTarget(id); if (target) queueLearningMiss(target); }}
        onJumpCh={openDrillChapter} onJumpType={openTypeReviewFromDrills} onNextType={() => openUniversal('study')} />
    </div>
  );
}

function TrailTools({ T, title, units, labels, unitLabels, mastery, onOpen, onWalkthrough }) {
  return <header className="kelvin-path-trail-bar">
    <TrailTool icon={SlidersHorizontal} aria-haspopup="dialog" aria-label="Study options" onClick={onOpen}>Study tools</TrailTool>
    {onWalkthrough && <TrailTool icon={Gauge} aria-haspopup="dialog" aria-label="Cycle, chart & gauges" onClick={onWalkthrough}>Cycle guide</TrailTool>}
    <TrailIndex {...{ T, title, units, labels, unitLabels, mastery }} />
  </header>;
}

export default function App() {
  const [themeMode, setThemeMode] = useStore('kelvin_theme_v41', 'auto');
  const [priorMode, setPriorMode] = useStore('kelvin_theme_base_v1', 'auto');
  const sysDark = useSystemDark();
  const baseMode = themeMode === 'tinted' ? (['auto', 'light', 'dark'].includes(priorMode) ? priorMode : 'auto') : themeMode;
  function changeBase(value) {
    if (themeMode !== 'tinted') setThemeMode(value);
    else setPriorMode(value);
  }
  function toggleContrast() {
    if (themeMode === 'tinted') setThemeMode(baseMode);
    else { setPriorMode(baseMode); setThemeMode('tinted'); }
  }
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
    <KelvinErrorBoundary T={T}>
      <KelvinApp themeMode={themeMode} baseMode={baseMode} sysDark={sysDark} changeBase={changeBase} toggleContrast={toggleContrast} T={T} />
    </KelvinErrorBoundary>
  );
}
