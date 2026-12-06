import {
  ArrowLeftRight, Atom, Award, Bookmark, BookOpen, Box, ChevronRight, ClipboardCheck, ClipboardList, Cylinder,
  Droplets, Fan, Flame, FlaskConical, Gauge, Globe2, History, Layers3,
  LayoutGrid, Leaf, ShieldCheck, Snowflake, Thermometer, Volume2, Zap,
} from 'lucide-react';
import { STUDY_IDENTITY } from './studyIdentity.js';

const GLYPHS = { ArrowLeftRight, Atom, Award, Bookmark, BookOpen, Box, ClipboardCheck, ClipboardList, Cylinder,
  Droplets, Fan, Flame, FlaskConical, Gauge, Globe2, History, Layers3, LayoutGrid, Leaf,
  ShieldCheck, Snowflake, Thermometer, Volume2, Zap };

export function IdentityOrb({ identity, T, compact = false }) {
  const [glyph, tone] = STUDY_IDENTITY[identity];
  const Glyph = GLYPHS[glyph];
  return <span aria-hidden="true" data-identity={identity}
    className={`kelvin-identity-orb ${compact ? 'kelvin-identity-orb--small ' : ''}${T.C[tone].soft}`}>
    <Glyph strokeWidth={1.8} />
  </span>;
}

// Used inside one grouped surface, without nested cards or decorative separators.
export function IdentityRow({ T, identity, title, detail, value, valueNote, onClick,
  label, current, className = '', affordance = true, compact = false, describedBy, actionId, rowId }) {
  return <button type="button" id={rowId} onClick={onClick} aria-label={label} aria-pressed={current}
    aria-describedby={describedBy} data-identity-action={actionId} className={`kelvin-identity-row kelvin-choice-press ${className}`}>
    <IdentityOrb identity={identity} T={T} compact={compact} />
    <span className="kelvin-identity-row-label">
      <span className="kelvin-type-row-title block">{title}</span>
      {detail && <span className={`kelvin-type-caption block ${T.sub}`}>{detail}</span>}
    </span>
    {(value != null || valueNote) && <span className="kelvin-identity-value">
      {value != null && <span className="kelvin-type-label block tabular-nums">{value}</span>}
      {valueNote && <span className={`kelvin-type-caption block ${T.sub}`}>{valueNote}</span>}
    </span>}
    {affordance && <ChevronRight size={15} className={`shrink-0 ${T.muted}`} aria-hidden="true" />}
  </button>;
}
