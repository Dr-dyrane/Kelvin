// Each line explains the keyed answer, rather than repeating an unrelated chapter note.
export const REEL_ANSWER_WHY = {
  2: 'A mini-split is connected on site, so its small charge does not make it a Type I appliance.',
  3: 'Passing a Type section alone does not earn certification; you must also pass Core.',
  4: 'A basic calculator is allowed, but phones and programmable scientific calculators are not.',
  5: 'The compressor raises pressure and the metering device drops it, marking the two breaks between the high and low sides.',
  6: 'On the R-32 chart, 133.1 psig lines up with a saturation temperature of 45°F.',
  7: 'The blue compound gauge reads both positive pressure and vacuum because the low side can be above or below atmospheric pressure.',
  8: 'A vacuum pump pulls pressure so low that microns give a much finer reading than inches of mercury.',
  9: 'Chlorine released from these gases can be reused in the reaction that breaks down ozone.',
  10: 'The L in 2L points to low burning velocity, not to a refrigerant that cannot burn.',
  11: 'Taking a blend out as liquid keeps its mix intact, and bubble and dew points mark the liquid and vapor ends of its boiling range.',
  12: 'The old oil must be removed for this retrofit, and the new POE oil readily absorbs moisture from air.',
  13: 'Adding nitrogen does not make it legal to vent the refrigerant already in the appliance.',
  14: 'Reclaiming verifies new-refrigerant purity through chemical analysis; ordinary recycling does not.',
  15: 'Moisture can make the pressure rise and level off as it boils, while a leak tends to make it keep climbing.',
  16: 'The red stripe and left-hand threads distinguish the A2L cylinder, which uses a spring-loaded relief valve rather than a rupture disc.',
};

// Follows the shared ordering of REFLEX_GATES and HUMAN_REEL_CHECKS.
const GATE_ANSWER_WHY = [
  'For a liquid line, use where the blend first starts to boil; the other end of the range is for vapor.',
  'A micron gauge can detect the tiny pressure changes that the regular blue dial cannot resolve.',
  REEL_ANSWER_WHY[14],
  'Left-hand threads tighten in the opposite direction from an ordinary right-hand thread.',
  REEL_ANSWER_WHY[15],
  REEL_ANSWER_WHY[2],
  'Use only a seal material approved for that refrigerant; silicone is not compatible with the HFOs in this example.',
  'Pump sound does not tell you how full a cylinder is, but a scale tells you how much refrigerant has gone in.',
];

export function reelGateWhy(index) {
  return GATE_ANSWER_WHY[index % GATE_ANSWER_WHY.length];
}
