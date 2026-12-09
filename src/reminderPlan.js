export const REMINDERS_KEY = 'kelvin_reminders_v1';
export const DEFAULT_REMINDERS = { days: [1,2,3,4,5], time: '18:00', quietStart: '21:00', quietEnd: '07:00' };
const names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const TIME = /^(?:[01]\d|2[0-3]):(?:00|15|30|45)$/;
export function validateReminderPlan(input) {
  if (!input || !Array.isArray(input.days) || !input.days.length || !input.days.every(d => Number.isInteger(d) && d >= 0 && d <= 6)
    || ![input.time, input.quietStart, input.quietEnd].every(time => TIME.test(time))
    || typeof input.zone !== 'string' || input.zone.length > 70) return null;
  try { new Intl.DateTimeFormat('en', { timeZone: input.zone }); } catch { return null; }
  const { time, quietStart, quietEnd, zone } = input;
  const quiet = quietStart < quietEnd ? time >= quietStart && time < quietEnd : quietStart > quietEnd && (time >= quietStart || time < quietEnd);
  return quiet ? null : { days: [...new Set(input.days)], time, quietStart, quietEnd, zone };
}

export function nextReminderSlot(plan, after, lastDay = '') {
  const date = new Intl.DateTimeFormat('en-US', { timeZone: plan.zone, weekday: 'short', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const quarter = 900000;
  const from = Math.ceil(after / quarter) * quarter;
  for (let i = 0; i < 9 * 96; i++) {
    const at = from + i * quarter;
    const p = Object.fromEntries(date.formatToParts(at).map(({type,value}) => [type,value]));
    if (!plan.days.includes(names.indexOf(p.weekday)) || p.hour + ':' + p.minute !== plan.time) continue;
    const day = p.year + '-' + p.month + '-' + p.day;
    if (day !== lastDay) return { at, day };
  }
  return null;
}

export function parseReviewTarget(value) {
  if (typeof value !== 'string' || value.length > 70) return null;
  const [kind,id,extra] = value.split(':');
  if (extra !== undefined) return null;
  if (kind === 'lesson' && /^ch(?:[2-9]|1[0-6])$/.test(id)) return { kind, id };
  if (kind === 'question' && /^(?:q_ch[0-9]+|core-case-[0-9]+|q_[a-z0-9_-]+)$/.test(id)) return { kind, id };
  return null;
}
