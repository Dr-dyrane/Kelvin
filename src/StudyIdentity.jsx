import { useId } from 'react';
import {
  ArrowLeftRight, Atom, Award, Bell, Bookmark, BookOpen, Box, Check, CircleAlert, ClipboardCheck, ClipboardList, Clock, Compass, Cylinder,
  Download, Droplets, Fan, Flame, FlaskConical, Gauge, Globe2, Hash, History, Layers3, Recycle, RotateCcw, Search,
  LayoutGrid, Languages, Leaf, Moon, Settings, ShieldCheck, Snowflake, Sun, Table2, Thermometer, Upload, UserRound, Volume2, Wrench, Zap,
} from 'lucide-react';
import { NavigationGlyph } from './SheetNavigation.jsx';
import { STUDY_IDENTITY } from './studyIdentity.js';
import KelvinCoachGlyph from './KelvinCoachGlyph.jsx';

const GLYPHS = { KelvinCoachGlyph, ArrowLeftRight, Atom, Award, Bell, Bookmark, BookOpen, Box, Check, CircleAlert, ClipboardCheck, ClipboardList, Clock, Compass, Cylinder,
  Download, Droplets, Fan, Flame, FlaskConical, Gauge, Globe2, Hash, History, Layers3, LayoutGrid, Languages, Leaf, Moon, Recycle, RotateCcw, Search,
  Settings, ShieldCheck, Snowflake, Sun, Table2, Thermometer, Upload, UserRound, Volume2, Wrench, Zap };

export function IdentityGlyph({ identity, ...props }) {
  const Glyph = GLYPHS[STUDY_IDENTITY[identity]?.[0]] ?? BookOpen;
  return <Glyph {...props} />;
}

export function IdentityOrb({ identity, icon, T, compact = false, quiet = false, featured = false, className = '' }) {
  const registered = STUDY_IDENTITY[identity];
  const [Glyph, tone, role] = registered ? [GLYPHS[registered[0]], ...registered.slice(1)] : (icon ?? [Droplets, 'blue']);
  const material = tone === 'neutral' ? `${T.well} kelvin-identity-orb--neutral` : T.C[tone].soft;
  return <span aria-hidden="true" data-identity={identity} data-orb-role={role} data-orb-quiet={quiet || undefined} data-orb-featured={featured || undefined}
    className={`kelvin-identity-orb ${compact ? 'kelvin-identity-orb--small ' : ''}${material} ${className}`}>
    <Glyph strokeWidth={1.8} />
  </span>;
}

export function IdentityNote({ T, identity, children, className = '', role }) {
  return <p role={role} className={`kelvin-type-caption flex min-w-0 items-center gap-2 ${T.sub} ${className}`}>
    <IdentityOrb T={T} identity={identity} compact />
    <span className="min-w-0">{children}</span>
  </p>;
}

// One interactive target per row, with no competing nested controls.
export function IdentityRow({ T, identity, icon, title, detail, value, valueNote, onClick,
  label, current, className = '', affordance = true, compact = false, showCheck = false, previewDetail = false, actionId, rowId, currentPage, reviewId, describeValue = false, colorful = false, currentStep = false, completedStep = false, stackValue = false }) {
  const detailId = useId();
  const valueId = useId();
  const inlineValue = stackValue && value != null && !valueNote;
  const description = label ? [detail && detailId, describeValue && (value != null || valueNote) && valueId].filter(Boolean).join(' ') : undefined;
  return <button type="button" id={rowId} onClick={onClick} aria-label={label} aria-pressed={current} aria-current={currentStep ? 'step' : currentPage ? 'page' : undefined}
    aria-describedby={description || undefined} data-compact={compact || undefined} data-preview-detail={previewDetail || undefined}
    data-identity-action={actionId} data-review-id={reviewId} className={`kelvin-identity-row kelvin-choice-press ${className}`}>
    <IdentityOrb identity={identity} icon={icon} T={T} compact={compact} quiet={!colorful && !current && !currentPage && !currentStep && !reviewId} />
    <span className="kelvin-identity-row-label">
      <span className="block kelvin-type-row-title">{title}</span>
      {inlineValue ? <span className={`kelvin-identity-inline-detail kelvin-type-row-detail ${T.muted}`}>
        {detail && <span id={detailId}>{detail}<span aria-hidden="true"> · </span></span>}
        <span id={valueId}>{value}</span>
      </span> : detail && <span id={detailId} className={`kelvin-identity-detail kelvin-type-row-detail block ${T.muted}`}>{detail}</span>}
    </span>
    {!inlineValue && (value != null || valueNote) && <span id={valueId} className="kelvin-identity-value">
      {value != null && <span className="kelvin-type-label kelvin-weight-medium block tabular-nums">{value}</span>}
      {valueNote && <span className={`kelvin-type-caption block ${T.muted}`}>{valueNote}</span>}
    </span>}
    {completedStep && <><Check size={15} className={`shrink-0 ${T.sub}`} aria-hidden="true" /><span className="sr-only">Completed</span></>}
    {showCheck && current ? <Check size={18} className="kelvin-identity-check shrink-0" aria-hidden="true" />
      : affordance && <NavigationGlyph direction="disclosure" size={15} className={`kelvin-identity-chevron ${T.muted}`} />}
  </button>;
}
