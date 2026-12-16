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
  note('worksheet-heat', 'Worksheet: heat and transfer',
    'Temperature relates to particle motion; heat is energy transferred between objects at different temperatures. Sunlight, combustion, electric resistance and friction can warm objects. Conduction is through matter, convection is with moving fluid, and radiation travels as waves. Refrigeration transfers heat rather than destroying it.',
    'About 1 BTU warms 1 lb of water by 1°F. One ton of cooling is 12,000 BTU/h. Sensible heat changes temperature; latent heat changes phase. Ice can absorb energy while melting without warming.', fundamentals),
  note('worksheet-cycle', 'Worksheet: follow the four parts',
    'Compressor: low-pressure vapor in, hot high-pressure vapor out. Condenser: gives up heat and supplies high-pressure liquid. Metering device: drops pressure and sends a liquid/vapor mix to the evaporator. Evaporator: picks up heat and supplies low-pressure vapor.',
    'The compressor and the metering device divide high and low sides. The receiver, when fitted, holds liquid between the condenser and metering device. An accumulator catches returning liquid before the compressor.', cycle),
  note('worksheet-convert', 'Worksheet: readings and differences',
    'For an actual reading, °C = (°F − 32) ÷ 1.8 and °F = (°C × 1.8) + 32. 120°F is about 48.9°C; 30°C is 86°F. For a temperature difference, use 1.8 but not the 32-degree offset.',
    'Superheat is the pipe temperature minus vapor saturation at the same location. A 12°F difference is about 6.7°C, not a 12°F thermometer reading.',
    ['NIST · Temperature and temperature intervals','https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9']),
  note('worksheet-r22', 'Worksheet: R-22 chart estimates',
    'R-22 at 50°F saturation: 84.1 psig or 98.8 psia at standard atmospheric pressure. With the class’s assumed 30°F approaches, 95°F outdoor air gives 125°F condensing and 70°F room air gives 40°F evaporating.',
    'The chart gives 278.0 psig at 125°F and 68.6 psig at 40°F. These are estimates for the given exercise, not measured pressures or instructions for charging an actual unit.', chart),
  note('worksheet-air', 'Worksheet: high head and low suction',
    'Hot outdoor air, a dirty condenser or poor condenser airflow can raise head pressure. A dirty filter, dirty evaporator or low room heat load can lower suction pressure. One reading does not diagnose the charge.',
    'Measure outdoor ambient in the air entering the condenser, away from the warm discharge. A blocked indoor filter and a refrigerant feed restriction need different evidence.', trouble),
  note('worksheet-gauge', 'Worksheet: pressure references',
    'At standard atmosphere, 0 psig equals about 14.7 psia. PSIG is referenced to nearby air; PSIA starts at a perfect vacuum. A compound gauge reads positive pressure and vacuum, usually in inches of mercury on its vacuum scale.',
    'For deep vacuum, use a micron gauge.', fundamentals),
  note('worksheet-pressure-phase', 'Worksheet: pressure and boiling',
    'Squeezing the same gas at a fixed temperature raises its pressure. Lower pressure lets the same liquid boil at a lower temperature.',
    'These are two different comparisons. A real compressor does work on the vapor and normally raises its temperature.', ['OpenStax · Phase transitions', 'https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions']),

]);
