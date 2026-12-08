export const TYPE_I = 'Type I';

// Stable IDs select the exact transfer item in the existing Type I pool.
export const TYPE_ONE_PATH = Object.freeze({
  small: { identity: 'equipment', reveal: 'Compare the two units', practice: 'tp-1-2' },
  'small-recover': { identity: 'storyRecovery', reveal: 'Trace the recovery route', practice: 'tp-1-3' },
  'small-disposal': { identity: 'question', reveal: 'Check the record', practice: 'uni-1-7' },
  'small-access': { identity: 'pressure', reveal: 'See what closes', practice: 'uni-1-5' },
  'small-safety': { identity: 'flame', reveal: 'Spot the label', practice: 'uni-1-12' },
});

export const TYPE_ONE_RECOVERY = Object.freeze([
  ['Before Nov 15, 1993', 'Any compressor condition', '80%'],
  ['On or after Nov 15, 1993', 'Appliance compressor works', '90%'],
  ['On or after Nov 15, 1993', 'Appliance compressor does not work', '80%'],
  ['Vacuum alternative', 'Not a percentage target', '4 in Hg vacuum'],
]);
