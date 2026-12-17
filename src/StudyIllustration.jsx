import { CompressionBoilingDrawing } from './CompressionBoiling.jsx';
import { HeatTransferDrawing } from './HeatTransferModes.jsx';
import { PressureZerosDrawing } from './PressureZeros.jsx';
import { VesselDrawing } from './VesselCutaway.jsx';
import { SuctionClueDrawing } from './SuctionClues.jsx';
import { CondenserAirflowDrawing } from './CondenserAirflow.jsx';
import RefrigerationHeatPlot from './RefrigerationHeatPlot.jsx';
import { useId } from 'react';
import { illustrationFor, MISSION_ILLUSTRATION, SATURATION_COMPARISON, SATURATION_COMPARISON_F } from './illustrationCatalog.js';
import { TP_ROWS } from './studyPtRows.js';
import { PASS_MARK, PER_SECTION, SECTIONS } from './universalExam.js';
import RecoveryStudyArtwork from './RecoveryStudyArtwork.jsx';
import { ManifoldPressurePreview } from './ManifoldStudyArtwork.jsx';
import VacuumStudyArtwork from './VacuumStudyArtwork.jsx';
import ServiceMarkArtwork from './ServiceMarkArtwork.jsx';
import EquipmentCutaway from './EquipmentCutaway.jsx';
import { CYLINDER_BODY, CYLINDER_COLLAR } from './recoveryCylinderGeometry.js';

const cool = 'var(--kelvin-blue-data)';
const warm = 'var(--kelvin-red-cue)';
const gold = 'var(--kelvin-amber-soft-ink)';
const green = 'var(--kelvin-emerald-data)';
const purple = 'var(--kelvin-violet-data)';
const neutral = 'currentColor';

function Arrow({ x = 0, y = 0, turn = 0, color = neutral }) {
  return <path d="M-13-7 0 0l-13 7" transform={`translate(${x} ${y}) rotate(${turn})`} stroke={color} />;
}

function Dial({ x, y = 46, angle = 44, color = cool, size = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} stroke={color}>
    <circle r="24" fill={color} fillOpacity=".09"/>
    <path d="M-17 3a17 17 0 1 1 34 0" opacity=".6"/>
    <path d="M-10-6l2 1m8-7v2m10 4-2 1" opacity=".65"/>
    <path d="M0 0v-7" transform={`rotate(${angle})`}/>
    <circle r="2.8" fill={color} stroke="none"/>
  </g>;
}

function Bottle({ x, y = 44, color = cool, size = 1, tank = false, capped = true }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} stroke={color}>
    <path d="M-14 23v-38q0-8 8-11v-9h12v9q8 3 8 11v38Z" fill={color} fillOpacity=".09"/>
    {capped && <path d="M-6-35h-3v-6H9v6H6"/>}
    {tank && <path d="M-11.5 6q6-5 11.5 0t11.5 0v14.5h-23Z" fill={color} fillOpacity=".35" stroke="none"/>}
  </g>;
}

function Drop({ x, y, color = cool, size = 1 }) {
  return <path d="M0-13q10 12 10 18a10 10 0 0 1-20 0q0-6 10-18Z" transform={`translate(${x} ${y}) scale(${size})`} stroke={color} fill={color} fillOpacity=".13"/>;
}

function Flame({ x, y, size = 1 }) {
  return <path d="M-7 14C-22 3-13-8-3-16-4-5 4-5 7-16c13 15 16 22 6 31-7 7-14 7-20-1Z" transform={`translate(${x} ${y}) scale(${size})`} fill={warm} fillOpacity=".16" stroke={warm}/>;
}

function Card({ x, y, color = neutral, checked = false }) {
  return <g transform={`translate(${x} ${y})`} stroke={color}>
    <rect width="62" height="42" rx="9" fill={color} fillOpacity=".08"/>
    {checked ? <path d="m14 23 6 6 12-14m7 0h12m-12 10h12"/> : <><circle cx="17" cy="15" r="5"/><path d="M10 30q7-12 14 0m9-15h17m-17 10h17"/></>}
  </g>;
}

function VignetteLabel({ x, y, color = neutral, children, align = 'middle', small = false }) {
  return <text className="kelvin-vignette-label" x={x} y={y} fill={color} stroke="none"
    textAnchor={align} fontSize={small ? 11.5 : 15} fontWeight={small ? 450 : 600}>{children}</text>;
}

function ChemistryCluster({ x, y, atoms }) {
  return <g transform={`translate(${x} ${y})`}>
    {atoms.length > 1 && <path d={`M0 0h${(atoms.length - 1) * 14}`} stroke="currentColor" opacity=".46" />}
    {atoms.map((atom, index) => <circle key={index} cx={index * 14} cy={0} r={5.5}
      fill={atom === 'Cl' ? gold : warm} stroke="none" />)}
  </g>;
}

function PressureLookup({ compact }) {
  const sample = TP_ROWS.find(([fahrenheit]) => fahrenheit === 45);
  return <>
    <rect x="21" y="14" width="214" height="70" rx="13" stroke={neutral} opacity=".35" />
    <path d="M25 37h206M25 62h206M87 18v17m0 29v16m65-62v17m0 29v16" opacity=".22" />
    <path d="M156 18h66q9 0 9 9v8h-75Zm0 46h75v7q0 9-9 9h-66Z" fill={purple} fillOpacity=".15" stroke="none" />
    <rect x="25" y="40" width="206" height="19" rx="5" fill="var(--kelvin-amber-solid)" stroke="none" />
    <path d="M156 49.5h-49" stroke="var(--kelvin-amber-solid-ink)" strokeWidth="2" />
    <Arrow x={107} y={49.5} turn={180} color="var(--kelvin-amber-solid-ink)" />
    {!compact && <>
      <VignetteLabel x={55} y={31} small>Temp.</VignetteLabel>
      <VignetteLabel x={193} y={31} small>R-32</VignetteLabel>
      <VignetteLabel x={55} y={55} color="var(--kelvin-amber-solid-ink)">{sample[0]}°F</VignetteLabel>
      <VignetteLabel x={194} y={55} color="var(--kelvin-amber-solid-ink)">{sample[3]}</VignetteLabel>
      <VignetteLabel x={193} y={76} small>psig</VignetteLabel>
    </>}
  </>;
}

// A readable thumbnail of the same clockwise circuit used by the Core
// reference. Keep the viewing geometry so Reels and Path don't reflow.
function ReelCoolingLoop() {
  return <g aria-hidden="true" data-cooling-loop-preview="" data-reel-centered-drawing="">
    <g data-reel-object="" strokeWidth="2" fill="none">
      <path d="M89 31h76m-7-4 7 4-7 4" stroke={warm} />
      <path d="M177 44v14m-4-5 4 5 4-5" stroke={gold} data-reel-heat-clearance="" />
      <path d="M167 72H90" stroke={green} strokeDasharray="3 3" />
      <path d="m96 68-6 4 6 4" stroke={green} />
      <path d="M72 59V44m-4 6 4-6 4 6" stroke={cool} />
      <g stroke={warm}>
        <rect x="54" y="18" width="36" height="26" rx="8" fill={warm} fillOpacity=".12" />
        <path d="M64 37v-6a8 8 0 0 1 16 0v6Zm4-4h8" />
      </g>
      <g stroke={gold}>
        <rect x="166" y="18" width="36" height="26" rx="8" fill={gold} fillOpacity=".14" />
        <path d="M175 25h17a2 2 0 0 1 0 4h-16a2 2 0 0 0 0 4h16a2 2 0 0 1 0 4h-17m6-13v14m6-14v14" />
      </g>
      <g stroke={cool}>
        <rect x="54" y="58" width="36" height="28" rx="8" fill={cool} fillOpacity=".12" />
        <path d="M63 65h17a2 2 0 0 1 0 4H64a2 2 0 0 0 0 4h16a2 2 0 0 1 0 4H63m6-13v14m6-14v14" />
      </g>
      <g stroke={green}>
        <rect x="166" y="58" width="36" height="28" rx="8" fill={green} fillOpacity=".12" />
        <path d="M176 66v12l16-12v12Z" />
      </g>
      <path d="M32 72h19m-5-4 5 4-5 4" stroke={cool} data-reel-heat-arrow="" />
      <path d="M205 31h19m-5-4 5 4-5 4" stroke={warm} data-reel-heat-arrow="" />
    </g>
    <g textAnchor="middle" fill={neutral} stroke="none">
      <g fontSize="10.5" fontWeight="650">
        <text x="72" y="11">Compressor</text>
        <text x="184" y="11">Condenser</text>
        <text x="72" y="99">Evaporator</text>
        <text x="180" y="99">Metering device</text>
      </g>
      <g fontSize="8.5" fontWeight="500">
        <text x="37" y="62">Heat in</text>
        <text x="205" y="55">Heat out</text>
      </g>
    </g>
  </g>;
}

