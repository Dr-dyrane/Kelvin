export const PRACTICE_DAYS_KEY = 'kelvin_practice_days_v1';
export const PRACTICE_TARGET = 3;

export function localDay(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, i) => String(part).padStart(i === 0 ? 4 : 2, '0')).join('-');
}

export function recordPracticeDay(days, at) {
  return [...new Set([...(Array.isArray(days) ? days : []), localDay(new Date(at))])].sort().slice(-30);
}

export function practiceWeek(days, at) {
  const anchor = new Date(at);
  const week = Array.from({ length: 7 }, (_, i) =>
    localDay(new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - i, 12)));
  return { today: days.includes(week[0]), count: week.filter(day => days.includes(day)).length };
}

export function practiceGoalLabel(week) {
  return week.count >= PRACTICE_TARGET ? 'Three-day goal reached' : `${week.count} of ${PRACTICE_TARGET} practice days`;
}
