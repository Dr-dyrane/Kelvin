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