function CoolingLoopPreview({ reel }) {
  if (reel) return <ReelCoolingLoop />;
  const right = 203;
  const lines = [
    [`M67 30H${right - 15}`, 'M141 26l5 4-5 4', warm],
    [`M${right} 42V59`, `M${right - 4} 48l4 5 4-5`, gold],
    [`M${right - 15} 70H67`, 'M115 66l-5 4 5 4', green, '3 4'],
    ['M52 58V42', 'M48 53l4-5 4 5', cool],
  ];
  return <g aria-hidden="true" data-cooling-loop-preview="">
    {lines.map(([d, arrow, color, dash]) => <g key={d} stroke={color}>
      <path d={d} strokeWidth="6" strokeOpacity=".17" />
      <path d={d} strokeWidth="1.9" strokeDasharray={dash} />
      <path d={arrow} strokeWidth="2.5" />
    </g>)}
    <g className="kelvin-cycle-preview-heat" strokeWidth="1.7">
      <path d="M10 70h25m-4-4 4 4-4 4" stroke={cool} />
      <path d="M221 30h25m-4-4 4 4-4 4" stroke={warm} />
    </g>
    <g textAnchor="middle" fill={neutral} stroke="none" fontSize="10.7" fontWeight="600">
      <text x="20" y="57">Heat in</text>
      <text x="233" y="49">Heat out</text>
    </g>
    <g strokeWidth="1.7">
      <rect x="37" y="18" width="30" height="24" rx="7" fill={warm} fillOpacity=".12" stroke={warm} />
      <path d="M45 36v-6a7 7 0 0 1 14 0v6Zm4-5h6" stroke={warm} />
      <g>
        <rect x="188" y="18" width="30" height="24" rx="7" fill={gold} fillOpacity=".16" stroke={gold} />
        <path d="M195 24h14a2 2 0 0 1 0 4h-11a2 2 0 0 0 0 4h11a2 2 0 0 1 0 4h-14m6-13v14m5-14v14" stroke={gold} />
        <rect x="188" y="58" width="30" height="24" rx="7" fill={green} fillOpacity=".12" stroke={green} />
        <path d="M197 65v10l12-10v10Z" stroke={green} />
      </g>
      <rect x="37" y="58" width="30" height="24" rx="7" fill={cool} fillOpacity=".12" stroke={cool} />
      <path d="M44 64h14a2 2 0 0 1 0 4H47a2 2 0 0 0 0 4h11a2 2 0 0 1 0 4H44m6-13v14m5-14v14" stroke={cool} />
    </g>
    <g fill={neutral} stroke="none" textAnchor="middle" fontSize="12" fontWeight="650">
      <text x="52" y="13">Compressor</text>
      <text x={right} y="13">Condenser</text>
      <text x={right - 10} y="93">Metering device</text>
      <text x="58" y="93">Evaporator</text>
    </g>
  </g>;
}

// Conceptual cross-section. Bubbles appear only downstream, over a
// continuous liquid band, so the outlet cannot read as all vapor.
function MeteringPreview() {
  return <g aria-hidden="true" data-metering-preview="">
    <text x="128" y="17" textAnchor="middle" fill={neutral} stroke="none" fontSize="13" fontWeight="650">Metering device</text>
    <path d="M128 23v11" stroke={neutral} strokeWidth="1.4" opacity=".7" />
    <path d="M22 39h192v24H22z" fill={cool} fillOpacity=".08" stroke="none" />
    <path d="M22 41h103v20H22z" fill={gold} fillOpacity=".27" stroke="none" />
    <path d="M132 55h82v6H132z" fill={green} fillOpacity=".44" stroke="none" />
    <path d="M22 39h192m0 24H22" stroke={neutral} strokeWidth="1.7" strokeOpacity=".6" />
    <path d="M117 37v28l22-28v28z" fill="var(--kelvin-inset)" stroke={neutral} strokeWidth="2" />
    <path d="M50 51h38m-6-5 6 5-6 5" stroke={gold} strokeWidth="2" />
    <path d="M172 56h25m-6-5 6 5-6 5" stroke={green} strokeWidth="2" />
    <g stroke={green} fill={green} fillOpacity=".13" strokeWidth="1.7" data-vapor-bubbles="">
      <circle cx="154" cy="48" r="3.3" /><circle cx="172" cy="46" r="4.5" />
      <circle cx="187" cy="45" r="3" /><circle cx="206" cy="49" r="5" />
    </g>
    <g fill={neutral} stroke="none" textAnchor="middle" fontSize="13" fontWeight="650">
      <text x="66" y="79">Liquid</text>
      <text x="178" y="79">Liquid + vapor</text>
    </g>
    <g fill={neutral} opacity=".85" stroke="none" textAnchor="middle" fontSize="10.8" fontWeight="500">
      <text x="66" y="94">High pressure</text>
      <text x="178" y="94">Low pressure</text>
    </g>
  </g>;
}

// Qualitative only: the real lookup depends on the refrigerant and uses
// a calibrated chart. These points intentionally have no tick values.
function SaturationTrendPreview() {
  return <g aria-hidden="true" data-saturation-preview="">
    <path d="M54 22v57h161m-5-4 5 4-5 4M50 27l4-5 4 5" stroke={neutral} strokeWidth="1.6" strokeOpacity=".65" />
    <path d="M54 61h64v18M54 36h124v43" stroke={neutral} strokeWidth="1.4" strokeDasharray="3 4" strokeOpacity=".53" />
    <path d="M65 69Q91 66 118 61Q153 54 178 36Q195 24 204 19" stroke={warm} strokeWidth="7" strokeOpacity=".2" />
    <path d="M65 69Q91 66 118 61Q153 54 178 36Q195 24 204 19" stroke={warm} strokeWidth="2.8" />
    <circle cx="118" cy="61" r="3.7" fill={warm} stroke="none" />
    <circle cx="178" cy="36" r="3.7" fill={warm} stroke="none" />
    <g fill={neutral} stroke="none" fontSize="12.5" fontWeight="650">
      <text x="54" y="15" textAnchor="middle">Pressure</text>
      <text x="134" y="94" textAnchor="middle">Boiling temperature</text>
    </g>
    <text x="153" y="14" textAnchor="middle" fill={neutral} opacity=".85" stroke="none" fontSize="10.5">Same refrigerant</text>
  </g>;
}

// The gauge and clamp are separate observations, not a conversion arrow.
function PipeClampDrawing({ transform }) {
  return (
    <g transform={transform}>
      <rect x="146" y="41" width="70" height="13" rx="5" fill={gold} fillOpacity=".24" stroke={gold} strokeWidth="1.6" />
      <path d="M151 45h60" stroke={gold} strokeWidth="1.2" strokeOpacity=".65" />
      <g stroke={purple} strokeWidth="2.2">
        <path d="M176 39V20q0-3 3-3h6q3 0 3 3v19" fill={purple} fillOpacity=".2" />
        <path d="M176 38q-8 2-8 10 0 8 8 11h5m7-21q8 2 8 10 0 8-8 11h-5" fill="none" />
        <circle cx="162" cy="40" r="2.4" fill={purple} stroke="none" />
      </g>
    </g>
  );
}

function GaugeAndClampPreview() {
  return <g aria-hidden="true" data-gauge-clamp-preview="">
    <path d="M117 15V83" stroke={neutral} strokeWidth="1.4" strokeDasharray="3 5" strokeOpacity=".32" />
    <Dial x={64} y={37} color={cool} size={.78} />
    <path d="M64 56v6" stroke={cool} strokeWidth="2" />
    <PipeClampDrawing transform="translate(-20 0)" />
    <g fill={neutral} stroke="none" textAnchor="middle" fontSize="13" fontWeight="650">
      <text x="64" y="78">Gauge</text>
      <text x="162" y="78">Pipe clamp</text>
    </g>
    <g fill={neutral} stroke="none" textAnchor="middle" fontSize="11.2" opacity=".88">
      <text x="64" y="94">Pressure</text>
      <text x="162" y="94">Pipe temperature</text>
    </g>
  </g>;
}

function GaugeChartClampPreview() {
  return <g aria-hidden="true" data-gauge-chart-clamp-preview="">
    <g data-lookup-objects="">
      <Dial x={48} y={43} color={cool} size={.88} />
      <path d="M48 65v6" stroke={cool} strokeWidth="2" />
      <path d="M74 43h18m-4-4 4 4-4 4" stroke={cool} strokeWidth="1.6" />
      <rect x="102" y="24" width="52" height="42" rx="8" fill={gold} fillOpacity=".12" stroke={gold} strokeWidth="1.7" />
      <path d="M107 34h42m-42 21h42m-25-17v5m0 9v9" stroke={gold} strokeOpacity=".65" strokeWidth="1.4" />
      <rect x="107" y="43" width="42" height="9" rx="3" fill={gold} fillOpacity=".32" stroke="none" />
      <path d="M163 24v48" stroke={neutral} strokeOpacity=".34" strokeDasharray="2 4" strokeWidth="1.3" />
      <PipeClampDrawing transform="translate(47 22) scale(.85)" />
    </g>
    <g fill={neutral} stroke="none" textAnchor="middle">
      <g fontSize="10.5" fontWeight="650">
        <text x="48" y="83">Gauge</text>
        <text x="128" y="83">P/T chart</text>
        <text x="203" y="83">Pipe clamp</text>
      </g>
      <g fontSize="9" fontWeight="470">
        <text x="48" y="97">Pressure</text>
        <text x="128" y="97">Saturation temp.</text>
        <text x="203" y="97">Pipe temp.</text>
      </g>
    </g>
  </g>;
}

