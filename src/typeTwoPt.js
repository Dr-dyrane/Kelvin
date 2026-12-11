import { ESCO_PT_TABLES } from './escoPt2026.js';

export const TYPE_II_PT = 'type2-pt';
export const PT_REFRIGERANT = 'R-410A';
const table = ESCO_PT_TABLES.find(({ columns }) => columns.includes(PT_REFRIGERANT));
const column = table.columns.indexOf(PT_REFRIGERANT) + 1;
export const TYPE_II_PT_ROWS = Object.freeze(table.rows
  .filter(([temp]) => temp >= 35 && temp <= 50)
  .map(row => Object.freeze({ temp: row[0], pressure: row[column] })));

function workedCase(temp, pipe) {
  const { pressure } = TYPE_II_PT_ROWS.find(row => row.temp === temp);
  return Object.freeze({ temp, pressure, pipe, difference: pipe - temp });
}
export const TYPE_II_PT_EXAMPLE = workedCase(40, 52);
export const TYPE_II_PT_CHECK = workedCase(45, 60);
export const isTypeTwoPtPrediction = value => value === TYPE_II_PT_EXAMPLE.temp;
