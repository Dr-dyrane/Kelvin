import { WORKSHEET_REEL_TUPLES } from './worksheetReels.js';

// Stable class order: heat, temperature and tools, the loop, then applied diagnostics.
const sequence = [
  'heat-motion','heat-quantity','heat-transfer','sensible-latent','temperature-scales',
  'pressure-boundaries','cycle-state','two-vessels','compression-and-boiling','superheat',
  'two-pressure-zeros','r22-absolute','high-head','low-suction','r22-class-estimate',
];
export const WORKSHEET_REEL_IDS = Object.freeze(sequence.map(slug => 'reel-worksheet-' + slug));
export const isWorksheetReel = id => WORKSHEET_REEL_IDS.includes(id);
export const worksheetReelCount = WORKSHEET_REEL_TUPLES.length;
