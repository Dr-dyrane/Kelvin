const ink = 'var(--kelvin-inset-ink)';
const blue = 'var(--kelvin-blue-data)';
const amber = 'var(--kelvin-amber-soft-ink)';

// The worked lesson treats pressure as the row, charge as the column,
// and machine date as the table choice. Preview the lookup without numbers.
export default function RecoveryLookupArt() {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 332 130" className="kelvin-study-vignette">
    <rect x="102" y="7" width="128" height="27" rx="10" fill={blue} fillOpacity=".17" />
    <rect x="112" y="14" width="13" height="13" rx="3" fill="none" stroke={blue} strokeWidth="1.5" />
    <path d="M112 19h13m-10-7v5m7-5v5" fill="none" stroke={blue} strokeWidth="1.5" strokeLinecap="round" />
    <text x="134" y="25" fill={ink} fontSize="13" fontWeight="750">Machine date</text>
    <path d="M166 37v7" stroke={blue} strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
    <rect x="47" y="46" width="238" height="76" rx="12" fill={blue} fillOpacity=".10" stroke={ink} strokeOpacity=".33" />
    <path d="M151 46v76m67-50v50M47 72h238M47 97h238" stroke={ink} strokeOpacity=".24" fill="none" />
    <text x="99" y="64" fill={ink} fontSize="13" fontWeight="750" textAnchor="middle">Pressure class</text>
    <text x="218" y="64" fill={ink} fontSize="13" fontWeight="750" textAnchor="middle">Full charge</text>
    <path d="M63 85h49m-49 24h40" fill="none" stroke={blue} strokeOpacity=".65" strokeWidth="4" strokeLinecap="round" />
    <path d="M171 85h25m41 0h26m-26 24h26" fill="none" stroke={blue} strokeOpacity=".48" strokeWidth="4" strokeLinecap="round" />
    <rect x="154" y="99" width="61" height="20" rx="5" fill={amber} fillOpacity=".25" stroke={amber} strokeOpacity=".72" />
    <path d="M177 109h15" stroke={amber} strokeWidth="3" strokeLinecap="round" />
  </svg>;
}
