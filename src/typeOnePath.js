export const TYPE_I = 'Type I';

// Stable IDs select the exact transfer item in the existing Type I pool.
export const TYPE_ONE_PATH = Object.freeze({
  small: { identity: 'equipment', reveal: 'Compare the two units', practice: 'tp-1-2' },
  'small-recover': { identity: 'storyRecovery', reveal: 'Compare a working and stopped compressor', practice: 'tp-1-3' },
  'small-disposal': { identity: 'question', reveal: 'Check the record', practice: 'uni-1-7' },
  'small-access': { identity: 'pressure', reveal: 'See what closes', practice: 'uni-1-5' },
  'small-safety': { identity: 'flame', reveal: 'Compare the nameplates', practice: 'uni-1-12' },
});

export const TYPE_ONE_RECOVERY = Object.freeze([
  ['Before Nov 15, 1993', 'Any compressor condition', '80%'],
  ['On or after Nov 15, 1993', 'Appliance compressor works', '90%'],
  ['On or after Nov 15, 1993', 'Appliance compressor does not work', '80%'],
  ['Vacuum alternative', 'Not a percentage target', '4 in Hg vacuum'],
]);

// This is a study comparison, not a hookup diagram. The percentages apply
// only to the percentage method with recovery equipment made on/after the cutoff.
export const TYPE_ONE_RECOVERY_CASES = Object.freeze([
  { id: 'working', label: 'Compressor works', ports: ['High side'], target: TYPE_ONE_RECOVERY[1][2],
    why: 'The compressor can push refrigerant to the high side.' },
  { id: 'stopped', label: 'Compressor stopped', ports: ['High side', 'Low side'], target: TYPE_ONE_RECOVERY[2][2],
    why: 'Refrigerant can remain on either side. With passive recovery, both sides may need access.' },
]);

export const TYPE_ONE_TECHNIQUE_SOURCE = 'https://www.epa.gov/section608/test-topics#type1';

// Illustrative markings, not photos or an equipment-compatibility list.
export const TYPE_ONE_NAMEPLATES = Object.freeze([
  { marking: 'R-12', family: 'CFC-12', tone: 'violet', clue: 'A legacy refrigerant that depletes ozone.' },
  { marking: 'R-134a', family: 'HFC-134a', tone: 'blue', clue: 'Used in place of R-12 in some appliances. Not a drop-in replacement.' },
  { marking: 'R-600a', family: 'Isobutane · A3', tone: 'amber', clue: 'Flammable. Use equipment suitable for the appliance and refrigerant.' },
]);

export const TYPE_ONE_NAMEPLATE_GUIDE = 'https://www.epa.gov/system/files/documents/2025-06/appliances_v4_508.pdf#page=2';
