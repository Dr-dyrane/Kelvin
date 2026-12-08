// Each scene shows the situation first. Both lenses use the same visual logic;
// labels can introduce the exam vocabulary after the learner asks for the clue.
const scene = (title, action, setup, before, after) => ({ title, action, setup, before, after });

export const CORE_BENCH_SCENES = Object.freeze({
  ch3: scene('Two separate results', 'Compare the results', 'Two separate exam scorecards',
    ['Core · Not passed', 'Type II · Passed'], ['Core · Still needed', 'Type II · Keep the pass']),
  ch4: scene('At the test desk', 'Check what proves identity', 'An appointment confirmation next to a photo ID',
    ['Appointment', 'Photo ID'], ['Shows your booking', 'Verifies your identity']),
  ch8: scene('See the tiny change', 'Show what each reads', 'A round pressure dial beside a small digital gauge',
    ['Pressure dial', 'Digital gauge'], ['Larger changes', 'Deep vacuum · Microns']),
  ch9: scene('Two jobs in the sky', 'Show both effects', 'Two views of Earth and its atmosphere',
    ['Ozone layer', 'Heat'], ['Ozone loss · ODP', 'Warming · GWP']),
  ch10: scene('Read the letter and number', 'Show what changed', 'A1 and A3 safety labels shown side by side',
    ['A1', 'A3'], ['A · Same toxicity class', '1 → 3 · Different flammability']),
  ch11: scene('One blend, two ends', 'Show both ends of boiling', 'A liquid-to-vapor line with two endpoints',
    ['Start of boiling', 'End of boiling'], ['First bubble · Bubble point', 'Last liquid gone · Dew point']),
  ch12: scene('Moisture in the air', 'Show where moisture goes', 'An open oil bottle and a capped oil bottle',
    ['Open bottle', 'Capped bottle'], ['Moist air reaches oil', 'Cap limits exposure']),
  ch13: scene('Track what stays inside', 'Show what’s still inside', 'An original refrigerant charge beside a mixture',
    ['Before mixing', 'After mixing'], ['Refrigerant', 'Refrigerant + nitrogen']),
  ch14: scene('Three different jobs', 'Follow the three jobs', 'A collection cylinder, a filter, and a sample flask',
    ['Collect', 'Clean', 'Test'], ['Recover', 'Recycle', 'Verify purity']),
  ch15: scene('Look at both traces', 'Compare the two trends', 'A solid line levels off and a dashed line keeps rising over time',
    ['After isolation', 'Pressure over time'], ['Plateau · Possible moisture', 'Steady rise · Possible leak']),
  ch16: scene('Sound is not a reading', 'Show what measures fill', 'A recovery cylinder on a scale with a sound wave nearby',
    ['Machine sound', 'Cylinder and scale'], ['Pitch can change', 'Scale measures weight']),
});
