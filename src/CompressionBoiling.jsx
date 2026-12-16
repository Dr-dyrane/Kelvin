import { useState } from 'react';

const modes = [
  { label: 'Squeeze the gas', control: 'Less volume', start: 'More volume', details: [
    'Compare the same amount of gas at the same temperature.',
    'The same gas has less room, so its pressure rises. A real compressor normally heats the vapor too.',
  ] },
  { label: 'Boiling point', control: 'Lower pressure', start: 'Higher pressure', details: [
    'Compare the same liquid at two pressures. The marker shows its boiling temperature, not a measured equipment reading.',
    'At lower pressure, this liquid reaches boiling at a lower temperature. This is why refrigerant can boil at a cooler temperature on the low side.',
  ] },
];

const particles = [[.16,36],[.44,29],[.89,32],[.30,48],[.62,43],[.80,54]];
function Piston({ compact = false }) {
  const length = compact ? 45 : 64;
  return <g>
    <rect x="-33" y="22" width="65" height="40" rx="8" fill="currentColor" fillOpacity=".06" />
    <path d={`M${-33+length} 23v38m0-19h${65-length}`} strokeWidth="3" />
    {particles.map(([x,y])=><circle key={x} cx={-30+x*(length-7)} cy={y} r="2" fill="currentColor" stroke="none" />)}
  </g>;
}

function BoilingMark({ lowered = false }) {
  const mark = lowered ? 48 : 32;
  return <g>
    <path d="M-8 26V53a9 9 0 1 0 16 0V26a8 8 0 0 0-16 0Z" fill="currentColor" fillOpacity=".06" />
    <path d={`M0 57V${mark}H23`} strokeWidth="2.5" />
    <path d="M12 30h5m-5 10h5m-5 10h5" strokeOpacity=".42" />
  </g>;
}

export function CompressionBoilingDrawing({ mode, changed, tone = 'var(--kelvin-blue-data)' }) {
  const preview = mode === undefined;
  const panels = preview
    ? [{ x: 76, gas: true, label: 'Gas volume' }, { x: 173, gas: false, label: 'Boiling point' }]
    : [{ x: 128, gas: mode === 0, label: changed ? modes[mode].control : modes[mode].start }];
  return <g aria-hidden="true">
    {panels.map(({ x, gas, label }) => <g key={label} transform={`translate(${x} 0)`}>
      <rect x="-43" y="10" width="86" height="80" rx="13" fill={tone} fillOpacity=".08" strokeOpacity=".3" />
      {gas ? <Piston compact={changed} /> : <BoilingMark lowered={changed} />}
      <text x="0" y="81" textAnchor="middle" fontSize="10" stroke="none" fill="currentColor">{label}</text>
    </g>)}
  </g>;
}

export default function CompressionBoiling({ T, sfx, lead }) {
  const [mode,setMode] = useState(0);
  const [changed,setChanged] = useState(false);
  const item = modes[mode];
  const drawing = <svg className="kelvin-study-vignette" viewBox="55 -4 146 104" aria-hidden="true" focusable="false"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <CompressionBoilingDrawing mode={mode} changed={changed} />
  </svg>;
  return <section aria-label="Compare compression and boiling" className="kelvin-copy-group min-w-0">
    {lead && <>{drawing}{lead}</>}
    <div role="group" aria-label="Choose a pressure example" className="flex flex-wrap gap-2">
      {modes.map(({label},i)=><button key={label} type="button" aria-pressed={mode===i}
        onClick={()=>{if(mode!==i){sfx.tap();setMode(i);setChanged(false);}}}
        className={`kelvin-choice-press min-h-11 flex-auto rounded-xl px-2 py-2 kelvin-type-label ${mode===i ? T.C.blue.soft : T.chip}`}>{label}</button>)}
    </div>
    {!lead && drawing}
    <button type="button" className={`kelvin-choice-press min-h-11 justify-self-start rounded-full px-3 kelvin-type-label ${changed ? T.C.blue.soft : T.chip}`}
      aria-pressed={changed} onClick={()=>{sfx.tap();setChanged(value=>!value);}}>{item.control}</button>
    <p className="kelvin-type-callout" aria-live="polite">{item.details[Number(changed)]}</p>
  </section>;
}
