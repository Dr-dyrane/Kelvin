const DAY = 86_400_000;

export function lessonStatus(record, now) {
  if (!record?.ts) return 'new';
  if (record.rememberedAt && now - record.rememberedAt < 2 * DAY) return 'remembered';
  if (record.needsPractice ?? record.guessed) return 'practice';
  return 'finished';
}

export function readyForReview(record, now) {
  return Boolean(record?.ts && now - (record.reviewAt ?? record.rememberedAt ?? record.ts) >= DAY);
}

export function finishLesson(record, now, needsPractice) {
  return { ...record, ts: now, rememberedAt: null, reviewAt: null, needsPractice, guessed: needsPractice };
}

export function reviewLesson(record, now, correct) {
  if (!readyForReview(record, now)) return record;
  return { ...record, reviewAt: now, rememberedAt: correct ? now : null, needsPractice: !correct, guessed: !correct };
}

export const EQUIPMENT_CHECK = {
  stem: ['An ice maker holds three pounds. Its cooling lines are connected on site. Is it a factory-sealed small appliance?',
    'An ice maker has a three-pound refrigerant charge, but its refrigerant circuit is connected in the field. Is it a small appliance under Section 608?'],
  options: [
    ['No. It wasn’t sealed at the factory.', 'No. It was not fully manufactured, charged, and hermetically sealed at the factory.'],
    ['Yes. Three pounds is under the limit.', 'Yes. A refrigerant charge of five pounds or less is sufficient by itself.'],
  ],
  why: ['The weight is only half the rule. The cooling loop also has to leave the factory already sealed.',
    'A small appliance is fully manufactured, charged, and hermetically sealed at the factory, with a charge of five pounds or less.'],
};

export const EQUIPMENT_REVIEW = {
  stem: ['Two coolers each hold four pounds. Which one qualifies as a small appliance?',
    'Two water coolers each contain four pounds of refrigerant. Which meets the Section 608 definition of a small appliance?'],
  options: [['The cooler shipped sealed and already filled.', 'The cooler fully manufactured, charged, and hermetically sealed at the factory.'],
    ['The cooler whose cooling lines were joined on site.', 'The cooler with a refrigerant circuit connected in the field.']],
  why: EQUIPMENT_CHECK.why,
};