function ReelVacuumGauges() {
  return <g aria-hidden="true" data-vacuum-gauge-preview="" data-reel-centered-drawing="">
    <path d="M128 15v80" stroke={neutral} strokeWidth="1.3" strokeDasharray="3 5" strokeOpacity=".28" />
    <g data-reel-object="">
      <Dial x={72} y={36} size={1.02} angle={-32} color={cool} />
      <path d="M72 61v6" stroke={cool} strokeWidth="2" />
      <g stroke={green} transform="translate(-5 0)">
        <rect x="147" y="11" width="68" height="54" rx="11" fill={green} fillOpacity=".13" strokeWidth="1.8" />
        <rect x="155" y="19" width="52" height="24" rx="5" fill="var(--kelvin-inset)" strokeWidth="1.2" />
        <path d="M171 55h7m7 0h7" strokeWidth="2" opacity=".72" />
      </g>
      <text x="176" y="34" textAnchor="middle" fill={neutral} stroke="none" fontSize="10.5" fontWeight="650">µm Hg</text>
    </g>
    <g fill={neutral} stroke="none" textAnchor="middle">
      <g fontSize="10.5" fontWeight="650">
        <text x="72" y="81">Compound gauge</text>
        <text x="176" y="81">Micron gauge</text>
      </g>
      <g fontSize="9" fontWeight="470">
        <text x="72" y="95">in. Hg vacuum</text>
        <text x="176" y="95">Microns, absolute</text>
      </g>
    </g>
  </g>;
}

function VacuumGaugePreview({ reel }) {
  if (reel) return <ReelVacuumGauges />;
  return <g aria-hidden="true" data-vacuum-gauge-preview="">
    <path d="M110 15V69" stroke={neutral} strokeWidth="1.4" strokeDasharray="3 5" strokeOpacity=".32" />
    <Dial x={53} y={36} size={.84} angle={-32} color={cool} />
    <path d="M53 57v6" stroke={cool} strokeWidth="2" />
    <g transform="translate(-32 0)" stroke={green}>
      <rect x="152" y="13" width="62" height="48" rx="11" fill={green} fillOpacity=".13" strokeWidth="1.8" />
      <rect x="159" y="20" width="48" height="23" rx="5" fill="var(--kelvin-inset)" strokeWidth="1.2" />
      <path d="M173 52h7m8 0h7" strokeWidth="2" opacity=".72" />
    </g>
    <text x="151" y="35" textAnchor="middle" fill={neutral} stroke="none" fontSize="11" fontWeight="650">µm Hg</text>
    <g fill={neutral} stroke="none" textAnchor="middle" fontSize="12.5" fontWeight="650">
      <text x="53" y="78" fontSize="11.5">Compound gauge</text>
      <text x="151" y="78">Micron gauge</text>
    </g>
    <g fill={neutral} stroke="none" textAnchor="middle" fontSize="10.8" opacity=".88">
      <text x="53" y="94">in. Hg vacuum</text>
      <text x="151" y="94">Microns, absolute</text>
    </g>
  </g>;
}

function FittingEnd({ x, closed }) {
  return <g transform={`translate(${x} 0)`}>
    <path d="M-38 57v-5q0-11 11-11h12" stroke={cool} strokeWidth="6" />
    <path d="M-38 53v-1q0-11 11-11h12" stroke={neutral} strokeWidth="1" opacity=".32" />
    <rect x="-17" y="31" width="31" height="20" rx="5" fill="var(--kelvin-inset)" stroke={cool} strokeWidth="1.8" />
    <path d="M14 34h9l5 4v6l-5 4h-9" fill={cool} fillOpacity=".16" stroke={cool} strokeWidth="1.8" />
    <path d="M-11 36v10m5-10v10" stroke={cool} strokeWidth="1.5" opacity=".67" />
    {closed
      ? <path d="M28 35v12" stroke={green} strokeWidth="4.5" data-closed-valve="" />
      : <path d="M30 41h15m-6-5 6 5-6 5" stroke={warm} strokeWidth="1.8" />}
  </g>;
}

function ReelFittingComparison() {
  return <g aria-hidden="true" data-low-loss-fitting-preview="" data-reel-centered-drawing="">
    <path d="M128 18v76" stroke={neutral} strokeWidth="1.3" strokeDasharray="3 5" strokeOpacity=".28" />
    <g data-reel-object="" transform="translate(0 -5) scale(1 1.15)">
      <FittingEnd x={75} closed={false} />
      <FittingEnd x={188} closed />
    </g>
    <g textAnchor="middle" stroke="none" fill={neutral}>
      <g fontSize="10.5" fontWeight="650">
        <text x="75" y="75">Open hose end</text>
        <text x="181" y="75">Low-loss fitting</text>
      </g>
      <g fontSize="9" fontWeight="470">
        <text x="75" y="90">Gas can escape</text>
        <text x="181" y="90">Valve closed</text>
      </g>
    </g>
  </g>;
}

function LowLossFittingPreview({ reel }) {
  if (reel) return <ReelFittingComparison />;
  const left = 64;
  const right = 181;
  return <g aria-hidden="true" data-low-loss-fitting-preview="">
    <path d="M126 19v65" stroke={neutral} strokeWidth="1.4" strokeDasharray="3 5" strokeOpacity=".32" />
    <FittingEnd x={left} closed={false} />
    <FittingEnd x={right} closed />
    <g textAnchor="middle" stroke="none" fill={neutral}>
      <g fontSize="12.5" fontWeight="650">
        <text x={left} y="72">Open hose end</text>
        <text x={right} y="72">Low-loss fitting</text>
      </g>
      <g fontSize="10.8" opacity=".88">
        <text x={left} y="89">Gas can escape</text>
        <text x={right} y="89">Valve closed</text>
      </g>
    </g>
  </g>;
}

function ClimateEffectsPreview() {
  return <g aria-hidden="true" data-climate-effects-preview="">
    <path d="M126 14v74" stroke={neutral} strokeWidth="1.4" strokeDasharray="3 5" strokeOpacity=".32" />
    <path d="M24 63q40-25 80 0v3H24Zm121 0q40-25 80 0v3h-80Z" fill={cool} fillOpacity=".19" stroke="none" />
    <path d="M24 63q40-25 80 0m41 0q40-25 80 0" stroke={cool} strokeWidth="1.8" opacity=".78" />
    <path d="M28 40q36-14 72 0" stroke={purple} strokeWidth="4" opacity=".55" />
    <path d="M46 14v16m-4-5 4 5 4-5m28-11v12m-4-5 4 5 4-5" stroke={gold} strokeWidth="1.8"/>
    <path d="M88 20v23m-3-4 3 4 3-4" stroke={gold} strokeDasharray="3 3" strokeWidth="1.5" opacity=".77" />
    <path d="M149 39q36-14 72 0" stroke={warm} strokeWidth="3.5" strokeDasharray="2 5" opacity=".6" />
    <path d="M168 50V16m-4 5 4-5 4 5m14 29V38m-3 4 3-4 3 4m17-5v13m-4-5 4 5 4-5" stroke={warm} strokeWidth="1.8" />
    <g textAnchor="middle" stroke="none" fill={neutral}>
      <g fontSize="11.5" fontWeight="650">
        <text x="64" y="77">Ozone layer</text>
        <text x="174" y="77" fontSize="10.5">Greenhouse gases</text>
      </g>
      <g fontSize="10.3" opacity=".88">
        <text x="64" y="92">Filters UV</text>
        <text x="174" y="92">Slow heat loss</text>
      </g>
    </g>
  </g>;
}

function SafetyCodePreview() {
  return <g aria-hidden="true" data-safety-code-preview="">
    <path d="M126 16v50" stroke={neutral} strokeWidth="1.4" strokeDasharray="3 5" strokeOpacity=".32" />
    <rect x="25" y="14" width="78" height="49" rx="15" fill={cool} fillOpacity=".13" stroke={cool} strokeOpacity=".55" strokeWidth="1.5" />
    <rect x="137" y="14" width="78" height="49" rx="15" fill={warm} fillOpacity=".1" stroke={warm} strokeOpacity=".58" strokeWidth="1.5" />
    <path d="m75 28 10-4 10 4v9c0 6-4 10-10 14-6-4-10-8-10-14Z" stroke={cool} strokeWidth="1.6" fill={cool} fillOpacity=".1" />
    <path d="M85 32v10m-5-5h10" stroke={cool} strokeWidth="1.6" />
    <Flame x={198} y={38} size={.72} />
    <g textAnchor="middle" stroke="none" fill={neutral}>
      <g fontSize="23" fontWeight="700">
        <text x="48" y="47">A</text>
        <text x="163" y="47">2L</text>
      </g>
      <g fontSize="11.7" fontWeight="650">
        <text x="64" y="79">Toxicity</text>
        <text x="174" y="79">Flammability</text>
      </g>
      <g fontSize="10.2" opacity=".88">
        <text x="64" y="93">Lower toxicity</text>
        <text x="174" y="93">Slow flame spread</text>
      </g>
    </g>
  </g>;
}

