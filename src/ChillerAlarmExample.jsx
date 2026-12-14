import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';

export const CHILLER_ALARM_TITLE = 'What the room alarm means';

function ChillerAlarmCase({ T }) {
  return <section aria-label="Worked chiller alarm example" className="kelvin-study-flow">
    <h3 className="kelvin-type-reading-title">The room alarm takes priority</h3>
    <p className="kelvin-type-body">On an R-1233zd(E) chiller job, the room detector sounds. A teammate points out that the refrigerant is A1. The crew still stays outside and follows the site’s alarm procedure.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>R-1233zd(E) is A1; R-123 is B1. The letter describes relative toxicity; the 1 means no flame propagation in the standard test. Neither label tells you the room air is safe: a large release can displace oxygen.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>A busy purge is different: it can mean air is getting into the chiller. It doesn’t tell you the room is safe to enter.</p>
    <LessonTransferCheck T={T}
      prompt="At another site, the room alarm sounds but the purge log is normal. What now?"
      options={[[true,'Stay out and follow the alarm procedure'],[false,'Enter because the purge log is normal']]}
      explanation="A purge log can’t clear a room alarm. The site’s alarm procedure determines who can respond and when the room can be entered." />
    <a href="https://www.epa.gov/section608/test-topics#type3" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA Type III safety topics</a>
  </section>;
}

export default function ChillerAlarmExample({ T }) {
  return <StudyDisclosure T={T} fadeEdges label={CHILLER_ALARM_TITLE}><ChillerAlarmCase T={T}/></StudyDisclosure>;
}
