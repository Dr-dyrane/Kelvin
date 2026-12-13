import AnswerChoice, { answerOutcome } from './AnswerChoice.jsx';
import { SuccessMark } from './StudySuccess.jsx';
import { useEffect, useId, useRef } from 'react';
import { Check, Table2, Thermometer } from 'lucide-react';
import { TP_ROWS } from './LearningVisual.jsx';

const ROWS = TP_ROWS.filter(([temp]) => temp >= 40 && temp <= 50);
const startPressure = ROWS.find(([temp]) => temp === 40)[3];
const chartTemp = 45;
const finalPressure = ROWS.find(([temp]) => temp === chartTemp)[3];
const choices = 'kelvin-type-callout min-h-11 rounded-2xl px-3 py-2 text-left';

function BenchGauge({ T }) {
  return <figure className="grid justify-items-center gap-1 tabular-nums">
    <svg viewBox="0 0 168 75" className="kelvin-bench-gauge" aria-hidden="true">
      <path d="M24 62a60 60 0 0 1 120 0" fill="none" stroke="currentColor" strokeOpacity=".17" strokeWidth="8" strokeLinecap="round" />
      <path d="M24 62a60 60 0 0 1 97-47" fill="none" stroke={T.C.blue.hex} strokeWidth="8" strokeLinecap="round" />
      <path d="M33 59h8m6-25 6 5m31-19v8m31 6-6 5m26 20h-8" fill="none" stroke="currentColor" strokeOpacity=".56" strokeWidth="2" strokeLinecap="round" />
      <path d="M84 62 111 28" stroke={T.C.blue.hex} strokeWidth="4" strokeLinecap="round" />
      <path d="M84 62 75 25" stroke="currentColor" strokeOpacity=".35" strokeWidth="2.5" strokeDasharray="2 4" strokeLinecap="round" />
      <circle cx="84" cy="62" r="6" fill={T.C.blue.hex} />
    </svg>
    <figcaption className={`kelvin-type-caption ${T.sub}`}>
      R‑32 gauge: <span className="whitespace-nowrap">{startPressure} → {finalPressure} psig</span>
    </figcaption>
  </figure>;
}

function BenchTrace({ T, exam, revealed, onReveal }) {
  const id = useId();
  const detail = useRef(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (revealed && moveFocus.current) detail.current?.focus({ preventScroll: true });
    moveFocus.current = false;
  }, [revealed]);
  return <section aria-labelledby={id} className={`rounded-[28px] p-4 space-y-3 ${T.card}`}>
    <h2 id={id} className="kelvin-type-title">Follow the pressure across</h2>
    <table className="kelvin-bench-table kelvin-type-callout" aria-label="R‑32 pressure and temperature, Figure 2 excerpt">
      <thead><tr className={T.well}>
        <th scope="col">{exam ? 'Saturation' : 'Chart temperature'} · °F</th>
        <th scope="col">R‑32 · psig</th>
      </tr></thead>
      <tbody>
        {ROWS.map(([temp, , , pressure]) => <tr key={temp} data-traced={revealed && temp === chartTemp || undefined}
          className={revealed && temp === chartTemp ? T.C.amber.solid : undefined}>
          <th scope="row">{temp}°F</th><td>{pressure}</td>
        </tr>)}
      </tbody>
    </table>
    {!revealed && <button type="button" onClick={event => { moveFocus.current = event.detail === 0; onReveal(); }} aria-controls={id + '-detail'}
      className={`kelvin-type-label min-h-11 w-full rounded-full px-3 ${T.chip}`}>
      Trace {finalPressure} psig
    </button>}
    <div id={id + '-detail'} ref={detail} tabIndex={-1} role="status" className={revealed ? 'space-y-2' : 'sr-only'}>
      {revealed && <>
        <p className="kelvin-type-callout">
          {exam ? 'For R‑32, the higher pressure corresponds to a higher saturation temperature: 45°F. It isn’t the measured line temperature.'
            : 'At the higher pressure, the chart’s boiling temperature rises from 40°F to 45°F. That’s not the pipe reading.'}
        </p>
        <p className={`kelvin-bench-sam kelvin-type-caption ${T.sub}`}>
          <span className={`inline-block rounded-full px-2 py-0.5 me-1.5 ${T.C.violet.soft}`}>Sam</span>
          <span>“I was treating the chart like a thermometer.”</span>
        </p>
      </>}
    </div>
  </section>;
}

export default function PressureMissionBeat({ step, T, lens, prediction, onPredict, revealed, onReveal, pick, onPick, transfer }) {
  const id = useId();
  const exam = lens === 'exam';
  if (step === 1) return <BenchTrace T={T} exam={exam} revealed={revealed} onReveal={onReveal} />;
  const predictionStep = step === 0;
  const options = predictionStep ? ['It goes up.', 'It goes down.'] : transfer.options;
  const selected = predictionStep ? prediction : pick;
  const correct = pick === transfer.answer;
  return <section aria-labelledby={id} className={`rounded-[28px] p-4 space-y-3 ${T.card}`}>
    {predictionStep ? <BenchGauge T={T} /> :
      <dl className={`kelvin-bench-readings rounded-2xl p-3 ${T.well}`}>
        <div><dt><Table2 size={16} aria-hidden="true" />{exam ? 'Saturation temperature' : 'Chart'}</dt><dd>{chartTemp}°F</dd></div>
        <div><dt><Thermometer size={16} aria-hidden="true" />{exam ? 'Clamp probe' : 'Pipe clamp'}</dt><dd>{transfer.options[transfer.answer]}</dd></div>
      </dl>}
    <h2 id={id} className="kelvin-type-title">
      {predictionStep
        ? exam ? 'As pressure rises, what happens to saturation temperature?' : 'The pressure went up. What happens to the boiling temperature?'
        : exam ? 'Which is the measured line temperature?' : 'Which is the actual pipe temperature?'}
    </h2>
    <div className="grid gap-2" role="group" aria-labelledby={id}>
      {options.map((label, i) =>
        <AnswerChoice T={T} outcome={answerOutcome(!predictionStep && selected === i, correct, true)} surface={predictionStep && selected === i ? T.C.violet.soft : T.well} key={label} aria-pressed={selected === i} aria-disabled={selected === i ? true : undefined}
          disabled={selected !== null && selected !== i}
          onClick={() => { if (selected === null) (predictionStep ? onPredict : onPick)(i); }}
          className={`${choices} flex items-center justify-between gap-2`}>
          {label}{predictionStep && selected === i && <Check size={16} aria-hidden="true" />}
        </AnswerChoice>)}
    </div>
    {!predictionStep && pick !== null && <div role="status" className={`kelvin-type-caption kelvin-motion-answer ${correct ? 'kelvin-success-glass flex items-start gap-2 rounded-2xl p-3' : T.sub}`}>
      {correct && <SuccessMark />}<p className="min-w-0">{correct ? 'That’s right. ' : 'Not quite. '}
      {exam ? 'The clamp probe supplies measured line temperature. The chart gives saturation temperature at that pressure.'
        : 'The clamp measures the pipe. The chart tells you the boiling temperature for that pressure.'}</p>
    </div>}
  </section>;
}
