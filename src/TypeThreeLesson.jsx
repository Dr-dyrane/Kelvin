import { answerFeedbackSurface } from './AnswerChoice.jsx';
import { useId, useRef } from 'react';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import { CHILLER_CHARGE_EXAMPLE, PURGE_INSPECTION_EXAMPLE, TYPE_THREE_EXAMPLES, TYPE_THREE_GUIDES } from './typeThreeGuides.js';
import TypeThreeArt from './TypeThreeArt.jsx';
import ChillerLeakReportExample from './ChillerLeakReportExample.jsx';
import ChillerRetirementExample from './ChillerRetirementExample.jsx';
import ChillerClassificationExample from './ChillerClassificationExample.jsx';
import ChillerAlarmExample from './ChillerAlarmExample.jsx';
import ChillerRecoveryExample from './ChillerRecoveryExample.jsx';
import ChillerPtExample from './ChillerPtExample.jsx';
import PtReferenceBrowser from './PtReferenceBrowser.jsx';

function ChillerStepArt({ T, lessonId, shown, pressure }) {
  const warm = ['type3-freeze', 'type3-warm', 'type3-oil'].includes(lessonId);
  return <div data-study-art-light data-illustration-light={warm ? 'warm' : 'cool'}
    className={`min-w-0 rounded-[20px] p-2 ${T.well}`}>
    <TypeThreeArt {...{ lessonId, shown, pressure }} />
  </div>;
}

export default function TypeThreeLesson({ item, picked, revealed, T, lens, onPick, onReset, onExampleMiss }) {
  const promptId = useId(), exampleId = useId();
  const prompt = useRef(null), feedback = useRef(null), moveFocus = useRef(false);
  const guide = TYPE_THREE_GUIDES[item.id];
  const showAnswer = revealed;
  const example = TYPE_THREE_EXAMPLES[item.id];
  useIso(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (showAnswer ? feedback.current : prompt.current)?.focus({ preventScroll: true });
  }, [showAnswer]);

  return <>
    {example && !showAnswer && <section aria-labelledby={exampleId} className="kelvin-study-flow">
      <h3 id={exampleId} className="kelvin-type-reading-title">{example.title}</h3>
      <ChillerStepArt T={T} lessonId={item.id} pressure={example.pressure} shown />
      <div className="kelvin-copy-group">
        <p className="kelvin-type-body">{example.explanation}</p>
        <p className={`kelvin-type-caption ${T.sub}`}>{example.takeaway}</p>
      </div>
    </section>}
    {(!example || showAnswer) && <ChillerStepArt T={T} lessonId={item.id} shown={showAnswer} />}
    <p className={`kelvin-type-body ${T.sub}`}>{guide.setup}</p>
    {!showAnswer ? <>
      <p id={promptId} ref={prompt} tabIndex={-1} className="kelvin-type-body outline-none">{guide.prompt}</p>
      <div role="group" aria-labelledby={promptId} className="grid gap-2">
        {guide.choices.map(({ id, label }) => <button key={id} type="button"
          className={`kelvin-choice-press w-full rounded-[20px] min-h-11 px-3 py-2 text-start kelvin-type-label ${T.sheetCard}`}
          onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>{label}</button>)}
      </div>
    </> : <>
      <div ref={feedback} tabIndex={-1} role="status" className={`space-y-1 rounded-2xl p-3 outline-none ${answerFeedbackSurface(T, picked === guide.answer)}`}>
        <p className="kelvin-type-callout">{picked === guide.answer ? 'Right. ' : 'Here’s what happens. '}{guide.reveal}</p>
        <p className={`kelvin-type-caption ${T.sub}`}>{guide.caution}</p>
      </div>
      {item.id === 'type3-recover' && <ChillerRecoveryExample T={T} />}
      {item.id === 'type3-recover' && <ChillerPtExample T={T} onExampleMiss={onExampleMiss} />}
      {item.id === 'type3-recover' && <PtReferenceBrowser T={T} initialGas="R-123"
        title="Open the R-123 P/T chart" showCount={false} />}
      {item.id === 'type3-freeze' && <StudyDisclosure T={T} fadeEdges label={CHILLER_CHARGE_EXAMPLE.title}>
        <section aria-label="Worked chiller charging example" className="kelvin-study-flow">
          <h3 className="kelvin-type-reading-title">Vapor first</h3>
          <p className="kelvin-type-body">{CHILLER_CHARGE_EXAMPLE.setup}</p>
          <p className={`kelvin-type-callout ${T.sub}`}>{CHILLER_CHARGE_EXAMPLE.reason}</p>
          <p className="kelvin-type-callout">{CHILLER_CHARGE_EXAMPLE.takeaway}</p>
          <a href={CHILLER_CHARGE_EXAMPLE.source} target="_blank" rel="noreferrer"
            className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA chiller study topics</a>
        </section>
      </StudyDisclosure>}
      {item.id === 'type3-purge' && <ChillerClassificationExample T={T} />}
      {item.id === 'type3-purge' && <ChillerAlarmExample T={T} />}
      {item.id === 'type3-purge' && <ChillerLeakReportExample T={T} />}
      {item.id === 'type3-purge' && <ChillerRetirementExample T={T} />}
      {item.id === 'type3-purge' && <StudyDisclosure T={T} label={PURGE_INSPECTION_EXAMPLE.title}>
        <p className="kelvin-type-body">{PURGE_INSPECTION_EXAMPLE.explanation}</p>
        <p className={`kelvin-type-callout ${T.sub}`}>{PURGE_INSPECTION_EXAMPLE.takeaway}</p>
        <a href="https://www.ecfr.gov/current/title-40/section-82.157#p-82.157(g)" target="_blank" rel="noreferrer"
          className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA leak inspection rule</a>
      </StudyDisclosure>}
      <StudyDisclosure T={T} label={lens === 'exam' ? 'Technical reference' : 'Exam wording'}>
        <p className="kelvin-type-callout">{item.exam}</p>
        {item.detail && <p className="kelvin-type-callout mt-2">{item.detail}</p>}
      </StudyDisclosure>
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { moveFocus.current = event.detail === 0; onReset(); }}>Predict again</button>
    </>}
  </>;
}
