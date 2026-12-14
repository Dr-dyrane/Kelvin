import { useId } from 'react';

// Schematic, not a model of atomic orbitals or bond order.
// The marked O in the first reaction becomes the O in ClO;
// the marked Cl in the second reaction is the same Cl released.
const FIRST = {
  before: [[39, 75, 'Cl'], [101, 60, 'O', true], [124, 75, 'O'], [101, 92, 'O']],
  after: [[218, 75, 'Cl'], [247, 75, 'O', true], [301, 75, 'O'], [328, 75, 'O']],
  leftBonds: [[1, 2], [2, 3]], rightBonds: [[0, 1], [2, 3]],
  plus: [69, 272], equation: 'Cl + O₃ → ClO + O₂',
  label: 'Chlorine and ozone form chlorine monoxide and molecular oxygen.',
};
const AGAIN = {
  before: [[44, 75, 'Cl', true], [71, 75, 'O'], [127, 75, 'O']],
  after: [[226, 75, 'Cl', true], [297, 75, 'O'], [324, 75, 'O']],
  leftBonds: [[0, 1]], rightBonds: [[1, 2]],
  plus: [99, 261], equation: 'ClO + O → Cl + O₂',
  label: 'Chlorine monoxide reacts with one oxygen atom. Chlorine is free again and molecular oxygen is formed.',
};
const INK = 'var(--kelvin-ink)';
const SUB = 'var(--kelvin-secondary)';
const TRACE = 'var(--kelvin-amber-soft-ink)';

function Side({ atoms, bonds, mark, letter, activation }) {
  return <g data-ozone-side={letter}>
    {bonds.map(([a, b]) => <path key={a + ':' + b} d={`M${atoms[a][0]} ${atoms[a][1]}L${atoms[b][0]} ${atoms[b][1]}`}
      stroke={SUB} strokeWidth="4" strokeLinecap="round" />)}
    {atoms.map(([x, y, atom, tracked], i) => {
      const isChlorine = atom === 'Cl';
      return <g key={i} data-ozone-atom={atom} data-ozone-tracked={tracked || undefined} transform={`translate(${x} ${y})`}>
        {tracked && <circle r="15.5" fill="none" stroke={TRACE} strokeWidth={mark ? '2' : '1.5'} strokeDasharray="2.5 2.5" />}
        {tracked && mark && activation > 0 && <circle key={activation} r="18.5" fill="none" stroke={TRACE} strokeWidth="1.5"
          className="kelvin-gauge-reading-feedback" />}
        <circle r="11.5" fill={isChlorine ? '#F59E0B' : '#C62538'} />
        <circle cx="-3.7" cy="-4.2" r="2" fill="#FFF" opacity=".25" />
        <text fill={isChlorine ? '#111827' : '#FFF'} y=".8" textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="750">{atom}</text>
      </g>;
    })}
  </g>;
}

export default function OzoneStudyArtwork({ step, lens, onSelect, activation }) {
  const title = useId();
  const frame = step === 2 ? AGAIN : FIRST;
  const onResult = step > 0;
  const exam = lens === 'exam';
  return <svg viewBox="0 0 370 154" className="block w-full h-auto" role="img" aria-labelledby={title} data-ozone-study-step={step}>
    <title id={title}>{frame.equation}. {frame.label}</title>
    <g aria-hidden="true">
      <rect x={onResult ? 197 : 14} y="14" width="158" height="95" rx="20" fill={TRACE} opacity=".09" />
      <g fill={INK} fontSize="14" fontWeight="660" textAnchor="middle">
        <text x="92" y="37">{exam ? 'Reactants' : 'Before'}</text>
        <text x="276" y="37">{exam ? 'Products' : 'After'}</text>
      </g>
      <path d="M173 75h24m-7-5 7 5-7 5" fill="none" stroke={SUB} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {frame.plus.map(x => <path key={x} d={`M${x-5} 75h10m-5-5v10`} fill="none" stroke={SUB} strokeWidth="1.8" strokeLinecap="round" />)}
      <Side atoms={frame.before} bonds={frame.leftBonds} mark={!onResult} letter="before" activation={activation} />
      <Side atoms={frame.after} bonds={frame.rightBonds} mark={onResult} letter="after" activation={activation} />
      <text x="185" y="135" textAnchor="middle" fill={INK} fontSize="18" fontWeight="650">{frame.equation}</text>
      {step !== 2 && [14, 197].map((x, i) => <rect key={x} x={x} y="14" width="158" height="95" rx="20"
        data-diagram-part={i} fill="transparent" className="cursor-pointer" onClick={() => onSelect(i)} />)}
    </g>
  </svg>;
}
