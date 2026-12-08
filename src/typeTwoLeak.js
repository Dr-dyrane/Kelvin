export const TYPE_II_LEAK = 'type2-leak';
export const LEAK_PRACTICE = 'tp-2-8';
export const LEAK_CHOICES = Object.freeze([
  { id: 'top-up', label: 'Add more and close the call' },
  { id: 'look-for-leak', label: 'Investigate for a leak' },
]);
// 40 CFR § 82.157(c)(2). Not the AIM Act thresholds.
export const SECTION_608_LEAK_RATES = Object.freeze([
  ['Comfort cooling and other covered appliances', '10%'],
  ['Commercial refrigeration', '20%'],
  ['Industrial process refrigeration', '30%'],
]);
