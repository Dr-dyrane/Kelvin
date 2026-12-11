export const AUDIO_CACHE = 'kelvin-narration-edition-1';
export const AUDIO_PACK = Object.freeze([
  'overview', 'cycle', 'sides', 'chart', 'tools', 'gauges', 'units',
  'walk-indoor', 'walk-compressor', 'walk-outdoor', 'walk-meter',
  'guide-welcome', 'guide-resume', 'guide-trail', 'guide-review', 'guide-quick', 'guide-chart',
  ...Array.from({ length: 16 }, (_, index) =>
    [1, 2].flatMap(beat => ['learn', 'exam'].map(lens => `core-c${index + 1}_${beat}-${lens}`))).flat(),
].map(id => `/lesson-audio/${id}.mp3`));

export async function savedAudio(cache, paths = AUDIO_PACK) {
  const keys = new Set((await cache.keys()).map(key => new URL(key.url).pathname));
  return paths.filter(path => keys.has(path));
}

export async function fillAudioPack(cache, fetchClip, report = () => {}, paths = AUDIO_PACK) {
  const saved = new Set(await savedAudio(cache, paths));
  const missing = paths.filter(path => !saved.has(path));
  report(saved.size);
  let next = 0;
  let stopped = false;
  async function saveNext() {
    while (!stopped && next < missing.length) {
      const path = missing[next++];
      try {
        const response = await fetchClip(path);
        if (response.status !== 200 || !/^audio\//i.test(response.headers.get('Content-Type') || '')) throw new Error('No complete clip');
        await cache.put(path, response);
        saved.add(path);
        report(saved.size);
      } catch {
        // Let in-flight saves finish, and keep them for the next attempt.
        stopped = true;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, missing.length) }, saveNext));
  return saved.size;
}
