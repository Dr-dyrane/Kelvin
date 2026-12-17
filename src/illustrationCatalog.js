import { ptReferenceRows } from './ptReferenceSeries.js';

const cool = 'var(--kelvin-blue-data)';
const warm = 'var(--kelvin-red-cue)';
const gold = 'var(--kelvin-amber-soft-ink)';
const green = 'var(--kelvin-emerald-data)';
const purple = 'var(--kelvin-violet-data)';

export const SATURATION_COMPARISON_F = 70;
export const SATURATION_COMPARISON = ['R-134a', 'R-22'].map(gas => ({
  gas,
  label: ptReferenceRows(gas).find(row => row.temp === SATURATION_COMPARISON_F).readings[0].reading.label,
}));

const recoveryFlow = 'Recovery flow: refrigerant leaves the appliance, moves through recovery equipment, and is collected in an external reusable recovery cylinder.';

// Captions bridge the picture to the idea, without replacing exam wording.
export const ILLUSTRATIONS = {
  c1_supervision: ['Close supervision.', 'A certified technician stays with the apprentice and supervises the work as it happens.', 'supervision', cool],
  c2_2: ['Different machines, different certifications.', 'Two example air conditioners each hold four pounds. The window unit’s circuit is sealed at the factory. The split system’s circuit is connected on site.', 'equipment', cool],
  c3_1: ['Aim for 18 right in each section you take.', 'Four separate closed-book sections: Core, Type I, Type II, and Type III. The first passing score is 18 out of 25 for each section taken.', 'scores', purple],
  c3_2: ['Core opens the door. Each Type goes further.', 'A pass in Core plus a pass in Type II earns a Type II credential. Either pass on its own is not enough for this example.', 'key', gold],
  c4_1: ['ID and calculator. Phone away.', 'Closed-book check-in example: photo ID and a simple four-function calculator; put the phone away and follow the proctor’s directions.', 'pack', cool],
  c4_2: ['Show your own photo ID at check-in.', 'A checked badge has a profile portrait and ID lines.', 'badge', cool],
  worksheet_compression_boiling: ['Pressure changes volume and boiling temperature.', 'A fixed-temperature gas occupies less volume at higher pressure; the same liquid boils at a lower temperature when pressure is lower.', 'compressionBoiling', cool],
  worksheet_heat_transfer: ['Heat moves three ways.', 'Heat crosses material by contact, travels with moving air or liquid, or travels as electromagnetic waves.', 'heatTransferModes', warm],
  worksheet_pressure_zeros: ['The two zeros start in different places.', 'Perfect vacuum is 0 psia; surrounding air is 0 psig or about 14.7 psia at standard atmosphere.', 'pressureZeros', cool],
  worksheet_suction_clues: ['Two clues for low suction.', 'Weak indoor airflow and restricted refrigerant feed can both contribute to low suction. A reading alone cannot establish the charge.', 'suctionClues', cool],
  worksheet_condenser_air: ['Read the air entering the condenser.', 'Outdoor ambient is the air entering the condenser. The leaving air already picked up heat at the coil.', 'condenserAirflow', warm],
  worksheet_vessel_lines: ['Two vessels, two lines.', 'When fitted, the receiver is on the liquid line and the suction accumulator is on the suction line.', 'worksheetVesselLines', cool],
  worksheet_heat_motion: ['Energy warms the material.', 'A push slides a block across a surface. Friction converts some of that mechanical work to thermal energy, warming the touching surfaces. Heat can then transfer to cooler surroundings.', 'worksheetHeatMotion', warm],
  worksheet_heat_rate: ['Energy and rate are different.', 'At a steady 12,000 BTU per hour, the first 15 minutes are one quarter of an hour. 12,000 BTU per hour times one quarter hour is 3,000 BTU of heat moved.', 'worksheetHeatRate', warm],
  worksheet_temp_scale: ['Convert a reading or a gap.', 'One reading: 30 degrees Celsius is 86 degrees Fahrenheit. A difference of 5 Celsius degrees is 9 Fahrenheit degrees. To go from Celsius to Fahrenheit, multiply by 1.8 in both cases. Add 32 only for a reading.', 'worksheetTempScale', cool],
  worksheet_r22_absolute: ['R-22 at 50°F.', 'At 50 degrees Fahrenheit, R-22 saturation is 84.1 psig or 98.8 psia at standard atmospheric pressure.', 'worksheetR22Absolute', cool],
  worksheet_r22_pair: ['Two class chart lookups.', 'Under the stated class assumptions, R-22 condenses at 125°F and 278.0 psig, and evaporates at 40°F and 68.6 psig. Neither is a charging target.', 'worksheetR22Pair', warm],
  worksheet_scroll_or_screw: ['Flat spirals or helical rotors?', 'Scroll on the left: two interleaved flat spirals. Twin-screw on the right: two helical rotors shown side-on.', 'compressorTypes', cool],
  c5_1: ['An AC carries heat from indoors to outdoors.', 'Clockwise refrigerant loop: compressor, condenser, metering device, evaporator, then back to the compressor. Heat enters at the evaporator and leaves at the condenser.', 'cycle', warm],
  c5_2: ['Drop the pressure and some liquid turns to vapor.', 'High-pressure liquid enters the metering device. Pressure falls; some liquid flashes to vapor, leaving a low-pressure mixture of liquid and vapor.', 'flash', cool],
  c5_airflow: ['Convection carries heat with moving air.', 'Natural convection: warm air rises above a radiator. Forced convection: a fan pushes air across a coil.', 'convection', warm],
  c5_coil_water: ['Water from room air condenses outside the indoor coil.', 'On the cold indoor coil, refrigerant boils inside the tubing while water vapor from room air condenses into drops outside.', 'coilWater', cool],
  c5_heating: ['Added heat can melt ice without making it warmer.', 'As heat is added, the ice warms to 32°F, then the temperature line stays flat while the ice melts.', 'heatPlot', cool],
  c6_1: ['More pressure raises the boiling temperature.', 'On the same refrigerant’s saturation curve, the higher-pressure point has a higher boiling temperature. This is a trend, not a pressure or pipe-temperature reading.', 'pressure', warm],
  c6_2: ['Choose the gas. Then follow the row.', 'Follow the amber row left from 133.1 psig in the R-32 column to 45°F in the temperature column.', 'table', cool],
  c6_fixed_volume: ['Warmer gas at fixed volume has higher pressure.', 'The same amount of ideal gas takes up the same volume. At 300 K its absolute pressure is 100 kPa. At 330 K it is 110 kPa.', 'fixedVolume', cool],
  c6_net_weight: ['Subtract the empty vessel weight.', 'A lab vessel weighs 12 pounds total and 8 pounds empty. Subtract 8 from 12 to find 4 pounds of refrigerant.', 'netWeight', cool],
  c7_1: ['Blue: low side. Red: high side.', 'Two pressure readings on an analog manifold: the blue gauge is labeled Low side and the red gauge is labeled High side.', 'manifold', cool],
  type2_pt: ['Use the chart between pressure and temperature.', 'Use the gauge’s suction pressure to look up vapor saturation temperature on the correct refrigerant chart. A pipe clamp at the same location measures the actual suction-line temperature.', 'gaugeChartClamp', cool],
  c7_2: ['Gauge: pressure. Clamp: pipe temperature.', 'A gauge reads pressure. A separate clamp grips the refrigerant pipe and reads its actual line temperature.', 'clamp', cool],
  c8_1: ['A closed fitting limits what escapes.', 'An open hose end can release gas. A low-loss fitting closes at the disconnected end to limit what escapes.', 'fitting', purple],
  c8_2: ['Use a micron gauge to measure deep vacuum.', 'The compound gauge shows vacuum relative to the surrounding air in inches of mercury. The digital micron gauge reads deep vacuum as absolute pressure in microns of mercury.', 'fine', cool],
  c9_1: ['Chlorine breaks down ozone and can do it again.', 'First, Cl reacts with O₃, forming ClO and O₂. Next, ClO reacts with an oxygen atom, regenerating Cl and forming another O₂ molecule.', 'chlorineLoop', cool],
  c9_2: ['Blocking UV isn’t the same as trapping heat.', 'The ozone layer filters incoming ultraviolet light. Greenhouse gases slow heat loss as some outgoing infrared energy returns toward Earth.', 'climate', gold],
  c10_1: ['Read toxicity and flammability separately.', 'Reading A2L: A is the lower-toxicity group. 2L is the flammability class with slow flame spread in standard tests.', 'hazards', warm],
  c10_2: ['Use the refrigerant on the label, not grill fuel.', 'Grill fuel is not refrigerant-grade. A cylinder marked R-290 represents refrigerant-grade propane. Use it only in equipment designed and labeled for R-290.', 'grill', warm],
  c11_1: ['A blend can start and finish boiling at different temperatures.', 'Temperature glide at the same pressure: the first vapor bubble forms at the bubble point; the last drop of liquid boils off at the dew point.', 'blend', purple],
  c11_2: ['Match your pipe to the right column.', 'Blend P/T chart: use the bubble-point value for liquid-line subcooling and the dew-point value for vapor-line superheat.', 'states', cool],
  c12_1: ['Same temperature doesn’t mean same pressure.', `At ${SATURATION_COMPARISON_F}°F, the ESCO chart lists different saturation pressures: ${SATURATION_COMPARISON.map(({ gas, label }) => gas + ' is ' + label).join('; ')}.`, 'compareSaturation', purple],
  c12_2: ['Oil can soak up water from the air. Keep it capped.', 'Same POE oil in two bottles: the open bottle can absorb moisture from humid air without any spill. A cap limits exposure.', 'oil', gold],
  c13_1: ['Collect the gas before the appliance is scrapped.', recoveryFlow, 'recovery', green],
  c13_2: ['Adding nitrogen doesn’t make venting okay.', 'Adding nitrogen leaves regulated refrigerant in the mixture. Mixing alone does not make intentional venting legal.', 'vent', warm],
  c14_1: ['Log each job, monthly totals, and transfers.', 'Mid-size appliance disposal record: each recovery job includes company, location, date, and refrigerant. Record monthly recovered amounts by type and log the amount and type sent for reclamation or destruction, the recipient, and the date.', 'disposalRecord', green],
  c14_paperwork: ['Keep the paperwork for the job.', 'A document with a checkmark represents the job record.', 'receipt', green],
  c14_2: ['Recover. Recycle. Reclaim.', 'Three different jobs: recovery collects refrigerant; recycling cleans it for equipment of the same owner; reclamation reprocesses it and verifies it meets the purity specification.', 'three', green],
  c15_1: ['A climbing reading and a plateau are clues, not proof.', 'Standing vacuum trend in microns over time. A continuing rise can suggest a leak. A rise that levels off can suggest moisture. The trend alone does not confirm the cause.', 'vacuum', cool],
  c15_2: ['A red service-tube stripe warns of flammable refrigerant.', 'A red service mark warns of flammability. The separate equipment nameplate identifies the refrigerant.', 'stripe', warm],
  c16_1: ['Leave expansion room. Check with a scale.', 'The same amount of refrigerant takes up more room when warmer, leaving less space above the liquid in the recovery cylinder.', 'tank', cool],
  c16_2: ['Left-hand threads tighten in the opposite direction.', 'Looking into the fittings: right-hand threads tighten clockwise; left-hand threads tighten counterclockwise. Check the cylinder label for its contents.', 'threads', warm],
  c14_recover: ['Collect before cleaning.', recoveryFlow, 'recovery', green],
  c14_recycle: ['Clean for reuse.', 'A typical recycling process separates oil and uses a filter-drier to reduce moisture and particles. The cleaned refrigerant is for reuse in the same owner’s equipment.', 'recycle', green],
  c15_system_gauge: ['Read the side you mean to measure.', 'A micron gauge is shown on the system side, away from the vacuum pump.', 'vacuumPosition', cool],
  c14_equipment_label: ['Check the machine’s label.', 'A recovery machine with a sample equipment label highlighted.', 'recoveryLabel', cool],
  c14_reclaim: ['Confirm purity.', 'Recovered refrigerant is reprocessed, then tested to verify it meets the applicable purity specifications.', 'reclaim', green],
  c9_uv: ['Ozone absorbs most UV-B.', 'Incoming UV-B from the sun reaches the ozone layer. Most is absorbed; some continues to Earth.', 'ozoneUv', cool],
  c9_odp: ['Ozone reference.', 'A shield represents ozone protection; an R-11 reference tile is marked 1.', 'odp', cool],
  c9_gwp: ['Warming reference.', 'Heat waves sit beside a CO₂ reference tile marked 1.', 'gwp', warm],
};

