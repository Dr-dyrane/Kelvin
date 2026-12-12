import { StudyDisclosure } from './StudyControls.jsx';
import { TYPE_II_SAFETY_SOURCE } from './typeTwoSafety.js';

export default function TypeTwoSafetyExample({ T, example }) {
  return <StudyDisclosure T={T} label={example.title}>
    <section aria-label="Worked safety example" className="kelvin-study-flow">
      <p className="kelvin-type-body">{example.setup}</p>
      <p className={`kelvin-type-callout ${T.sub}`}>{example.decision}</p>
      <p className="kelvin-type-callout">{example.takeaway}</p>
      <a href={TYPE_II_SAFETY_SOURCE} target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA safety study topics</a>
    </section>
  </StudyDisclosure>;
}