function RefrigerantSourcePreview() {
  return <g aria-hidden="true" data-refrigerant-source-preview="">
    <path d="M124 15v52" stroke={neutral} strokeWidth="1.4" strokeDasharray="3 5" strokeOpacity=".32" />
    <g data-grill-silhouette="" stroke={warm} strokeWidth="1.7">
      <path d="M36 42a29 23 0 0 1 58 0Z" fill={warm} fillOpacity=".14" />
      <path d="M58 16h14m-7 0v3M36 48h58a29 12 0 0 1-58 0Z" fill={warm} fillOpacity=".12" />
      <path d="m55 58-5 10m25-10 5 10" />
    </g>
    <g data-refrigerant-cylinder="" stroke={cool} strokeWidth="1.7">
      <path d="M154 58V31q0-8 11-10v-8h18v8q11 2 11 10v27q0 8-8 8h-24q-8 0-8-8Z" fill={cool} fillOpacity=".15" />
      <path d="M170 13V8h8v5" />
      <rect x="159" y="34" width="30" height="16" rx="3" fill={cool} fillOpacity=".09" strokeOpacity=".65" />
    </g>
    <g textAnchor="middle" fill={neutral} stroke="none">
      <text x="174" y="45" fontSize="8.5" fontWeight="700">R-290</text>
      <g fontSize="11.7" fontWeight="650">
        <text x="65" y="81">Grill fuel</text>
        <text x="174" y="81">Refrigerant</text>
      </g>
      <g fontSize="10.2" opacity=".88">
        <text x="65" y="95">Not refrigerant-grade</text>
        <text x="174" y="95">Match nameplate</text>
      </g>
    </g>
  </g>;
}

function ConvectionPreview() {
  return <g aria-hidden="true" data-convection-preview="">
    <path d="M123 15v52" stroke={neutral} strokeWidth="1.4" strokeDasharray="3 5" strokeOpacity=".32" />
    <g stroke={warm} strokeWidth="1.6">
      <rect x="38" y="46" width="53" height="19" rx="4" fill={warm} fillOpacity=".14" />
      <path d="M49 50v11m10-11v11m10-11v11m10-11v11M50 38c-3-8 5-11 3-20m-4 5 4-5 4 5m8 15c-3-8 5-11 3-20m-4 5 4-5 4 5m8 15c-3-8 5-11 3-20m-4 5 4-5 4 5" />
      <rect x="204" y="23" width="10" height="38" rx="3" fill={warm} fillOpacity=".14" />
      <path d="M207 31h4m-4 7h4m-4 7h4m-4 7h4" />
    </g>
    <g stroke={cool} strokeWidth="1.5">
      <circle cx="151" cy="42" r="14" fill={cool} fillOpacity=".13" />
      <path d="M151 42c-5-5-4-10 0-10 4 0 5 5 0 10m0 0c7-2 11 2 8 5s-8 2-8-5m0 0c-2 7-7 8-9 4s2-7 9-4" fill={cool} fillOpacity=".17" />
      <path d="M171 33h26m-4-4 4 4-4 4m-22 14h26m-4-4 4 4-4 4" />
    </g>
    <g textAnchor="middle" stroke="none" fill={neutral}>
      <g fontSize="11.4" fontWeight="650">
        <text x="64" y="81">Natural</text>
        <text x="174" y="81">Forced</text>
      </g>
      <g fontSize="10.2" opacity=".88">
        <text x="64" y="95">Warm air rises</text>
        <text x="174" y="95">Fan moves air</text>
      </g>
    </g>
  </g>;
}

function BlendGlidePreview() {
  const gradient = useId();
  return <g aria-hidden="true" data-blend-glide-preview="">
    <defs><linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="65" y1="60" x2="174" y2="60"><stop offset="0%" stopColor={cool} /><stop offset="100%" stopColor={purple} /></linearGradient></defs>
    <path d="M65 60h109" stroke={`url(#${gradient})`} strokeWidth="4" />
    <path d="M65 52v16m109-16v16" stroke={neutral} strokeWidth="1.4" opacity=".62" />
    <circle cx="65" cy="60" r="3.5" fill={cool} stroke="none" />
    <circle cx="174" cy="60" r="3.5" fill={purple} stroke="none" />
    <g fill={cool} fillOpacity=".16" stroke={cool} strokeWidth="1.45">
      <path d="M49 29v14q0 4 4 4h19q4 0 4-4V29" strokeOpacity=".72" />
      <path d="M49 38q7-2 14 0t13 0" fill="none" />
      <circle cx="63" cy="41" r="2.1" fill={neutral} stroke="none" fillOpacity=".8" />
    </g>
    <Drop x={174} y={37} color={purple} size={.66} />
    <g textAnchor="middle" stroke="none" fill={neutral}>
      <text x="119.5" y="15" fontSize="11.4" fontWeight="650">At the same pressure</text>
      <text x="122" y="46" fontSize="10.2" opacity=".88">Temperature glide</text>
      <g fontSize="11.6" fontWeight="650">
        <text x="65" y="82">Bubble point</text>
        <text x="174" y="82">Dew point</text>
      </g>
      <g fontSize="10.2" opacity=".88">
        <text x="65" y="96">First bubble</text>
        <text x="174" y="96">Last drop boils off</text>
      </g>
    </g>
  </g>;
}

function BlendColumnPreview() {
  return <g aria-hidden="true" data-blend-column-preview="">
    <g strokeWidth="1.4">
      <rect x="22" y="24" width="85" height="40" rx="11" fill={cool} fillOpacity=".12" stroke={cool} strokeOpacity=".58" />
      <rect x="132" y="24" width="85" height="40" rx="11" fill={purple} fillOpacity=".12" stroke={purple} strokeOpacity=".58" />
      <circle cx="41" cy="45" r="7" fill={cool} fillOpacity=".14" stroke={cool} />
      <circle cx="39" cy="42" r="1.3" fill={cool} stroke="none" />
      <Drop x={152} y={43} color={purple} size={.54} />
    </g>
    <g textAnchor="middle" stroke="none" fill={neutral}>
      <text x="119.5" y="16" fontSize="11.2" fontWeight="650">Blend P/T chart</text>
      <g fontSize="12" fontWeight="670">
        <text x="74" y="49">Bubble</text>
        <text x="185" y="49">Dew</text>
      </g>
      <g fontSize="11.5" fontWeight="650">
        <text x="65" y="77">Liquid line</text>
        <text x="174" y="77">Vapor line</text>
      </g>
      <g fontSize="10.2" opacity=".88">
        <text x="65" y="94">For subcooling</text>
        <text x="174" y="94">For superheat</text>
      </g>
    </g>
  </g>;
}

function SameTempPressurePreview() {
  return <g aria-hidden="true" data-same-temp-pressure-preview="">
    <g textAnchor="middle" fill={neutral} stroke="none">
      <text x="119.5" y="16" fontSize="12" fontWeight="650">Both at {SATURATION_COMPARISON_F}°F</text>
      <text x="119.5" y="33" fontSize="10.5" opacity=".88">Saturation pressure</text>
    </g>
    {SATURATION_COMPARISON.map(({ gas, label }, i) => {
      const x = i === 0 ? 65 : 174;
      const tone = i === 0 ? cool : purple;
      return <g key={gas}>
        <rect x={x - 43} y="42" width="86" height="53" rx="12" fill={tone} fillOpacity=".12"
          stroke={tone} strokeWidth="1.3" strokeOpacity=".58" />
        <g textAnchor="middle" fill={neutral} stroke="none">
          <text x={x} y="60" fontSize="11.5" fontWeight="600">{gas}</text>
          <text x={x} y="83" fontSize="15" fontWeight="670" className="tabular-nums">{label}</text>
        </g>
      </g>;
    })}
  </g>;
}

function OilMoisturePreview() {
  return <g aria-hidden="true" data-oil-moisture-preview="">
    <g strokeWidth="1.4">
      <rect x="15" y="21" width="100" height="78" rx="12" fill={cool} fillOpacity=".09" stroke={cool} strokeOpacity=".55" />
      <rect x="124" y="21" width="100" height="78" rx="12" fill={gold} fillOpacity=".09" stroke={gold} strokeOpacity=".55" />
      <g data-open-oil=""><Bottle x={65} y={52} color={gold} size={.68} capped={false} tank /></g>
      <g data-capped-oil=""><Bottle x={174} y={52} color={gold} size={.68} tank /></g>
      <g fill={cool} stroke="none">
        <circle cx="45" cy="35" r="1.3" />
        <circle cx="50" cy="31" r="1.4" />
        <circle cx="55" cy="28" r="1.3" />
        <circle cx="65" cy="40" r="1.2" />
        <circle cx="64" cy="47" r="1.4" />
        <circle cx="67" cy="53" r="1.3" />
      </g>
    </g>
    <g textAnchor="middle" fill={neutral} stroke="none">
      <text x="119.5" y="15" fontSize="11.5" fontWeight="650">Same POE oil</text>
      <g fontSize="11.5" fontWeight="650">
        <text x="65" y="79">Open</text>
        <text x="174" y="79">Capped</text>
      </g>
      <g fontSize="9.7" opacity=".88">
        <text x="65" y="94">Absorbs moisture</text>
        <text x="174" y="94">Limits exposure</text>
      </g>
    </g>
  </g>;
}

