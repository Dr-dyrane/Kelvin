import { BASICS_ROUTE, basicsRecallId } from './refrigerationBasics.js';
import { UNIVERSAL_LESSONS } from './universalLessons.js';
import { typeRecallId } from './learningRecall.js';
import { QUICK_REVIEW } from './quickReview.js';

const teachingById = Object.freeze(Object.fromEntries([
  ...BASICS_ROUTE.map(item => [basicsRecallId(item.id), { kind:'basics', item }]),
  ...Object.values(UNIVERSAL_LESSONS).flatMap(({ domain, lessons }) => lessons.map(item =>
    [typeRecallId(item.id), { kind:'type', domain, item }])),
  ...Object.entries(QUICK_REVIEW).map(([num, item]) => ['core-case-' + num, { kind:'core', item }]),
]));

export function recallTeachingFor(id) {
  return Object.hasOwn(teachingById, id) ? teachingById[id] : null;
}
