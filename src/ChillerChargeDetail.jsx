import { StudyDisclosure } from './StudyControls.jsx';
import { IdentityOrb } from './StudyIdentity.jsx';
import { CHILLER_CHARGE_EXAMPLE as example } from './typeThreeGuides.js';

const cues = [
  ['Where', 'Evaporator charging valve', 'hfc'],
  ['Order', 'Vapor first', 'pressure'],
];

export default function ChillerChargeDetail({ T }) {
  return <StudyDisclosure T={T} fadeEdges label={example.title}>
    <section aria-label="Worked chiller charging example" className="kelvin-study-flow">
      <dl aria-label="Charging point and order" className="kelvin-identity-group kelvin-sheet-directory">
        {cues.map(([label, value, identity]) => <div key={label} className="kelvin-identity-fact">
          <IdentityOrb T={T} identity={identity} compact />
          <div className="min-w-0">
            <dt className={`kelvin-type-caption ${T.sub}`}>{label}</dt>
            <dd className="kelvin-type-label">{value}</dd>
          </div>
        </div>)}
      </dl>
      <div className="kelvin-copy-group">
        <h3 className="kelvin-type-reading-title">Why the order matters</h3>
        <p className={`kelvin-type-body ${T.sub}`}>{example.reason}</p>
      </div>
      <p className={`kelvin-type-body ${T.sub}`}>{example.setup}</p>
      <p className="kelvin-type-body">Above 32°F is the freezing-point clue for water; roughly 40°F is the guide’s training example, not a universal switch point. The separate exam chart lists R-1233zd(E) at 12.8 in. Hg vacuum at 40°F (about 13). Use the maker’s specified limits and procedure, not a memorized 14-in. cutoff.</p>
      <p className="kelvin-type-body">A burnout can contaminate the oil. Follow the maker’s safe sampling and cleanup procedure. For a wet system, a specified staged evacuation may use dry nitrogen between vacuum pulls; breaking the deep vacuum can help keep remaining moisture from freezing. This is dehydration, not refrigerant recovery.</p>
      <p className={`kelvin-type-caption ${T.sub}`}>{example.fieldNote}</p>
      <a href={example.source} target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA chiller study topics</a>
    </section>
  </StudyDisclosure>;
}
