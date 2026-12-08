import { TYPE_ONE_PATH } from './typeOnePath.js';
import { UNIVERSAL_LESSONS } from './universalLessons.js';

export const TYPE_LESSON_DRAFT_KEY = 'kelvin_type_lesson_draft_v41';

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
  return {
    section, lessonId: item.id, stage,
    active: Boolean((item.variant || Object.hasOwn(TYPE_ONE_PATH, item.id)) && value.active === true),
    selected: stage === 'check' && ids.includes(value.selected) ? value.selected : null,
    optionOrder,
  };
}

export function openTypeLessonDraft(previous, section, lessonId) {
  return normalizeTypeLessonDraft(previous?.section === section && previous?.lessonId === lessonId
    ? previous : { section, lessonId });
}
