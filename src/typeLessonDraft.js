import { TYPE_ONE_PATH } from './typeOnePath.js';
import { UNIVERSAL_LESSONS } from './universalLessons.js';
import { TYPE_II_WORK_ORDER, WORK_ORDER_CASES } from './typeTwoWorkOrder.js';
import { TYPE_II_RECOVERY, isRecoveryCell } from './typeTwoRecovery.js';
import { db } from './appHooks.js';

export const TYPE_LESSON_DRAFT_KEY = 'kelvin_type_lesson_draft_v41';
export const TYPE_LESSON_DRAFTS_KEY = 'kelvin_type_lesson_drafts_v41';

export function normalizeTypeLessonDraft(value) {
  const section = value?.section;
  if (typeof section !== 'string' || !Object.hasOwn(UNIVERSAL_LESSONS, section)) return null;
  const item = UNIVERSAL_LESSONS[section].lessons.find(lesson => lesson.id === value.lessonId);
  if (!item) return null;

  const ids = item.options.map((_, index) => index);
  const savedOrder = value.optionOrder;
  const optionOrder = Array.isArray(savedOrder) && savedOrder.length === ids.length
    && new Set(savedOrder).size === ids.length && savedOrder.every(id => ids.includes(id))
    ? [...savedOrder] : ids.map(id => (id + item.id.length) % ids.length);
  const stage = value.stage === 'check' ? 'check' : 'learn';
  const workOrder = item.id === TYPE_II_WORK_ORDER;
  const recovery = item.id === TYPE_II_RECOVERY;
  const prediction = workOrder && WORK_ORDER_CASES.some(({ id }) => id === value.prediction)
    || recovery && isRecoveryCell(value.prediction) ? value.prediction : null;
  return {
    section, lessonId: item.id, stage,
    ...(workOrder || prediction !== null ? { prediction } : {}),
    active: workOrder ? prediction !== null || stage === 'check'
      : Boolean(recovery && prediction !== null || (item.variant || Object.hasOwn(TYPE_ONE_PATH, item.id)) && value.active === true),
    selected: stage === 'check' && ids.includes(value.selected) ? value.selected : null,
    optionOrder,
  };
}

export function openTypeLessonDraft(previous, section, lessonId) {
  return normalizeTypeLessonDraft(previous?.section === section && previous?.lessonId === lessonId
    ? previous : { section, lessonId });
}

function readTrailDrafts(storage) {
  const archive = storage.get(TYPE_LESSON_DRAFTS_KEY, {});
  const legacy = normalizeTypeLessonDraft(storage.get(TYPE_LESSON_DRAFT_KEY, null));
  const drafts = Object.fromEntries(Object.keys(UNIVERSAL_LESSONS).flatMap(section => {
    const current = normalizeTypeLessonDraft(archive?.[section]);
    return current?.section === section ? [[section, current]] : [];
  }));
  if (legacy) drafts[legacy.section] = legacy;
  return { drafts, legacy };
}

export function readTypeTrailDraft(section = null, storage = db) {
  const { drafts, legacy } = readTrailDrafts(storage);
  if (section) return Object.hasOwn(drafts, section) ? drafts[section] : null;
  return legacy ?? Object.values(drafts)[0] ?? null;
}

export function writeTypeTrailDraft(section, value, storage = db) {
  const { drafts, legacy } = readTrailDrafts(storage);
  const draft = normalizeTypeLessonDraft(value);
  if (draft?.section === section) {
    drafts[section] = draft;
    storage.set(TYPE_LESSON_DRAFT_KEY, draft);
  } else if (value === null) {
    delete drafts[section];
    if (legacy?.section === section) storage.set(TYPE_LESSON_DRAFT_KEY, Object.values(drafts)[0] ?? null);
  } else return;
  storage.set(TYPE_LESSON_DRAFTS_KEY, drafts);
}
