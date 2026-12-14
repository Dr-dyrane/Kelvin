import { CORE_PATH } from './syllabus.js';
import { HUMAN_CHAPTERS, HUMAN_UNITS } from './humanPractice.js';

const identityByChapter = {
  2: 'equipment', 3: 'exam', 4: 'question', 5: 'cycle', 6: 'ptTable', 7: 'pressure',
  8: 'refrigerant', 9: 'ozone', 10: 'safety', 11: 'blend', 12: 'storyOil',
  13: 'chapter', 14: 'storyRecovery', 15: 'vacuum', 16: 'tank',
};

export function unitTopics(unitId, lens = 'simple') {
  const chapters = CORE_PATH.filter(chapter => chapter.uId === unitId);
  if (!chapters.length) return null;
  const plain = lens !== 'exam';
  return {
    title: plain ? HUMAN_UNITS[unitId] ?? chapters[0].uTitle : chapters[0].uTitle,
    lessons: chapters.map(chapter => ({
      id: chapter.id,
      number: chapter.num,
      title: plain ? HUMAN_CHAPTERS[chapter.num - 1] ?? chapter.label : chapter.label,
      identity: identityByChapter[chapter.num] ?? 'chapter',
    })),
  };
}
