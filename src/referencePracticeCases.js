// Original transfer cases. Third-party practice sources informed topic selection only.
const epa = 'https://www.epa.gov/section608/';
const cfr = 'https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F/';
const topics = { url: epa + 'test-topics', label: 'EPA certification test topics' };
const recovery = { url: cfr + 'section-82.156', label: '40 CFR § 82.156 · Required practices' };

const coldRoom = { url: 'https://www.danfoss.com/en-us/industries/food-and-beverage/dcs/cold-rooms/system-design-component-selection/application-vertical-market-sizing/troubleshooting-fault-diagnosis/', label: 'Danfoss · Cold room fault diagnosis' };
const compressor = { url: 'https://webapps.copeland.com/online-product-information/Publication/LaunchPDF?Index=AEB&PDF=1338#page=8', label: 'Copeland · Off-cycle migration' };
const components = { url: 'https://media.copeland.com/d77c4664-49aa-4b08-b0fb-b16d00375c17/AE102-Refrigeration%20System%20Components.pdf#page=59', label: 'Copeland · Refrigeration system components' };
const purge = { url: 'https://www.trane.com/content/dam/Trane/Commercial/global/products-systems/equipment/chillers/water-cooled/centrifugal-liquid/ctv-prc007l-en_04222015.pdf#page=15', label: 'Trane · EarthWise purge system' };
const chiller = { url: 'https://www.trane.com/content/dam/Trane/Commercial/global/products-systems/equipment/chillers/water-cooled/centrifugal-liquid/Series%20S/CVHS-SVX01J-EN_02162019.pdf#page=70', label: 'Trane · Noncondensables in a chiller' };

const typeCase = (key, section, lesson, dom, cue, stem, opts, trap, source = topics) => Object.freeze({
  id: 'reference-' + key, section, lesson, dom, cue, stem, opts: Object.freeze(opts), trap, source,
});

