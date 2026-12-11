// Teaching excerpt from § 82.156(a), Table 1, on/after Nov 15, 1993.
// These rows do not supply values for other equipment dates or exceptions.
export const TYPE_II_RECOVERY = 'type2-recover';
export const RECOVERY_PRACTICE = 'tp-2-4';
export const RECOVERY_COLUMNS = Object.freeze(['Under 200 lb', '200 lb or more']);
export const RECOVERY_ROWS = Object.freeze([
  { pressure: 'High pressure', cells: [{ id: 'high-under', vacuum: 0 }, { id: 'high-over', vacuum: 10 }] },
  { pressure: 'Medium pressure', cells: [{ id: 'medium-under', vacuum: 10 }, { id: 'medium-over', vacuum: 15 }] },
]);
// Reference only: the full set of non-low-pressure rows from Table 1.
export const TYPE_II_TABLE_ONE = Object.freeze([
  { label: 'Very high pressure', before: 0, after: 0 },
  { label: 'High pressure · under 200 lb', before: 0, after: 0 },
  { label: 'High pressure · 200 lb or more', before: 4, after: 10 },
  { label: 'Medium pressure · under 200 lb', before: 4, after: 10 },
  { label: 'Medium pressure · 200 lb or more', before: 4, after: 15 },
]);
export const RECOVERY_WORKED_CELL = RECOVERY_ROWS[0].cells[0].id;
export const isRecoveryCell = id => RECOVERY_ROWS.some(({ cells }) => cells.some(cell => cell.id === id));
