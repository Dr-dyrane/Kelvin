import { ESCO_PT_TABLES, ESCO_PT_URL } from './escoPt2026.js';

const gas = 'R-134a';
const temperature = 70;
const measured = 90; // Fictional classroom reading, not a service target.
const table = ESCO_PT_TABLES.find(({ columns }) => columns.includes(gas));
const chartPressure = table.rows.find(([temp]) => temp === temperature)[table.columns.indexOf(gas) + 1];

export const TYPE_ONE_STATIC_EXAMPLE = Object.freeze({
  title: 'A reading higher than expected',
  label: 'Worked pressure and temperature example',
  rows: [
    ['Known refrigerant', `A training fridge contains ${gas}. It is off, with liquid and vapor together at a stable ${temperature}°F.`],
    ['Chart vs. gauge', `The chart gives ${chartPressure} psig. The gauge reads ${measured} psig. Air is one possibility because it adds pressure without condensing at that temperature.`],
  ],
  detail: 'Use the label and service records to establish what should be inside. One reading is a clue, not proof of air or refrigerant identity.',
  source: `${ESCO_PT_URL}#page=1`,
  sourceName: 'ESCO pressure–temperature chart',
});

export const TYPE_ONE_HEAT_EXAMPLE = Object.freeze({
  title: 'Not flammable doesn’t mean safe to heat',
  label: 'Worked heat safety example',
  rows: [
    ['What the label says', 'The label on this training fridge says R-134a. A learner assumes that means a torch isn’t a concern.'],
    ['What heat can do', 'Very high heat can break down R-134a and form hazardous fumes, including hydrogen fluoride. That’s a different hazard from a refrigerant catching fire.'],
  ],
  source: 'https://www.chemours.com/en/-/media/files/freon/freon-134a-push-bulletin.pdf#page=5',
  sourceName: 'Chemours R-134a safety guidance',
});
