import { answerFeedbackSurface } from './AnswerChoice.jsx';
import { useId, useRef } from 'react';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import { CHILLER_LEAK_DIRECTION, OPEN_DRIVE_SEAL_SOURCE, PURGE_INSPECTION_EXAMPLE, TYPE_THREE_EXAMPLES, TYPE_THREE_GUIDES } from './typeThreeGuides.js';
import TypeThreeArt from './TypeThreeArt.jsx';
import ChillerLeakReportExample from './ChillerLeakReportExample.jsx';
import ChillerRetirementExample from './ChillerRetirementExample.jsx';
import ChillerClassificationExample from './ChillerClassificationExample.jsx';
import ChillerAlarmExample from './ChillerAlarmExample.jsx';
import ChillerRecoveryExample from './ChillerRecoveryExample.jsx';
import ChillerPtExample from './ChillerPtExample.jsx';
import ChillerChargeDetail from './ChillerChargeDetail.jsx';
import PtReferenceBrowser from './PtReferenceBrowser.jsx';

const resultLead = {
  'type3-purge': 'Air moves into the chiller.',
  'type3-recover': 'Vapor still remains.',
  'type3-freeze': 'Heat leaves the water.',
  'type3-warm': 'Use the maker’s approved method.',
  'type3-oil': 'Oil can release refrigerant.',
};

function ChillerStepArt({ lessonId, shown, pressure }) {
  const warm = ['type3-freeze', 'type3-warm', 'type3-oil'].includes(lessonId);
  return <div data-study-art-light data-illustration-light={warm ? 'warm' : 'cool'}
    className="min-w-0 rounded-[20px] p-2">
    <TypeThreeArt {...{ lessonId, shown, pressure }} />
  </div>;
}

