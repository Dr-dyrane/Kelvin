import { useId } from 'react';

const ink = 'var(--kelvin-inset-ink)';
const blue = 'var(--kelvin-blue-data)';
const amber = 'var(--kelvin-amber-soft-ink)';

function PipeArrow({ id, path, color = blue, motion = true }) {
  return <g className={motion ? 'kelvin-mission-reveal' : undefined}>
    <path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" markerEnd={`url(#${id})`} />
    {motion && <circle r="3.6" fill={color} className="hidden motion-safe:block">
      <animateMotion path={path} dur="1.9s" repeatCount="indefinite" />
    </circle>}
  </g>;
}

function Vessel({ x, y, width, height, children }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="14" fill={blue} fillOpacity=".10" stroke={ink} strokeOpacity=".6" strokeWidth="2" />
    {children}
  </g>;
}

function Label({ x, y, children, color = ink }) {
  return <text x={x} y={y} fill={color} textAnchor="middle" fontSize="13" fontWeight="750">{children}</text>;
}

function Purge({ shown, ids, staticPreview }) {
  return <>
    <Vessel x="132" y="64" width="176" height="56" />
    <path d="M132 82v12" stroke={amber} strokeWidth="5" strokeDasharray="2 3" />
    <Label x="62" y="62">Room air</Label>
    <Label x="222" y="110">Lower pressure</Label>
    <Vessel x="231" y="10" width="84" height="28"><Label x="273" y="29">Purge</Label></Vessel>
    <path d="M273 38v26" fill="none" stroke={ink} strokeWidth="2" strokeOpacity=".5" />
    {shown && <>
      <PipeArrow id={ids.blue} path="M38 88H192" motion={!staticPreview} />
      <PipeArrow id={ids.blue} path="M200 82H256Q273 82 273 68V42" motion={!staticPreview} />
    </>}
  </>;
}

const standardRecovery = 25;
const recoveryX = value => 68 + (value - 20) * 15;
function Recovery({ shown, ids, pressure = 30, staticPreview }) {
  const x = recoveryX(pressure);
  const target = recoveryX(standardRecovery);
  return <>
    <path d="M42 81h263" fill="none" stroke={ink} strokeWidth="3" strokeOpacity=".45" strokeLinecap="round" />
    {[20, standardRecovery, 30, 35].map(value => {
      const standard = value === standardRecovery;
      return <g key={value} data-recovery-tick={value} data-standard={standard || undefined}>
        <path d={`M${recoveryX(value)} ${standard ? 72 : 77}v${standard ? 18 : 8}`}
          stroke={standard ? blue : ink} strokeWidth={standard ? '3' : '2'} />
        <Label x={recoveryX(value)} y="108" color={standard ? blue : ink}>{standard ? '25 standard' : value}</Label>
      </g>;
    })}
    <circle cx={x} cy="81" r="6" fill={amber} />
    <Label x={x} y="64" color={amber}>{pressure} {staticPreview ? 'example' : 'now'}</Label>
    <Label x="155" y="20">mm Hg absolute</Label>
    {shown && !staticPreview && pressure !== standardRecovery && <PipeArrow id={ids.blue} path={`M${x} 43H${target}`} />}
  </>;
}

function Freeze({ shown, ids, staticPreview }) {
  return <>
    <Vessel x="26" y="28" width="260" height="92" />
    <Label x="155" y="50">Boiling refrigerant</Label>
    <rect x="30" y="82" width="252" height="27" rx="9" fill={blue} fillOpacity=".24" stroke={blue} strokeWidth="2.5" />
    <Label x="156" y="100">Water in tube</Label>
    {shown && <>
      {[75, 237].map(x => <PipeArrow key={x} id={ids.amber} path={`M${x} 87V57`} color={amber} motion={!staticPreview} />)}
      <Label x="156" y="73" color={amber}>Heat leaves water</Label>
    </>}
  </>;
}

function Warm({ shown, ids, staticPreview }) {
  return <>
    <Vessel x="42" y="55" width="231" height="52" />
    <path d="M225 55V38" fill="none" stroke={ink} strokeWidth="2" />
    <circle cx="225" cy="24" r="17" fill={blue} fillOpacity=".16" stroke={ink} strokeOpacity=".65" strokeWidth="2" />
    <path d="M216 27l3-8m7-3 7 4" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    {staticPreview && <path d="M225 28l-7-4" fill="none" stroke={ink} strokeOpacity=".65" strokeWidth="2" strokeDasharray="2 2" />}
    <path d={shown ? 'M225 28l7-9' : 'M225 28l-7-4'} stroke={shown ? amber : ink} strokeWidth="2.6" strokeLinecap="round" />
    <Label x="146" y="85">Chiller shell</Label>
    {shown && <>
      {!staticPreview && [92, 129, 166].map(x => <PipeArrow key={x} id={ids.amber} color={amber} path={`M${x} 121v-13`} />)}
      <Label x="95" y="33" color={amber}>{staticPreview ? 'Pressure can rise' : 'Pressure rises'}</Label>
    </>}
  </>;
}

function Oil({ shown, ids, staticPreview }) {
  return <>
    <Vessel x="67" y="23" width="178" height="94" />
    <path d="M68 74q40-8 89 0t87 0v27q0 15-14 15H82q-14 0-14-15Z" fill={amber} fillOpacity=".23" />
    <Label x="155" y="103" color={amber}>Oil</Label>
    {[101, 137, 173, 207].map((x, i) => <circle key={x} cx={x} cy={78 + i % 2 * 8} r="3.3" fill={blue} />)}
    {shown && <>
      {[110, 155, 207].map((x, i) => <PipeArrow key={x} id={ids.blue} path={`M${x} 73v-${22 + i * 4}`} motion={!staticPreview} />)}
      <Label x="157" y="43" color={blue}>Vapor</Label>
    </>}
  </>;
}

const SCENES = {
  'type3-purge': Purge, 'type3-recover': Recovery, 'type3-freeze': Freeze,
  'type3-warm': Warm, 'type3-oil': Oil,
};

export default function TypeThreeArt({ lessonId, shown, pressure, staticPreview = false }) {
  const uid = useId();
  const Scene = SCENES[lessonId];
  if (!Scene) return null;
  const ids = { blue: uid + '-blue', amber: uid + '-amber' };
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 332 130" className={staticPreview ? "kelvin-study-vignette" : "block w-full h-auto max-h-40"}>
    <defs>{[[ids.blue, blue], [ids.amber, amber]].map(([id, color]) =>
      <marker key={id} id={id} orient="auto" markerWidth="5" markerHeight="5" refX="4.3" refY="2.5">
        <path d="M0 0 5 2.5 0 5Z" fill={color} />
      </marker>)}</defs>
    <Scene shown={shown} ids={ids} pressure={pressure} staticPreview={staticPreview} />
  </svg>;
}
