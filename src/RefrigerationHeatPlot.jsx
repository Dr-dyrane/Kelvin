// Qualitative heating curve for ice and water at constant pressure.
// Highlight the sloped portion or the melting plateau without changing scale.
export default function RefrigerationHeatPlot({ phase, reel = false, className = '', ...props }) {
  const melting = phase === 'melt';
  return <svg viewBox="0 0 300 94" width="300" height="94" className={className} focusable="false" {...props}>
    <path d="M10 8v66h280" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.5" />
    <path d="M20 65 102 28h180" fill="none" stroke="currentColor" strokeOpacity=".36" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d={melting ? 'M102 28h180' : 'M20 65 102 28'} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    <circle cx={melting ? '282' : '102'} cy="28" r="5" fill="currentColor" />
    <text x="15" y="13" fontSize="13" fill="currentColor">Temperature ↑</text>
    <text x="193" y="19" fontSize="14" textAnchor="middle" fill="currentColor">32°F</text>
    <text x={reel ? 232 : 286} y="90" fontSize="14" textAnchor="end" fill="currentColor">Heat added →</text>
  </svg>;
}
