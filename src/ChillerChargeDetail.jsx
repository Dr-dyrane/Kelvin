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
      <p className={`kelvin-type-caption ${T.sub}`}>{example.fieldNote}</p>
      <a href={example.source} target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA chiller study topics</a>
    </section>
  </StudyDisclosure>;
}
