export const STUDY_NAV_ICON_SIZE = 24;
export const STUDY_NAV_ICON_STROKE = 2.35;
export const REELS_LABEL = 'Reels';

export const STUDY_TABS = [
  { id: 'path', label: 'Path' },
  { id: 'reel', label: REELS_LABEL },
  { id: 'chart', label: 'Chart' },
];

export function studySection(destination) {
  return destination === 'lab' ? 'path' : destination;
}

export function isReelsEntry(search) {
  return new URLSearchParams(search).get('reels') === '1';
}

export function stripReelsEntry(url) {
  const cleaned = new URL(url);
  cleaned.searchParams.delete('reels');
  return cleaned.pathname + cleaned.search + cleaned.hash;
}
