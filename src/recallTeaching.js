import { BASICS_ROUTE, basicsRecallId } from './refrigerationBasics.js';
import { UNIVERSAL_LESSONS } from './universalLessons.js';
import { typeRecallId } from './learningRecall.js';
import { QUICK_REVIEW } from './quickReview.js';
import { SIGHT_GLASS_REVIEW } from './sightGlassRecall.js';
import { CHILLER_CHART_REVIEW } from './chillerChartRecall.js';
import { TYPE_II_ISOLATION, ISOLATION_REVIEW_LEAD } from './typeTwoIsolation.js';

const typeStudyLeads = {
  'type2-leak': 'Use the equipment’s purpose to pick the threshold before comparing it with the calculated annual rate. Under the named Section 608 rule, comfort cooling uses 10% and commercial refrigeration uses 20%.',
  'type3-recover': 'The standard low-pressure recovery target is 25 mm Hg absolute. An absolute scale starts at a perfect vacuum; a relative vacuum gauge compares the chiller with the air around it.',
  'type2-pt': 'The suction gauge gives pressure, the chart gives vapor saturation temperature for that pressure, and the clamp gives the actual pipe temperature. To find superheat, the pressure and pipe readings must describe the same point under the same operating conditions.',
  'type3-freeze': 'Follow the heat: refrigerant that boils during recovery can absorb heat from standing water in the tubes, even when the chiller’s compressor is not running.',
  'type2-components': 'Follow each pipe: the liquid receiver comes after the condenser. The suction accumulator is on the return line to the compressor, where it helps stop a sudden rush of liquid.',
  'type3-oil': 'A qualifying oil change and standard disposal have different pressure rules. An oil-service reading does not verify the evacuation required for disposal.',
  [TYPE_II_ISOLATION]: ISOLATION_REVIEW_LEAD,
  'small-disposal': 'The final recycler must recover what remains or verify proper prior recovery. Even a signed statement cannot be accepted if there’s reason to believe it’s false.',
};

const teachingById = Object.freeze(Object.fromEntries([
  [typeRecallId(SIGHT_GLASS_REVIEW.id), { kind:'type', domain:'type2', item:SIGHT_GLASS_REVIEW }],
  [typeRecallId(CHILLER_CHART_REVIEW.id), { kind:'type', domain:'type3', item:CHILLER_CHART_REVIEW }],
  ...BASICS_ROUTE.map(item => [basicsRecallId(item.id), { kind:'basics', item, studyLead:item.id === 'gauges' ? 'Subtract the vapor saturation temperature from the actual pipe temperature. The chart pressure and pipe temperature must describe the same point.' : undefined }]),
  ...Object.values(UNIVERSAL_LESSONS).flatMap(({ domain, lessons }) => lessons.map(item =>
    [typeRecallId(item.id), { kind:'type', domain, item, studyLead:typeStudyLeads[item.id] }])),
  ...Object.entries(QUICK_REVIEW).map(([num, item]) => ['core-case-' + num, { kind:'core', item }]),
]));

export function recallTeachingFor(id) {
  return Object.hasOwn(teachingById, id) ? teachingById[id] : null;
}
