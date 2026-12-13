export const STUDY_TABS = [
  { id: 'path', label: 'Path' },
  { id: 'reel', label: 'Reel' },
  { id: 'chart', label: 'Chart' },
];

export function studySection(destination) {
  return destination === 'lab' ? 'path' : destination;
}
