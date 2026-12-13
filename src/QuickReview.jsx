import AnswerChoice, { answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import { ArrowRight, Eye, Minus, Wind } from 'lucide-react';
import { IdentityNote } from './StudyIdentity.jsx';
import PtPlot from './PtPlot.jsx';
import StudyIllustration from './StudyIllustration.jsx';
import { ESCO_PT_TABLES } from './escoPt2026.js';
import { ptLine, ptScales } from './ptPlotGeometry.js';
import { ptStroke } from './ptVisuals.js';
import { renderStem } from './questionText.jsx';

export const quickRoundButton = 'kelvin-choice-press kelvin-type-label flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-full px-4';
const cases = {
  'core-case-6': { gas: 'R-32', mode: 'superheat', first: 25, last: 65, temp: 45, pipe: 55, low: 75, high: 200 },
  'core-case-13': { gas: 'R-454B', mode: 'subcool', first: 75, last: 115, temp: 95, pipe: 87, low: 175, high: 400 },
  'core-case-14': { gas: 'R-454B', mode: 'superheat', first: 20, last: 60, temp: 40, pipe: 47, low: 60, high: 175 },
};

function plotExample(example) {
  const { gas, mode, first, last, temp, low, high } = example;
  const blend = gas === 'R-454B';
  const names = blend ? ['Bubble', 'Dew'] : [gas];
  const activeName = blend ? mode === 'subcool' ? 'Bubble' : 'Dew' : gas;
  const data = ESCO_PT_TABLES.find(t => t.columns.includes(blend ? gas + ' ' + activeName : gas));
  const { x, y } = ptScales(first, last, low, high);
  const series = names.map(name => {
    const column = data.columns.indexOf(blend ? gas + ' ' + name : name) + 1;
    const points = data.rows.filter(row => row[0] >= first && row[0] <= last).map(row => [row[0], Number(row[column])]);
    const active = name === activeName;
    return { name, active, path: ptLine(points, x, y), color: ptStroke(name), dashed: name === 'Dew',
      pressure: active ? points.find(([f]) => f === temp)[1] : null };
  });
  return { ...example, activeName, series };
}
const plots = Object.fromEntries(Object.entries(cases).map(([id, example]) => [id, plotExample(example)]));

function ReviewPlot({ id, T }) {
  const plot = plots[id];
  const { gas, mode, activeName, first, last, temp, pipe, low, high, series } = plot;
  const { pressure } = series.find(line => line.active);
  const subcool = mode === 'subcool';
  const operation = subcool ? `${temp} − ${pipe} = ${temp - pipe}°F` : `${pipe} − ${temp} = ${pipe - temp}°F`;
  return <figure className={`rounded-[20px] p-2 ${T.sheetCard}`}>
    <PtPlot label={`${gas} worked curve with ${pressure} psig at ${temp} degrees Fahrenheit`}
      first={first} last={last} temp={temp} low={low} high={high} tempTicks={[first, temp, last]} series={series} />
    <figcaption className="space-y-1 px-1 pb-1 tabular-nums">
      <p className={`kelvin-type-caption ${T.sub}`}>{gas}: {pressure.toFixed(1)} psig → {temp}°F {activeName === gas ? 'on the chart' : activeName.toLowerCase()}. Pipe: {pipe}°F.</p>
      <p className="kelvin-type-label">{subcool ? 'Subcooling' : 'Superheat'}: {operation}</p>
    </figcaption>
  </figure>;
}

function AirCue({ T }) {
  return <div className={`flex flex-wrap items-center justify-center gap-3 rounded-[20px] p-3 ${T.sheetCard}`}>
    <span className="inline-flex items-center gap-2 kelvin-type-caption"><Eye size={18} aria-hidden="true" /> Looks clear</span>
    <Minus size={16} className={T.sub} aria-hidden="true" />
    <span className="inline-flex items-center gap-2 kelvin-type-caption"><Wind size={18} aria-hidden="true" /> Oxygen may be low</span>
  </div>;
}

export function QuickReviewClue({ T, id, item, heading }) {
  return <>
    <header className="kelvin-copy-group">
      {heading && <h3 className="kelvin-type-title">{heading}</h3>}
      <p className={`kelvin-type-callout ${T.sub}`}>{item.clue}</p>
    </header>
    {item.art === 'pt' ? <ReviewPlot id={id} T={T} /> : item.art ? <StudyIllustration id={item.art} compact /> : <AirCue T={T} />}
  </>;
}

export default function QuickReview({ T, id, item, step, picked, onNext, onAnswer, onDone, onClue, doneLabel = 'Back to results', nextLabel = 'Try a new example', earned = false }) {
  const read = step === 'clue';
  const checked = picked !== null;
  const correct = picked === item.answer;
  return <>
    {read ? <>
      <QuickReviewClue T={T} id={id} item={item} />
      <button type="button" className={`${quickRoundButton} w-full ${T.primary}`} onClick={onNext}>
        {nextLabel} <ArrowRight size={16} aria-hidden="true" />
      </button>
    </> : <>
      <p className="kelvin-type-headline">{renderStem(item.prompt, true)}</p>
      <div role="group" aria-label="Review answer choices" className="space-y-1.5">
        {item.options.map((option, i) => <AnswerChoice T={T} surface={T.sheetCard} outcome={answerOutcome(checked, picked === i && correct, picked === i)} key={option} disabled={checked} aria-pressed={checked && picked === i}
          onClick={() => onAnswer(i)} className={`kelvin-choice-press kelvin-type-callout min-h-11 w-full rounded-2xl px-3 py-2 text-left`}>{option}</AnswerChoice>)}
      </div>
      {checked && <div role="status" className={`rounded-[20px] p-3 ${answerFeedbackSurface(T, correct)}`}>
        <p className="kelvin-type-label">{correct ? 'That’s right' : 'Here’s the clue'}</p>
        <p className="kelvin-type-caption">{item.why}</p>
        {earned && <IdentityNote T={T} identity="badgeEarned" className="kelvin-mission-earned pt-2">Badge earned: Corrected a miss</IdentityNote>}
      </div>}
      {!checked && onClue && <button type="button" onClick={onClue} className={`${quickRoundButton} w-full ${T.chip}`}>See a clue</button>}
      {checked && onDone && <button type="button" onClick={onDone} className={`${quickRoundButton} w-full ${T.primary}`}>{doneLabel}</button>}
    </>}
  </>;
}
