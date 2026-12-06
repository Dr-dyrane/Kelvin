import { useRef } from 'react';
import { usePhaseReveal } from './usePhaseReveal.js';

export function PageFrame({ children, tab }) {
  return <main className="kelvin-page kelvin-view-enter" data-kelvin-tab={tab}>{children}</main>;
}

// A decorative marker only; the real buttons own state, focus and hit areas.
export function GlassSelection() {
  return <span aria-hidden="true" className="kelvin-glass-selection" />;
}

export function PhasePane({ phase, children, fadeOnly = false, depth }) {
  const ref = useRef(null);
  usePhaseReveal(ref, phase, { changeOnly: true, fadeOnly, depth });
  return <div ref={ref} className="min-w-0">{children}</div>;
}

export function SegmentedSwitch({ T, label, options, active, onChange, surface = 'mobile' }) {
  const desk = surface === 'desktop';
  const inset = surface === 'inset';
  const style = { '--kelvin-switch-inset': '.25rem', '--kelvin-switch-count': options.length,
    '--kelvin-switch-index': Math.max(0, options.findIndex(([value]) => value === active)) };
  return <div role="group" aria-label={label} style={style}
    className={`kelvin-glass-switch rounded-full p-1 grid grid-cols-2 items-center ${desk || inset ? `text-center ${T.well}` : `mx-auto w-[152px] h-10 ${T.orb}`}`}>
    <GlassSelection />
    {options.map(([value, name]) => (
      <button key={value} type="button" onClick={() => { if (active !== value) onChange(value); }}
        aria-pressed={active === value} className={`kelvin-glass-button kelvin-weight-semibold rounded-full text-xs min-w-0 ${inset ? 'min-h-11' : desk ? 'py-1.5' : 'h-full'}`}>{name}</button>
    ))}
  </div>;
}

export function LensSwitch({ T, lens, setLens, sfx, surface }) {
  return <SegmentedSwitch T={T} label="Learn or Exam" options={[[ 'simple', 'Learn' ], [ 'exam', 'Exam' ]]}
    active={lens} surface={surface} onChange={(value) => { sfx?.tap(); setLens(value); }} />;
}

export function beatCopy(beat, lens) {
  return lens === 'exam' ? [beat.eTitle, beat.eHook] : [beat.sTitle, beat.sHook];
}

export function BeatCopy({ beat, lens, Heading = 'h2' }) {
  const [title, hook] = beatCopy(beat, lens);
  return <>
    <Heading className="kelvin-type-title">{title}</Heading>
    <p className="kelvin-type-body">{hook}</p>
  </>;
}
