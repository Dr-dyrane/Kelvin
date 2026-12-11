import { TYPE_II_SNAP, SNAP_AC_SOURCE } from './typeTwoSnap.js';
import { ESCO_PT_URL } from './escoPt2026.js';
import { TYPE_II_PT, TYPE_II_PT_CHECK as ptCheck } from './typeTwoPt.js';

const cfr = n => 'https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F/section-82.' + n;
const epa = slug => 'https://www.epa.gov/section608/' + slug;
const lesson = (id, title, learn, exam, prompt, options, reason, source, variant, action, detail) =>
  ({ id, title, learn, exam, prompt, options, reason, source, variant, action, detail });

export const UNIVERSAL_LESSONS = {
  'Type I': {
    domain: 'type1', label: 'Small appliances', example: 'Dorm fridges and window units',
    lessons: [
      lesson('small', 'What counts as small?', 'A dorm fridge arrives sealed. A mini-split is connected on site. Same weight, different rules.', 'A small appliance is fully manufactured, charged, and hermetically sealed at the factory with 5 lb or less of refrigerant.',
        'Both units hold 4 lb. Which is a small appliance?', ['The factory-sealed dorm fridge', 'The mini-split connected on site', 'Both: each is under 5 lb'], 'Weight is only one clue. The mini-split’s refrigerant circuit was connected in the field.', cfr(152)),
      lesson('small-recover', 'Where does the gas go?', 'Passive recovery uses the appliance’s own pressure or compressor. A recovery machine with its own pump doesn’t need that help.', 'With recovery equipment made on or after November 15, 1993: recover 90% if the appliance compressor works, or 80% if it doesn’t. Older recovery equipment uses 80%. A separate alternative is 4 inches Hg vacuum.',
        'The fridge compressor is dead. With modern equipment, what is the percentage target?', ['80%', '90%', '100%'], 'The 80% target applies when the appliance compressor does not work. The 4 in Hg vacuum alternative is not a percentage.', cfr(156), 'recovery', 'Compare a working and stopped compressor',
        'System-dependent recovery relies on the appliance to help move refrigerant. Self-contained recovery equipment does not. Under the percentage method, recovery equipment made before November 15, 1993 uses the 80% target.'),
      lesson('small-disposal', 'Empty isn’t proof', 'A recycler needs more than “it’s empty” before a fridge goes to scrap.', 'Under the EPA safe-disposal rules, the final disposer must recover regulated refrigerant or verify its proper prior recovery. A sticker by itself does not verify recovery.',
        'A one-time supplier says a fridge was already emptied. What can document that?', ['A signed record of who recovered it and when', 'The fridge’s energy label', 'An unsigned note that says “empty”'], 'The signed statement identifies the person who recovered it, their address, and the recovery date. Regular commercial suppliers can use a qualifying contract.', epa('stationary-refrigeration-safe-disposal-requirements')),
      lesson('small-access', 'A tiny door into the system', 'A capped service tube is like a door into a sealed fridge, not a drain to the room.', 'A process stub provides access to the refrigerant circuit and can be resealed. Low-loss fittings minimize release when a connection is opened.',
        'What is the point of a fitting that shuts when you disconnect it?', ['To keep as much refrigerant inside as possible', 'To tell whether the machine uses propane', 'To change the refrigerant’s pressure class'], 'A low-loss fitting limits releases at the connection. It does not replace proper recovery.', cfr(152)),
      lesson('small-safety', 'Read the label first', 'Two fridges can look alike and use different refrigerants. Read the nameplate before choosing your tools.', 'R-600a is isobutane and R-290 is propane. Both are A3 refrigerants; use equipment and procedures specified for the appliance and refrigerant.',
        'The nameplate says R-600a. What should you do before choosing service equipment?', ['Check that the equipment and procedure are suitable for R-600a', 'Use any equipment that fits the port', 'Substitute a different gas because the charge is small'], 'The charge size does not remove the fire risk or make a different refrigerant an approved substitute.', epa('test-topics'), 'safety', 'Compare the nameplates'),
    ],
  },
  'Type II': {
    domain: 'type2', label: 'Pressurized systems', example: 'Split systems, rooftop units, and refrigeration racks',
    lessons: [
      lesson('type2-class', 'Read the work order', 'Two air conditioners hold the same amount of refrigerant. Does that make them the same service call?', 'Type II covers medium-, high-, and very high-pressure appliances other than small appliances, MVACs, and MVAC-like appliances.',
        'Which service call falls under Type II?', ['A high-pressure rooftop AC', 'A factory-sealed 3 lb window AC', 'A low-pressure centrifugal chiller'], 'The rooftop unit fits the pressure and equipment scope. The window unit is Type I and the chiller is Type III.', cfr(161)),
      lesson('type2-recover', 'Find the right row', 'The recovery target is like a table lookup: find the kind of system first, then how much it holds.', 'For the standard § 82.156 table, match pressure class, full charge, and the recovery equipment manufacture date.',
        'A high-pressure unit holds 240 lb. What is the standard target with modern recovery equipment?', ['10 inches Hg vacuum', '15 inches Hg vacuum', '25 mm Hg absolute'], 'The high-pressure row at 200 lb or more shows 10 inches Hg vacuum for modern recovery equipment. A medium-pressure appliance of that size uses a different row.', cfr(156), 'recovery', 'Follow the refrigerant',
        'With recovery equipment made on or after November 15, 1993: very high pressure, 0; high pressure below 200 lb, 0; high pressure at least 200 lb, 10; medium pressure below 200 lb, 10; medium pressure at least 200 lb, 15. Values are inches Hg vacuum. Check the source for other dates and exceptions.'),
      lesson('type2-leak', 'A top-up isn’t a fix', 'If a tire keeps going flat, adding air doesn’t fix the hole. A refrigerant leak is the same idea.', 'For appliances covered by § 82.157 with at least 50 lb of ozone-depleting refrigerant, the annual thresholds depend on the appliance’s use.',
        'For a covered commercial refrigeration rack, what is the annual leak-rate threshold under § 82.157?', ['20%', '10%', '30%'], '20% is commercial refrigeration; comfort cooling is 10% and industrial process refrigeration is 30%. Identify the rule and refrigerant before applying the numbers.', cfr(157), 'leak', 'See why it keeps dropping',
        'The numbers here are for the named Section 608 rule. Separate AIM Act requirements apply to certain HFC-containing appliances. Don’t reuse these thresholds for every system.'),
      lesson('type2-charge', 'Know what full means', 'The amount you added today isn’t the amount the whole system is supposed to hold.', 'The full charge is the refrigerant quantity needed for normal operation. Use an applicable documented determination method; it is the denominator in the leak-rate calculation.',
        'You topped up a rack with 12 lb. What number belongs in the denominator when finding its percent loss?', ['The system’s full charge', 'The 12 lb added', 'The refrigerant cylinder’s capacity'], 'A loss percentage compares the amount lost with what the whole system is meant to hold.', cfr(152)),
      lesson('type2-paper', 'Make the repair count', 'Finding the hole is step one. Make sure the fix holds, and leave a record the next crew can read.', 'For a covered § 82.157 exceedance, the usual repair window is 30 days, or 120 days if an industrial process shutdown is needed. Verification tests and recordkeeping also apply.',
        'A covered comfort-cooling unit is above its leak-rate limit, with no extension or other exception. What is the ordinary repair window?', ['30 days', '120 days', 'One year'], 'The 120-day allowance is tied to an industrial process shutdown, not routine comfort cooling. Follow the applicable initial and follow-up verification requirements.', cfr(157)),
      lesson('type2-components', 'Two tanks, two jobs', 'One tank holds liquid for later. The other helps keep liquid out of the compressor.', 'The liquid receiver stores liquid downstream of the condenser. The suction accumulator protects the compressor from liquid return.',
        'You need to protect the compressor from a rush of liquid. Which part has that job?', ['Suction accumulator', 'Liquid receiver', 'Condenser fan'], 'The suction accumulator belongs on the return path to the compressor. The receiver serves a different part of the circuit.', epa('test-topics')),
      lesson('type2-exceptions', 'Separate the leak', 'A hole in one room doesn’t mean you stop protecting the rest of the building.', 'Where the leaking-system recovery exception applies, isolate leaking from nonleaking components where possible; evacuate nonleaking parts to their applicable levels.',
        'One leaking component prevents normal evacuation. The rest can be isolated. What happens to the nonleaking parts?', ['They still reach the normal applicable recovery target', 'They inherit the same exception automatically', 'They are exempt if the compressor is off'], 'The exception is limited. Follow § 82.156 for the leaking part and use the ordinary applicable level on isolated nonleaking portions.', cfr(156), 'leak', 'Spot the leak'),
      lesson(TYPE_II_PT, 'Gauge, chart, or thermometer?', 'A gauge and a thermometer tell you different things. The chart connects them.', 'Suction superheat is actual suction-line temperature minus the vapor saturation temperature at the corresponding pressure.',
        `A different R‑410A unit reads ${ptCheck.pressure} psig on suction and ${ptCheck.pipe}°F at the same point on the suction line. Use the chart below. What is the superheat?`,
        [`${ptCheck.difference}°F`, `${ptCheck.temp}°F`, `${ptCheck.pipe}°F`],
        `At ${ptCheck.pressure} psig, the ESCO chart gives ${ptCheck.temp}°F. Subtract that from the ${ptCheck.pipe}°F pipe reading to get ${ptCheck.difference}°F superheat. A single reading does not diagnose the charge.`, ESCO_PT_URL),
      lesson(TYPE_II_SNAP, 'New unit or retrofit?', 'A listing for new equipment doesn’t cover converting an existing unit. Compare the two work orders.',
        'EPA’s Significant New Alternatives Policy (SNAP) lists substitutes by end use. N means new equipment; R means retrofit. Check the listing and its use conditions for the specific job.',
        'A refrigerant is listed only for new equipment in an end use. Is that enough to use it in an existing unit in that same end use?',
        ['No. The listing must cover the retrofit and its conditions.', 'Yes. The end use matches.', 'Yes, if its pressure is close enough.'],
        'New equipment and retrofit listings are separate. A matching end use or similar pressure does not extend a new-only listing to a retrofit.', SNAP_AC_SOURCE),
    ],
  },
  'Type III': {
    domain: 'type3', label: 'Low-pressure chillers', example: 'Large chillers that cool a whole building',
    lessons: [
      lesson('type3-purge', 'A leak can pull air in', 'Think of a squeezed bottle let go underwater: outside material can rush inward.', 'A low-pressure chiller can run below atmospheric pressure. A purge unit removes noncondensable gases; frequent purging can indicate air infiltration.',
        'A chiller’s purge unit runs more often than usual. What would you investigate?', ['Outside air entering the refrigerant circuit', 'The purity of a sealed new refrigerant cylinder', 'Whether the water pump has the right paint'], 'Frequent purging is a clue that more air may be getting in. It isn’t proof of the leak’s location.', epa('test-topics'), 'purge', 'See where the air goes',
        'The § 82.152 low-pressure definition uses liquid-phase saturation pressure below 45 psia at 104°F. Absolute pressure is not gauge pressure.'),
      lesson('type3-recover', 'Twenty-five on which scale?', 'A ruler in inches and one in millimeters do not give the same number. Vacuum scales differ, too.', 'The standard low-pressure recovery target is 25 mm Hg absolute under § 82.156. It is not inches Hg vacuum or 25 psig.',
        'The liquid is gone, but the chiller is still above the standard target. What’s left?', ['Recover remaining vapor to the applicable level', 'Nothing: removing liquid completes recovery', 'Purge the water side instead'], 'Visible liquid can be gone while vapor remains. Verify the applicable pressure before opening the system.', cfr(156), null, null,
        'For the narrow non-major repair exception when no evacuation to the environment will follow, a low-pressure appliance is pressurized to no higher than 0 psig before opening. That is not the standard recovery target. The R-123 pressure–temperature chart describes saturation, not the legal evacuation target.'),
      lesson('type3-freeze', 'Cold enough to freeze', 'A wet hand cools as water evaporates. Refrigerant boiling can pull enough heat to freeze water in chiller tubes.', 'Freeze prevention matters during low-pressure recovery and charging. Follow manufacturer procedures for circulating or draining water; initial vapor charging can limit the freeze risk.',
        'Why protect the water side during refrigerant evacuation?', ['Boiling refrigerant may freeze water in the tubes', 'Air entering the circuit changes the water’s color', 'The purge unit deliberately sends ice into the tubes'], 'Boiling takes heat from nearby water. Trapped water can freeze and damage tubes.', epa('test-topics'), 'freeze', 'See where the heat goes'),
      lesson('type3-warm', 'A test can make things worse', 'Think of warming a closed soda bottle: pressure rises. On a chiller, the method matters.', 'For low-pressure appliance tests, use manufacturer limits and methods. Never treat a shop-air hookup as a safe way to raise pressure in a refrigeration circuit.',
        'A teammate suggests using shop air to raise chiller pressure for a leak check. What should you do?', ['Check the manufacturer’s procedure instead', 'Use shop air because it is easy to get', 'Choose a pressure by copying a rooftop unit'], 'Air introduces noncondensables and moisture, and can create a hazardous mixture with oil or refrigerant. Use the equipment-specific test procedure.', epa('test-topics')),
      lesson('type3-oil', 'Gas hides in oil', 'A bottle of soda still holds gas before you open it. Refrigerant can stay dissolved in oil, too.', 'Under § 82.156, do not change oil above 5 psig. The compliant methods reduce pressure in the appliance or isolate and evacuate the oil to the stated limit.',
        'The appliance is at 8 psig before an oil change. Can you proceed at that pressure?', ['No, the rule requires 5 psig or lower', 'Yes, anything below 25 psig qualifies', 'Yes, if the purge unit is running'], 'The oil-service limit is 5 psig. It is separate from the 25 mm Hg absolute recovery value.', cfr(156)),
    ],
  },
};

export function nextUniversalLesson(lessons, completed = {}) {
  return lessons.find(lesson => completed[lesson.id] !== true)?.id ?? null;
}
