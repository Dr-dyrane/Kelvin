// Original later-day checks; separate from all immediate and scored items.
import { BASICS_ROUTE, basicsLookup, basicsRecallId } from './refrigerationBasics.js';
import { UNIVERSAL_LESSONS } from './universalLessons.js';
import { SIGHT_GLASS_REVIEW } from './sightGlassRecall.js';
import { CHILLER_CHART_REVIEW } from './chillerChartRecall.js';

const item = (prompt, right, wrong, why) => ({ prompt, right, wrong, why });
const lookup = basicsLookup(55, [50, 55, 60]);
export const BASICS_DELAYED = {
  cycle: item('Cool air leaves the indoor coil. Did the room heat disappear?', 'No, refrigerant carried it away.', 'Yes, cooling destroys the heat.', 'The refrigerant absorbs heat indoors and releases it outside.'),
  sides: item('Liquid from the condenser passes through a restriction. What happens to its pressure?', 'It falls.', 'It rises.', 'The metering device divides the high-pressure liquid side from the low side.'),
  chart: { prompt: lookup.stem, lookup: lookup.lookup, right: 55, why: lookup.clue },
  tools: item('You are attaching a recovery machine to a manifold. Which hose usually connects the service equipment?', 'The center hose', 'The low-side hose', 'The center hose connects to service equipment; the low-side hose is for low-side pressure.'),
  gauges: item('The suction pipe reads 51°F and its saturation temperature is 42°F. What’s the superheat?', '9°F', '42°F', 'Actual vapor-line temperature minus saturation temperature: 51 − 42 = 9°F.'),
  units: item('A technician has already recovered the refrigerant and is dehydrating the circuit. Which reading can resolve a deep vacuum?', 'A micron reading', 'A regular psig reading', 'Use a micron gauge for a deep vacuum. Recovery and dehydration are different jobs.'),
};
const BASICS_DELAYED_FOLLOW_UPS = {
  cycle: [
    item('On a cooling-only system running normally, the outdoor fan blows air warmer than the air it draws in. Does that mean the system stopped cooling the room?',
      'No. That is where the system releases heat.',
      'Yes. A cooling system should cool the outdoor air too.',
      'The indoor coil absorbs heat from the room. The outdoor coil rejects that heat, so warmer air leaving the outdoor coil is expected during cooling.'),
  ],
  units: [
    item('One work order records the end of refrigerant recovery. Another needs proof of a deep vacuum after repair. Can the recovery log replace the second reading?',
      'No. Use a separate micron reading for dehydration.',
      'Yes. Any completed recovery proves the circuit is dry.',
      'Recovery captures refrigerant. Dehydration removes air and moisture after service. Those are different jobs; a recovery endpoint does not verify a deep dehydration vacuum.'),
  ],
  gauges: [
    item('A worksheet uses the pipe temperature at the evaporator outlet. Its chart temperature comes from pressure farther down the suction line, after a known pressure drop. Can the difference be called outlet superheat?',
      'No. The pressure has to match the point where the temperature was read.',
      'Yes. Any pressure reading on the low side is close enough.',
      'Superheat is the actual vapor temperature minus the vapor saturation temperature for the pressure at that same point. Using a lower pressure from farther down the line can make the calculated outlet superheat look too high.'),
  ],
};
export const TYPE_DELAYED = {
  small: item('A cooler arrives charged, but its refrigerant circuit isn’t factory-sealed. Is 4 lb enough to call it a small appliance?', 'No, factory sealing also matters.', 'Yes, weight alone qualifies it.', 'The small-appliance definition includes factory manufacture, charging and hermetic sealing.'),
  'small-recover': item('Both small appliances use the same modern recovery machine. One compressor operates. Which has the higher percentage target?', 'The one with a working compressor', 'The one with a failed compressor', 'Under the percentage method for modern equipment, the working compressor calls for 90% rather than 80%.'),
  'small-disposal': item('A scrapped freezer has a sticker that says “recovered,” but its supplier has no supporting record. Is the sticker enough?', 'No, verify proper prior recovery.', 'Yes, the sticker alone verifies it.', 'A sticker by itself does not satisfy the safe-disposal verification requirement.'),
  'small-access': item('A fitting closes as you separate the hose. Does that mean the refrigerant inside the fridge has been recovered?', 'No, it just limits loss at the connection.', 'Yes, that proves it is empty.', 'A low-loss fitting limits releases during disconnection; recovery is a different job.'),
  'small-safety': item('Two compact coolers look alike, but one is labeled R‑290. What should determine equipment suitability?', 'The refrigerant and equipment instructions', 'The outside dimensions of the cooler', 'R‑290 is an A3 refrigerant. The label, not cabinet size, guides equipment suitability.'),
  'type2-class': item('One work order is for a field-connected high-pressure split system, the other for a low-pressure chiller. Which fits Type II?', 'The high-pressure split system', 'The low-pressure chiller', 'Type II covers the applicable pressurized stationary systems; a low-pressure chiller is Type III.'),
  'type2-recover': item('A medium-pressure system has a 250 lb full charge. For the standard table with modern equipment, which applies?', '15 in. Hg vacuum', '10 in. Hg vacuum', 'Use the medium-pressure row for charges of at least 200 lb.'),
  'type2-leak': item('Under the covered Section 608 rule, which has the lower annual leak-rate threshold?', 'Comfort cooling', 'Industrial process refrigeration', 'The respective thresholds under this rule are 10% and 30%.'),
  'type2-charge': item('A system leaked 8 lb, and its documented full charge is 80 lb. Which amount describes the full charge?', '80 lb', '8 lb', 'Full charge is what the system needs for normal operation, not the amount lost.'),
  'type2-paper': item('A covered industrial process needs a shutdown to repair the leak. Which usual window applies under the stated Section 608 rule?', '120 days', '30 days', 'A required industrial process shutdown is the reason for the longer window.'),
  'type2-components': item('Which vessel stores liquid after the condenser rather than protecting the compressor inlet?', 'Liquid receiver', 'Suction accumulator', 'The receiver stores liquid. The suction accumulator keeps liquid return away from the compressor.'),
  'type2-pt': item('The suction line reads 57°F and the chart gives 48°F at that pressure. Which number is the superheat?', '9°F', '48°F', 'Subtract the chart temperature from the actual suction-line temperature: 57 − 48 = 9°F.'),
  'type2-snap': item('A refrigerant is listed for retrofits in a different kind of equipment. Can you use that listing for this AC conversion?', 'No. Check the listing for this end use.', 'Yes. A retrofit listing covers every end use.', 'EPA SNAP listings are specific to the end use and to new equipment or retrofit. Check the applicable conditions, too.'),
  'type2-exceptions': item('A leaking section can be isolated from a sound section. Is the leaking-system exception automatically the target for both?', 'No, meet the applicable target on the sound section.', 'Yes, both sections can use the exception.', 'When the exception applies, isolate where possible and evacuate the nonleaking parts to their applicable levels.'),
  'type3-purge': item('A low-pressure chiller operates below surrounding air pressure. Which direction can air move through a leak?', 'Inward', 'Only outward', 'A pressure difference can drive outside air into the chiller.'),
  'type3-recover': item('The work order says standard low-pressure recovery to 25 mm Hg absolute. Can you use 25 in. Hg vacuum as the same value?', 'No, use the stated absolute scale.', 'Yes, both readings mean 25.', 'Millimeters absolute and inches of vacuum are different scales.'),
  'type3-freeze': item('While refrigerant boils during recovery, what can happen to standing water in nearby tubes?', 'It can freeze.', 'It cannot change temperature.', 'Boiling refrigerant absorbs heat from nearby water.'),
  'type3-warm': item('A colleague wants to copy another machine’s test pressure for this low-pressure chiller. Is that a sound starting point?', 'No, use this chiller’s instructions and limits.', 'Yes, test pressures carry across machines.', 'Safe test methods and limits depend on the equipment.'),
  'type3-oil': item('A chiller is at 6 psig before an oil change. Is that within the stated EPA oil-service limit?', 'No, it is above 5 psig.', 'Yes, it is below 25 psig.', 'The oil-service limit is 5 psig; 25 mm Hg absolute is a different recovery value.'),
};

