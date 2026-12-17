import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { CHILLER_MOTHBALL_CUE } from './typeThreeGuides.js';

export default function ChillerRetirementExample({ T }) {
  return <StudyDisclosure T={T} label="Plan to retrofit or retire">
    <section aria-label="Worked chiller retirement example" className="kelvin-study-flow">
      <p className="kelvin-type-body">A covered 90 lb R-123 chiller is over its leak-rate threshold. The owner chooses to retire it rather than repair it and has selected a replacement that uses a refrigerant exempt from the venting prohibition.</p>
      <p className="kelvin-type-callout">Two deadlines apply. The owner still needs a written plan within 30 days. The qualifying replacement gives the owner 18 months to finish retiring the old chiller, not 18 months to write the plan.</p>
      <p className={`kelvin-type-callout ${T.sub}`}>Without an applicable extension, work is generally due within one year of the plan date. The automatic 18-month rule applies to retirement with a qualifying replacement, not to retrofitting the same appliance.</p>
      <LessonTransferCheck T={T}
        prompt="Another owner plans to retrofit the same chiller with an exempt refrigerant. Does that alone give them 18 months?"
        options={[[false, 'Yes, any exempt refrigerant qualifies'], [true, 'No, this automatic extension is for retirement']]}
        explanation="Changing refrigerants in equipment you’ll keep is a retrofit. The automatic 18-month allowance is for retiring equipment and replacing it with a qualifying appliance." />
      <a href="https://www.ecfr.gov/current/title-40/section-82.157#p-82.157(h)" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA retrofit and retirement rules</a>
    </section>
    <section aria-label="Pause the repair clock" className="kelvin-study-flow">
      <h3 className="kelvin-type-reading-title">Shutdown isn’t enough</h3>
      <p className={`kelvin-type-body ${T.sub}`}>{CHILLER_MOTHBALL_CUE}</p>
      <p className={`kelvin-type-caption ${T.sub}`}>The definition covers the whole appliance or the affected isolated section. Moving the chiller to a warehouse is not required. This is a deadline rule, not a replacement for a recovery procedure.</p>
      <a href="https://www.ecfr.gov/current/title-40/section-82.157#p-82.157(d)(3)" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA repair clock after mothballing</a>
    </section>
  </StudyDisclosure>;
}
