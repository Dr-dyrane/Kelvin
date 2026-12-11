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
  {
    stem: 'Can you trace the whole cooling loop?',
    prompt: 'Start at the indoor coil. Name the next three parts and where pressure rises and falls. Think it through, say it, or jot it down.',
    model: 'Indoor coil → compressor (pressure rises) → outdoor coil → metering device (pressure drops) → back to the indoor coil.',
    clue: 'In cooling mode, the indoor coil picks up heat and the outdoor coil releases it. The compressor and metering device are the points where the pressure changes between sides.',
  },
];
