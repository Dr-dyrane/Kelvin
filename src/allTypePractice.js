import { TYPE_OPTIONS, TYPE_PRACTICE } from './typePracticeBank.js';
import { UNIVERSAL_SCENARIOS } from './universalScenarios.js';
import { REFERENCE_TYPE_CASES } from './referencePracticeCases.js';
import { TYPE_TWO_STUDY_CASES } from './typeTwoStudyCases.js';

export const ALL_TYPE_PRACTICE = Object.freeze(Object.fromEntries(TYPE_OPTIONS.map(section => [
  section, Object.freeze([...TYPE_PRACTICE[section], ...UNIVERSAL_SCENARIOS[section]]),
])));

// Keep ALL_TYPE_PRACTICE frozen as the legacy 27-item-per-section exam input.
export const TYPE_STUDY_PRACTICE = Object.freeze(Object.fromEntries(TYPE_OPTIONS.map(section => [
  section, Object.freeze([
    ...ALL_TYPE_PRACTICE[section],
    ...(section === 'Type II' ? TYPE_TWO_STUDY_CASES : []),
    ...REFERENCE_TYPE_CASES.filter(item => item.section === section),
  ]),
])));

export function nextExpandedTypeQuestion(section, answers) {
  if (!Object.hasOwn(TYPE_STUDY_PRACTICE, section)) return 0;
  const i = TYPE_STUDY_PRACTICE[section].findIndex(({ id }) => !Number.isInteger(answers[id]));
  return Math.max(0, i);
}


export function exactTypePracticeIndex(section, questionId) {
  return Object.hasOwn(TYPE_STUDY_PRACTICE, section)
    ? TYPE_STUDY_PRACTICE[section].findIndex(({ id }) => id === questionId)
    : -1;
}
