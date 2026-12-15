export const CHART_CLAMP_READINGS = Object.freeze({ chart: 45, clamp: 55 });
// Original transfer and recall cases. A mission uses a different example to
// teach, to check application, and to test recall. None is an exam-bank item.
const caseOf = (prompt, options, answer, why) => ({ prompt, options, answer, why });
const mission = (title, hook, clue, exam, transfer, recall, art) =>
  ({ title, hook, clue, exam, transfer, recall, art });

export const COURSE_MISSIONS = Object.freeze({
  ch3: mission('Does that score pass?', 'Two strong scores don’t always add up to a pass.',
    'Each section stands on its own. Seventeen right is short; eighteen is the first passing score out of 25.',
    'The cutoff is at least 70% per applicable section. Since 17/25 is 68%, 18/25 is the first whole-number result that qualifies.',
    caseOf('Sam got 18 on Core and 17 on Type I. Which section still needs work?',
      ['Core', 'Type I'], 1, 'Core passed. Type I is still below the cutoff, even if the average looks close.'),
    caseOf('A learner got 25 on a Type section but 17 on Core. Did that meet both cutoffs?',
      ['No. Core still falls short.', 'Yes. A perfect Type score makes up for it.'], 0, 'A passing score on one section cannot make up for a miss on another.'), 'scores'),
  ch4: mission('Ready for check-in?', 'Make one small mistake here, not at the test desk.',
    'For the closed-book format studied here, pack your photo ID and a basic calculator. A phone is not a substitute. Check what your proctor provides.',
    'Use the approved four-function calculator and P/T reference for this format. Follow the proctor’s identification and materials instructions.',
    caseOf('You packed your photo ID but only have a phone calculator. What should you do?',
      ['Ask the proctor about an approved basic calculator.', 'Use the phone as long as it’s offline.'], 0,
      'Your proctor can tell you what is allowed. A phone in airplane mode is still a phone.'),
    caseOf('At check-in, which item verifies your identity?',
      ['A screenshot of the appointment', 'A government-issued photo ID'], 1, 'The booking identifies the appointment; the photo ID identifies the person.'), 'desk'),
  ch5: mission('Send the heat outside', 'A cooler doesn’t erase heat. Follow where it goes.',
    'In cooling mode, the indoor coil picks up heat and the outdoor coil lets it go.',
    'The evaporator absorbs heat as refrigerant evaporates. The condenser rejects heat as refrigerant condenses.',
    caseOf('Behind a running kitchen fridge, air feels warm. What is that back coil doing?',
      ['Pulling heat into the food compartment', 'Releasing heat into the room'], 1,
      'The cold compartment lost heat. The condenser releases it to the surrounding air.'),
    caseOf('In cooling mode, which part helps make the room cooler by absorbing heat from it?',
      ['The indoor evaporator', 'The outdoor condenser'], 0, 'The indoor evaporator absorbs heat; the outdoor condenser rejects it.'), 'heat'),
  ch6: mission('Read the right temperature', 'Use a pressure reading without mistaking it for a thermometer.',
    'Use the curve for the same refrigerant. More pressure means a higher boiling temperature, but the actual pipe can be warmer or cooler.',
    'For the same refrigerant, saturation temperature rises with pressure. Saturation temperature is not measured line temperature.',
    caseOf('A pressure chart gives 45°F. Your clip on the pipe gives 55°F. Which is the actual pipe reading?',
      ['55°F', '45°F'], 0, 'The clip measures the pipe. The chart gives the saturation temperature for that pressure.'),
    caseOf('For the same refrigerant, the gauge pressure falls. What happens to the chart’s saturation temperature?',
      ['It rises.', 'It falls.'], 1, 'Pressure and saturation temperature move in the same direction for the same refrigerant.'), 'curve'),
  ch7: mission('Pick the right tool', 'Two readings answer two different questions.',
    'The gauge gives pressure. The clip gives the actual pipe temperature. You need both before you can compare.',
    'A pressure gauge and P/T chart give saturation temperature. A clamp probe supplies measured line temperature.',
    caseOf('You already looked up saturation temperature. What reading is missing for a temperature-difference calculation?',
      ['The actual line temperature from a clamp probe.', 'A second copy of the same chart reading.'], 0,
      'To find a difference, compare the chart reference to the temperature you actually measure.'),
    caseOf('Which tool tells you how warm the suction line actually is?',
      ['The compound gauge alone', 'A thermometer probe attached to the line'], 1,
      'A pressure gauge does not directly measure line temperature.'), 'gauge'),
  ch8: mission('Read the deep vacuum', 'See why the small digital gauge matters.',
    'Gathering old refrigerant and drying empty pipes are different jobs. A micron gauge can see the tiny pressure left during drying.',
    'Use a micron gauge for absolute pressure during deep-vacuum dehydration. Recovery evacuation has separate requirements and commonly uses other pressure units.',
    caseOf('The regular blue gauge barely moves as you dry the empty system. What would show the small pressure change?',
      ['A gauge that reads microns', 'A higher-range pressure gauge'], 0,
      'A micron gauge has the sensitivity needed to measure deep vacuum.'),
    caseOf('Which reading belongs to deep-vacuum dehydration rather than an ordinary gauge pressure reading?',
      ['Microns of mercury absolute', 'Pounds per square inch gauge only'], 0,
      'Microns describe very low absolute pressure during dehydration.'), 'vacuum'),
  ch9: mission('Two different impacts', 'A refrigerant can affect the sky in more than one way.',
    'The ozone layer blocks much of the Sun’s harmful ultraviolet light. Warming is a separate question about how much heat a gas traps.',
    'ODP compares ozone depletion with CFC-11. GWP compares warming with carbon dioxide over a given time horizon.',
    caseOf('Two gases have zero ozone depletion potential. Their warming ratings are different. Can both labels be right?',
      ['Yes. The ratings measure different effects.', 'No. Zero on one rating forces zero on the other.'], 0,
      'A gas can leave the ozone layer alone and still have a warming effect.'),
    caseOf('Which rating would you read to compare heat trapping with carbon dioxide?',
      ['Ozone depletion potential', 'Global warming potential'], 1, 'GWP compares warming with carbon dioxide; ODP measures a different impact.'), 'ozone'),
  ch10: mission('Decode a safety label', 'One character tells you about toxicity. Another tells you about flame.',
    'Read the letter and the number separately. A lower toxicity class doesn’t tell you whether a gas burns.',
    'In the ASHRAE 34 designation, the first character denotes toxicity class; the numeral and its suffix denote flammability class.',
    caseOf('On a label, B1 becomes B2L. Which part of the safety classification changed?',
      ['Toxicity class', 'Flammability class'], 1, 'The B stayed the same. The 1 versus 2L describes a change in flammability classification.'),
    caseOf('One label says A2L and another B2L. Which classification differs?',
      ['Toxicity class', 'Flammability class'], 0, 'The first letter changed; both have the same flammability designation.'), 'label'),
  ch11: mission('Pick the right end of boiling', 'A blend doesn’t always change phase at just one temperature.',
    'At the same pressure, a blend can start boiling at one temperature and finish at another. Match the reference to the side you’re checking.',
    'Use bubble point for liquid subcooling and dew point for vapor superheat on a zeotropic blend.',
    caseOf('You’re checking superheat on the suction vapor line of a blend. Which column do you read?',
      ['Bubble point', 'Dew point'], 1, 'Superheat is on the vapor side. Use dew point as its saturation reference.'),
    caseOf('You switch from checking vapor superheat to checking liquid subcooling. Which reference should you switch to?',
      ['Bubble point', 'Keep using dew point'], 0, 'The liquid side uses the bubble-point reference.'), 'blend'),
  ch12: mission('Keep moisture out of the oil', 'Damp air can cause a problem even without visible water.',
    'Some oils take up moisture from the air, like a dry sponge. You don’t have to spill water into the container.',
    'Hygroscopic POE oil absorbs water from ambient air. Oil type and handling must follow the equipment manufacturer’s guidance.',
    caseOf('Two containers sat in the same humid room. One stayed sealed; the other was left open. Which had more opportunity to take up moisture?',
      ['The open one', 'The sealed one'], 0, 'The open container exposed the oil to moisture in room air.'),
    caseOf('Does the word hygroscopic mean oil only absorbs moisture if liquid water touches it?',
      ['Yes. Only direct contact counts.', 'No. It can take up moisture from the air.'], 1, 'Humidity alone can expose hygroscopic oil to moisture.'), 'oil'),
  ch13: mission('Spot the venting shortcut', 'Changing what’s mixed with a gas doesn’t erase what was there.',
    'Adding nitrogen to equipment that still holds regulated refrigerant doesn’t remove the refrigerant already inside.',
    'Adding nitrogen does not exempt intentional venting of regulated refrigerant from the applicable prohibition.',
    caseOf('A gauge test adds nitrogen to a system that still has regulated refrigerant in it. Someone calls the mixture “just test gas.” Does that change the refrigerant rule?',
      ['Yes. The new name changes the rule.', 'No. The refrigerant is still present.'], 1, 'What matters is what remains in the circuit, not what you call the mixture.'),
    caseOf('Can adding another gas by itself make a regulated refrigerant charge disappear?',
      ['No. Mixing is not removal.', 'Yes. Mixing changes what is already inside into something else.'], 0, 'The system still contains the original refrigerant unless it is actually removed.'), 'shield'),
  ch14: mission('Caught, cleaned, or reclaimed?', 'Three similar words describe different jobs.',
    'Collecting used gas, cleaning it, and verifying its purity are not the same thing.',
    'Recovery removes and stores refrigerant. Recycling reduces contaminants. Reclamation additionally requires meeting and verifying the applicable purity specification.',
    caseOf('A technician collects used refrigerant in an external container without cleaning it. Which job did they do?',
      ['Recovery', 'Reclamation'], 0, 'They moved the refrigerant into a container. No processing or purity verification took place.'),
    caseOf('Which step distinguishes reclaimed refrigerant from gas that was simply cleaned?',
      ['Putting it into a different container', 'Verifying that it meets the purity specification'], 1, 'Verification to the applicable purity specification is part of reclamation.'), 'loop'),
  ch15: mission('Read the shape of the rise', 'Look at whether the line keeps climbing or starts to settle.',
    'After isolation, a rise that levels off can suggest moisture. A sustained climb can suggest a leak. Neither shape alone proves the cause.',
    'Interpret the standing vacuum trend as a diagnostic clue, not a confirmation. Follow appropriate checks to establish the cause.',
    caseOf('Two isolated systems both rise at first. One levels off and the other keeps climbing. Which needs a closer look for a leak?',
      ['The one that keeps climbing.', 'The one that levels off.'], 0, 'A continuing rise is more consistent with a leak. Confirm before deciding what to fix.'),
    caseOf('A reading rises briefly and then settles. Is that enough to prove the system has a leak?',
      ['Yes, any rise proves a leak.', 'No, the trend alone does not prove a leak.'], 1, 'Moisture can also cause a rise. Use the pattern as a clue rather than proof.'), 'vacuum'),
  ch16: mission('Trust the number, not the sound', 'A recovery machine’s pitch is not a fill gauge.',
    'Use a scale to check the actual cylinder weight against the applicable limit for that cylinder. Sound can change for reasons unrelated to fill.',
    'Verify cylinder fill by weight using the approved cylinder and applicable limits. Machine pitch is not a measurement.',
    caseOf('The machine sounds quieter, but no one checked the cylinder weight. Did the sound verify that the fill is safe?',
      ['No. It did not measure the cylinder weight.', 'Yes. A quieter machine proves the cylinder is safe.'], 0, 'Sound is not a substitute for checking the scale and the applicable limit.'),
    caseOf('Which reading helps check how much refrigerant was put in the recovery cylinder?',
      ['The sound of the compressor', 'Cylinder weight on a scale'], 1, 'The scale provides a measurement; compressor sound does not.'), 'cylinder'),
});

