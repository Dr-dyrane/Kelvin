import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function StudyPicker({ T, label, value, onChange, options, concise = false }) {
  const id = useId();
  return (
    <label className={`kelvin-picker flex min-w-0 items-center gap-2 rounded-full pl-4 pr-3 ${T.glass}`} htmlFor={id}>
      <span className={concise ? 'sr-only' : `kelvin-type-caption shrink-0 ${T.sub}`}>{label}</span>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}
        className="kelvin-weight-medium min-h-11 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent text-base focus-visible:outline-2 focus-visible:outline-offset-0">
        {options.map(([key, title]) => <option key={key} value={key}>{title}</option>)}
      </select>
      <ChevronDown size={16} aria-hidden="true" className="pointer-events-none shrink-0" />
    </label>
  );
}

export function StudyDisclosure({ T, label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)} className="kelvin-disclosure">
      <summary className={`kelvin-type-label flex min-h-11 cursor-pointer list-none items-center justify-between rounded-full px-4 focus-visible:outline-2 ${T.chip}`}>
        {label}<ChevronDown size={16} aria-hidden="true" className="kelvin-disclosure-chevron shrink-0" />
      </summary>
      {open && <div className="min-w-0 space-y-3 pt-3">{children}</div>}
    </details>
  );
}
