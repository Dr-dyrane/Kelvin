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

export const ROOM_ALARM_EXAMPLE = Object.freeze({
  title: 'An alarm tells you to act, not where to look',
  explanation: 'A fixed detector senses refrigerant in the machinery-room air. The alarm is a safety warning; it doesn’t identify the leaking joint. Finding the source takes a separate, appropriate inspection.',
  reference: 'A room alarm also does not by itself qualify the appliance for the Section 608 inspection exception. The exception has its own monitoring, coverage, and annual audit or calibration requirements.',
});
