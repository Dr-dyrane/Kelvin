import { CORE_DRILLS } from './coreDrills.js';
import { EXAM_BANK, shuffleDet } from './examBank.js';
import { ALL_TYPE_PRACTICE, TYPE_STUDY_PRACTICE } from './allTypePractice.js';
import { hydrateUniversal, questionKey, SECTIONS, PER_SECTION } from './universalExam.js';
import { recallTitle, recallSection, recallCasesFor } from './recallCases.js';

// Readiness is evidence, not a predicted certification score. Only completed
// tests, actual saved drill answers and due memory items contribute.
const banks = { Core: CORE_DRILLS, ...TYPE_STUDY_PRACTICE };
const examBanks = { Core: EXAM_BANK, ...ALL_TYPE_PRACTICE };
const bySection = new Map(Object.entries(banks).map(([section, bank]) => [section, new Map(bank.map(q => [q.id, q]))]));
const validAnswerIndex = (q, value) => Number.isInteger(value) && value >= 0 && value < q.opts.length;

export function coreAssessmentEvidence(pool, answers, seed) {
  const missedIds = [];
  let answered = 0, correct = 0;
  for (const q of pool) {
    const chosen = answers?.[q.id];
    if (!validAnswerIndex(q, chosen)) continue;
    answered++;
    if (shuffleDet(q.opts, `${q.id}_${seed}`)[chosen].ok) correct++;
    else missedIds.push(q.id);
  }
  return [{ name: 'Core', correct, answered, missedIds }];
}

export function universalAssessmentEvidence(pools, answers) {
  return pools.map((pool, i) => {
    let answered = 0, correct = 0;
    const missedIds = [];
    for (const q of pool) {
      const chosen = answers?.[questionKey(i, q.id)];
      if (!q.opts.includes(chosen)) continue;
      answered++;
      if (chosen === q.opts[0]) correct++;
      else missedIds.push(q.id);
    }
    return { name: SECTIONS[i], correct, answered, missedIds };
  });
}

export function validAssessmentEvidence(kind, score, value) {
  const names = kind === 'core' ? ['Core'] : kind === 'universal' ? SECTIONS : [];
  return Array.isArray(value) && names.length > 0 && value.length === names.length
    && value.every((section, i) => section?.name === names[i]
      && Number.isInteger(section.correct) && Number.isInteger(section.answered)
      && section.correct >= 0 && section.answered >= section.correct && section.answered <= PER_SECTION
      && Array.isArray(section.missedIds) && section.missedIds.length === section.answered - section.correct
      && new Set(section.missedIds).size === section.missedIds.length
      && section.missedIds.every(id => typeof id === 'string' && id.length <= 100))
    && value.reduce((n, section) => n + section.correct, 0) === score;
}

const topicNames = {
  'Rules & Certs': 'Certification rules',
  'PT & Math': 'Pressure and temperature',
  'Cycle & Gauges': 'Cooling cycle and gauges',
  'Ozone & ASHRAE': 'Ozone and safety classes',
  'Blends & Oils': 'Blends and oils',
  'Law & 3 R’s': 'Recovery and refrigerant rules',
  'Vacuum & Safety': 'Vacuum and safety',
  'Tanks & DOT': 'Recovery cylinders',
};

export function selectExamReadiness({ tracks = [], review = {}, scores = [], typeAnswers = {}, savedUniversal = null } = {}) {
  const completedScores = Array.isArray(scores) ? scores : [];
  const latestCore = completedScores.find(entry => entry?.kind === 'core');
  const latestUniversal = completedScores.find(entry => entry?.kind === 'universal');
  const saved = savedUniversal?.submitted === true ? hydrateUniversal(examBanks, savedUniversal) : null;
  const historical = latestUniversal && validAssessmentEvidence('universal', latestUniversal.score, latestUniversal.evidence)
    ? latestUniversal.evidence : saved?.attempt.submitted && (!latestUniversal || latestUniversal.id === saved.attempt.seed)
      ? universalAssessmentEvidence(saved.pools, saved.attempt.answers) : [];
  const sections = SECTIONS.map(name => {
    const track = tracks.find(track => track.title === name);
    const topics = new Map();
    const questions = bySection.get(name);
    const addQuestion = (id, source) => {
      const q = questions.get(id);
      if (!q) return;
      const key = 'drill:' + q.dom;
      const topic = topics.get(key) ?? { key, title: topicNames[q.dom] ?? q.dom, current: new Set(), test: new Set(), practice: new Set(), action: null };
      topic[source].add(id);
      const priority = source === 'current' ? 0 : source === 'test' ? 1 : 2;
      if (!topic.action || topic.action.priority > priority) topic.action = { kind: 'drill', id, section: name, priority };
      topics.set(key, topic);
    };
    if (name === 'Core') {
      for (const id of review.questions ?? []) addQuestion(id, 'current');
    } else {
      for (const q of questions.values()) {
        const picked = typeAnswers?.[q.id];
        if (validAnswerIndex(q, picked) && !shuffleDet(q.opts, q.id + '_type-v1')[picked].ok) addQuestion(q.id, 'practice');
      }
    }
    // The latest submitted test per section, not a live attempt or best score.
    const universal = historical.find(section => section.name === name);
    const useCore = name === 'Core' && latestCore && (!latestUniversal || latestCore.at >= latestUniversal.at);
    const evidence = useCore && validAssessmentEvidence('core', latestCore.score, latestCore.evidence)
      ? latestCore.evidence[0] : useCore ? null : universal ?? null;
    for (const id of evidence?.missedIds ?? []) addQuestion(id, 'test');
    for (const item of review.memory ?? []) {
      if (recallSection(item.id) !== name || !recallCasesFor(item.id)?.[item.variant]) continue;
      const title = recallTitle(item.id);
      if (!title) continue;
      const key = 'memory:' + item.id;
      topics.set(key, { key, title, current: new Set([item.id]), test: new Set(), practice: new Set(), action: { kind: 'memory', id: item.id, section: name, priority: 0 } });
    }
    const ordered = [...topics.values()].sort((a,b) => a.action.priority - b.action.priority
      || b.current.size - a.current.size || b.test.size - a.test.size || b.practice.size - a.practice.size
      || a.title.localeCompare(b.title)).map(({current, test, practice, ...topic}) => ({
        ...topic, current: current.size, test: test.size, practice: practice.size,
      }));
    return {
      name, done: track?.done ?? 0, total: track?.total ?? 0,
      score: evidence?.correct ?? (useCore && Number.isInteger(latestCore.score) && latestCore.score >= 0 && latestCore.score <= PER_SECTION ? latestCore.score : null),
      skipped: evidence ? PER_SECTION - evidence.answered : null,
      source: useCore ? 'Core practice test' : universal ? 'Universal practice' : null,
      topics: ordered,
    };
  });
  const next = sections.flatMap(section => section.topics).sort((a,b) => a.action.priority - b.action.priority || b.current - a.current || b.test - a.test || b.practice - a.practice)[0] ?? null;
  return { sections, next, universalInProgress: Boolean(savedUniversal && savedUniversal.submitted === false && hydrateUniversal(examBanks, savedUniversal)) };
}
