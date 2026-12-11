import { ChevronLeft, X } from 'lucide-react';

export function NavigationButton({ direction = 'back', label, onClick, buttonRef, className = '' }) {
  const close = direction === 'close';
  const Icon = close ? X : ChevronLeft;
  return <button type="button" ref={buttonRef} onClick={onClick} aria-label={label}
    className={`kelvin-sheet-nav-button kelvin-choice-press grid shrink-0 place-items-center rounded-full kelvin-glass-clear kelvin-canvas-control ${className}`}>
    <Icon size={close ? 18 : 20} className={close ? undefined : 'rtl:rotate-180'} aria-hidden="true" />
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
