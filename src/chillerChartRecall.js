import { ptReferenceRows } from './ptReferenceSeries.js';

// Supplemental recall uses a different row from the worked chart example.
const pressureAt75 = ptReferenceRows('R-123').find(row => row.temp === 75).readings[0].reading.label;

export const CHILLER_CHART_REVIEW = Object.freeze({
  id: 'type3-chart-or-rule',
  title: 'Chart reading or recovery target?',
  identity: 'pressure',
  learn: 'The P/T chart pairs a refrigerant’s temperature with its saturation pressure. The EPA evacuation table answers a different question: what recovery level applies to the job?',
  exam: 'For a covered low-pressure appliance under the standard table, with no exception, the recovery target is 25 mm Hg absolute. An R-123 saturation entry is not that target.',
  check: Object.freeze({
    prompt: `An R-123 P/T chart lists ${pressureAt75} at 75°F. For a covered low-pressure chiller with no exception, does that chart entry set the recovery target?`,
    right: 'No. Use the EPA evacuation table.',
    wrong: 'Yes. Use the R-123 saturation pressure.',
    why: 'The chart number describes saturation, not recovery. The EPA table gives 25 mm Hg absolute for the standard low-pressure case.',
  }),
});
