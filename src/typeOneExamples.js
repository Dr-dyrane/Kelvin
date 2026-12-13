import { ESCO_PT_TABLES, ESCO_PT_URL } from './escoPt2026.js';

const gas = 'R-134a';
const temperature = 80;
const measured = 101; // Fictional classroom reading, not a service target.
const table = ESCO_PT_TABLES.find(({ columns }) => columns.includes(gas));
const chartPressure = table.rows.find(([temp]) => temp === temperature)[table.columns.indexOf(gas) + 1];

export const TYPE_ONE_STATIC_EXAMPLE = Object.freeze({
  title: 'Wait for the readings to settle',
  label: 'Worked pressure and temperature example',
  rows: [
    ['Too soon to compare', 'A recovery cylinder marked R-134a has just come in from a hot truck. Its temperature and pressure are still changing. The chart can’t tell you much yet.'],
    ['Compare like with like', `The cylinder contains one known refrigerant (${gas}), with both liquid and vapor present. Once it settles at ${temperature}°F and both readings are steady, the chart shows ${chartPressure} psig but the gauge reads ${measured} psig.`],
  ],
  detail: 'The mismatch can be a clue that air or another contaminant is present, not proof of what’s inside. Keep suspect refrigerant separate and send it to a certified reclaimer rather than mixing or reusing it.',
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


export const TYPE_ONE_TOOL_EXAMPLE = Object.freeze({
  title: 'Two pumps, two jobs',
  label: 'Worked recovery equipment example',
  rows: [
    ['Capture the refrigerant', 'A charged window unit needs to be opened. Use recovery equipment certified for the job to collect its refrigerant. A self-contained machine can move it without help from the appliance compressor.'],
    ['Remove air and moisture', 'A standard vacuum pump has a different job: evacuating air and moisture after recovery. It isn’t a certified recovery machine.'],
  ],
  source: 'https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(b)',
  sourceName: 'EPA small-appliance recovery rule',
});
