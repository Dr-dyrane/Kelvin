import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { CHILLER_CHART_REVIEW } from './chillerChartRecall.js';
import { ESCO_PT_URL } from './escoPt2026.js';
import { ptReferenceRows } from './ptReferenceSeries.js';

const R123 = ptReferenceRows('R-123');
const examples = [80, 85].map(temp => R123.find(row => row.temp === temp));
const [vacuum, positive] = examples.map(row => row.readings[0]);

export default function ChillerPtExample({ T, onExampleMiss }) {
  return <StudyDisclosure T={T} label="Read the R-123 chart">
    <section aria-label="Worked chiller chart example" className="kelvin-study-flow">
      <p className="kelvin-type-body">Find the temperature row, follow it to R-123, then check the unit before reading the number.</p>
      <table className={`w-full table-fixed rounded-2xl text-start tabular-nums kelvin-type-caption ${T.well}`}>
        <caption className="sr-only">Two R-123 readings from the ESCO 2026 P/T chart</caption>
        <thead><tr><th scope="col" aria-label="Temperature" className="break-words px-2 py-2 text-start"><abbr title="Temperature" className="no-underline">Temp.</abbr></th><th scope="col" className="break-words px-2 py-2 text-start">R-123</th></tr></thead>
        <tbody>{examples.map(({ temp, readings }) => <tr key={temp}>
          <th scope="row" className="break-words px-2 py-2 text-start font-normal">{temp}°F</th>
          <td className="break-words px-2 py-2">{readings[0].raw}</td>
        </tr>)}</tbody>
      </table>
      <p className={`kelvin-type-callout ${T.sub}`}>At 80°F, the chart shows {vacuum.raw}: {vacuum.reading.label}, below atmospheric pressure. Don’t read it as positive psig. This is a saturation reading, not a recovery target.</p>
      <LessonTransferCheck T={T} onMiss={onExampleMiss ? () => onExampleMiss(CHILLER_CHART_REVIEW.id) : undefined}
        prompt="Now find 85°F. What reading does the R-123 column give you?"
        options={[[false, positive.raw + ' in Hg vacuum'], [true, positive.reading.label]]}
        explanation={`At 85°F, the entry has no Hg marker, so it is ${positive.reading.label}, above atmospheric pressure.`} />
      <a href={ESCO_PT_URL} target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>ESCO 2026 P/T chart</a>
    </section>
  </StudyDisclosure>;
}
