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

export const TYPE_II_IDENTIFICATION_EXAMPLE = Object.freeze({
  title: 'When the labels disagree',
  groupLabel: 'Worked refrigerant identification example',
  setup: 'A split system’s factory plate says R-22, but an undated service sticker says R-407C. The factory plate tells you how the unit was built, not necessarily what is in it today.',
  decision: 'Pause before adding refrigerant. Check documented conversion and service records against the exact unit, and verify the refrigerant with an appropriate identification method if it’s still unclear.',
  takeaway: 'Pressure and temperature can flag a mismatch, but a single chart reading cannot confirm an unknown charge. Keep unidentified recovered refrigerant separate from known stock.',
  check: {
    prompt: 'On another unit, a paper tag is missing and a single standing pressure reading matches a chart row for R-410A. Is that enough to charge it with R-410A?',
    options: [[false, 'Yes, the chart match confirms it'], [true, 'No, verify what is in the system']],
    explanation: 'The chart describes a known refrigerant at saturation. A matching reading doesn’t prove that the charge is R-410A or rule out contamination or a different refrigerant.',
  },
  source: 'https://www.epa.gov/sites/default/files/2017-09/documents/hurricane_season_appliance_disposal.pdf#page=4',
  sourceLabel: 'EPA recovery guidance for unidentified refrigerant',
});

export const TYPE_II_CRANKCASE_EXAMPLE = Object.freeze({
  title: 'Why warm the oil?',
  groupLabel: 'Worked crankcase heater example',
  setup: 'A rooftop unit sits off through a cold night. Refrigerant can move to its cold compressor and dissolve in the oil. That movement while the unit is off is called refrigerant migration.',
  decision: 'Where the equipment calls for one, the crankcase heater keeps the oil warm enough to limit that buildup. As crankcase pressure falls at startup, refrigerant can boil out of the oil and make it foam. Foam alone does not prove a failed heater or overcharge.',
  takeaway: 'The heater protects the oil while the compressor is off. A suction accumulator is different: it protects against liquid returning through the suction line.',
  check: {
    prompt: 'A second unit has been off for hours. Which part is meant to limit refrigerant collecting in the compressor oil during that time?',
    options: [[false, 'The suction accumulator'], [true, 'The crankcase heater']],
    explanation: 'The crankcase heater limits off-cycle migration into the oil. The suction accumulator intercepts liquid coming back through the suction line.',
  },
  source: 'https://webapps.copeland.com/online-product-information/Publication/LaunchPDF?Index=AEB&PDF=1182#page=10',
  sourceLabel: 'Copeland application guide: refrigerant migration',
});
