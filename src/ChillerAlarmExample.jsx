import { useId, useState } from 'react';
import { Check, X } from 'lucide-react';
import { StudyDisclosure } from './StudyControls.jsx';

export const CHILLER_ALARM_TITLE = 'What the room alarm means';

function ChillerAlarmCase({ T }) {
  const [choice, setChoice] = useState(null);
  const questionId = useId();
  return <section aria-label="Worked chiller alarm example" className="kelvin-study-flow">
    <p className="kelvin-type-body">On an R-123 chiller job, the room detector sounds. The crew stays outside and follows the site’s alarm procedure. An alarm tells them about the air in the room, not which part of the chiller is leaking.</p>
    <p className={`kelvin-type-callout ${T.sub}`}>A busy purge is different: it can mean air is getting into the chiller. It doesn’t tell you the room is safe to enter.</p>
    <p id={questionId} className="kelvin-type-label">At another site, the room alarm sounds but the purge log is normal. What now?</p>
    <div className="grid gap-2" role="group" aria-labelledby={questionId}>
      {[[true,'Stay out and follow the alarm procedure'],[false,'Enter because the purge log is normal']].map(([value,label]) =>
        <button key={label} type="button" aria-pressed={choice === value}
          className={`kelvin-choice-press min-h-11 w-full rounded-2xl px-3 py-2 text-start kelvin-type-label ${choice === value ? T.well : T.sheetCard}`}
          onClick={() => setChoice(value)}>{label}</button>)}
    </div>
    {choice !== null && <p role="status" className={`flex items-start gap-2 rounded-2xl p-3 kelvin-type-callout ${T.well}`}>
      {choice ? <Check size={16} className="shrink-0" aria-hidden="true"/> : <X size={16} className="shrink-0" aria-hidden="true"/>}
      <span>{choice ? 'Right. ' : 'Not quite. '}A purge log can’t clear a room alarm. The site’s alarm procedure determines who can respond and when the room can be entered.</span>
    </p>}
    <a href="https://www.epa.gov/section608/test-topics#type3" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA Type III safety topics</a>
  </section>;
}

export default function ChillerAlarmExample({ T }) {
  return <StudyDisclosure T={T} label={CHILLER_ALARM_TITLE}><ChillerAlarmCase T={T}/></StudyDisclosure>;
}