function RecoveryVignetteCylinder({ x, y = 0 }) {
  return <g transform={`translate(${x} ${y})`} stroke={gold} strokeWidth="1.6">
    <path d="M-9 39v-9H9v9M0 34v-7" />
    <path d="M-14 49c0-7 6-12 14-12s14 5 14 12v15q0 4-4 4h-20q-4 0-4-4Z" fill={gold} fillOpacity=".18" />
    <rect x="-6" y="49" width="12" height="10" rx="2" fill={gold} fillOpacity=".24" />
  </g>;
}

function RecoveryFlowPreview() {
  return <g aria-hidden="true" data-recovery-flow-preview="">
    <g data-recovery-source="" stroke={cool} strokeWidth="1.6">
      <rect x="28" y="26" width="35" height="41" rx="7" fill={cool} fillOpacity=".13" />
      <path d="M28 41h35m-26-8v4m0 10v8" />
    </g>
    <g data-recovery-transfer="" stroke={cool} strokeWidth="1.6">
      <path d="M108 38v-6q0-4 4-4h13q4 0 4 4v6" />
      <rect x="95" y="38" width="47" height="29" rx="6" fill={cool} fillOpacity=".16" />
      <path d="M102 46h13m-13 5h13m-13 5h13m-13 5h13" />
      <circle cx="130" cy="52" r="4" />
    </g>
    <g data-recovery-storage=""><RecoveryVignetteCylinder x={182} /></g>
    <path d="M68 51h17m-5-4 5 4-5 4m67-4h15m-5-4 5 4-5 4" stroke={green} strokeWidth="1.9" />
    <g textAnchor="middle" fill={neutral} stroke="none">
      <text x="119" y="15" fontSize="11.5" fontWeight="650">Recover the refrigerant</text>
      <g fontSize="11.2" fontWeight="650">
        <text x="46" y="80">Appliance</text>
        <text x="118.5" y="80">Recovery</text>
        <text x="182" y="80">Reusable</text>
      </g>
      <g fontSize="9.9" opacity=".88">
        <text x="46" y="94">Refrigerant inside</text>
        <text x="118.5" y="94">machine</text>
        <text x="182" y="94">cylinder</text>
      </g>
    </g>
  </g>;
}

function VentingMixPreview() {
  return <g aria-hidden="true" data-venting-mix-preview="">
    <rect x="15" y="21" width="99" height="51" rx="11" fill={cool} fillOpacity=".12" stroke={cool} strokeWidth="1.2" strokeOpacity=".58" />
    <rect x="125" y="21" width="99" height="51" rx="11" fill={purple} fillOpacity=".12" stroke={purple} strokeWidth="1.2" strokeOpacity=".58" />
    <g fill={cool} stroke="none">
      {[54, 64, 74, 153, 163, 173].map(x => <circle key={x} cx={x} cy="60" r="2.8" />)}
    </g>
    <g fill={gold} stroke="none">
      <rect x="181" y="57" width="6" height="6" rx="1" />
      <rect x="191" y="57" width="6" height="6" rx="1" />
    </g>
    <rect x="35" y="77" width="169" height="22" rx="11" fill={warm} fillOpacity=".14" stroke="none" />
    <circle cx="54" cy="88" r="5.5" stroke={warm} strokeWidth="1.4" />
    <path d="m50 92 8-8" stroke={warm} strokeWidth="1.4" />
    <g textAnchor="middle" fill={neutral} stroke="none">
      <text x="119.5" y="15" fontSize="11.5" fontWeight="650">Adding nitrogen</text>
      <g fontSize="10.6" fontWeight="650">
        <text x="64.5" y="35">Before</text>
        <text x="174.5" y="35">After</text>
      </g>
      <g fontSize="9.8">
        <text x="64.5" y="50">Refrigerant</text>
        <text x="174.5" y="50">Refrigerant + N₂</text>
      </g>
      <text x="132" y="92" fontSize="11" fontWeight="650">Venting ban still applies</text>
    </g>
  </g>;
}

function ThreeRefrigerantJobsPreview() {
  return <g aria-hidden="true" data-three-refrigerant-jobs="">
    <rect x="15" y="23" width="56" height="46" rx="12" fill={gold} fillOpacity=".12" stroke="none" />
    <rect x="91" y="23" width="56" height="46" rx="12" fill={cool} fillOpacity=".12" stroke="none" />
    <rect x="164" y="23" width="56" height="46" rx="12" fill={green} fillOpacity=".12" stroke="none" />
    <g data-job="collect"><RecoveryVignetteCylinder x={43} /></g>
    <g data-job="clean" stroke={cool} strokeWidth="1.6">
      <path d="M103 35h32l-12 18v10h-8V53Z" fill={cool} fillOpacity=".16" />
      <path d="M107 42h24m-19 6h14" />
    </g>
    <g data-job="verify" stroke={green} strokeWidth="1.6">
      <path d="M185 34h14m-11 0v10l-9 15q-3 5 3 5h20q6 0 3-5l-9-15V34" fill={green} fillOpacity=".16" />
      <path d="m186 55 4 4 8-9" />
    </g>
    <g textAnchor="middle" fill={neutral} stroke="none">
      <text x="117.5" y="15" fontSize="11.5" fontWeight="650">Three different jobs</text>
      <g fontSize="11" fontWeight="650">
        <text x="43" y="80">Recover</text>
        <text x="119" y="80">Recycle</text>
        <text x="192" y="80">Reclaim</text>
      </g>
      <g fontSize="9.8" opacity=".88">
        <text x="43" y="94">Collect</text>
        <text x="119" y="94">Clean for reuse</text>
        <text x="192" y="94">Verify purity</text>
      </g>
    </g>
  </g>;
}

function StandingVacuumPreview() {
  return <g aria-hidden="true" data-standing-vacuum-preview="">
    <rect x="16" y="18" width="105" height="68" rx="10" fill={cool} fillOpacity=".07" stroke="none" />
    <path d="M25 22v56h89" stroke={neutral} opacity=".48" strokeWidth="1.4" />
    <path d="M25 36h89m-89 20h89" stroke={neutral} opacity=".12" strokeWidth="1" />
    <path d="M30 73C52 63 63 59 78 59h31" stroke={cool} strokeWidth="2.9" />
    <path d="M30 73C54 61 82 42 109 25" stroke={warm} strokeWidth="2.9" strokeDasharray="4.5 4" />
    <path d="M131 23h11" stroke={warm} strokeWidth="2.5" strokeDasharray="3 2" />
    <path d="M131 58h11" stroke={cool} strokeWidth="2.5" />
    <g fill={neutral} stroke="none">
      <text x="25" y="14" fontSize="10.5">Microns</text>
      <text x="107" y="96" textAnchor="end" fontSize="10.5">Time</text>
      <g fontSize="11.4" fontWeight="650">
        <text x="148" y="27">Keeps rising</text>
        <text x="148" y="62">Levels off</text>
      </g>
      <g fontSize="10" opacity=".88">
        <text x="131" y="43">Possible leak</text>
        <text x="131" y="78">Possible moisture</text>
        <text x="131" y="96">Clues, not proof</text>
      </g>
    </g>
  </g>;
}

function CylinderExpansionPreview() {
  const id = useId();
  return <g data-cylinder-expansion="" aria-hidden="true">
    <defs><clipPath id={id}><path d={CYLINDER_BODY} /></clipPath></defs>
    <VignetteLabel x={128} y={14} small>Same amount of refrigerant</VignetteLabel>
    {[[71, 157, 'Cooler'], [185, 121, 'Warmer']].map(([x, level, label]) => <g key={label}>
      <g transform={`translate(${x} 23) scale(.31) translate(-160 -24)`} strokeWidth="6">
        <path d={CYLINDER_COLLAR} fill={gold} fillOpacity=".85" stroke="none" />
        <rect x="149" y="40" width="22" height="21" rx="5" fill={neutral} stroke="none" />
        <path d={CYLINDER_BODY} fill={neutral} fillOpacity=".1" stroke={neutral} strokeOpacity=".46" />
        <g clipPath={`url(#${id})`}>
          <rect data-expansion-level={label.toLowerCase()} x="89" y={level} width="142" height="100" fill={cool} fillOpacity=".4" stroke="none" />
          <path d={`M89 ${level}H231`} stroke={cool} />
          <path d="M89 68H231" stroke={gold} strokeWidth="13" strokeOpacity=".78" />
        </g>
      </g>
      <VignetteLabel x={x} y={94}>{label}</VignetteLabel>
    </g>)}
    <path d="M104 52h45" stroke={gold} />
    <Arrow x={150} y={52} color={gold} />
    <VignetteLabel x={127} y={41} small>Heat</VignetteLabel>
  </g>;
}

