import { TYPE_ONE_PATH } from './typeOnePath.js';
import { UNIVERSAL_LESSONS } from './universalLessons.js';
import { TYPE_GUIDES } from './typeGuides.js';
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
  const guide = TYPE_GUIDES[item.id];
  const prediction = guide?.valid(value.prediction) ? value.prediction : null;
  const legacyReveal = Boolean((item.variant || Object.hasOwn(TYPE_ONE_PATH, item.id)) && value.active === true);
  return {
    section, lessonId: item.id, stage,
    ...(guide?.alwaysStorePrediction || prediction !== null ? { prediction } : {}),
    active: prediction !== null || legacyReveal || Boolean(guide?.alwaysStorePrediction && stage === 'check'),
    selected: stage === 'check' && ids.includes(value.selected) ? value.selected : null,
    ...(stage === 'learn' && ids.includes(value.previousSelection) ? { previousSelection: value.previousSelection } : {}),
    optionOrder,
  };
}

export function typeLessonStep(value, stage) {
  return normalizeTypeLessonDraft(stage === 'learn'
    ? { ...value, stage, previousSelection: value?.selected }
    : { ...value, stage, selected: value?.previousSelection });
}

export function openTypeLessonDraft(previous, section, lessonId) {
  return normalizeTypeLessonDraft(previous?.section === section && previous?.lessonId === lessonId
    ? previous : { section, lessonId });
}

function readTrailDrafts(storage) {
  const archive = storage.get(TYPE_LESSON_DRAFTS_KEY, {});
  const legacy = normalizeTypeLessonDraft(storage.get(TYPE_LESSON_DRAFT_KEY, null));
  const groups = Object.fromEntries(Object.keys(UNIVERSAL_LESSONS).map(section => {
    const extras = archive?.otherLessons?.[section];
    const candidates = [legacy, archive?.[section], ...(Array.isArray(extras) ? extras : [])];
    const drafts = new Map();
    for (const candidate of candidates) {
      const draft = normalizeTypeLessonDraft(candidate);
      if (draft?.section === section && !drafts.has(draft.lessonId)) drafts.set(draft.lessonId, draft);
    }
    return [section, drafts];
  }));
  return { groups, legacy };
}

export function readTypeTrailDraft(section = null, storage = db) {
  const { groups, legacy } = readTrailDrafts(storage);
  if (section) return Object.hasOwn(groups, section) ? groups[section].values().next().value ?? null : null;
  return legacy ?? Object.values(groups).find(group => group.size)?.values().next().value ?? null;
}

export function readTypeLessonDraft(section, lessonId, storage = db) {
  const { groups } = readTrailDrafts(storage);
  return Object.hasOwn(groups, section) ? groups[section].get(lessonId) ?? null : null;
}

export function listTypeLessonDrafts(section, storage = db) {
  const { groups } = readTrailDrafts(storage);
  return Object.hasOwn(groups, section) ? [...groups[section].values()] : [];
}

function saveTrailDrafts(groups, latest, storage) {
  const archive = {};
  const extras = {};
  for (const [section, group] of Object.entries(groups)) {
    const [head, ...rest] = group.values();
    if (head) archive[section] = head;
    if (rest.length) extras[section] = rest;
  }
  // Keep the old one-draft-per-track shape readable, including on rollback.
  if (Object.keys(extras).length) archive.otherLessons = extras;
  storage.set(TYPE_LESSON_DRAFTS_KEY, archive);
  storage.set(TYPE_LESSON_DRAFT_KEY, latest ?? Object.values(groups).find(group => group.size)?.values().next().value ?? null);
}

export function writeTypeTrailDraft(section, value, storage = db) {
  const { groups, legacy } = readTrailDrafts(storage);
  if (!Object.hasOwn(groups, section)) return;
  const draft = normalizeTypeLessonDraft(value);
  if (draft?.section === section) {
    groups[section].delete(draft.lessonId);
    groups[section] = new Map([[draft.lessonId, draft], ...groups[section]]);
    saveTrailDrafts(groups, draft, storage);
  } else if (value === null) {
    groups[section].clear();
    saveTrailDrafts(groups, legacy?.section === section ? null : legacy, storage);
  }
}

export function finishTypeLessonDraft(section, lessonId, storage = db) {
  const { groups, legacy } = readTrailDrafts(storage);
  if (!Object.hasOwn(groups, section)) return;
  groups[section].delete(lessonId);
  const removedLatest = legacy?.section === section && legacy.lessonId === lessonId;
  saveTrailDrafts(groups, removedLatest ? groups[section].values().next().value : legacy, storage);
}
