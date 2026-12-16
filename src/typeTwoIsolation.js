export const TYPE_II_ISOLATION = 'type2-exceptions';
export const ISOLATION_PRACTICE = 'uni-2-4';
export const ISOLATION_CHOICES = Object.freeze([
  { id: 'whole', label: 'Apply it to the whole system' },
  { id: 'leaking', label: 'Use it only for the leaking part' },
]);

// 40 CFR §82.156(a)(2), for the read-only Learn recap.
export const ISOLATION_REVIEW_LEAD = 'A leak alone doesn’t qualify. The exception applies if the leak prevents reaching the normal target or would substantially contaminate the recovered refrigerant.';