function CheckInPreview() {
  return <g data-check-in-preview="">
    <rect x="16" y="8" width="207" height="86" rx="17" fill={cool} fillOpacity=".07" stroke="none"/>
    <path d="M85 18v66m66-66v66" stroke={neutral} strokeOpacity=".16" strokeWidth=".8"/>
    <g transform="translate(51 43)" stroke={cool}>
      <rect x="-23" y="-15" width="46" height="30" rx="6" fill={cool} fillOpacity=".12"/>
      <circle cx="-11" cy="-4" r="3.7" />
      <path d="M-17 7q6-8 12 0M3-5h13M3 1h13M3 7h8" strokeWidth="1.65"/>
    </g>
    <g transform="translate(118 43)" stroke={cool}>
      <rect x="-16" y="-25" width="32" height="50" rx="7" fill={cool} fillOpacity=".12"/>
      <path d="M-10-18h20v9h-20Z" strokeWidth="1.6"/>
      <path d="M-10 0h7m-3.5-3.5v7m10-3.5h7m-19 9 5 5m0-5-5 5m12-2.5h7m-3.5-3.5v.1m0 6.8v.1" strokeWidth="1.55"/>
    </g>
    <g transform="translate(185 43)">
      <rect x="-12" y="-22" width="24" height="44" rx="6" stroke={neutral} strokeOpacity=".62" strokeWidth="1.65"/>
      <circle r="25" stroke={warm} strokeWidth="3"/>
      <path d="m-17-17 34 34" stroke={warm} strokeWidth="3"/>
    </g>
    <VignetteLabel x={51} y={85} small>Photo ID</VignetteLabel>
    <VignetteLabel x={118} y={85} small>Calculator</VignetteLabel>
    <VignetteLabel x={185} y={85} small>Phone away</VignetteLabel>
  </g>;
}

function SupervisionPreview() {
  return <g data-supervision-preview="" aria-hidden="true">
    <rect data-supervision-frame="" x="27" y="7" width="202" height="87" rx="16" fill={cool} fillOpacity=".08" stroke={cool} strokeOpacity=".22" strokeWidth="1.2"/>
    <VignetteLabel x={128} y={24} small>Active supervision</VignetteLabel>
    {[{ x:73, color:cool }, { x:183, color:green }].map(({x,color})=>
      <g key={x} transform={`translate(${x} 54)`} stroke={color} strokeWidth="1.6">
        <circle cy="-9" r="7" fill={color} fillOpacity=".22"/>
        <path d="M-14 16v-5a14 14 0 0 1 28 0v5Z" fill={color} fillOpacity=".18"/>
      </g>)}
    <path d="M91 66h16m42 0h16" stroke={neutral} strokeOpacity=".56" strokeWidth="1.5"/>
    <g stroke={neutral} strokeOpacity=".75" strokeWidth="1.6">
      <rect x="108" y="48" width="40" height="25" rx="5" fill={neutral} fillOpacity=".08"/>
      <circle cx="121" cy="60.5" r="5" />
      <path d="M121 58v2.5l2-1.5m8-1h10m-10 6h8" />
    </g>
    <VignetteLabel x={73} y={89} small>Certified tech</VignetteLabel>
    <VignetteLabel x={183} y={89} small>Apprentice</VignetteLabel>
  </g>;
}

function RecyclingPreview() {
  return <g data-recycling-preview="" aria-hidden="true">
    <g transform="translate(53 42)" stroke={cool}>
      <rect data-recycling-panel="" x="-25" y="-25" width="50" height="50" rx="12" fill={cool} fillOpacity=".10"/>
      <path d="M-11-15h22v24l-6 6H-5l-6-6Z" fill={cool} fillOpacity=".14" strokeWidth="1.8"/>
      <path d="M-10 4H10v5l-5 5H-5l-5-5Z" fill={gold} fillOpacity=".47" stroke="none"/>
      <path d="M-10 4H10" stroke={gold} strokeWidth="1.8"/>
      <path d="M-4-8h8" opacity=".6" strokeWidth="1.5"/>
    </g>
    <g transform="translate(128 42)" stroke={cool}>
      <rect data-recycling-panel="" x="-25" y="-25" width="50" height="50" rx="12" fill={cool} fillOpacity=".10"/>
      <rect x="-15" y="-8" width="30" height="16" rx="7" fill={cool} fillOpacity=".16" strokeWidth="1.8"/>
      <path d="M-20 0h5m30 0h5M-6-4l3 8m1-8 3 8m1-8 3 8" strokeWidth="1.55"/>
    </g>
    <g transform="translate(203 42)" stroke={green}>
      <rect data-recycling-panel="" x="-25" y="-25" width="50" height="50" rx="12" fill={green} fillOpacity=".12"/>
      <circle cy="-7" r="5" fill={green} fillOpacity=".12" strokeWidth="1.8"/>
      <path d="M-11 12V9a11 11 0 0 1 22 0v3Z" fill={green} fillOpacity=".12" strokeWidth="1.8"/>
    </g>
    <path d="M83 42h15m-5-4 5 4-5 4m65-4h15m-5-4 5 4-5 4" stroke={neutral} strokeOpacity=".64" strokeWidth="1.65"/>
    <VignetteLabel x={53} y={78} small>Remove</VignetteLabel>
    <VignetteLabel x={53} y={94} small>oil</VignetteLabel>
    <VignetteLabel x={128} y={78} small>Filter</VignetteLabel>
    <VignetteLabel x={128} y={94} small>&amp; dry</VignetteLabel>
    <VignetteLabel x={203} y={78} small>Same</VignetteLabel>
    <VignetteLabel x={203} y={94} small>owner</VignetteLabel>
  </g>;
}

function ReclaimVerificationPreview() {
  return <g data-reclaim-verification="" aria-hidden="true">
    <g transform="translate(76 43)" stroke={cool}>
      <rect x="-29" y="-25" width="58" height="50" rx="13" fill={cool} fillOpacity=".11"/>
      <path d="M-20-18h40M-20 17h40" opacity=".25" strokeWidth="1.25"/>
      <path d="M-17 5V-7a4 4 0 0 1 4-4h3v-4H1v4h3a4 4 0 0 1 4 4V5a5 5 0 0 1-5 5h-15a5 5 0 0 1-5-5Z"/>
      <path d="M-16 1h23v4a4 4 0 0 1-4 4h-15a4 4 0 0 1-4-4Z" fill={cool} fillOpacity=".38" stroke="none"/>
      <path d="m15-7 4 4-4 4m0 1 4 4-4 4" strokeWidth="1.5"/>
    </g>
    <path d="M113 43h29" stroke={neutral} strokeOpacity=".65" strokeWidth="1.7"/>
    <path d="m137 38 5 5-5 5" stroke={neutral} strokeOpacity=".65" strokeWidth="1.7"/>
    <g transform="translate(180 43)" stroke={green}>
      <rect x="-29" y="-25" width="58" height="50" rx="13" fill={green} fillOpacity=".12"/>
      <rect x="-12" y="-16" width="24" height="32" rx="5" strokeWidth="1.8"/>
      <path d="M-6-9H6m-12 5H6m-13 9 4 4 9-9" strokeWidth="1.8"/>
    </g>
    <VignetteLabel x={76} y={89} small>Reprocess</VignetteLabel>
    <VignetteLabel x={180} y={89} small>Verify purity</VignetteLabel>
  </g>;
}

function DisposalRecordPreview() {
  const entries = [
    ['Each job', 'Place, date, gas', 'M-5-7h10v14H-5Zm2 5h6m-6 4h4'],
    ['Monthly totals', 'Recovered by gas', 'M-7-5h14v12H-7Zm0 4h14M-3-8v5m6-5v5'],
    ['Transfers', 'Who, when, amount', 'M-7 0H7M3-4l4 4-4 4'],
  ];
  return <g data-disposal-record-preview="">
    <rect x="23" y="0" width="186" height="98" rx="13" fill={green} fillOpacity=".09" stroke="none"/>
    {entries.map(([title, detail, icon], i) => <g key={title} transform={`translate(0 ${i * 32})`}>
      <rect x="32" y="10" width="22" height="21" rx="5" fill={green} fillOpacity=".16" stroke="none"/>
      <path d={icon} transform="translate(43 20.5)" stroke={green} strokeWidth="1.5"/>
      <VignetteLabel x={64} y={14} align="start" small>{title}</VignetteLabel>
      <VignetteLabel x={64} y={29} align="start" small>{detail}</VignetteLabel>
      {i < entries.length - 1 && <path d="M65 33h129" stroke={green} strokeOpacity=".28" strokeWidth=".7"/>}
    </g>)}
  </g>;
}

function ThreadDirectionPreview() {
  return [false, true].map(leftHand => {
    const x = leftHand ? 169 : 65;
    const color = leftHand ? warm : cool;
    return <g key={x} data-thread-side={leftHand ? 'left' : 'right'}>
      <rect x={x - 48} y="3" width="96" height="91" rx="16" fill={color} fillOpacity=".075" stroke="none"/>
      <g transform={`translate(${x} 33)`}>
        <path d="M-9-12h18l7 12-7 12H-9l-7-12Z" stroke={color} fill={color} fillOpacity=".16"/>
        <circle r="5.5" stroke={color} strokeWidth="1.7"/>
        <g transform={leftHand ? 'scale(-1 1)' : undefined} stroke={color}>
          <path d="M-22 3a22 22 0 1 1 42 8"/>
          <path d="m18 4 2 7 7-2"/>
        </g>
      </g>
      <VignetteLabel x={x} y={69}>{leftHand ? 'Left-hand' : 'Right-hand'}</VignetteLabel>
      <VignetteLabel x={x} y={90} small>{leftHand ? 'Counterclockwise' : 'Clockwise'}</VignetteLabel>
    </g>;
  });
}

