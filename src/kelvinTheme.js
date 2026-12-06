// Semantic component roles. The actual colors/elevations are owned by tokens.css.
// The same contract is passed to every tab, stage and sheet.
const cues = Object.fromEntries(['blue', 'emerald', 'amber', 'red', 'violet'].map((name) => [
  name,
  Object.freeze({
    solid: `kelvin-tone kelvin-tone--${name} kelvin-tone--solid`,
    soft: `kelvin-tone kelvin-tone--${name} kelvin-tone--soft`,
    hex: `var(--kelvin-${name}-cue)`,
  }),
]));

const surfaces = {
  bg: 'kelvin-canvas',
  card: 'kelvin-card',
  canvasCard: 'kelvin-card kelvin-canvas-card',
  primary: 'kelvin-brand-action',
  sheetCard: 'kelvin-sheet-card',
  flatCard: 'kelvin-flat-card',
  flatSheet: 'kelvin-flat-sheet',
  well: 'kelvin-inset',
  glass: 'kelvin-glass',
  orb: 'kelvin-orb',
  chip: 'kelvin-chip',
  chipOn: 'kelvin-chip-active',
  sub: 'kelvin-copy-secondary',
  muted: 'kelvin-copy-muted',
  topMask: 'kelvin-top-mask',
  sheetShell: 'kelvin-sheet-shell',
};

export function getTheme(dark, contrast) {
  return { dark, contrast, appearance: contrast ? 'contrast' : dark ? 'dark' : 'light', C: cues, ...surfaces };
}

export const SCRIM_BLUR = Object.freeze({ backdropFilter: 'blur(26px) saturate(160%)', WebkitBackdropFilter: 'blur(26px) saturate(160%)' });
export const GLASS_BLUR = Object.freeze({ backdropFilter: 'blur(28px) saturate(180%)', WebkitBackdropFilter: 'blur(28px) saturate(180%)' });

export const SPRING = 'cubic-bezier(0.22, 1, 0.36, 1)';