// The guided cooling chapters use the same sheet for reading, the example,
// and practice. Keep these two teaching pages separate from scored step IDs.
export const CORE_COOLING_EXAMPLES = Object.freeze({
  ch5: {
    title: 'Follow heat through a fridge',
    setup: 'The fridge’s inside coil is colder than the air around it.',
    result: 'The inside coil absorbs heat.',
    why: 'Heat enters the refrigerant at the evaporator. The compressor keeps refrigerant circulating, and the condenser releases heat to the room. The fridge moves heat; it does not make cold.',
  },
  ch6: {
    title: 'Chart vs. clamp',
    setup: 'R-32 chart: 45°F. Suction-line clamp: 55°F.',
    result: `${CHART_CLAMP_READINGS.clamp}°F − ${CHART_CLAMP_READINGS.chart}°F = ${CHART_CLAMP_READINGS.clamp - CHART_CLAMP_READINGS.chart}°F of superheat`,
    why: 'The chart gives saturation temperature; the clamp gives the actual pipe temperature. Higher pressure raises the saturation temperature for the same refrigerant, like water in a pressure cooker.',
  },
  ch7: {
    title: 'What 0 psig means',
    setup: 'Open to room air, the gauge reads 0 psig.',
    result: '0 psig ≈ 14.7 psia at standard pressure',
    why: 'Gauge pressure uses local air pressure as zero. Absolute pressure uses a perfect vacuum as zero. Use a clamp, not the pressure gauge, when you need the actual pipe temperature.',
  },
  ch8: {
    title: 'Reading a deep vacuum',
    setup: 'The compound gauge barely moves during drying.',
    result: '1,000 → 500 microns',
    why: 'The micron gauge sees the drop in absolute pressure. A lower number means a deeper vacuum. This is not an EPA recovery target or proof the system is dry.',
  },
});

