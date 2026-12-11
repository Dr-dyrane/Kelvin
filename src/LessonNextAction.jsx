import { NavigationGlyph } from './SheetNavigation.jsx';

// Core and Type lessons share one action shape without sharing their
// completion conditions, sheet layout, or draft handling.
export function LessonNextAction({ T, children, direction, ...button }) {
  return <button type="button" {...button}
    className={`kelvin-lesson-next kelvin-choice-press kelvin-type-label rounded-full ${T.primary}`}>
    {direction ? <span className="min-w-0 wrap-anywhere">{children}</span> : children}
    {direction && <NavigationGlyph direction={direction} size={16} />}
  </button>;
}
