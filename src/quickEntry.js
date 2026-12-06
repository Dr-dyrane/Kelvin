export function isQuickEntry(search) {
  return new URLSearchParams(search).get('quick') === '1';
}

export function stripQuickEntry(url) {
  const cleaned = new URL(url);
  cleaned.searchParams.delete('quick');
  return cleaned.pathname + cleaned.search + cleaned.hash;
}
