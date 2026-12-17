// Subject orbs keep their subject colors. Only the explicit practice states
// below carry a practice, revisit, or earned role; chrome stays separate.
export const STUDY_IDENTITY = Object.freeze({
  legacyGas: ['History', 'violet'],
  hfc: ['Snowflake', 'blue'],
  hfo: ['Atom', 'emerald'],
  blend: ['Layers3', 'violet'],
  hydrocarbon: ['FlaskConical', 'violet'],
  inorganic: ['Cylinder', 'blue'],
  refrigerant: ['Droplets', 'blue'],
  refrigerantCollection: ['Layers3', 'blue'],
  naturalGas: ['Leaf', 'emerald'],
  chapter: ['BookOpen', 'violet'],
  reelCollection: ['Layers3', 'blue'],
  question: ['ClipboardCheck', 'blue'],
  safety: ['ShieldCheck', 'blue'],
  flame: ['Flame', 'amber'],
  higherFlame: ['Flame', 'red'],
  pressure: ['Gauge', 'blue'],
  warming: ['Globe2', 'emerald'],
  ozone: ['Leaf', 'emerald'],
  composition: ['Atom', 'violet'],
  compare: ['ArrowLeftRight', 'violet'],
  equipment: ['Box', 'blue'],
  pt: ['Thermometer', 'blue'],
  ptTable: ['Table2', 'blue'],
  cycle: ['Fan', 'blue'],
  vacuum: ['Gauge', 'violet'],
  tank: ['Cylinder', 'amber'],
  diagrams: ['BookOpen', 'violet'],
  glossary: ['Languages', 'violet'],
  shopNotes: ['Wrench', 'blue'],
  round: ['Zap', 'violet', 'practice'],
  exam: ['ClipboardList', 'violet'],
  specialties: ['LayoutGrid', 'violet'],
  saved: ['Bookmark', 'violet'],
  profile: ['UserRound', 'violet'],
  guide: ['Compass', 'violet'],
  kelvinCoach: ['KelvinCoachGlyph', 'violet'],
  settings: ['Settings', 'blue'],
  search: ['Search', 'neutral'],
  appearance: ['Sun', 'amber'],
  reminders: ['Bell', 'violet'],
  reminderTime: ['Clock', 'blue'],
  quietHours: ['Moon', 'violet'],
  download: ['Download', 'blue'],
  restore: ['Upload', 'violet'],
  audio: ['Volume2', 'blue'],
  badge: ['Award', 'neutral'],
  badgeEarned: ['Award', 'emerald', 'earned'],
  storyTrap: ['CircleAlert', 'amber'],
  storyNumbers: ['Hash', 'blue'],
  storyOil: ['Droplets', 'emerald'],
  storyFocus: ['RotateCcw', 'violet'],
  lessonRemembered: ['Check', 'emerald', 'earned'],
  lessonReview: ['RotateCcw', 'amber', 'revisit'],
  storyHeat: ['Thermometer', 'amber'],
  storyRecovery: ['Recycle', 'emerald'],
});

const FAMILIES = Object.freeze({
  CFC: 'legacyGas', HCFC: 'legacyGas', 'CFC/HCFC': 'legacyGas', HFC: 'hfc',
  HFO: 'hfo', 'HFO (HCFO)': 'hfo', 'HFC/HFO': 'blend', HC: 'hydrocarbon',
  Inorganic: 'inorganic',
});

export const LAB_IDENTITIES = Object.freeze({
  pt: 'pt', cycle: 'cycle', vac: 'vacuum', ozone: 'ozone', tank: 'tank',
  rules: 'equipment', compare: 'compare', figures: 'diagrams',
});

export const REFRIGERANT_FILTER_IDENTITIES = Object.freeze({
  All: 'refrigerantCollection', A2L: 'flame', A3: 'higherFlame', HFO: 'hfo', HFC: 'hfc',
  'CFC/HCFC': 'legacyGas', Natural: 'naturalGas',
});

const STORY_IDENTITIES = Object.freeze({
  traps: 'storyTrap', nums: 'storyNumbers', a2l: 'flame', glide: 'storyOil',
  focus: 'storyFocus', heat: 'storyHeat', tools: 'pressure', recovery: 'storyRecovery', climate: 'warming',
});
export const storyIdentity = id => STORY_IDENTITIES[id] ?? 'chapter';

export const REEL_FILTER_IDENTITIES = Object.freeze({
  All: 'reelCollection', Saved: 'saved', Heat: 'storyHeat', Worksheet: 'reelCollection', Intro: 'chapter', Core: 'question',
});

export const SAFETY_CLASSES = Object.freeze({
  1: { identity: 'safety', learn: 'No flame spread in test', exam: 'No flame propagation' },
  '2L': { identity: 'flame', learn: 'Flame spreads more slowly', exam: 'Lower burning velocity' },
  2: { identity: 'flame', learn: 'Can spread flame', exam: 'Flammable, class 2' },
  3: { identity: 'higherFlame', learn: 'Higher flammability', exam: 'Higher flammability' },
});
export const PRESSURE_BANDS = Object.freeze({ Low: 1, Medium: 2, High: 3, 'Very High': 4 });

export const refrigerantIdentity = family => (Object.hasOwn(FAMILIES, family) ? FAMILIES[family] : 'refrigerant');
export const searchIdentity = hit => hit.kind === 'ch' || hit.kind === 'typeLesson' ? 'chapter' : hit.kind === 'ref' ? refrigerantIdentity(hit.ref.family) : hit.kind === 'reel' ? 'reelCollection' : 'question';
export const safetyClass = code => SAFETY_CLASSES[code.slice(1)];