const TYPE_DELAYED_FOLLOW_UPS = {
  // 40 CFR § 82.156(b): alternative endpoints for covered small appliances.
  'small-recover': [
    item('Two covered small appliances are ready to open. One met its applicable recovery percentage. The other never went on a scale, but certified equipment achieved and verified 4 inches Hg vacuum. Which record can satisfy the recovery requirement?',
      'Either record, if its stated endpoint was met.',
      'Only the weighed job; the vacuum method also needs a percentage.',
      'For covered small appliances, the percentage method and 4 inches Hg vacuum are alternatives. Verify the endpoint for the method used; you do not need to meet both.'),
  ],
  // 40 CFR § 82.157(c): compare the annual leak rate to the applicable equipment-use threshold.
  'type2-leak': [
    item('An office AC and a grocery display rack each have a calculated annual leak rate of 15%. Both contain 80 lb of R-22 at full charge and are covered by Section 608. Which one exceeds its threshold?',
      'The office AC only.',
      'Both, because their annual leak rates are the same.',
      'The same rate can cross one threshold and not another. For these covered Section 608 appliances, 15% is above 10% for comfort cooling but below 20% for commercial refrigeration. Below the threshold doesn’t mean there is no leak.'),
  ],
  // EPA evacuation table and WIKA pressure references: an absolute reading does not use local air as zero.
  'type3-recover': [
    item('Two otherwise identical covered low-pressure chillers use the standard recovery rule with no exception. One is at sea level and one is in the mountains. The local vacuum gauges disagree. Does the absolute recovery target change with elevation?',
      'No. The absolute target is the same.',
      'Yes. The absolute target changes with local air pressure.',
      'The standard target is 25 mm Hg absolute. Absolute pressure uses a perfect vacuum as zero. A gauge referenced to surrounding air can read differently when local air pressure is different.'),
  ],
  // Fieldpiece SM480V manual: suction-line temperature minus vapor saturation; use stabilized conditions.
  'type2-pt': [
    item('A worksheet pairs a suction-pipe temperature from startup with a chart temperature found from pressure after the system settled. Both came from the same spot. Can that pair show superheat after the system settled?',
      'No. Pair the pipe temperature and pressure from the settled run.',
      'Yes. Taking both readings at the same spot is enough.',
      'Superheat compares the actual suction-pipe temperature with the vapor saturation temperature at its matching pressure. Readings from the same spot still need to describe the same operating condition.'),
  ],
  // EPA Section 608 Type III topics: distinguish air leaking in from refrigerant leaking out.
  'type3-purge': [
    item('At the same opening on a low-pressure chiller, the pressure inside is below room pressure in the morning and above room pressure in the afternoon. When can that pressure difference push room air in?',
      'Only in the morning.',
      'Both times, because it’s a low-pressure chiller.',
      'Compare the pressures at the opening, not the equipment label. Room air can enter when the chiller pressure there is lower. If the pressure inside is higher, refrigerant can flow out instead.'),
  ],
  // EPA Section 608 test topics, Type III: freeze prevention during evacuation.
  'type3-freeze': [
    item('The chiller’s compressor is off during refrigerant recovery, and water is still standing in the tubes. A coworker says the water is safe because the chiller isn’t running. Are they right?',
      'No. Refrigerant can still boil and cool the water.',
      'Yes. Once the compressor stops, the water cannot freeze.',
      'During recovery, refrigerant can boil and absorb heat from water in the tubes even with the chiller’s compressor off. The compressor switch is not proof of freeze protection; use the chiller maker’s water-side procedure.'),
  ],
  // Copeland application bulletin AE4-1383, p. 34: the circuit illustrates both placements.
  'type2-components': [
    item('A training sketch calls the canister after the evaporator a receiver and the canister after the condenser an accumulator. Are those captions in the right places?',
      'No. The two captions are swapped.',
      'Yes. Both captions are in the right places.',
      'Follow the pipes, not the shape. The suction accumulator belongs between the evaporator and compressor, where it helps keep liquid out of the compressor. The liquid receiver stores liquid after the condenser, before the metering device.'),
  ],
  'type3-oil': [
    item('Yesterday’s oil-change log shows 4 psig before opening a low-pressure chiller. Today the whole chiller is going for disposal and no exception applies. Does that log verify the required evacuation?',
      'No. Verify the standard disposal target separately.',
      'Yes. The oil-change reading also clears it for disposal.',
      'The 5 psig ceiling applies to qualifying oil service. For standard disposal of this low-pressure chiller, Table 1 requires 25 mm Hg absolute. A reading from the prior job does not verify that the disposal target was met.'),
  ],
  'small-disposal': [
    item('A supplier gives a complete signed recovery statement for a discarded freezer. The supplier then confirms it was signed by mistake and regulated refrigerant is still in the freezer. Can the recycler rely on that statement?',
      'No. The recycler can’t treat a known false statement as proof.',
      'Yes. A signed statement with all the fields is enough.',
      'A signature does not make a false statement valid. The final processor must recover any remaining regulated refrigerant or verify proper prior recovery using valid documentation.'),
  ],
  'type2-exceptions': [
    item('Two Type II work orders both note a leak. Which can use the leaking-component recovery exception?',
      'The leak would substantially contaminate the recovered refrigerant at the normal target.',
      'The normal target is reachable without substantial contamination.',
      'A leak by itself isn’t enough. This exception applies if the leak makes the normal target unattainable or would substantially contaminate the recovered refrigerant. When neither condition applies, use the normal requirement.'),
  ],
  'type2-charge': [
    item('Two field-piped systems use the same outdoor unit, but one has a longer liquid line. The installed full charge isn’t documented. Which basis is better?',
      'A calculation for that system’s piping and components',
      'The other system’s full-charge figure because the outdoor units match',
      'Full charge is specific to the installed system. An appropriate calculation can account for piping volume and component sizes; matching outdoor units don’t establish matching full charges.'),
  ],
};

export const typeRecallId = id => 'type-lesson:' + id;
export const learningRecallTopics = Object.freeze(Object.fromEntries([
  [typeRecallId(SIGHT_GLASS_REVIEW.id), { title: SIGHT_GLASS_REVIEW.title, section: 'Type II', item: SIGHT_GLASS_REVIEW.check }],
  [typeRecallId(CHILLER_CHART_REVIEW.id), { title: CHILLER_CHART_REVIEW.title, section: 'Type III', item: CHILLER_CHART_REVIEW.check }],
  ...BASICS_ROUTE.map(({ id, short }) => [basicsRecallId(id), { title: short, section: 'Core', item: BASICS_DELAYED[id], followUps: BASICS_DELAYED_FOLLOW_UPS[id] }]),
  ...Object.entries(UNIVERSAL_LESSONS).flatMap(([section, { lessons }]) => lessons.map(({ id, title }) =>
    [typeRecallId(id), { title, section, item: TYPE_DELAYED[id], followUps: TYPE_DELAYED_FOLLOW_UPS[id] }])),
]));
