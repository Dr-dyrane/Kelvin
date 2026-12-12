import { typeRecallId } from './learningRecall.js';

// Match the same skill, not just the same certification section. A question
// without a close transfer example stays in its ordinary practice lane.
export const TYPE_REVIEW_GROUPS = Object.freeze({
  small: ['tp-1-1', 'tp-1-2', 'uni-1-1'],
  'small-recover': ['tp-1-3', 'tp-1-4', 'uni-1-15'],
  'small-disposal': ['tp-1-8', 'uni-1-7'],
  'small-access': ['tp-1-12'],
  'small-safety': ['uni-1-12', 'uni-1-14'],
  'type2-class': ['tp-2-1'],
  'type2-recover': ['tp-2-2', 'tp-2-3', 'tp-2-4', 'uni-2-1', 'uni-2-2', 'uni-2-3'],
  'type2-leak': ['tp-2-8', 'tp-2-9', 'uni-2-14'],
  'type2-paper': ['uni-2-15'],
  'type2-components': ['tp-2-10', 'uni-2-11'],
  'type2-exceptions': ['tp-2-7', 'uni-2-4'],
  'type3-purge': ['tp-3-3', 'uni-3-2'],
  'type3-recover': ['tp-3-6', 'uni-3-6', 'uni-3-7'],
  'type3-freeze': ['tp-3-8', 'uni-3-9'],
  'type3-oil': ['tp-3-12', 'uni-3-12'],
});
const targets = new Map(Object.entries(TYPE_REVIEW_GROUPS).flatMap(([lesson, ids]) =>
  ids.map(id => [id, typeRecallId(lesson)])));
export const typeReviewTarget = id => targets.get(id);
