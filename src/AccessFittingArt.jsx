import { useId } from 'react';
import { Unplug } from 'lucide-react';

const closedLabel = 'Fitting closes';
export const accessFittingCaptions = Object.freeze({
  open: ['Service hose', 'Appliance connection'],
  closed: [closedLabel, 'Less refrigerant escapes'],
});

export default function AccessFittingArt({ closed = false, preview = false }) {
  const title = useId();
  const svgClass = preview ? 'kelvin-study-vignette' : 'kelvin-study-vignette kelvin-study-vignette--compact';
  return <svg viewBox={preview ? '0 0 240 96' : '0 0 240 70'} className={svgClass}
    data-access-fitting={closed ? 'closed' : 'open'}
    aria-hidden={preview || undefined} role={preview ? undefined : 'img'} aria-labelledby={preview ? undefined : title}
    focusable="false" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    {!preview && <title id={title}>Two parts of a disconnected hose fitting</title>}
    <path d="M22 31h51v-9h27v24H73v-9H22" stroke="var(--kelvin-blue-data)" />
    <Unplug aria-hidden="true" focusable="false" x={155} y={13} width={42} height={42} strokeWidth={1.65} />
    {closed && <path d="M94 24v20m-8 0 8-10 6 10" stroke="var(--kelvin-emerald-data)"
      className={preview ? undefined : 'kelvin-mission-reveal'} />}
    {preview && <text x="120" y="79" fill="currentColor" stroke="none" textAnchor="middle" fontSize="13">{closedLabel} at disconnect</text>}
  </svg>;
}
