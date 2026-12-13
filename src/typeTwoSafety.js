export const TYPE_II_SAFETY_SOURCE = 'https://www.epa.gov/section608/test-topics#type2';

export const TYPE_II_LEAK_TEST_EXAMPLE = Object.freeze({
  title: 'Before you recharge',
  setup: 'A rooftop system has unusually high superheat and fresh oily residue at a joint. Those clues point to a possible leak, but neither proves it.',
  decision: 'Locate the leak, repair it, then verify the repair before recharging. For a pressure test that the manufacturer specifies, use regulated dry nitrogen within that equipment’s limits, not oxygen or shop air.',
  takeaway: 'Clues tell you where to look. A successful test tells you whether the repair holds.',
});

export const TYPE_II_COMPRESSOR_EXAMPLE = Object.freeze({
  title: 'Don’t start it under vacuum',
  setup: 'The gauge still shows a vacuum after service. A coworker wants to bump the sealed compressor on to see if it runs.',
  decision: 'Keep it off. A hermetic compressor isn’t a vacuum pump. Don’t energize it in a vacuum, even briefly. Follow the manufacturer’s approved steps to restore operating conditions before startup.',
  takeaway: 'A successful vacuum reading is not permission to start the compressor.',
});

export const TYPE_II_ALARM_EXAMPLE = Object.freeze({
  title: 'When the room alarm sounds',
  groupLabel: 'Worked machinery-room alarm example',
  setup: 'At a retail refrigeration plant, the alarm outside the machinery-room door starts flashing. The technician isn’t assigned to emergency response.',
  decision: 'Stay out. Follow the posted procedure and notify the designated site contact from a safe location.',
  takeaway: 'The alarm signals an abnormal condition. Finding the leak comes later, after an authorized response. The alarm doesn’t tell you which joint leaked.',
  check: {
    prompt: 'On another job the alarm is active, but the exhaust fan is running and a coworker says it’s safe to enter. What do you do?',
    options: [[false, 'Go in because the fan is running'], [true, 'Stay out and follow the posted procedure']],
    explanation: 'A running fan doesn’t clear the alarm or authorize entry. Leave investigation to the people designated and equipped by the site’s procedure.',
  },
  source: 'https://www.ashrae.org/file%20library/technical%20resources/standards%20and%20guidelines/standards%20addenda/15_2022_q_20240930.pdf#page=14',
  sourceLabel: 'ASHRAE machinery-room emergency procedure',
});
