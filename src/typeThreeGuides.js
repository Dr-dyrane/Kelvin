// Visual predictions are study prompts, separate from original checks and case scoring.
const guide = (practice, setup, prompt, choices, answer, reveal, caution) => Object.freeze({
  practice, setup, prompt, choices: Object.freeze(choices.map(([id, label]) => Object.freeze({ id, label }))),
  answer, reveal, caution,
  valid: id => choices.some(([value]) => value === id),
});

export const CHILLER_LEAK_DIRECTION_SOURCE = 'https://www.trane.com/content/dam/Trane/Commercial/global/products-systems/equipment/chillers/water-cooled/centrifugal-liquid/ctv-prc007l-en_04222015.pdf#page=7';
export const CHILLER_LEAK_DIRECTION = 'At a spot above room pressure, refrigerant can leak outward. Compare the pressure at the opening, not just the equipment’s pressure class.';

export const OPEN_DRIVE_SEAL_SOURCE = 'https://docs.johnsoncontrols.com/chillers/api/khub/documents/aE_Rwu8R303RZIUNLXeYjQ/content#page=36';

export const CHILLER_MOTHBALL_CUE = 'Mothballing is not just switching a chiller off. For a covered Section 608 appliance, the relevant refrigerant has to be recovered to at least atmospheric pressure and the appliance temporarily shut down. Applicable repair and verification clocks pause; they resume when refrigerant is added, not with a fresh window.';

export const TYPE_THREE_GUIDES = Object.freeze({
  'type3-purge': guide('uni-3-3',
    'On a second chiller, pressure inside is lower than room pressure. A small opening appears in the shell.',
    'Which way will the air move?',
    [['inside','From the room into the chiller'], ['outside','From the chiller into the room']],
    'inside', 'Air moves toward the lower pressure inside. The purge unit removes gases such as air; more frequent purging points to possible air entry.',
    'A busy purge doesn’t tell you where the opening is.'),
  'type3-recover': guide('uni-3-7',
    'Bulk liquid is gone. The gauge shows 30 mm Hg absolute; the standard target for this chiller is 25 mm Hg absolute.',
    'What still needs to happen?',
    [['stop','Stop because the visible liquid is gone'], ['vapor','Recover the remaining vapor to the target']],
    'vapor', 'Taking out the liquid doesn’t remove the vapor. On an absolute scale, 30 is above 25, so pressure must fall further.',
    'Verify the applicable level before opening. This is the standard table target, not the special non-major repair rule.'),
  'type3-freeze': guide('uni-3-9',
    'Water sits inside the tubes while refrigerant boils around them during recovery.',
    'Which way does the heat move?',
    [['to-water','From the refrigerant into the tube water'], ['from-water','From the tube water into the boiling refrigerant']],
    'from-water', 'Boiling refrigerant takes heat from the water. If the water gets cold enough, it can freeze and damage the tubes.',
    'Follow the manufacturer’s instructions for circulating or draining the water during evacuation.'),
  'type3-warm': guide('uni-3-4',
    'A crew wants to raise a chiller’s pressure for a leak test. Someone suggests connecting shop air.',
    'Which approach should the crew look for?',
    [['heat','The maker’s approved controlled heating method'], ['shop-air','A direct hookup to shop air']],
    'heat', 'Controlled heat can raise the pressure without adding air. Shop air adds moisture and gases that don’t condense in the chiller.',
    'Use the manufacturer’s limits and procedure; this illustration is not a test setup.'),
  'type3-oil': guide('uni-3-15',
    'The pressure rises after a recovered chiller is isolated and the residual oil warms.',
    'Where could that extra vapor be coming from?',
    [['dissolved','Refrigerant that was dissolved in the oil'], ['water','Water flowing through the separate tubes']],
    'dissolved', 'Like gas leaving a soda, refrigerant can come out of oil and raise the pressure. Recheck the endpoint before opening.',
    'The oil-change provision uses a separate ceiling of 5 psig, not the standard 25 mm Hg absolute recovery target.'),
});