const CORE_ENTRY_EXAMPLES = Object.freeze({
  ch3: {
    title: 'Read the scores separately',
    setup: 'Jordan scores 17/25 on Core and 23/25 on Type II. The average is 80%.',
    result: 'Type II passes. Core doesn’t.',
    why: 'The cutoff applies to each section: 17/25 is 68%, below 70%. Jordan needs to pass Core before earning Type II certification. The higher Type II score doesn’t make up for Core.',
  },
  ch4: {
    title: 'Pack for check-in',
    setup: 'Alex has an approved calculator and a printed appointment confirmation, but left their photo ID at home.',
    result: 'The appointment isn’t proof of identity.',
    why: 'Bring the government-issued photo ID your proctor accepts. The calculator is for the exam; the ID is for check-in. Confirm the rules and supplied materials with your testing provider before the session.',
  },
});

export const coreWorkedExample = id => CORE_ENTRY_EXAMPLES[id] ?? CORE_COOLING_EXAMPLES[id];

export const courseTeachingStages = id => (id === 'ch11' || id === 'ch13' || id === 'ch14' || id === 'ch15') ? 4 : (id === 'ch9' || id === 'ch10' || id === 'ch12' || id === 'ch16') ? 3 : coreWorkedExample(id) ? 2 : 0;

