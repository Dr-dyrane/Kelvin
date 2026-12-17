// One offline catalog for lesson discovery. Use stable lesson IDs, not copied
// manual prose or question-bank text. Longer aliases beat broad trade terms.
import { UNIVERSAL_LESSONS } from './universalLessons.js';
import { TYPE_ONE_CHARGE_CUE, TYPE_ONE_VENT_CUE, TYPE_ONE_CYLINDER_CUE, TYPE_ONE_MVAC_SCOPE, TYPE_ONE_DISPOSAL_SCOPE } from './typeOneExamples.js';
import { TYPE_II_VERIFICATION_SCOPE } from './typeTwoRepair.js';
import { CHILLER_MOTHBALL_CUE } from './typeThreeGuides.js';

import { TYPE_II_TANKS, SIGHT_GLASS_DETAIL, SIGHT_GLASS_TITLE, SIGHT_GLASS_CUE } from './typeTwoTanks.js';

const concepts = {
  small: [['small appliance', 'factory sealed', 'hermetically sealed', 'dorm fridge'], 'Charge size alone does not qualify an appliance. It also has to be made, charged, and sealed at the factory.'],
  'small-recover': [['small appliance recovery', 'refrigerator recovery', 'passive recovery', 'system dependent recovery', '4 inches hg vacuum'], 'Distinguish what drives recovery from the target you need to verify. A recovery machine with its own pump does not depend on the appliance compressor.'],
  'small-disposal': [['signed disposal statement', 'disposal record', 'empty sticker', 'scrap yard'], 'An empty sticker is not proof. Learn what a signed record must show and when a supplier contract can apply.'],
  'small-access': [['process stub', 'low loss fitting', 'low loss fittings', 'access fitting'], 'The process stub gives access to the sealed circuit. A low-loss fitting limits release at the connection; it doesn’t recover the charge.'],
  'small-safety': [['refrigerant nameplate', 'appliance nameplate', 'propane fridge', 'isobutane fridge'], 'Read the equipment label first. The unit’s size and appearance don’t tell you what refrigerant or tools belong with it.'],
  'type2-class': [['high pressure appliance', 'high pressure system', 'rooftop unit'], 'Identify the equipment category and exclusions before choosing a Type II rule.'],
  'type2-recover': [['evacuation table', 'type ii recovery target', 'recovery table', '200 lb'], 'To read the standard table, match the pressure class, the full charge, and the recovery equipment’s manufacture date.'],
  'type2-leak': [['leak rate threshold', 'annual leak rate', 'leak rate', 'refrigerant top up'], 'Repeatedly adding refrigerant does not repair a leak. The applicable rule and the equipment’s use determine which threshold to compare.'],
  'type2-charge': [['full charge', 'leak rate denominator', 'charge estimate'], 'Full charge is what the system needs in normal operation, not how much you added today.'],
  'type2-paper': [['follow up verification', 'initial verification', 'repair verification', 'repair window'], 'The initial and follow-up checks verify different things. The worked lesson shows when each one belongs.'],
  'type2-components': [['suction accumulator', 'liquid receiver', 'accumulator', 'receiver tank'], 'Follow the piping: the liquid receiver stores liquid after the condenser; the suction accumulator helps keep returning liquid out of the compressor.'],
  'type2-exceptions': [['leaking component exception', 'major repair', 'isolate the leak'], 'A leaking component and a sound one don’t automatically get the same recovery target. Start by separating the two cases.'],
  'type2-pt': [['matching gauge and clamp', 'outlet superheat', 'suction superheat', 'pressure and clamp'], 'Use pressure and pipe temperature from the same place and operating condition. The lesson shows how they work together.'],
  'type2-snap': [['retrofit', 'snap listing', 'new equipment or retrofit'], 'A listing for new equipment does not automatically cover a retrofit. Check the end use and the listing conditions.'],
  'type3-purge': [['purge unit', 'chiller purge', 'purging', 'noncondensables', 'non condensables', 'air infiltration'], 'A low-pressure chiller can draw room air in. The purge removes air and other noncondensables; frequent purging doesn’t locate a leak or measure refrigerant loss.'],
  'type3-recover': [['25 mm hg', 'low pressure recovery', 'chiller recovery', 'absolute recovery target'], 'Read the recovery target in the specified absolute units. The same number on a gauge marked in inches of vacuum does not mean the same pressure.'],
  'type3-freeze': [['freeze protection', 'freeze risk', 'water tubes freeze', 'chiller freezing', 'freeze guard', 'pump is on but no flow', 'pump says on but no flow', 'pump on but no water flow'], 'Boiling refrigerant can take heat from water in the tubes, even if the chiller’s compressor is off. A running indicator does not prove water is moving.'],
  'type3-warm': [['chiller leak test', 'chiller test pressure', 'shop air'], 'Use the manufacturer’s procedure and limits for the exact machine. Don’t borrow a test pressure from other equipment.'],
  'type3-oil': [['chiller oil', 'oil service', 'oil change limit', 'refrigerant in oil'], 'Refrigerant can stay dissolved in oil and come out again as conditions change. The oil-service limit and the standard recovery target answer different questions.'],
};
const typeOneVenting = {
  aliases: ['vent r744', 'vent r-744', 'co2 venting', 'carbon dioxide venting', 'r744 venting', 'r-744 venting', 'vent r134a', 'vent r-134a', 'vent a leaking fridge', 'small appliance leak', 'fridge leak repair'],
  answer: TYPE_ONE_VENT_CUE,
};
const focusedConcepts = {
  'small-safety': {
    aliases: ['150 g', '150 gram', '150 grams', '150 gwp', 'a3 charge limit', 'rule 22'],
    answer: TYPE_ONE_CHARGE_CUE,
  },
  small: {
    aliases: ['mvac like', 'excavator cab', 'off road cab', 'off road air conditioning'],
    answer: TYPE_ONE_MVAC_SCOPE,
  },
  'small-disposal': {
    aliases: ['certification for disposal', 'card for disposal', 'dispose of a fridge', 'disposal only'],
    answer: TYPE_ONE_DISPOSAL_SCOPE,
  },
  [TYPE_II_TANKS]: {
    aliases: ['sight glass', 'sightglass', SIGHT_GLASS_TITLE],
    answer: SIGHT_GLASS_CUE,
    detail: SIGHT_GLASS_DETAIL,
    title: SIGHT_GLASS_TITLE,
  },
  'type3-purge': {
    aliases: ['mothball', 'mothballing', 'mothballing a chiller', 'pause the repair clock'],
    answer: CHILLER_MOTHBALL_CUE,
  },
  'type2-paper': {
    aliases: ['follow up verification', 'initial verification test', '35 percent leak rate', '35 leak rate', '200 lb follow up', '200 pounds follow up'],
    answer: TYPE_II_VERIFICATION_SCOPE,
  },
  'small-recover': {
    aliases: ['recovery cylinder pressure', 'cylinder pressure and temperature', 'air in a recovery cylinder', 'contaminated refrigerant', 'contaminated recovery cylinder', 'r-134a cylinder', 'r134a cylinder'],
    answer: TYPE_ONE_CYLINDER_CUE,
  },
};
const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase()
  .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
  .replace(/\btype (3|three)\b/g, 'type iii').replace(/\btype (2|two)\b/g, 'type ii').replace(/\btype (1|one)\b/g, 'type i');
