// A confirmation is announced as text; the check is decorative and can be
// motionless without losing any information.
export function SuccessMark() {
  return <span className="kelvin-success-mark" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" width="20" height="20" focusable="false">
      <path d="m5 12.5 4.25 4.25L19 7" pathLength="1" stroke="currentColor"
        strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>;
}

export default function StudySuccess({ title = 'That’s right', children, className = '', feedbackRef }) {
  return <div ref={feedbackRef} tabIndex={feedbackRef ? -1 : undefined} role="status" aria-atomic="true" className={`kelvin-success-panel kelvin-success-glass ${className}`}>
    <SuccessMark />
    <div className="min-w-0 space-y-1">
      <p className="kelvin-type-label">{title}</p>
      {children}
    </div>
  </div>;
}
