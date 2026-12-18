import { ESCO_PT_TABLES, ESCO_PT_URL } from './escoPt2026.js';

export const TYPE_ONE_MVAC_SCOPE = 'A qualifying off-road cab air conditioner is MVAC-like, not Type I, even if it holds less than 5 lb. To service it, use the Type II or approved motor-vehicle certification route under § 82.161.';
export const TYPE_ONE_DISPOSAL_SCOPE = 'Preparing a covered small appliance only for disposal does not require a Type I card. It still requires proper recovery or verification of prior recovery; this exception does not cover repair.';
export const TYPE_ONE_PASSIVE_SCOPE = 'Certified system-dependent equipment can be used for a covered small appliance when it is suitable for the job. The separate general limit uses full charge: above 15 lb, system-dependent equipment must be permanently attached as a pump-out unit.';

export const TYPE_ONE_CHARGE_CUE = '150 g (about 5.3 oz) is a charge mass per separate circuit under the UL standard cited in SNAP Rule 22 for qualifying new household units using R-600a, R-290, or R-441A. It is not a universal A3 limit, the specified charge for every fridge, or the separate 150 GWP limit.';
export const TYPE_ONE_VENT_CUE = 'A 4 lb R-134a fridge is below the federal leak-repair charge thresholds, but that does not allow intentional venting when servicing or disposing of it. R-744 (CO₂) is specifically exempt from the Section 608 venting prohibition; that does not make it safe to release indoors or exempt other refrigerants.';

const gas = 'R-134a';
const temperature = 80;
export const TYPE_ONE_CYLINDER_CUE = 'Compare settled pressure and temperature with the chart for the known refrigerant, with liquid and vapor both present. A mismatch is a clue to contamination, not proof of what is inside.';
const measured = 101; // Fictional classroom reading, not a service target.
const table = ESCO_PT_TABLES.find(({ columns }) => columns.includes(gas));
const chartPressure = table.rows.find(([temp]) => temp === temperature)[table.columns.indexOf(gas) + 1];

export const TYPE_ONE_STATIC_EXAMPLE = Object.freeze({
  title: 'Wait for the readings to settle',
  label: 'Worked pressure and temperature example',
  rows: [
    ['Too soon to compare', 'This recovery cylinder just came off a hot truck. Its temperature and pressure are still changing. Wait before using the chart.'],
    ['Compare like with like', `Once both readings hold steady, use the chart for the known refrigerant: ${gas}. The cylinder contains both liquid and vapor.`],
  ],
  readings: [
    ['Steady temperature', `${temperature}°F`],
    ['Chart', `${chartPressure} psig`],
    ['Gauge', `${measured} psig`],
  ],
  detail: TYPE_ONE_CYLINDER_CUE + ' At 80°F, the manual rounds the chart’s 86.7 psig to about 87 psig. Air or another noncondensable can raise pressure, but this test cannot identify the contaminant. If no liquid remains, the saturation chart is not a valid comparison. Keep suspect refrigerant separate and send it to a certified reclaimer rather than mixing or reusing it.',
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

export const TYPE_ONE_RECOVERY_OUTLET_EXAMPLE = Object.freeze({
  title: 'A restriction can raise outlet pressure',
  label: 'Worked recovery machine pressure example',
  rows: [
    ['Trace the outlet', 'A recovery machine pushes refrigerant toward a receiving cylinder. If the inlet valve on that cylinder is closed, the machine’s outlet pressure can rise until its protection stops the machine.'],
    ['Read the clue in context', 'That is pressure while refrigerant is moving, not a settled cylinder reading. The shutoff alone does not tell you that air is in the cylinder.'],
  ],
  detail: 'This is a cause-and-effect example, not a restart procedure. Follow the recovery machine’s instructions for a pressure shutoff.',
  source: 'https://appiontools.com/content/G5Twin_Manual.pdf#page=19',
  sourceName: 'Appion recovery machine troubleshooting example',
});