export const REFERENCE_TYPE_CASES = Object.freeze([
  typeCase('i-pressure-access', 'Type I', 'small-recover', 'Recovery access', 'the compressor cannot run',
    'A sealed compact freezer is being prepared for passive recovery. Its high-side access is available, but the compressor cannot run. What change should the recovery plan account for?',
    ['Provide access to both sides of the refrigerant circuit.', 'Use only the existing high-side port and assume the low side will empty.', 'Switch to a procedure that depends on the appliance compressor running.', 'Let the low side empty into the room before connecting equipment.'],
    'Without a working compressor, plan for access to both sides rather than relying on the appliance to move refrigerant for you. Follow the equipment procedure.'),
  typeCase('i-recovery-log', 'Type I', 'small-recover', 'Recovery math', 'using the percentage method',
    'During a classroom calculation, the charge is 20 oz. The appliance compressor does not work, and the recovery machine was made in 2022. Using the percentage method, how many ounces meet the minimum?',
    ['16 oz', '18 oz', '4 oz', '20 oz'],
    'The stopped compressor selects 80%, so multiply 20 oz by 0.80. The 90% target is for a working compressor with modern recovery equipment.', recovery),
  typeCase('ii-oil-track', 'Type II', 'type2-leak', 'Leak clues', 'an oil streak',
    'On a high-pressure rooftop unit, one coupling has an oil streak directly below it. The service ticket has no measured leak rate. What is the sound next conclusion?',
    ['Inspect that coupling for a possible leak; the streak does not measure a leak rate.', 'Record a leak rate above the legal threshold based on the length of the streak.', 'Rule out a leak because refrigerant would leave no visible marks.', 'Recharge immediately without checking the coupling.'],
    'Oil near a joint can point you toward a leak, but the sign alone does not confirm the location or quantify the rate.'),
  typeCase('ii-verify-charge', 'Type II', 'type2-leak', 'Leak testing', 'has not been leak tested',
    'A newly assembled field-piped split system has passed an electrical check but has not been leak tested. The crew is preparing to introduce the operating charge. What is still missing?',
    ['Leak-test the circuit before charging.', 'Nothing; the electrical check also verifies the refrigerant circuit.', 'Add the full charge first so no other checks are needed.', 'Read the circuit breaker rating to confirm piping tightness.'],
    'Passing an electrical check says nothing about whether the refrigerant piping holds. Check for leaks before charging.'),
  typeCase('ii-modern-recovery', 'Type II', 'type2-recover', 'Evacuation table', 'medium-pressure',
    'The crew used 0 in. Hg vacuum for an earlier high-pressure job. The next nonleaking appliance is medium-pressure and has a 150 lb full charge. Using a recovery machine made in 2022 and the ordinary table, which reading applies?',
    ['10 in. Hg vacuum', '0 in. Hg vacuum', '15 in. Hg vacuum', '25 mm Hg absolute'],
    'The charge and machine date are only part of the lookup. Medium-pressure under 200 lb uses 10 in. Hg vacuum in the modern column; do not carry over the high-pressure row.', recovery),
  typeCase('iii-scale-check', 'Type III', 'type3-recover', 'Recovery units', 'mm Hg absolute',
    'A trainee writes “target met: 25 inches of vacuum.” The low-pressure appliance worksheet instead specifies 25 mm Hg absolute. Can you sign off based on that note alone?',
    ['No. Check a reading in the required absolute units.', 'Yes. The number 25 matches on both scales.', 'Yes. Inches of vacuum and millimeters absolute have the same zero.', 'No. The rule uses 25 psig.'],
    'The two scales use different units and different reference points. An equal numeral is not evidence of an equal pressure.', recovery),
  typeCase('iii-purge-compare', 'Type III', 'type3-purge', 'Inward leaks', 'below room pressure',
    'A centrifugal chiller is running below room pressure. Its purge runs much more often than usual. Which possibility explains both facts?',
    ['Outside air is entering the refrigerant circuit.', 'Only refrigerant can leak outward when room pressure is higher.', 'The purge is removing all the chilled water.', 'The oil heater has proved the circuit is leak-free.'],
    'When the circuit is below atmospheric pressure, air can move inward through a leak. More purging is a clue to investigate, not proof of the exact leak site.'),
  typeCase('iii-water-risk', 'Type III', 'type3-freeze', 'Freeze protection', 'water remains in the tubes',
    'A crew is preparing a low-pressure chiller for refrigerant evacuation. The water pump is off and water remains in the tubes. What hazard does that condition raise?',
    ['Refrigerant boiling can remove enough heat to freeze trapped water.', 'Trapped water prevents refrigerant from cooling during evacuation.', 'The purge turns the trapped water into refrigerant.', 'The water makes an absolute pressure reading become gauge pressure.'],
    'Refrigerant evaporation absorbs heat. If water freezes in a tube, it can damage it. Follow the manufacturer’s freeze-protection procedure.'),
  typeCase('i-recovery-machine-date', 'Type I', 'small-recover', 'Recovery equipment date', 'the recovery machine was made in 1991',
    'A 2022 freezer has a working compressor, but the recovery machine was made in 1991. Assuming the machine is otherwise eligible, which percentage minimum applies under the percentage method?',
    ['80%, based on the year of the recovery machine.', '90%, based on the year of the freezer.', '90%, because every working compressor means 90%.', '100%, because the years do not match.'],
    'The year that chooses this rule is the year of the recovery equipment, not the appliance. The pre-November 15, 1993 equipment rule uses 80%.', recovery),
  typeCase('i-static-cold-cylinder', 'Type I', 'small-recover', 'Pressure and temperature', 'the cylinder is still warming',
    'A training cylinder is labeled for one pure refrigerant. Someone compares its pressure to a room-temperature chart value while the cylinder is still warming after coming in from the cold. What is missing?',
    ['A stable cylinder temperature to use with the corresponding pressure.', 'A second pressure reading without any temperature reading.', 'The age of the appliance that first held the refrigerant.', 'The shipping weight as a substitute for the temperature.'],
    'Use pressure and temperature together, after they stabilize. A comparison to the wrong temperature cannot distinguish an expected reading from a possible noncondensable-gas clue.'),
  typeCase('ii-suction-air-or-feed', 'Type II', 'type2-components', 'Airflow versus refrigerant feed', 'weak airflow at the evaporator',
    'Two walk-ins show low suction. One has weak airflow at the evaporator. The other has normal airflow but an unusual temperature drop across its liquid-line filter-drier. Which report matches the clues?',
    ['Investigate airflow in the first; investigate a feed restriction in the second.', 'Treat both gauge readings as proof of low charge.', 'Investigate a feed restriction in the first; airflow in the second.', 'Ignore both observations because the suction readings are alike.'],
    'Different faults can give the same gauge symptom. Weak airflow points toward the air path; the abnormal drop at the drier points toward a possible feed restriction. Neither proves how much charge is in the system.', coldRoom),
  typeCase('ii-off-cycle-oil', 'Type II', 'type2-components', 'Crankcase heater', 'while the compressor is off',
    'A service diagram shows a heater on the compressor shell that helps protect the oil while the compressor is off. What problem does this address?',
    ['Refrigerant migrating into and diluting the oil while the machine stands.', 'The condenser rejecting too much heat during cooling.', 'The evaporator fan moving air while the coil is cold.', 'The liquid receiver losing its pressure rating over time.'],
    'The clue is the off cycle. Warming the crankcase helps discourage refrigerant from collecting in the oil during standstill. That is different from an accumulator catching liquid returning through the suction line.', compressor),
  typeCase('ii-liquid-line-flash', 'Type II', 'type2-components', 'Subcooling and liquid feed', 'before liquid reaches the metering device',
    'Two systems send liquid down the same kind of line. One has more subcooling at the start of the line. For the same modest heat gain and pressure drop before liquid reaches the metering device, which has more margin before premature flashing?',
    ['The system with more subcooling.', 'The system with less subcooling.', 'Both, because subcooling is measured only on vapor.', 'Neither, because liquid always flashes at unchanged pressure.'],
    'Extra subcooling gives the liquid more margin before reaching saturation. This is a comparison, not a universal subcooling target.', components),
  typeCase('ii-evaporator-airflow', 'Type II', 'type2-components', 'Heat load and airflow', 'evaporator fan has stopped',
    'A walk-in cools poorly and the evaporator fan has stopped. A coworker says a cold coil proves the air side is fine. What does the observation actually support checking?',
    ['Air movement across the evaporator, because cold tubing alone does not cool the whole space.', 'Only the refrigerant cylinder color.', 'The purge vent, because every walk-in uses a low-pressure chiller.', 'Nothing, because a cold coil proves rated cooling capacity.'],
    'Air has to reach the coil and carry room heat to it. A cold coil by itself does not establish proper airflow, rated capacity, or correct charge.', coldRoom),
  typeCase('ii-feed-visual-proof', 'Type II', 'type2-components', 'Sight glass and charge', 'the sight glass shows bubbles',
    'On a stable training setup with confirmed normal airflow, the sight glass shows bubbles and the evaporator is starved. There is an abnormal temperature difference at the liquid-line drier. What should the report avoid claiming?',
    ['That bubbles alone prove an undercharge.', 'That a restricted drier can limit refrigerant feed.', 'That the observed drop deserves investigation.', 'That the gauge and temperatures should be read together.'],
    'A feed restriction can also contribute to a starved evaporator and bubbles. The sight glass does not give a unique diagnosis or a charging quantity.', coldRoom),
  typeCase('iii-purge-return', 'Type III', 'type3-purge', 'Purge efficiency', 'returns collected refrigerant',
    'A low-pressure chiller purge design separates air and returns collected refrigerant to the chiller. What is the purpose of the return path?',
    ['Reduce refrigerant loss while removing noncondensables.', 'Send air back to the condenser to raise pressure.', 'Replace the chilled-water pump.', 'Replace the need to investigate inward leaks.'],
    'Separating the air and returning collected refrigerant limits how much refrigerant leaves with the purge. It does not repair an air leak.', purge),
  typeCase('iii-noncondensable-head', 'Type III', 'type3-purge', 'Noncondensables', 'air accumulates in the condenser',
    'On a low-pressure centrifugal chiller, air accumulates in the condenser as noncondensables. With the water conditions otherwise unchanged, which effect is consistent with that finding?',
    ['Higher condensing pressure and more compressor work.', 'Lower condensing pressure because the air becomes liquid refrigerant.', 'A guaranteed drop in compressor power to zero.', 'No effect, because air leaves through the chilled-water pump.'],
    'Air does not condense with the refrigerant under normal operating conditions. Its accumulation can raise condensing pressure and make the compressor work harder.', chiller),
  typeCase('iii-oil-purpose-and-limit', 'Type III', 'type3-oil', 'Oil and dissolved refrigerant', 'warming the oil drives off refrigerant',
    'A chiller lesson says warming the oil drives off refrigerant. Does the oil temperature alone show that the recovery pressure limit for changing the oil is met?',
    ['No. Temperature helps explain release from the oil; pressure is a separate check.', 'Yes. Oil temperature automatically establishes the required pressure.', 'Yes, as long as the oil looks clear.', 'No, because warming always keeps refrigerant dissolved.'],
    'The two conditions answer different questions. Warming can help refrigerant leave the oil. The applicable pressure limit is still a separate requirement; follow the equipment procedure.', recovery),

]);
