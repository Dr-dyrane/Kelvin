// Normalize the shorthand in the printed-source metadata when it is displayed.
export function formatStudyReference(text) {
  return text.replace(/\b(pp?|figs?)\.(?=\s*\d)/gi, (label) => {
    const words = { 'p.': 'page', 'pp.': 'pages', 'fig.': 'figure', 'figs.': 'figures' };
    const word = words[label.toLowerCase()];
    return /^[A-Z]/.test(label) ? word[0].toUpperCase() + word.slice(1) : word;
  });
}

export const APPEARANCE_NAMES = {
  auto: 'System',
  light: 'Light',
  dark: 'Dark',
  tinted: 'High contrast',
};

export function themeLabel(mode) {
  return APPEARANCE_NAMES[mode] ?? APPEARANCE_NAMES.auto;
}