const entryFor = (section, lesson) => {
  const [aliases, answer] = concepts[lesson.id] ?? [[], lesson.learn];
  return { section, id: lesson.id, title: lesson.title, aliases: [lesson.title, ...aliases].map(normalize), answer };
};
const catalog = Object.entries(UNIVERSAL_LESSONS).flatMap(([section, group]) => group.lessons.map(lesson => entryFor(section, lesson)));
const trackIn = q => q.match(/\btype (iii|ii|i)\b/)?.[0];
export function findTypeLessons(query, { browse = false } = {}) {
  const q = normalize(query);
  if (!q) return [];
  const track = trackIn(q);
  const rows = track ? catalog.filter(item => normalize(item.section) === track) : catalog;
  const topic = track ? q.replace(track, '').trim() : q;
  if (!topic) return browse ? rows : [];
  const full = ' ' + topic + ' ';
  return rows.flatMap(item => {
    const rank = alias => alias === topic ? 100 + alias.length : full.includes(' ' + alias + ' ') ? alias.length : 0;
    const options = [focusedConcepts[item.id], item.id === 'small-recover' ? typeOneVenting : null].filter(Boolean);
    const rankedFocus = options.map(focus => ({ focus, score: Math.max(0, ...focus.aliases.map(alias => rank(normalize(alias)))) })).sort((a,b) => b.score - a.score)[0];
    const focusScore = rankedFocus?.score ?? 0;
    const focus = rankedFocus?.focus;
    const score = Math.max(focusScore, ...item.aliases.map(rank));
    return score ? [{ ...item, ...(focusScore === score && focus ? { answer: focus.answer, focused: true, ...(focus.detail ? { detail: focus.detail, title: focus.title } : {}) } : {}), score }] : [];
  }).sort((a,b) => b.score - a.score);
}