function FixedVolumePreview() {
  return <g data-fixed-volume-preview="" aria-hidden="true">
    <VignetteLabel x={128} y={13} small>Same gas amount and volume</VignetteLabel>
    {[[64, '300 K', '100 kPa', -36], [191, '330 K', '110 kPa', 10]].map(([x, temp, pressure, angle]) =>
      <g key={temp}>
        <rect x={x - 37} y="24" width="74" height="51" rx="13" stroke={neutral} strokeOpacity=".4" fill={cool} fillOpacity=".08" />
        <Dial x={x} y={45} angle={angle} color={cool} size={.53} />
        <VignetteLabel x={x} y={69} small>{temp}</VignetteLabel>
        <VignetteLabel x={x} y={92}>{pressure}</VignetteLabel>
      </g>)}
    <path d="M109 48h36" stroke={gold} />
    <Arrow x={145} y={48} color={gold} />
  </g>;
}

function RefrigerantWeightPreview() {
  return <g data-net-weight-preview="" aria-hidden="true">
    <g transform="translate(56 13) scale(.32) translate(-160 -24)" strokeWidth="6">
      <path d={CYLINDER_COLLAR} fill={gold} stroke="none" />
      <path d={CYLINDER_BODY} fill={cool} fillOpacity=".18" stroke={cool} />
    </g>
    <rect x="26" y="74" width="60" height="14" rx="5" fill={neutral} fillOpacity=".12" stroke={neutral} strokeOpacity=".45" />
    <path d="M47 81h18" stroke={cool} />
    <text x="165" y="50" fill={neutral} stroke="none" fontSize="21" fontWeight="650" textAnchor="middle">12 − 8 = 4 lb</text>
    <VignetteLabel x={165} y={72} small>Total − empty</VignetteLabel>
  </g>;
}

function CertificationPairPreview() {
  return <g data-certification-pair="" aria-hidden="true">
    {[{ x:64, label:'Core', color:cool },{ x:128, label:'Type II', color:gold }].map(({x,label,color})=>
      <g key={label} transform={`translate(${x} 36)`} stroke={color}>
        <rect data-certification-panel="" x="-24" y="-25" width="48" height="50" rx="12" fill={color} fillOpacity=".13"/>
        <path d="M-8-13H5l5 5v20H-8Z" strokeWidth="1.7"/>
        <path d="m-4 3 3 3 6-7" strokeWidth="1.9"/>
      </g>)}
    <path d="M92 36h8m-4-4v8m60-4h8m-4-4 4 4-4 4" stroke={neutral} strokeOpacity=".70" strokeWidth="1.7"/>
    <g transform="translate(192 36)" stroke={green}>
      <rect data-certification-panel="" x="-24" y="-25" width="48" height="50" rx="12" fill={green} fillOpacity=".13"/>
      <rect x="-14" y="-9" width="28" height="18" rx="4" strokeWidth="1.65"/>
      <path d="m-8 0 3 3 5-6m3 1h6m-6 4h6" strokeWidth="1.65"/>
    </g>
    <VignetteLabel x={64} y={86} small>Core</VignetteLabel>
    <VignetteLabel x={128} y={86} small>Type II</VignetteLabel>
    <VignetteLabel x={192} y={76} small>Type II</VignetteLabel>
    <VignetteLabel x={192} y={94} small>card</VignetteLabel>
  </g>;
}

function SectionScorePreview({ tone }) {
  return <g data-section-score-preview="" aria-hidden="true">
    <VignetteLabel x={128} y={18}>Pass each section</VignetteLabel>
    {SECTIONS.map((name, i) => <g key={name} data-score-section={name}>
      <rect x={39 + i * 45} y="31" width="43" height="48" rx="9" fill={tone} fillOpacity=".10" stroke={tone} strokeOpacity=".22" />
      <VignetteLabel x={60.5 + i * 45} y={48} small>{name}</VignetteLabel>
      <text x={60.5 + i * 45} y="69" textAnchor="middle" fill={neutral} stroke="none" fontSize="13.5" fontWeight="650">{PASS_MARK}/{PER_SECTION}</text>
    </g>)}
    <VignetteLabel x={128} y={95} small>Closed-book cutoff</VignetteLabel>
  </g>;
}

function CoilWaterPreview() {
  const coil = 'M78 28h94a7 7 0 0 1 0 14H88a7 7 0 0 0 0 14h94';
  return <g data-coil-water-preview="" aria-hidden="true">
    <VignetteLabel x={127} y={14} small>Refrigerant boils inside</VignetteLabel>
    <path d={coil} stroke={cool} strokeWidth="7.5" strokeOpacity=".42" />
    <path d={coil} stroke={cool} strokeWidth="2.2" />
    <path d="M34 41h27m-22 11h22" stroke={gold} />
    <Arrow x={65} y={41} color={gold} />
    <VignetteLabel x={45} y={70} small>Room air</VignetteLabel>
    <g data-coil-condensate="">
      <Drop x={108} y={69} size={.38} color={cool} />
      <Drop x={137} y={76} size={.45} color={cool} />
      <Drop x={167} y={67} size={.35} color={cool} />
    </g>
    <VignetteLabel x={137} y={95}>Water forms outside</VignetteLabel>
  </g>;
}

function EquipmentCertificationPreview() {
  return <g data-certification-preview="" aria-hidden="true">
    <VignetteLabel x={128} y={14} small>4 lb in each example</VignetteLabel>
    <EquipmentCutaway closeup revealed className="" viewport={{ x: 21, y: 16, width: 100, height: 55 }} />
    <EquipmentCutaway closeup revealed split className="" viewport={{ x: 124, y: 16, width: 100, height: 55 }} />
    <VignetteLabel x={71} y={78}>Window AC</VignetteLabel>
    <VignetteLabel x={174} y={78}>Split AC</VignetteLabel>
    <VignetteLabel x={71} y={96} small>Factory sealed</VignetteLabel>
    <VignetteLabel x={174} y={96} small>Connected on site</VignetteLabel>
  </g>;
}

function TemperatureScalePreview() {
  return <g aria-hidden="true" data-temperature-scale-preview="">
    <rect x="17" y="10" width="106" height="80" rx="17" fill={cool} fillOpacity=".11" stroke="none" />
    <rect x="133" y="10" width="106" height="80" rx="17" fill={warm} fillOpacity=".11" stroke="none" />
    <VignetteLabel x={70} y={28}>One reading</VignetteLabel>
    <VignetteLabel x={186} y={28}>A gap</VignetteLabel>
    <g stroke={cool} strokeWidth="1.5">
      <path d="M40 43h60" opacity=".65" />
      <circle cx="70" cy="43" r="4" fill={cool} stroke="none" />
    </g>
    <path d="M157 39v8m0-4h58m0-4v8" stroke={warm} strokeWidth="1.7" />
    <VignetteLabel x={70} y={64}>30°C = 86°F</VignetteLabel>
    <VignetteLabel x={186} y={64}>5°C = 9°F</VignetteLabel>
    <VignetteLabel x={70} y={81} small>× 1.8 + 32</VignetteLabel>
    <VignetteLabel x={186} y={81} small>× 1.8 only</VignetteLabel>
  </g>;
}

function CoolingRatePreview() {
  return <g aria-hidden="true" data-cooling-rate-preview="">
    <VignetteLabel x={128} y={19}>Rated: 12,000 BTU/h</VignetteLabel>
    <g stroke="none">
      {[24, 77, 130, 183].map((x, index) => <rect key={x} x={x} y="30" width="49" height="14" rx="5"
        fill={index === 0 ? warm : neutral} fillOpacity={index === 0 ? .8 : .16} data-elapsed={index === 0 || undefined} />)}
    </g>
    <path d="M24 49v5h49v-5" stroke={warm} strokeWidth="1.3" />
    <VignetteLabel x={48.5} y={69} small>15 min</VignetteLabel>
    <VignetteLabel x={164} y={69} small>1 hour total</VignetteLabel>
    <VignetteLabel x={128} y={93}>3,000 BTU moved</VignetteLabel>
  </g>;
}

function FrictionWorkPreview() {
  const glint = useId();
  return <g aria-hidden="true" data-friction-work-preview="">
    <defs><linearGradient id={glint} x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0" stopColor={warm} stopOpacity=".4" />
      <stop offset="1" stopColor={warm} stopOpacity=".06" />
    </linearGradient></defs>
    <VignetteLabel x={128} y={18}>Slide a block</VignetteLabel>
    <path d="M90 31h67m-6-5 6 5-6 5" stroke={cool} strokeWidth="1.8" />
    <path d="M74 47l10-7h65l-10 7z" fill={cool} fillOpacity=".28" stroke={cool} strokeWidth="1.1" />
    <path d="M74 47h65v16H74z" fill={cool} fillOpacity=".12" stroke={cool} strokeWidth="1.1" />
    <path d="M139 47l10-7v16l-10 7z" fill={cool} fillOpacity=".22" stroke={cool} strokeWidth="1.1" />
    <rect x="51" y="63" width="154" height="14" rx="5" fill={`url(#${glint})`} stroke={warm} strokeOpacity=".56" strokeWidth="1.15" />
    <path d="M76 63h61" stroke={warm} strokeWidth="2.8" />
    <VignetteLabel x={128} y={94} small>Rubbing warms the surfaces</VignetteLabel>
  </g>;
}

