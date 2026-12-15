// Original transfer cases. Third-party practice sources informed topic selection only.
const epa = 'https://www.epa.gov/section608/';
const cfr = 'https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F/';
const topics = { url: epa + 'test-topics', label: 'EPA certification test topics' };
const recovery = { url: cfr + 'section-82.156', label: '40 CFR § 82.156 · Required practices' };

const typeCase = (key, section, lesson, dom, cue, stem, opts, trap, source = topics) => Object.freeze({
  id: 'reference-' + key, section, lesson, dom, cue, stem, opts: Object.freeze(opts), trap, source,
});

export const REFERENCE_TYPE_CASES = Object.freeze([
  typeCase('i-pressure-access', 'Type I', 'small-recover', 'Recovery access', 'the compressor cannot run',
    'A sealed compact freezer is being prepared for passive recovery. Its high-side access is available, but the compressor cannot run. What change should the recovery plan account for?',
    ['Provide access to both sides of the refrigerant circuit.', 'Use only the existing high-side port and assume the low side will empty.', 'Switch to a procedure that depends on the appliance compressor running.', 'Let the low side empty into the room before connecting equipment.'],
    'Without a working compressor, plan for access to both sides rather than relying on the appliance to move refrigerant for you. Follow the equipment procedure.'),
  typeCase('i-recovery-log', 'Type I', 'small-recover', 'Recovery math', 'using the percentage method',
    'During a classroom calculation, the charge is 20 oz. The appliance compressor does not work, and the recovery machine was made in 2022. Using the percentage method, how many ounces meet the minimum?',
    ['16 oz', '18 oz', '4 oz', '20 oz'],
    'The stopped compressor selects 80%, so multiply 20 oz by 0.80. The 90% target is for a working compressor with modern recovery equipment.', recovery),
  typeCase('ii-oil-track', 'Type II', 'type2-leak', 'Leak clues', 'an oil streak',
    'On a high-pressure rooftop unit, one coupling has an oil streak directly below it. The service ticket has no measured leak rate. What is the sound next conclusion?',
    ['Inspect that coupling for a possible leak; the streak does not measure a leak rate.', 'Record a leak rate above the legal threshold based on the length of the streak.', 'Rule out a leak because refrigerant would leave no visible marks.', 'Recharge immediately without checking the coupling.'],
    'Oil near a joint can point you toward a leak, but the sign alone does not confirm the location or quantify the rate.'),
  typeCase('ii-verify-charge', 'Type II', 'type2-leak', 'Leak testing', 'has not been leak tested',
    'A newly assembled field-piped split system has passed an electrical check but has not been leak tested. The crew is preparing to introduce the operating charge. What is still missing?',
    ['Leak-test the circuit before charging.', 'Nothing; the electrical check also verifies the refrigerant circuit.', 'Add the full charge first so no other checks are needed.', 'Read the circuit breaker rating to confirm piping tightness.'],
    'Passing an electrical check says nothing about whether the refrigerant piping holds. Check for leaks before charging.'),
  typeCase('ii-modern-recovery', 'Type II', 'type2-recover', 'Evacuation table', 'medium-pressure',
    'The crew used 0 in. Hg vacuum for an earlier high-pressure job. The next nonleaking appliance is medium-pressure and has a 150 lb full charge. Using a recovery machine made in 2022 and the ordinary table, which reading applies?',
    ['10 in. Hg vacuum', '0 in. Hg vacuum', '15 in. Hg vacuum', '25 mm Hg absolute'],
    'The charge and machine date are only part of the lookup. Medium-pressure under 200 lb uses 10 in. Hg vacuum in the modern column; do not carry over the high-pressure row.', recovery),
  typeCase('iii-scale-check', 'Type III', 'type3-recover', 'Recovery units', 'mm Hg absolute',
    'A trainee writes “target met: 25 inches of vacuum.” The low-pressure appliance worksheet instead specifies 25 mm Hg absolute. Can you sign off based on that note alone?',
    ['No. Check a reading in the required absolute units.', 'Yes. The number 25 matches on both scales.', 'Yes. Inches of vacuum and millimeters absolute have the same zero.', 'No. The rule uses 25 psig.'],
    'The two scales use different units and different reference points. An equal numeral is not evidence of an equal pressure.', recovery),
  typeCase('iii-purge-compare', 'Type III', 'type3-purge', 'Inward leaks', 'below room pressure',
    'A centrifugal chiller is running below room pressure. Its purge runs much more often than usual. Which possibility explains both facts?',
    ['Outside air is entering the refrigerant circuit.', 'Only refrigerant can leak outward when room pressure is higher.', 'The purge is removing all the chilled water.', 'The oil heater has proved the circuit is leak-free.'],
    'When the circuit is below atmospheric pressure, air can move inward through a leak. More purging is a clue to investigate, not proof of the exact leak site.'),
  typeCase('iii-water-risk', 'Type III', 'type3-freeze', 'Freeze protection', 'water remains in the tubes',
    'A crew is preparing a low-pressure chiller for refrigerant evacuation. The water pump is off and water remains in the tubes. What hazard does that condition raise?',
    ['Refrigerant boiling can remove enough heat to freeze trapped water.', 'Trapped water prevents refrigerant from cooling during evacuation.', 'The purge turns the trapped water into refrigerant.', 'The water makes an absolute pressure reading become gauge pressure.'],
    'Refrigerant evaporation absorbs heat. If water freezes in a tube, it can damage it. Follow the manufacturer’s freeze-protection procedure.'),
]);
