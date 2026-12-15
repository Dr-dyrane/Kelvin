import { useId } from 'react';

const ink = 'var(--kelvin-ink)';
const secondary = 'var(--kelvin-secondary)';
const warning = 'var(--kelvin-red-soft-ink)';
const anchors = [[144,12,94,84],[79,103,213,49]];

export default function ServiceMarkArtwork({ step = 1, dark, contrast, onSelect, activation = 0, vignette = false, compact = false, decorative = false }) {
  const id = useId();
  const steel = id + '-steel';
  const copper = id + '-copper';
  const band = id + '-band';
  return <svg data-service-mark-step={step} viewBox="0 0 366 157"
    className={vignette ? `kelvin-study-vignette ${compact ? "kelvin-study-vignette--compact" : ""}` : "block h-auto w-full"}
    role={decorative ? undefined : "img"} aria-labelledby={decorative ? undefined : id} aria-hidden={decorative || undefined} focusable="false">
    {!decorative && <title id={id}>{vignette
      ? "A red service mark warns of flammability. The separate equipment nameplate identifies the refrigerant."
      : "Manual example: a red flammability marking on the tube extends at least one inch in each direction from the shown service point. A separate equipment nameplate identifies the refrigerant."}</title>}
    <defs>
      <linearGradient id={steel} x2=".8" y2="1">
        <stop stopColor={dark ? '#5A6575' : '#DDE5EC'} />
        <stop offset="1" stopColor={dark ? '#272C37' : '#A8BACB'} />
      </linearGradient>
      <linearGradient id={copper} x2="0" y2="1">
        <stop stopColor="#BB7750" /><stop offset=".5" stopColor="#E5A575" /><stop offset="1" stopColor="#95553E" />
      </linearGradient>
      <linearGradient id={band} x2="0" y2="1">
        <stop stopColor="#C92B42" /><stop offset=".5" stopColor="#E83951" /><stop offset="1" stopColor="#9C1529" />
      </linearGradient>
    </defs>
    <g aria-hidden="true">
      {activation > 0 && <ellipse key={activation} cx="185" cy={step===0?'67':'114'} rx={step===0?'45':'108'} ry="29"
        fill={warning} opacity=".18" className="kelvin-gauge-reading-feedback" pointerEvents="none" />}
      <g data-service-mark-nameplate>
        <g transform={vignette ? "translate(15 -4)" : undefined}>
        <rect x="10" y="37" width="63" height="72" rx="9" fill={`url(#${steel})`} />
        <rect x="17" y="47" width="48" height="28" rx="4" fill={dark ? '#191E28' : '#F4F7FA'} />
        <path d="M24 56h24m-24 7h33m-33 6h17" fill="none" stroke={secondary} strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <text x={vignette ? "56" : "41"} y={vignette ? "123" : "127"} textAnchor="middle" fill={ink} fontSize={vignette ? "17" : "11.5"} fontWeight="650">Nameplate</text>
        <text x={vignette ? "56" : "41"} y={vignette ? "147" : "143"} textAnchor="middle" fill={secondary} fontSize={vignette ? "15" : "10.5"}>Refrigerant ID</text>
      </g>
      <rect x={vignette ? "88" : "73"} y="75" width={vignette ? "232" : "280"} height="17" rx="8.5" fill={`url(#${copper})`} />
      <rect data-service-mark-red x={vignette ? "107" : "87"} y="75" width={vignette ? "176" : "196"} height="17" fill={`url(#${band})`} />
      <path d={vignette ? "M94 79h220" : "M78 79h269"} stroke="#FFFFFF" strokeOpacity=".26" strokeWidth="2" strokeLinecap="round" />
      <path d="M174 75V57h22v18m-25-18h28" fill={`url(#${steel})`} stroke={secondary} strokeOpacity={contrast ? '1' : '.65'}
        strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M185 38v10" stroke={step===0 && !vignette ? warning : secondary} strokeWidth={step===0 && !vignette ? '2.5' : '1.5'} strokeLinecap="round" />
      <text x="185" y="28" textAnchor="middle" fill={ink} fontSize="15" fontWeight="650">Service point</text>
      {step===0 && !vignette && <path data-service-mark-highlight="point" d="M165 65v-9a9 9 0 0 1 9-9h22a9 9 0 0 1 9 9v9"
        fill="none" stroke={warning} strokeWidth="2" strokeLinecap="round" />}
      {step===1 && !vignette && <g data-service-mark-highlight="distance" fill="none">
        <path d="M87 102v17m98-17v17m98-17v17M87 111h196" stroke={warning} strokeWidth="2.2" strokeLinecap="round" />
        <g textAnchor="middle" fill={ink} fontSize="14" fontWeight="650">
          <text data-service-mark-limit="left" x="136" y="137">≥1 in</text>
          <text data-service-mark-limit="right" x="234" y="137">≥1 in</text>
        </g>
      </g>}
      {vignette && <g textAnchor="middle">
        <text x="196" y="123" fill={warning} fontSize="17" fontWeight="650">Service mark</text>
        <text x="196" y="147" fill={secondary} fontSize="15">Flammability warning</text>
      </g>}
      {step===0 && !vignette && <text x="185" y="122" textAnchor="middle" fill={warning} fontSize="14" fontWeight="650">Flammability warning</text>}
      {onSelect && anchors.map(([x,y,width,height],i)=><rect key={i} {...{x,y,width,height}} fill="transparent"
        data-diagram-part={i} className="cursor-pointer" onClick={()=>onSelect(i)} />)}
    </g>
  </svg>;
}