export default function TypeThreeLesson({ item, picked, revealed, T, lens, onPick, onReset, onExampleMiss }) {
  const promptId = useId(), exampleId = useId();
  const prompt = useRef(null), feedback = useRef(null), moveFocus = useRef(null);
  const guide = TYPE_THREE_GUIDES[item.id];
  const showAnswer = revealed;
  const example = TYPE_THREE_EXAMPLES[item.id];
  useIso(() => {
    if (moveFocus.current === null) return;
    const keyboard = moveFocus.current;
    moveFocus.current = null;
    const target = showAnswer ? feedback.current : prompt.current;
    const scroll = target?.closest('[data-kelvin-sheet-scroll]');
    if (scroll) {
      const readingInset = Math.max(16, parseFloat(getComputedStyle(scroll).scrollPaddingTop) || 0);
      scroll.scrollTo({ top: showAnswer ? 0 : scroll.scrollTop + target.getBoundingClientRect().top - scroll.getBoundingClientRect().top - readingInset, behavior: 'instant' });
    }
    if (keyboard) target?.focus({ preventScroll: true });
  }, [showAnswer]);

  return <>
    {showAnswer && <div ref={feedback} tabIndex={-1} role="status" className="kelvin-copy-group outline-none">
      <p className={`kelvin-type-row-title rounded-2xl px-3 py-2 ${answerFeedbackSurface(T, picked === guide.answer)}`}>
        {picked === guide.answer ? 'Right. ' : 'Not quite. '}{resultLead[item.id]}
      </p>
      <p className="kelvin-type-body">{guide.reveal}</p>
    </div>}
    {example && !showAnswer && <section aria-labelledby={exampleId} className="kelvin-study-flow">
      <h3 id={exampleId} className="kelvin-type-reading-title">{example.title}</h3>
      <ChillerStepArt lessonId={item.id} pressure={example.pressure} shown />
      <div className="kelvin-copy-group">
        <p className="kelvin-type-body">{example.explanation}</p>
        <p className={`kelvin-type-caption ${T.sub}`}>{example.takeaway}</p>
        {item.id === 'type3-purge' && <p className={`kelvin-type-caption ${T.sub}`}>{CHILLER_LEAK_DIRECTION}</p>}
      </div>
    </section>}
    {(!example || showAnswer) && <ChillerStepArt lessonId={item.id} shown={showAnswer} />}
    {!showAnswer ? <>
      <p className={`kelvin-type-body ${T.sub}`}>{guide.setup}</p>
      <p id={promptId} ref={prompt} tabIndex={-1} className="kelvin-type-body outline-none">{guide.prompt}</p>
      <div role="group" aria-labelledby={promptId} className="grid gap-2">
        {guide.choices.map(({ id, label }) => <button key={id} type="button"
          className={`kelvin-choice-press w-full rounded-[20px] min-h-11 px-3 py-2 text-start kelvin-type-label ${T.sheetCard}`}
          onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>{label}</button>)}
      </div>
    </> : <>
      <p className={`kelvin-type-caption ${T.sub}`}>{guide.caution}</p>
      {item.id === 'type3-purge' && <p className={`kelvin-type-caption ${T.sub}`}>{CHILLER_LEAK_DIRECTION}</p>}
      {item.id === 'type3-recover' && <ChillerRecoveryExample T={T} />}
      {item.id === 'type3-recover' && <ChillerPtExample T={T} onExampleMiss={onExampleMiss} />}
      {item.id === 'type3-recover' && <PtReferenceBrowser T={T} initialGas="R-123"
        title="Open the R-123 P/T chart" showCount={false} />}
      {item.id === 'type3-freeze' && <ChillerChargeDetail T={T} />}
      {item.id === 'type3-purge' && <StudyDisclosure T={T} side="bottom" label="Where the drive shaft is sealed">
        <p className="kelvin-type-body">On an open-drive compressor, the motor is outside the refrigerant casing. Where its shaft passes through the casing, a seal keeps room air apart from the refrigerant.</p>
        <p className={`kelvin-type-caption ${T.sub}`}>A leak at this seal can admit air if pressure there is below room pressure. Frequent purging is a clue to air entry, not proof that this seal is leaking.</p>
        <a href={OPEN_DRIVE_SEAL_SOURCE} target="_blank" rel="noreferrer"
          className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>YORK YT manual: Drive shaft seal</a>
      </StudyDisclosure>}
      {item.id === 'type3-purge' && <StudyDisclosure T={T} side="bottom" label="Follow the purge path">
        <p className="kelvin-type-body">Air can enter through a leak when the chiller is below room pressure. In the manual’s example, the purge draws from the condenser, separates noncondensables and returns recovered refrigerant to the chiller. The example returns it to the evaporator; the actual piping depends on the machine.</p>
        <p className="kelvin-type-body">Frequent purging or higher condensing pressure can suggest air entering the system, not where it enters or how much refrigerant was lost. More efficient purge equipment limits refrigerant carried out with the air. Unusual moisture can also point to a tube leak; confirm with the manufacturer’s approved test rather than assuming the source.</p>
        <a href="https://www.trane.com/getyourliterature/downLoad.aspx?LON=PRGD-SVX01F-EN&amp;OID=1661058#page=7" target="_blank" rel="noreferrer" className="kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4">Trane · Purge system overview</a>
      </StudyDisclosure>}
      {item.id === 'type3-purge' && <ChillerClassificationExample T={T} />}
      {item.id === 'type3-purge' && <StudyDisclosure T={T} side="bottom" label="Which job does the chiller serve?">
        <section className="kelvin-copy-group" aria-label="Mixed-use chiller worked example">
          <p className="kelvin-type-body">For Section 608 leak-repair classification, a mixed-use chiller counts as industrial process refrigeration when at least half of its operating cooling capacity serves a qualifying process.</p>
          <p className={`kelvin-type-callout rounded-xl p-3 tabular-nums ${T.well}`}>98 of 200 tons = 49%. A chiller that uses the rest for comfort cooling falls below the industrial-process cutoff.</p>
          <p className={`kelvin-type-caption ${T.sub}`}>Exactly 50% qualifies. This classifies the use, not the refrigerant charge or pressure class.</p>
          <a href="https://www.ecfr.gov/current/title-40/section-82.152" target="_blank" rel="noreferrer"
            className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Federal mixed-use definition</a>
        </section>
      </StudyDisclosure>}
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
