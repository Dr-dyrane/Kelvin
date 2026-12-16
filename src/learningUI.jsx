import { useRef } from 'react';
import { IdentityGlyph, IdentityOrb } from './StudyIdentity.jsx';
import { usePhaseReveal } from './usePhaseReveal.js';

export function PageFrame({ children, tab, frameRef }) {
  return <main ref={frameRef} className="kelvin-page kelvin-view-enter" data-kelvin-tab={tab}>{children}</main>;
}

// One outer glass surface. Keep text, diagrams and controls inside it, not
// on individual backdrops. Use solid wells where the content needs contrast.
export function StudySection({ T, as: Element = 'section', compact = false, className = '', children, ...props }) {
  return <Element className={`kelvin-feature-card kelvin-study-section kelvin-study-flow ${compact ? 'p-3 sm:p-4' : 'p-4'} ${T.canvasCard} ${className}`} {...props}>
    {children}
  </Element>;
}

// Navigation stays quiet; the selected activity gets the strongest surface.
export function StudyTools({ label, children }) {
  return <nav className="kelvin-study-tools" aria-label={label}>{children}</nav>;
}

export function StudyTool({ identity, children, emphasized = false, ...button }) {
  return <button type="button" className={`kelvin-study-tool kelvin-choice-press kelvin-type-caption${emphasized ? ' kelvin-glass-clear kelvin-canvas-control kelvin-study-tool-emphasized' : ''}`} {...button}>
    <IdentityGlyph identity={identity} size={17} strokeWidth={1.7} aria-hidden="true" />
    <span>{children}</span>
  </button>;
}

// A leading orb identifies the whole section. Keep title and explanation on
// one text axis and let the action own its own row when space is tight.
export function StudyBlockHeading({ T, identity, title, id, leadingRef, heading: Heading = 'h2',
  titleClass = 'kelvin-type-title', context, children, trailing, quiet = false, compact = false }) {
  return <header className="kelvin-block-heading" data-section-identity={identity}>
    <IdentityOrb T={T} identity={identity} compact={compact} quiet={quiet} />
    <div className="kelvin-copy-group">
      <div className="kelvin-copy-heading">
        {context && <p className={`kelvin-type-caption ${T.muted}`}>{context}</p>}
        <Heading ref={leadingRef} tabIndex={leadingRef || id ? -1 : undefined} id={id} className={titleClass}>{title}</Heading>
      </div>
      {children}
    </div>
    {trailing}
  </header>;
}

export function StudyPageHeader({ id, title, note, children, T, identity, leading }) {
  const heading = identity ? <StudyBlockHeading T={T} identity={identity} compact quiet heading="h1" id={id}
    title={title} titleClass="kelvin-type-screen">{note && <p className="kelvin-type-caption kelvin-copy-secondary">{note}</p>}</StudyBlockHeading> :
    <div className="min-w-0">
      <h1 id={id} tabIndex={id ? -1 : undefined} className="kelvin-type-screen">{title}</h1>
      {note && <p className="kelvin-type-caption kelvin-copy-secondary">{note}</p>}
    </div>;
  return <header className="kelvin-study-page-header">
    {leading ? <div className="flex min-w-0 items-center gap-2">{leading}{heading}</div> : heading}
    {children && <div className="kelvin-study-page-actions">{children}</div>}
  </header>;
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
  const trail = surface === 'trail';
  const wide = surface === 'wide';
  const lens = surface === 'compact';
  const compact = surface === 'compact' || trail || wide;
  const style = { '--kelvin-switch-inset': compact ? '3px' : '.25rem', '--kelvin-switch-count': options.length,
    '--kelvin-switch-index': Math.max(0, options.findIndex(([value]) => value === active)) };
  const control = <div role="group" aria-label={label} style={style}
    className={`kelvin-glass-switch rounded-full grid items-center ${trail ? 'kelvin-trail-switch' : 'grid-cols-2'} ${wide ? 'kelvin-study-switch-wide' : lens ? 'mx-auto' : ''} ${compact ? 'kelvin-compact-switch'
      : desk || inset ? `p-1 text-center ${T.well}` : `p-1 kelvin-lens-mobile mx-auto ${T.orb}`}`}>
    {compact && <span aria-hidden="true" className={`kelvin-compact-switch-track rounded-full ${T.orb}`} />}
    <GlassSelection />
    {options.map(([value, name]) => (
      <button key={value} type="button" onClick={() => { if (active !== value) onChange(value); }}
        aria-pressed={active === value} className={`kelvin-glass-button rounded-full min-w-0 ${compact ? 'kelvin-compact-switch-button kelvin-choice-press kelvin-type-caption'
          : `kelvin-weight-semibold text-xs ${inset ? 'min-h-11' : desk ? 'py-1.5' : 'kelvin-lens-mobile-label'}`}`}>{trail ? <span className="kelvin-trail-switch-label">{name}</span> : name}</button>
    ))}
  </div>;
  return trail ? <div className="kelvin-trail-switch-region">{control}</div> : control;
}

export function LensSwitch({ T, lens, setLens, sfx, surface }) {
  return <SegmentedSwitch T={T} label="Learn or Exam" options={[[ 'simple', 'Learn' ], [ 'exam', 'Exam' ]]}
    active={lens} surface={surface === undefined || surface === 'lesson' ? 'compact' : surface} onChange={(value) => { sfx?.tap(); setLens(value); }} />;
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