export const courseTeachingPage = (id, page) =>
  Number.isInteger(page) && page > 0 && page < courseTeachingStages(id) ? page : 0;

export const courseTeachingTitle = (id, page) =>
  id === 'ch16' ? [undefined, 'Read the label and the scale', 'Contents or shipping hazard?'][page]
    : id === 'ch15' ? [undefined, 'Watch what the line does next', 'A clue isn’t a location', 'Read the red marking'][page]
    : id === 'ch14' ? [undefined, 'Recover, recycle, reclaim', 'Read past the logo', 'What goes in the disposal record?'][page]
    : id === 'ch13' ? [undefined, 'Nitrogen changes the mix', 'A trace is not a free pass', 'Some exemptions are specific'][page]
    : id === 'ch12' ? [undefined, 'Humidity counts, too', 'Pressure groups'][page]
    : id === 'ch11' ? [undefined, 'Why the mix can change', 'Bubble point', 'Dew point'][page]
    : id === 'ch10' ? [undefined, 'A1 vs. A2L', 'A1 vs. B1'][page]
    : page === 1 ? (id === 'ch9' ? 'Ozone vs. warming' : coreWorkedExample(id)?.title)
    : page === 2 && id === 'ch9' ? 'Why chlorine can act again' : undefined;

export const courseMissionDisplayStep = (id, step, practiceOpen, examplePage) =>
  practiceOpen || step > 0 ? step + courseTeachingStages(id) : courseTeachingPage(id, examplePage);

export const getCourseMission = (id) => COURSE_MISSIONS[id];
// Older drafts predate the explicit practice flag. A saved answer or later
// step still implies that practice was open.
export const resumesCoursePractice = draft =>
  (draft?.step ?? 0) > 0 || (draft?.practiceOpen ?? (draft?.prediction != null));

export const usesCourseMission = (id, draft) => Boolean(getCourseMission(id) && (!draft || draft.kind === 'course-mission'));
export function recommendPath({ resumed, dueList, missionTarget, deferred = [], completed = false }) {
  if (resumed) return { type: 'resume', chapter: resumed };
  const due = dueList.find(({ id }) => !deferred.includes(id));
  return due ? { type: 'recall', chapter: due } : { type: completed ? 'complete' : 'next', chapter: missionTarget };
}
