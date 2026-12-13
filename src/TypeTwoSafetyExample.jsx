import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { TYPE_II_SAFETY_SOURCE } from './typeTwoSafety.js';

export default function TypeTwoSafetyExample({ T, example }) {
  return <StudyDisclosure T={T} label={example.title}>
    <section aria-label={example.groupLabel ?? 'Worked safety example'} className="kelvin-study-flow">
      <p className="kelvin-type-body">{example.setup}</p>
      <p className={`kelvin-type-callout ${T.sub}`}>{example.decision}</p>
      <p className="kelvin-type-callout">{example.takeaway}</p>
      {example.check && <LessonTransferCheck T={T} {...example.check} />}
      <a href={example.source ?? TYPE_II_SAFETY_SOURCE} target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>{example.sourceLabel ?? 'EPA safety study topics'}</a>
    </section>
  </StudyDisclosure>;
}