// These examples teach the rule before the existing guided prediction.
export const TYPE_THREE_EXAMPLES = Object.freeze({
  'type3-purge': Object.freeze({
    title: 'When the room pushes in',
    explanation: 'At the shaft seal of this open-drive chiller, the refrigerant pressure is below room pressure. Air enters at the worn seal around the compressor’s drive shaft and collects in the condenser. The purge cools the mixture: refrigerant turns back into liquid, while air stays a gas.',
    takeaway: 'The purge sends the separated liquid back into the chiller and removes the air. Frequent purging can point to air entry, but minutes on the purge log don’t measure pounds of refrigerant lost or locate the opening.',
  }),
  'type3-recover': Object.freeze({
    title: 'Read the absolute scale',
    explanation: 'On a standard recovery job, the liquid is gone but the chiller is still at 35 mm Hg absolute. Zero on this scale means a perfect vacuum, so 35 is above the 25 mm Hg absolute target.',
    takeaway: 'Recover the remaining vapor and recheck before opening. If it dips to 24 and then rises to 31 mm Hg absolute, the recheck is above the target.',
    pressure: 35,
  }),
  'type3-freeze': Object.freeze({
    title: 'Where the cold comes from',
    explanation: 'During a shutdown, liquid refrigerant boils around a tube with still water inside. The refrigerant takes heat from the water. If the water freezes, expanding ice can damage the tube.',
    takeaway: 'Follow the maker’s water-side instructions. If you’re circulating water, verify actual flow: a pump marked “On” doesn’t prove water is moving.',
  }),
  'type3-warm': Object.freeze({
    title: 'Use the chiller’s own limit',
    explanation: 'A work order borrows a pressure limit from a rooftop unit. That number does not belong on this chiller’s test: the crew needs the method and limit for this exact model.',
    takeaway: 'If the maker specifies controlled heat, it raises refrigerant pressure without adding shop air. Never use this drawing as a test setup.',
  }),
  'type3-oil': Object.freeze({
    title: 'The reading can climb again',
    explanation: 'A crew sees pressure return to 7 psig before an oil change. Refrigerant can come out of warm oil, like bubbles leaving soda. A reading above the 5 psig oil-change ceiling means stop and recheck.',
    takeaway: '5 psig is the oil-change ceiling. The standard recovery table uses a different number and scale: 25 mm Hg absolute.',
  }),
});

export const PURGE_INSPECTION_EXAMPLE = Object.freeze({
  title: 'Purge log or annual leak rate?',
  explanation: 'A low-pressure comfort-cooling chiller holds 100 lb of R-123. Its purge runs more often, but the owner uses the refrigerant service records to calculate the annual leak rate. The result is 12%, above the 10% threshold for this covered chiller.',
  takeaway: 'In this example, there is no qualifying automatic detection system. Section 608 requires a certified technician’s leak inspection each calendar year until records demonstrate a full year without exceeding the rate. Purge frequency alone doesn’t trigger that inspection schedule.',
});

// Concept-only example. Use the manufacturer's instructions on real equipment.
export const CHILLER_CHARGE_EXAMPLE = Object.freeze({
  title: 'Where the charge goes',
  setup: 'On a training chiller diagram, the evaporator is the shell around the chilled-water tubes. The study outline identifies its charging valve as the place to introduce refrigerant in a centrifugal chiller.',
  reason: 'If liquid goes into a chiller under deep vacuum, some can boil right away and pull heat out of nearby water. Vapor first raises refrigerant pressure without that initial rush of boiling liquid, helping protect the tubes from freezing.',
  fieldNote: 'A real machine’s ports, charge, and limits come from the manufacturer’s instructions.',
  source: 'https://www.epa.gov/section608/test-topics#type3',
});
