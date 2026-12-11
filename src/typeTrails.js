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
    'type2-pt': 'ptTable',
    'type2-snap': 'safety',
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

export const STUDY_TRAILS = [['core', 'Core'], ...Object.entries(TYPE_TRAILS).map(([id, { section }]) => [id, section])];

export function nextStudyTrack(current, coreProgress, completed, readDraft) {
  const active = Math.max(0, STUDY_TRAILS.findIndex(([id]) => id === current));
  const ordered = [...STUDY_TRAILS.slice(active + 1), ...STUDY_TRAILS.slice(0, active)];
  for (const [id, name] of ordered) {
    if (id === 'core') {
      if (coreProgress.next && coreProgress.finished < coreProgress.total) return { id, name, ...coreProgress };
      continue;
    }
    const trail = TYPE_TRAILS[id];
    const status = typeTrailStatus(trail, completed, readDraft(name));
    if (status.next) return { id, name, next: status.next, resuming: status.resuming };
  }
  return null;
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
