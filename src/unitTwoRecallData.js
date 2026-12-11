export const WALKTHROUGH_CHECKS = [
  {
    stem: 'Refrigerant just left the condenser. Which part drops its pressure before it enters the indoor coil?',
    choices: ['The evaporator', 'The metering device', 'The compressor'],
    answer: 1,
    clue: 'The metering device is where the high side gives way to the low side. The evaporator absorbs heat after that pressure drop.',
  },
  {
    stem: 'On a different unit, the gauge and chart give 40°F. The clamp reads 52°F. Which is the actual pipe temperature?',
    choices: ['40°F from the chart', '12°F of superheat', '52°F from the clamp'],
    answer: 2,
    clue: 'The clamp measures the pipe. The chart gives saturation temperature. The difference, 52°F − 40°F, is 12°F of superheat.',
  },
];
