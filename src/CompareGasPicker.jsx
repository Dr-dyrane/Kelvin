import { Search } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { matchesRefrigerantQuery, normalizeRefrigerantQuery, REFRIGERANTS } from './refrigerants.js';
import { IdentityRow } from './StudyIdentity.jsx';
import { refrigerantIdentity } from './studyIdentity.js';

export default function CompareGasPicker({ T, selected, onChoose, focusSheetTitle }) {
  const [query, setQuery] = useState('');
  const heading = useRef(null);
  const key = normalizeRefrigerantQuery(query);
  const results = REFRIGERANTS.filter(gas => matchesRefrigerantQuery(key, gas.ref, gas.family, gas.name, gas.ashrae, gas.use));
  useLayoutEffect(() => {
    if (!focusSheetTitle || !heading.current) return;
    const scroller = heading.current.closest('.kelvin-choice-sheet-body');
    if (scroller) scroller.scrollTop = 0;
    heading.current.closest('dialog')?.querySelector('header h2')?.focus({ preventScroll: true });
  }, [focusSheetTitle]);
  return <section ref={heading} className="min-w-0 space-y-2">
    <label className={`flex min-h-11 items-center gap-2 rounded-full px-3 ${T.well}`}>
      <Search size={16} className="shrink-0" aria-hidden="true" />
      <input type="search" aria-label="Find a refrigerant" placeholder="Find a refrigerant" value={query}
        onChange={event => setQuery(event.target.value)} autoComplete="off"
        className="kelvin-type-field min-w-0 flex-1 bg-transparent" />
    </label>
    <p className="sr-only" role="status">{results.length} refrigerants found</p>
    {results.length ? <ul className={`kelvin-identity-group ${T.sheetCard}`} aria-label="Refrigerants to compare">
      {results.map(gas => <li key={gas.ref}>
        <IdentityRow T={T} identity={refrigerantIdentity(gas.family)} title={gas.ref} detail={gas.family}
          value={gas.ashrae} valueNote="Safety" label={gas.ref} current={selected === gas.ref}
          className={selected === gas.ref ? T.well : undefined} affordance={false} onClick={() => onChoose(gas.ref)} />
      </li>)}
    </ul> : <p className={`kelvin-type-row-detail ${T.sub}`}>No matches. Try a gas name or number.</p>}
  </section>;
}
