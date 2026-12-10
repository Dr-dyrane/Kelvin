import { useId } from 'react';
import {
  ArrowLeftRight, Atom, Award, Bell, Bookmark, BookOpen, Box, Check, ChevronRight, CircleAlert, ClipboardCheck, ClipboardList, Clock, Compass, Cylinder,
  Download, Droplets, Fan, Flame, FlaskConical, Gauge, Globe2, Hash, History, Layers3, Recycle, RotateCcw,
  LayoutGrid, Leaf, Moon, Settings, ShieldCheck, Snowflake, Sun, Table2, Thermometer, Upload, UserRound, Volume2, Zap,
} from 'lucide-react';
import { STUDY_IDENTITY } from './studyIdentity.js';

const GLYPHS = { ArrowLeftRight, Atom, Award, Bell, Bookmark, BookOpen, Box, Check, CircleAlert, ClipboardCheck, ClipboardList, Clock, Compass, Cylinder,
  Download, Droplets, Fan, Flame, FlaskConical, Gauge, Globe2, Hash, History, Layers3, LayoutGrid, Leaf, Moon, Recycle, RotateCcw,
  Settings, ShieldCheck, Snowflake, Sun, Table2, Thermometer, Upload, UserRound, Volume2, Zap };

export function IdentityGlyph({ identity, ...props }) {
  const Glyph = GLYPHS[STUDY_IDENTITY[identity]?.[0]] ?? BookOpen;
  return <Glyph {...props} />;
}

export function IdentityOrb({ identity, icon, T, compact = false, className = '' }) {
  const registered = STUDY_IDENTITY[identity];
  const [Glyph, tone] = registered ? [GLYPHS[registered[0]], registered[1]] : (icon ?? [Droplets, 'blue']);
  return <span aria-hidden="true" data-identity={identity}
    className={`kelvin-identity-orb ${compact ? 'kelvin-identity-orb--small ' : ''}${T.C[tone].soft} ${className}`}>
    <Glyph strokeWidth={1.8} />
  </span>;
}

// One interactive target per row, with no competing nested controls.
export function IdentityRow({ T, identity, icon, title, detail, value, valueNote, onClick,
  label, current, className = '', affordance = true, compact = false, showCheck = false, previewDetail = false, actionId, rowId, currentPage, reviewId, describeValue = false }) {
  const detailId = useId();
  const valueId = useId();
  const description = label ? [detail && detailId, describeValue && (value != null || valueNote) && valueId].filter(Boolean).join(' ') : undefined;
  return <button type="button" id={rowId} onClick={onClick} aria-label={label} aria-pressed={current} aria-current={currentPage ? 'page' : undefined}
    aria-describedby={description || undefined} data-compact={compact || undefined} data-preview-detail={previewDetail || undefined}
    data-identity-action={actionId} data-review-id={reviewId} className={`kelvin-identity-row kelvin-choice-press ${className}`}>
    <IdentityOrb identity={identity} icon={icon} T={T} compact={compact} />
    <span className="kelvin-identity-row-label">
      <span className="block kelvin-type-row-title">{title}</span>
      {detail && <span id={detailId} className={`kelvin-identity-detail kelvin-type-row-detail block ${T.muted}`}>{detail}</span>}
    </span>
    {(value != null || valueNote) && <span id={valueId} className="kelvin-identity-value">
      {value != null && <span className="kelvin-type-label block tabular-nums">{value}</span>}
      {valueNote && <span className={`kelvin-type-caption block ${T.muted}`}>{valueNote}</span>}
    </span>}
    {showCheck && current ? <Check size={18} className="kelvin-identity-check shrink-0" aria-hidden="true" />
      : affordance && <ChevronRight size={15} className={`kelvin-identity-chevron shrink-0 ${T.muted}`} aria-hidden="true" />}
  </button>;
}
