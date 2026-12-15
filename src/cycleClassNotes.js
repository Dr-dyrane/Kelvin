const cycle = ['Copeland · The refrigeration cycle', 'https://e360blog.copeland.com/refrigeration-basics-a-look-at-each-step-of-the-refrigeration-cycle/'];
const components = ['Copeland · System components', 'https://media.copeland.com/d77c4664-49aa-4b08-b0fb-b16d00375c17/AE102-Refrigeration%20System%20Components.pdf'];
const chart = ['Arkema · R-22 pressure–temperature chart', 'https://forane.arkema.com/files/live/sites/fluorogases_forane_arkema/files/downloads/literature/forane-refrigerants-pressure-temperature-chart.pdf'];
const trouble = ['Copeland · Troubleshooting fundamentals', 'https://e360blog.copeland.com/refrigeration-basics-troubleshooting-fundamentals/'];
const fundamentals = ['U.S. Navy · Refrigeration and air conditioning', 'https://media.defense.gov/2014/Jun/20/2002655943/-1/-1/1/140620-N-ZZ182-6584.pdf#page=226'];
const note = (id, title, summary, example, source) => Object.freeze({ id, title, summary, example, source });

export const CLASS_R22 = Object.freeze({ pressure: 76.1, saturation: 45, pipe: 58, source: chart });

export const CYCLE_CLASS_NOTES = Object.freeze([
  note('compressor', 'What the compressor adds',
    'Low-pressure vapor goes in. The compressor does work on it, raising its pressure and temperature. The condenser rejects the heat picked up indoors plus the energy added by compression.',
    'Before choosing oil, read the specifications for the compressor and refrigerant. A lubricant listed in one class example isn’t a substitute for the oil specified for another machine.', cycle),
  note('condenser', 'Where the condenser sends heat',
    'The condenser rejects heat and turns vapor into liquid. Some systems reject heat directly to outside air; others transfer it to water. A cooling tower can reject heat from that condenser water before it circulates back.',
    'A household refrigerator can use moving room air without a fan; a fan-cooled condenser forces air across the coil. A condenser does not have to run a fixed number of degrees above outdoors.', components),
  note('receiver', 'Receiver, metering device, accumulator',
    'A liquid receiver stores liquid on the high side, when the system has one. A metering device feeds the evaporator and drops pressure. A suction accumulator catches returning liquid on the low side before it can reach the compressor.',
    'A capillary tube is a fixed restriction; a thermostatic expansion valve adjusts refrigerant feed. Some liquid flashes after the pressure drop; the proportion varies with operating conditions.', components),
  note('evaporator', 'Where boiling ends and superheat begins',
    'Heat enters the refrigerant in the evaporator. During boiling it changes from liquid to vapor. After the last liquid boils, further heating can raise the vapor temperature above saturation.',
    'On the air side, a fan can carry room heat to the coil. In a chiller, the refrigerant can instead absorb heat from a separate water loop, which carries cooling to other spaces.', fundamentals),
  note('r22-superheat', 'R-22: chart versus pipe',
    `At the evaporator outlet the class example uses about 76 psig for R-22 (Arkema’s 45°F row is ${CLASS_R22.pressure} psig). The suction-line clamp at that point reads ${CLASS_R22.pipe}°F.`,
    `${CLASS_R22.pipe}°F − ${CLASS_R22.saturation}°F = ${CLASS_R22.pipe - CLASS_R22.saturation}°F of superheat. Use the refrigerant’s chart and readings from the same point. This is a worked example, not a charging target.`, chart),
  note('two-temps', 'Air temperature drop is not superheat',
    'The class sketch shows 75°F return air and 55°F supply air. That’s a 20°F drop across the air side. It doesn’t measure the refrigerant leaving the coil.',
    'Superheat compares the refrigerant pipe temperature with its saturation temperature at the same point. Do not use supply-air temperature in place of the pipe reading.', fundamentals),
  note('suction', 'What a suction reading can’t tell you',
    'Low suction can point to a low heat load at the evaporator or inadequate refrigerant feed. A dirty air filter and a restricted liquid line are different possibilities. An unusually high reading can also have more than one cause.',
    'Check the air side and the refrigerant side as separate clues. A single suction reading doesn’t prove a charge problem or tell you how much refrigerant to add.', trouble),
]);
