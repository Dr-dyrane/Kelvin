const DAY = 86_400_000;

export function lessonStatus(record, now) {
  if (!record?.ts) return 'new';
  if (record.rememberedAt && now - record.rememberedAt < 2 * DAY) return 'remembered';
  if (record.needsPractice ?? record.guessed) return 'practice';
  return 'finished';
}

export function readyForReview(record, now) {
  return Boolean(record?.ts && now - Math.max(record.ts, record.reviewAt ?? 0, record.rememberedAt ?? 0) >= DAY);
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

export const EQUIPMENT_TRANSFERS = [
  { ...EQUIPMENT_CHECK, answer: 0 },
  {
    stem: ['A dehumidifier came filled and sealed at the factory. Its label says exactly 5 lb. Does it count as a small appliance?',
      'A factory-manufactured, factory-charged, hermetically sealed dehumidifier has exactly 5 lb of refrigerant. Is it a small appliance?'],
    options: [
      ['No. It has to be under five pounds.', 'No. The charge must be strictly below 5 lb.'],
      ['Yes. The five-pound limit includes exactly five.', 'Yes. The charge limit is 5 lb or less.'],
    ],
    why: ['Exactly five is within the limit. The factory also filled and sealed the whole loop.',
      'The definition uses an inclusive charge limit of 5 lb or less, alongside the factory manufacture, charging, and sealing requirements.'],
    answer: 1,
  },
  {
    stem: ['A window AC came filled and sealed at the factory. The label says 6 lb. Does it count as a small appliance?',
      'A factory-manufactured, factory-charged, hermetically sealed window air conditioner has a 6 lb charge. Is it a small appliance?'],
    options: [
      ['No. Six pounds is over the limit.', 'No. The charge exceeds the 5 lb limit.'],
      ['Yes. It came filled and sealed.', 'Yes. Factory charging and sealing are sufficient.'],
    ],
    why: ['Being sealed isn’t enough by itself. The charge also has to be five pounds or less.',
      'The factory requirements and the charge limit of 5 lb or less must both be met.'],
    answer: 0,
  },
];
