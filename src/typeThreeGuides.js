// Visual predictions are study prompts, separate from original checks and case scoring.
const guide = (practice, setup, prompt, choices, answer, reveal, caution) => Object.freeze({
  practice, setup, prompt, choices: Object.freeze(choices.map(([id, label]) => Object.freeze({ id, label }))),
  answer, reveal, caution,
  valid: id => choices.some(([value]) => value === id),
});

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
    explanation: 'A building chiller is running below room pressure. Air slips in through a worn seal. The purge unit removes that air from the refrigerant circuit.',
    takeaway: 'If the purge runs more often, investigate air entry. It’s a clue, not a leak location or a measured leak rate.',
  }),
  'type3-recover': Object.freeze({
    title: 'Read the absolute scale',
    explanation: 'On a standard recovery job, the liquid is gone but the chiller is still at 35 mm Hg absolute. Zero on this scale means a perfect vacuum, so 35 is above the 25 mm Hg absolute target.',
    takeaway: 'Recover the remaining vapor and verify the target before opening. Neither a P/T chart nor a reading in psig gives this target.',
    pressure: 35,
  }),
});
