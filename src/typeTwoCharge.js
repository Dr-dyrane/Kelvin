export const TYPE_II_CHARGE = 'type2-charge';
export const CHARGE_PRACTICE = 'tp-2-3';
export const CHARGE_EXAMPLE = Object.freeze({
  added: 6,
  full: 80,
  get refillPercent() { return 100 * this.added / this.full; },
});
export const CHARGE_CHOICES = Object.freeze([
  { id: 'added', label: 'Added today' },
  { id: 'full', label: 'Documented full charge' },
]);
