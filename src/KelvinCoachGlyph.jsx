// A single, filled silhouette, like the dock glyphs. The app mark is cut
// through the bubble so it reads against the real surface in every theme.
export default function KelvinCoachGlyph({ size = 24, className }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
    focusable="false" className={className} data-kelvin-glyph="coach">
    <path fillRule="evenodd" d="M7.6 2.75h8.8a5.35 5.35 0 0 1 5.35 5.35v4.65a5.35 5.35 0 0 1-5.35 5.35h-5.22l-4.7 3.12a.87.87 0 0 1-1.35-.72v-2.85a5.37 5.37 0 0 1-2.88-4.9V8.1A5.35 5.35 0 0 1 7.6 2.75Zm1.72 3.59a.94.94 0 0 0-.94.94v6.63a.94.94 0 1 0 1.88 0v-2.02l.96-.77 2.76 3.39a.94.94 0 1 0 1.46-1.19l-2.76-3.39 2.51-2.02a.94.94 0 1 0-1.18-1.47l-3.75 3.01V7.28a.94.94 0 0 0-.94-.94Z" />
  </svg>;
}