// Reuse the diagram learners already recognize from Reels. Each illustration
// is selected for the clue this mission teaches, rather than for its subject in general.
export const MISSION_ILLUSTRATION = {
  ch3: 'c3_1', ch4: 'c4_1', ch5: 'c5_1', ch6: 'c6_2', ch7: 'c7_2',
  ch8: 'c8_2', ch9: 'c9_2', ch10: 'c10_1', ch11: 'c11_1', ch12: 'c12_2',
  ch13: 'c13_2', ch14: 'c14_2', ch15: 'c15_1', ch16: 'c16_1',
};

export const ROUND_ILLUSTRATION = {
  'core-case-5': 'c5_1', 'core-case-8': 'c8_2', 'core-case-9': 'c9_2', 'core-case-10': 'c9_1',
  'core-case-11': 'c10_1', 'core-case-13': 'c11_2', 'core-case-14': 'c11_2',
  'core-case-26': 'c5_heating', 'core-case-27': 'c5_1', 'core-case-30': 'c7_1',
  'core-case-17': 'c12_2', 'core-case-20': 'c14_2', 'core-case-22': 'c15_1', 'core-case-24': 'c16_1',
};

export function illustrationFor({ id, chapter }) {
  const key = id ?? (Number(chapter) === 2 ? 'c2_2' : `c${chapter}_1`);
  return Object.hasOwn(ILLUSTRATIONS, key) ? ILLUSTRATIONS[key] : undefined;
}
