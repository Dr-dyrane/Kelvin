export const MAJOR_REPAIR_EXAMPLE = Object.freeze({
  title: 'Fan motor or condenser?',
  setup: 'Two work orders say “outdoor unit.” One swaps only the fan motor and never opens the refrigerant circuit. The other removes the condenser itself.',
  decision: 'Removing the condenser is major work under Section 608; the fan-only swap is not. Removing the compressor, evaporator, or auxiliary heat exchange coil also counts.',
  takeaway: 'Size and time can also make it major. Even without removing one of those components, an opening over 4 square inches of flow area left uncovered for over 15 minutes counts.',
  groupLabel: 'Worked repair classification example',
  source: 'https://www.ecfr.gov/current/title-40/section-82.152',
  sourceLabel: 'Federal definition of major repair',
});

export const PASSIVE_RECOVERY_EXAMPLE = Object.freeze({
  title: 'When passive recovery is allowed',
  setup: 'A technician brings a portable passive recovery device to an appliance with a 16 lb full charge. The work order says only 5 lb may be left in the circuit.',
  decision: 'Use the full charge, not the amount left. A portable system-dependent device is barred above 15 lb. Section 608 makes a separate exception for a pump-out unit permanently attached to the appliance.',
  takeaway: 'Exactly 15 lb is not over the limit. That does not waive any other equipment, recovery, or manufacturer requirements.',
  groupLabel: 'Worked recovery equipment example',
  source: 'https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(e)',
  sourceLabel: 'Federal system-dependent recovery rule',
});
