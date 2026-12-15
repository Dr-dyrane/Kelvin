import { HEAT_REEL_GATES, HEAT_SPOTLIGHT_REELS, REEL_REINFORCEMENT, REEL_REINFORCEMENT_GATES } from './reelLessons.js';
import { formatStudyReference } from './studyCopy.js';
import { CHAPTERS, CORE_PATH, REEL_BEATS, REFLEX_GATES, STORY_DECKS } from './syllabus.js';
import { EXAM_BANK } from './examBank.js';
import { getStoryCollections } from './storyCollections.js';
import { searchCoreDrills } from './coreDrills.js';
import { matchesRefrigerantQuery, normalizeRefrigerantQuery, REFRIGERANTS } from './refrigerants.js';
import { HUMAN_BEATS, LESSON_WORDS } from './humanLessons.js';
import { HUMAN_CHAPTERS } from './humanPractice.js';
import { STUDY_NOTES } from './studySupplements.js';
import { lessonStatus, readyForReview } from './lessonProgress.js';

export const STUDY_UNITS = ['u1', 'u2', 'u3', 'u4', 'u5'].map((uId) => {
  const chs = CORE_PATH.filter((c) => c.uId === uId);
  return { uId, title: chs[0].uTitle, tone: chs[0].tone, chs };
});

export function selectStudyProgress({ mastery, drafts, nowMs, reviewId }) {
  const doneCount = CORE_PATH.filter((chapter) => mastery[chapter.id]?.ts).length;
  const rememberedCount = CORE_PATH.filter((chapter) => lessonStatus(mastery[chapter.id], nowMs) === 'remembered').length;
  const dueList = CORE_PATH.filter((chapter) => readyForReview(mastery[chapter.id], nowMs));
  const nextReview = dueList[0];
  const reviewChapter = CORE_PATH.find((chapter) => chapter.id === reviewId);
  const resumed = CORE_PATH.filter((chapter) => drafts[chapter.id]).sort((a, b) => drafts[b.id].updatedAt - drafts[a.id].updatedAt)[0];
  const missionTarget = resumed || CORE_PATH.find((chapter) => !mastery[chapter.id]?.ts) || nextReview || CORE_PATH[0];
  const completionPct = Math.round((doneCount / CORE_PATH.length) * 100);
  return { doneCount, rememberedCount, dueList, nextReview, reviewChapter, resumed, missionTarget, completionPct };
}

export function selectStories(dueList, missedIds, human) {
  const focus = dueList.slice(0, 3).map((c) => [`Recall Ch ${c.num}`, c.trap, c.num]);
  missedIds.slice(0, 3).forEach((qid) => { const q = EXAM_BANK.find((x) => x.id === qid); if (q) focus.push([q.dom, q.trap, q.chNum]); });
  const items = focus.length ? focus.slice(0, 5) : [
    ['No Silicone w/ HFO','Silicone elastomer gaskets fail with HFOs — check SDS!',15],['Pitch ≠ 80% Fill','Recovery pitch NEVER controls cylinder fill — use scale/float.',16],
    ['Disposal records','For this rule, the full charge is more than 5 lb and less than 50 lb. Model and serial numbers aren’t required.',14],['Lost 608 Card','Request replacement cards from your certifying org — NOT EPA.',13]
  ];
  const decks = [...STORY_DECKS, { id: 'focus', label: 'Focus', ring: 'from-[#0A84FF] via-[#E11D48] to-[#F59E0B]', items }];
  const collections = getStoryCollections(human);
  if (!human) return [...decks, ...collections];
  const names = { traps: 'Easy mix-ups', nums: 'Worth knowing', a2l: 'Read the label', glide: 'Mixes & oil', focus: 'Refresh' };
  return [...decks.map((deck) => ({
    ...deck, label: names[deck.id],
    items: deck.items.map(([, , chapter], index) => {
      const beat = index % 2;
      const art = chapter < 2 ? undefined : `c${chapter}_${chapter === 2 ? 2 : beat + 1}`;
      return [...HUMAN_BEATS[chapter][beat], chapter, art];
    })
  })), ...collections];
}

export function selectReelFeed(reelFilter, savedBeats) {
  const all = [...REEL_BEATS, ...REEL_REINFORCEMENT];
  const heat = reelFilter === 'Heat';
  const base = heat ? [...HEAT_SPOTLIGHT_REELS, ...all.filter(b => b.num >= 5 && b.num <= 8 && !HEAT_SPOTLIGHT_REELS.includes(b))]
    : reelFilter === 'Intro' ? all.filter((b) => b.num <= 8) : reelFilter === 'Core' ? all.filter((b) => b.num >= 9) : reelFilter === 'Saved' ? all.filter((b) => savedBeats.includes(b.id)) : all;
  const out = [];
  base.forEach((beat, i) => {
    out.push({ type: 'beat', beat });
    if ((i + 1) % 4 !== 0) return;
    const index = Math.floor(i / 4);
    if (heat && !HEAT_REEL_GATES[index]) return;
    const review = heat ? HEAT_REEL_GATES[index] : REEL_REINFORCEMENT_GATES[index - Math.floor(REEL_BEATS.length / 4)];
    out.push({ type: 'gate', gateId: `g_${i}`, gate: REFLEX_GATES[index % REFLEX_GATES.length], review });
  });
  return out;
}

export function selectRefrigerants(chartFilter, chartQ) {
  const q = normalizeRefrigerantQuery(chartQ);
  return REFRIGERANTS.filter((r) => {
    const ok = chartFilter === 'All' || (chartFilter === 'A2L' && r.ashrae.includes('2L')) || (chartFilter === 'A3' && r.ashrae === 'A3')
      || (chartFilter === 'HFO' && r.family.includes('HFO')) || (chartFilter === 'HFC' && r.family === 'HFC')
      || (chartFilter === 'CFC/HCFC' && r.family.includes('CFC')) || (chartFilter === 'Natural' && (r.family === 'HC' || r.family === 'Inorganic'));
    return ok && matchesRefrigerantQuery(q, r.ref, r.name, r.family, r.ashrae, r.use);
  });
}

export function selectSearchHits(searchScope, searchQ, human) {
  const q = searchQ.trim().toLowerCase();
  const gasQuery = normalizeRefrigerantQuery(searchQ);
  const chs = (searchScope === 'All' || searchScope === 'Chapters')
    ? CHAPTERS.filter((c) => (!q ? c.num !== 1 : `${c.label} ${c.source} ${c.bayCue} ${HUMAN_CHAPTERS[c.num - 1]} ${LESSON_WORDS[c.num].flat().join(' ')} ${(STUDY_NOTES[c.num] ?? []).join(' ')}`.toLowerCase().includes(q))).map((c) => ({ kind: 'ch', id: c.id, badge: `Chapter ${c.num}`, title: `${human ? HUMAN_CHAPTERS[c.num - 1] : c.label} (${formatStudyReference(c.page)})`, sub: human ? c.beats[0].sHook : c.trap })) : [];
  const gases = (searchScope === 'All' || searchScope === 'Gases')
    ? REFRIGERANTS.filter((r) => matchesRefrigerantQuery(gasQuery, r.ref, r.name, r.ashrae, r.use)).map((r) => ({ kind: 'ref', ref: r, badge: r.ashrae, title: human ? r.ref : `${r.ref} • GWP ${r.gwp}`, sub: human ? r.use : r.rule })) : [];
  const qs = (searchScope === 'All' || searchScope === 'Exam Qs')
    ? searchCoreDrills(q) : [];
  return [...chs.slice(0, 6), ...gases.slice(0, 6), ...qs.slice(0, 6)];
}
