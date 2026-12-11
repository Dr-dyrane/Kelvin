import { Check, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

const GLYPHS = {
  back: ChevronLeft, previous: ChevronLeft, next: ChevronRight, disclosure: ChevronRight,
  picker: ChevronDown, down: ChevronDown, done: Check, close: X,
};
const HORIZONTAL = new Set(['back', 'previous', 'next', 'disclosure']);

export function NavigationGlyph({ direction, size = 20, className = '' }) {
  const Icon = GLYPHS[direction];
  if (!Icon) return null;
  return <Icon size={size} strokeWidth={2} className={`shrink-0 ${HORIZONTAL.has(direction) ? 'rtl:rotate-180' : ''} ${className}`}
    aria-hidden="true" data-nav-glyph={direction} />;
}

export function NavigationButton({ direction = 'back', label, onClick, buttonRef, className = '', disabled }) {
  return <button type="button" ref={buttonRef} onClick={onClick} aria-label={label} disabled={disabled}
    className={`kelvin-sheet-nav-button kelvin-choice-press grid shrink-0 place-items-center rounded-full kelvin-glass-clear kelvin-canvas-control disabled:opacity-40 ${className}`}>
    <NavigationGlyph direction={direction} size={direction === 'close' ? 18 : 20} />
  </button>;
}

export function SheetHeader({ title, titleId, headingRef, heading: Heading = 'h2', subtitle, icon: Icon,
  onBack, backLabel = 'Back', onClose, closeLabel = `Close ${title}`, centered = false, scrollRegion, className = '' }) {
  const grid = centered || Boolean(onBack);
  return <header data-kelvin-sheet-scroll={scrollRegion || undefined}
    className={`kelvin-sheet-nav-header ${grid ? 'kelvin-sheet-nav-centered' : ''} ${className}`}>
    {onBack ? <NavigationButton label={backLabel} onClick={onBack} />
      : grid ? <span aria-hidden="true" /> : Icon && <Icon size={20} className="shrink-0" aria-hidden="true" />}
    <div className="min-w-0 flex-1">
      <Heading id={titleId} ref={headingRef} tabIndex={-1} className="kelvin-type-sheet-title wrap-anywhere">{title}</Heading>
      {subtitle && <p className="kelvin-type-caption kelvin-sheet-nav-subtitle wrap-anywhere">{subtitle}</p>}
    </div>
    {onClose && <NavigationButton direction="close" label={closeLabel} onClick={onClose} />}
  </header>;
}
