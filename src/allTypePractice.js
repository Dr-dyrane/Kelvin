import { TYPE_OPTIONS, TYPE_PRACTICE } from './typePracticeBank.js';
import { UNIVERSAL_SCENARIOS } from './universalScenarios.js';

export const ALL_TYPE_PRACTICE = Object.freeze(Object.fromEntries(TYPE_OPTIONS.map(section => [
  section, Object.freeze([...TYPE_PRACTICE[section], ...UNIVERSAL_SCENARIOS[section]]),
])));

export function nextExpandedTypeQuestion(section, answers) {
  if (!Object.hasOwn(ALL_TYPE_PRACTICE, section)) return 0;
  const i = ALL_TYPE_PRACTICE[section].findIndex(({ id }) => !Number.isInteger(answers[id]));
  return Math.max(0, i);
}


export function exactTypePracticeIndex(section, questionId) {
  return Object.hasOwn(ALL_TYPE_PRACTICE, section)
    ? ALL_TYPE_PRACTICE[section].findIndex(({ id }) => id === questionId)
    : -1;
}