const worksheetPanels = {
  worksheetR22Absolute: [['84.1 psig', '98.8 psia'], ['R-22 at 50°F', '+14.7 psi']],
  worksheetR22Pair: [['278.0 psig', '68.6 psig'], ['125°F high', '40°F low']],
};

function WorksheetPreview({ kind, tone }) {
  const [values, labels] = worksheetPanels[kind];
  return <g aria-hidden="true">
    <path d="M109 44h14m-4-4 4 4-4 4" stroke={tone} />
    {[57, 176].map((x, i) => <g key={x}>
      <rect x={x - 47} y="23" width="94" height="49" rx="14" fill={tone} fillOpacity=".12" stroke="none" />
      <VignetteLabel x={x} y={43} small>{values[i]}</VignetteLabel>
      <VignetteLabel x={x} y={61} small>{labels[i]}</VignetteLabel>
    </g>)}
  </g>;
}

function Panel({ kind, tone, compact, reel }) {
  if (kind === "worksheetTempScale") return <TemperatureScalePreview />;
  if (kind === "worksheetHeatRate") return <CoolingRatePreview />;
  if (kind === "worksheetHeatMotion") return <FrictionWorkPreview />;
  if (Object.hasOwn(worksheetPanels, kind)) return <WorksheetPreview kind={kind} tone={tone} />;
  switch (kind) {
    case 'worksheetVesselLines': return <g aria-hidden="true">
      <g transform="translate(24 8) scale(.86)"><VesselDrawing suction={false} /></g>
      <g transform="translate(123 8) scale(.86)"><VesselDrawing suction /></g>
      <VignetteLabel x={69} y={66} small>Receiver</VignetteLabel>
      <VignetteLabel x={168} y={66} small>Accumulator</VignetteLabel>
      <VignetteLabel x={69} y={92} small>Liquid line</VignetteLabel>
      <VignetteLabel x={168} y={92} small>Suction line</VignetteLabel>
    </g>;
    case 'compressionBoiling': return <CompressionBoilingDrawing tone={tone} />;
    case 'heatTransferModes': return <HeatTransferDrawing tone={tone} />;
    case 'pressureZeros': return <PressureZerosDrawing tone={tone} />;
    case 'suctionClues': return <SuctionClueDrawing />;
    case 'condenserAirflow': return <CondenserAirflowDrawing />;
    case 'convection': return <ConvectionPreview />;
    case 'coilWater': return <CoilWaterPreview />;
    case 'cycle': return <CoolingLoopPreview reel={reel} />;
    case 'flash': return <MeteringPreview />;
    case 'pressure': return <SaturationTrendPreview />;
    case 'fixedVolume': return <FixedVolumePreview />;
    case 'netWeight': return <RefrigerantWeightPreview />;
    case 'table': return <PressureLookup compact={compact} />;
    case 'manifold': return <ManifoldPressurePreview />;
    case 'clamp': return <GaugeAndClampPreview />;
    case 'gaugeChartClamp': return <GaugeChartClampPreview />;
    case 'fitting': return <LowLossFittingPreview reel={reel} />;
    case 'fine': return <VacuumGaugePreview reel={reel} />;
    case 'chlorineLoop': return [
      { before: [['Cl'], ['O','O','O']], after: [['Cl','O'], ['O','O']], label: ['Cl + O₃', 'ClO + O₂'] },
      { before: [['Cl','O'], ['O']], after: [['Cl'], ['O','O']], label: ['ClO + O', 'Cl + O₂'] },
    ].map(({ before, after, label }, i) => <g key={label[0]} transform={`translate(0 ${i * 44})`}>
      <rect x="15" y="7" width="98" height="39" rx="12" fill={neutral} fillOpacity=".065" stroke="none"/>
      <rect x="143" y="7" width="98" height="39" rx="12" fill={neutral} fillOpacity=".065" stroke="none"/>
      <ChemistryCluster x={29} y={20} atoms={before[0]} />
      <ChemistryCluster x={i ? 82 : 67} y={20} atoms={before[1]} />
      <path d="M119 24h19" stroke={green} /><Arrow x={138} y={24} color={green} />
      <ChemistryCluster x={162} y={20} atoms={after[0]} />
      <ChemistryCluster x={209} y={20} atoms={after[1]} />
      <VignetteLabel x={64} y={42}>{label[0]}</VignetteLabel>
      <VignetteLabel x={192} y={42}>{label[1]}</VignetteLabel>
    </g>);
    case 'climate': return <ClimateEffectsPreview />;
    case 'hazards': return <SafetyCodePreview />;
    case 'grill': return <RefrigerantSourcePreview />;
    case 'blend': return <BlendGlidePreview />;
    case 'states': return <BlendColumnPreview />;
    case 'compareSaturation': return <SameTempPressurePreview />;
    case 'oil': return <OilMoisturePreview />;
    case 'recovery': return <RecoveryFlowPreview />;
    case 'vent': return <VentingMixPreview />;
    case 'disposalRecord': return <DisposalRecordPreview />;
    case 'receipt': return <><path d="M75 12h65v70l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-9 5Z" stroke={green} fill={green} fillOpacity=".08"/><path d="M88 29h38M88 41h38M88 53h24" opacity=".65"/><path d="m160 48 12 12 24-27" stroke={green}/></>;
    case 'recycle': return <RecyclingPreview />;
    case 'reclaim': return <ReclaimVerificationPreview />;
    case 'odp':
    case 'gwp': return <>
      {kind === 'odp' ? <><path d="m82 18 28 10v20q0 19-28 34-28-15-28-34V28Z" stroke={cool}/><path d="m69 47 9 9 16-18" stroke={cool}/></>
        : <><path d="M58 78q-5-12 3-25t0-28m19 53q-5-12 3-25t0-28m19 53q-5-12 3-25t0-28" stroke={warm}/></>}
      <rect x="132" y="17" width="72" height="61" rx="15" stroke={tone} fill={tone} fillOpacity=".09"/>
      <text x="168" y="42" textAnchor="middle" fill={tone} stroke="none" fontSize="16" fontWeight="650">{kind === 'odp' ? 'R-11' : 'CO₂'}</text>
      <text x="168" y="64" textAnchor="middle" fill={tone} stroke="none" fontSize="17" fontWeight="650">1</text>
    </>;
    case 'three': return <ThreeRefrigerantJobsPreview />;
    case 'vacuum': return <StandingVacuumPreview />;
    case 'tank': return <CylinderExpansionPreview />;
    case 'threads': return <ThreadDirectionPreview />;
    case 'equipment': return <EquipmentCertificationPreview />;
    case 'scores': return <SectionScorePreview tone={tone} />;
    case 'key': return <CertificationPairPreview />;
    case 'pack': return <CheckInPreview />;
    case 'supervision': return <SupervisionPreview />;
    case 'badge': return <><Card x={70} y={19} color={cool}/><circle cx="158" cy="61" r="19" stroke={green} fill={green} fillOpacity=".1"/><path d="m150 61 6 6 10-12" stroke={green}/></>;
    default: return null;
  }
}

export default function StudyIllustration({ id, chapter, compact = false, decorative = false, dark, contrast, reel = false }) {
  const titleId = useId();
  const cue = illustrationFor({ id, chapter });
  if (!cue) return null;
  const [, description, kind, tone] = cue;
  if (kind === 'heatPlot') return <RefrigerationHeatPlot phase="melt" reel={reel} className="kelvin-study-vignette"
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : description} aria-hidden={decorative || undefined} />;
  if (kind === 'vacuumPosition') return <VacuumStudyArtwork step={2} vignette reel={reel} dark={dark} contrast={contrast} decorative={decorative} />;
  if (kind === 'stripe') return <ServiceMarkArtwork step={0} vignette compact={compact} dark={dark} contrast={contrast} decorative={decorative} />;
  if (kind === 'recoveryLabel') return <RecoveryStudyArtwork step={1} machineOnly reel={reel} dark={dark} contrast={contrast} decorative={decorative} />;
  return (
    <svg className={`kelvin-scroll-ink kelvin-study-vignette ${compact ? 'kelvin-study-vignette--compact' : ''}`} viewBox={reel && kind === 'cycle' ? '0 -4 256 108' : '0 -4 256 104'}
      role={decorative ? undefined : 'img'} aria-labelledby={decorative ? undefined : titleId}
      aria-hidden={decorative || undefined} focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round">
      {!decorative && <title id={titleId}>{description}</title>}
      <defs><radialGradient id={titleId + '-light'} cy=".26" r=".78">
        <stop className="kelvin-vignette-light" stopColor={tone} stopOpacity=".16" />
        <stop offset="1" stopColor={tone} stopOpacity="0" />
      </radialGradient></defs>
      <rect x="17" y="4" width="222" height="88" rx="30" fill={`url(#${titleId}-light)`} stroke="none"/>
      <Panel kind={kind} tone={tone} compact={compact} reel={reel} />
    </svg>
  );
}

// Path and the guided lesson use the same clue illustration; neither imports
// the full lesson component to display a picture.
export function CourseMissionArt({ chapterId, compact = false }) {
  const id = MISSION_ILLUSTRATION[chapterId];
  if (!id) return null;
  return <div className="kelvin-mission-preview rounded-[23px] px-2 py-1">
    <StudyIllustration id={id} compact={compact} decorative={compact} />
  </div>;
}
