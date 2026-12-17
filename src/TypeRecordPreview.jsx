import { Activity, ClipboardPenLine, Wrench } from 'lucide-react';

const ink = 'var(--kelvin-inset-ink)';
const blue = 'var(--kelvin-blue-data)';
const amber = 'var(--kelvin-amber-soft-ink)';
const captions = { fill: ink, fontSize: 13, fontWeight: 600, textAnchor: 'middle' };
const documentOutline = 'M-21 19h27l16 15v39a5 5 0 0 1-5 5h-38a5 5 0 0 1-5-5V24a5 5 0 0 1 5-5Z';
const repairSteps = [[53, 'Repair', Wrench, amber], [150, 'Test', Activity, blue], [247, 'Record', ClipboardPenLine, blue]];

export default function TypeRecordPreview({ disposal }) {
  return <svg viewBox="0 0 300 110" data-type-record-preview={disposal ? 'disposal' : 'repair'}
    className="kelvin-study-vignette" aria-hidden="true" focusable="false">
    {disposal ? <>
      <g data-reel-object="">
        <g transform="translate(75 0)">
          <rect x="-30" y="17" width="60" height="61" rx="8" fill={amber} fillOpacity=".15" stroke={amber} strokeOpacity=".65" />
          <path d="M-29 35h58m-47-11v5m0 14v10m-7 26v3m50-3v3" fill="none" stroke={amber} strokeWidth="2" strokeLinecap="round" />
          <path d="M-6 51h24v14H-6l-6-7Z" fill={amber} fillOpacity=".24" stroke={amber} />
          <circle cx="-5" cy="58" r="1.5" fill={amber} />
        </g>
        <path d="M150 20v58" stroke={ink} strokeOpacity=".25" strokeLinecap="round" />
        <g transform="translate(225 0)">
          <path d={documentOutline} fill={blue} fillOpacity=".15" stroke={blue} strokeOpacity=".65" />
          <path d="M6 19v15h16m-35 9h23m-23 9h23" fill="none" stroke={blue} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M-12 67q7-15 8-4t11 0q-1 6 9 2" fill="none" stroke={ink} strokeOpacity=".75" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </g>
      <text x="75" y="101" {...captions}>“Empty” sticker</text>
      <text x="225" y="101" {...captions}>Signed record</text>
    </> : <>
      <g data-reel-object="">
        <path d="M82 48h38m60 0h38" fill="none" stroke={ink} strokeOpacity=".35" strokeWidth="1.5" strokeLinecap="round" />
        {repairSteps.map(([x, label, Icon, tone]) => <g key={label} transform={`translate(${x} 0)`}>
          <rect x="-29" y="19" width="58" height="58" rx="16" fill={tone} fillOpacity=".15" stroke={tone} strokeOpacity=".62" />
          <Icon x="-14" y="34" size={28} color={tone} strokeWidth={1.7} />
        </g>)}
      </g>
      {repairSteps.map(([x, label]) => <text key={label} x={x} y="101" {...captions}>{label}</text>)}
    </>}
  </svg>;
}
