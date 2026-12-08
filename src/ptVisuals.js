// Keep curve and reference column identities aligned. Alert red isn't a gas color.
export const PT_SERIES_TONE = Object.freeze({ 'R-22': 'blue', 'R-410A': 'emerald', 'R-32': 'violet', Bubble: 'blue', Dew: 'emerald' });
export const ptStroke = (name) => `var(--kelvin-${PT_SERIES_TONE[name] ?? 'blue'}-data)`;
