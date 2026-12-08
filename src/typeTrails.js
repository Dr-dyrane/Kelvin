import { TYPE_ONE_PATH } from './typeOnePath.js';
import { UNIVERSAL_LESSONS, nextUniversalLesson } from './universalLessons.js';

const TYPE_TRACK = {
  type1: { tone: 'emerald', identities: TYPE_ONE_PATH },
  type2: { tone: 'blue', identities: {
    'type2-class': 'equipment',
    'type2-recover': 'storyRecovery',
    'type2-leak': 'storyTrap',
    'type2-charge': 'tank',
    'type2-paper': 'question',
    'type2-components': 'cycle',
    'type2-exceptions': 'safety',
  } },
  type3: { tone: 'violet', identities: {
    'type3-purge': 'cycle',
    'type3-recover': 'vacuum',
    'type3-freeze': 'hfc',
    'type3-warm': 'pressure',
    'type3-oil': 'storyOil',
  } },
};

export const TYPE_TRAILS = Object.fromEntries(Object.entries(UNIVERSAL_LESSONS).map(([section, group]) => {
  const { domain, label, lessons } = group;
  const { tone, identities } = TYPE_TRACK[domain];
  return [domain, { section, label, lessons, units: [{ uId: domain, title: label, tone,
    chs: lessons.map(({ id, title }, i) => ({ id, label: title, num: i + 1, identity: identities[id]?.identity ?? identities[id] ?? 'chapter' })),
  }] }];
}));

export const TRACKS = [['core', 'Core'], ...Object.entries(TYPE_TRAILS).map(([id, { section }]) => [id, section])];
export const STUDY_TRAILS = [...TRACKS, ['universal', 'Universal']];

export function universalTrailStatus(coreProgress, completed, readDraft) {
  const courses = TRACKS.map(([id, name]) => {
    if (id === 'core') return { id, name, total: coreProgress.total, finished: coreProgress.finished,
      next: coreProgress.next, resuming: coreProgress.resuming, identity: 'chapter' };
    const trail = TYPE_TRAILS[id];
    const status = typeTrailStatus(trail, completed, readDraft(name));
    return { id, name, label: trail.label, identity: trail.units[0].chs[0].identity, total: trail.lessons.length, ...status };
  });
  return {
    courses,
    total: courses.reduce((sum, course) => sum + course.total, 0),
    finished: courses.reduce((sum, course) => sum + course.finished, 0),
    next: courses.find(course => course.resuming && course.next && course.finished < course.total)
      ?? courses.find(course => course.next && course.finished < course.total) ?? null,
  };
}

export function typeTrailStatus(trail, completed, draft) {
  if (!trail) return null;
  const done = trail.lessons.filter(({ id }) => completed[id] === true);
  const resuming = draft?.section === trail.section && trail.lessons.some(({ id }) => id === draft.lessonId)
    && completed[draft.lessonId] !== true;
  return {
    next: resuming ? draft.lessonId : nextUniversalLesson(trail.lessons, completed),
    resuming,
    finished: done.length,
    mastery: Object.fromEntries(done.map(({ id }) => [id, { ts: 1 }])),
  };
}
