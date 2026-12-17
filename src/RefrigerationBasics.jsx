import AnswerChoice, { answerOutcome, answerFeedbackSurface } from './AnswerChoice.jsx';
import { SuccessMark } from './StudySuccess.jsx';
import { useRef, useState } from 'react';
import StudyNarration from './StudyNarration.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import { NavigationButton, NavigationGlyph } from './SheetNavigation.jsx';
import { PhasePane, StudyBlockHeading } from './learningUI.jsx';
import LearningStepList from './LearningStepList.jsx';
import { useIso } from './appHooks.js';
import { CoolingCapacityExample, HeatAndRefrigeration, HeatClassReference, HeatWorkedExample, RefrigerationFoundation } from './RefrigerationFoundations.jsx';
import RefrigerationVisual from './RefrigerationVisual.jsx';
import BasicsLoopAccessories from './BasicsLoopAccessories.jsx';
import { ChartSourceCue, GaugeOrClamp, PressureBoundaries, RecoveryOrDrying, WorkedSubcooling, WorkedSuperheat } from './BasicsConcepts.jsx';
import { HEAT_LEARNING, lastHeatPage, restoreHeatPage } from './heatLearning.js';
import { advanceBasics, BASICS_FOCUS, BASICS_ROUTE as ROUTE, BASICS_TITLE, firstBasicsMiss, nextBasicsIndex } from './refrigerationBasics.js';

const button = 'kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-4';
const introTitle = 'Heat & refrigeration basics';
const introNote = 'See where the heat goes, why pressure matters, and what your tools actually measure.';
const secondary = 'kelvin-choice-press kelvin-type-caption justify-self-start min-h-11 rounded-full px-3 kelvin-canvas-control kelvin-glass-clear';

function RouteOutline({ T, answers, index, onSelect, results = false }) {
  return <LearningStepList T={T} label={results ? 'Review a step' : 'Learning steps'} currentId={ROUTE[index]?.id} onSelect={onSelect}
    steps={ROUTE.map(({ id, short, identity }, i) => ({
      id, identity, title: short, completed: Object.hasOwn(answers, id),
      value: results ? (answers[id] ? 'Got it' : 'Revisit') : i + 1,
    }))} />;
}

function BasicsFocusDetail({ topic, T, lens }) {
  if (topic.id === 'gauges') return <WorkedSubcooling T={T} />;
  return <>
    <RefrigerationFoundation T={T} topic={BASICS_FOCUS[topic.id]?.subject} heading={false} />
    {topic.id === 'sides' && <PressureBoundaries T={T} lens={lens} />}
    {topic.id === 'tools' && <p className={`kelvin-type-caption ${T.sub}`}>Many red gauges go to 800 psig. Choose gauges and hoses rated for the refrigerant. Low-loss fittings limit releases when connecting or disconnecting.</p>}
  </>;
}

export function BasicsTeachingVisual({ T, lens, sfx, topic, row, setRow, cutaway = true, narrationFocus, guided = false, focused = false, coolingCheckpoint, onCoolingCheckpoint }) {
  const detail = !focused && BASICS_FOCUS[topic.id] ? <BasicsFocusDetail {...{ topic, T, lens }} /> : null;
  if (topic.id === 'gauges') return <><WorkedSuperheat T={T} />{detail}</>;
  if (topic.id === 'units') return <><RecoveryOrDrying T={T} />{detail}</>;
  return <>
    <RefrigerationVisual topic={topic.id} cutaway={cutaway} narrationFocus={narrationFocus} guided={guided} {...{ coolingCheckpoint, onCoolingCheckpoint, row, onRow: setRow, lens, T, sfx }} />
    {topic.id === 'tools' && <GaugeOrClamp T={T} lens={lens} />}
    {topic.id === 'chart' && <ChartSourceCue T={T} />}
    {topic.id === 'sides' && <p className={`kelvin-type-caption ${T.sub}`}>In this example, vapor leaves the evaporator superheated, and liquid leaves the condenser subcooled.</p>}
    {detail}
  </>;
}

export default function RefrigerationBasics({ T, lens, sfx, onClose, returnFocusRef, progress, onProgress, onFinish, onMiss, onContinue }) {
  const { phase, index, answers, attempt, review, chartRow: row } = progress;
  const topic = ROUTE[index];
  const question = review ? topic.retry : topic;
  const [view, setView] = useState(null);
  const heading = useRef(null);
  const fullButton = useRef(null);
  const routeButton = useRef(null);
  const referenceButton = useRef(null);
  const answerFeedback = useRef(null);
  const revealFeedback = useRef(false);
  const intendedFocus = useRef(null);
  const immediate = useRef(progress);
  immediate.current = progress;
  const page = view ?? phase;
  const heatPage = restoreHeatPage(progress.heatPage);
  const heat = page === 'learn' && topic.id === 'cycle';
  const heatSection = HEAT_LEARNING[heatPage];
  const teaching = page === 'learn';
  const focus = teaching ? BASICS_FOCUS[topic.id] : null;
  const onFocusPage = Boolean(focus && progress.focusPage === 1);
  const stageBack = heat || Boolean(focus);
  const previousLabel = heat && heatPage > 0 ? 'Previous heat step'
    : onFocusPage ? 'Back to the example' : review ? 'Back to results'
    : index > 0 ? 'Previous topic' : 'Back to the overview';
  const key = `${page}:${index}:${review}:${heat ? heatPage : onFocusPage ? 'detail' : ''}`;
  const [narrationFocus, setNarrationFocus] = useState(null);
  const voice = (page === 'overview' || (teaching && !onFocusPage && (topic.id !== 'cycle' || (review && heatPage === 0)))) && (
    <StudyNarration key={key} id={page === 'overview' ? 'overview' : topic.id} T={T} onFocus={setNarrationFocus} />
  );
  const compact = ['overview', 'outline', 'result'].includes(page);
  const showCoolingModel = heat && heatPage === 0;
  const routeTools = <div className="kelvin-basics-tools">
    <button type="button" ref={routeButton} className={`${secondary} inline-flex items-center gap-1.5`} onClick={() => openView('outline')} aria-label="See the full learning route">
      {review ? `Review · ${topic.short}` : `Step ${index + 1} of ${ROUTE.length}`}
      <NavigationGlyph direction="picker" size={14} />
    </button>
    {voice}
  </div>;
  useIso(() => {
    const target = intendedFocus.current === 'table' ? fullButton.current : intendedFocus.current === 'outline' ? routeButton.current : intendedFocus.current === 'reference' ? referenceButton.current : heading.current;
    if (intendedFocus.current && target) {
      target.closest('dialog')?.querySelector('.kelvin-choice-sheet-body')?.scrollTo(0, 0);
      target.focus({ preventScroll: true });
    }
    intendedFocus.current = null;
  }, [key]);
  useIso(() => {
    if (!revealFeedback.current || attempt === null || page !== 'check') return;
    revealFeedback.current = false;
    const feedback = answerFeedback.current;
    const scroller = feedback?.closest('[data-kelvin-sheet-scroll]');
    if (!scroller) return;
    // On a short phone the explanation can fall below the sticky Next button.
    // Reveal it in the sheet only; leave keyboard focus on the chosen answer.
    const bounds = scroller.getBoundingClientRect();
    const rect = feedback.getBoundingClientRect();
    const footerTop = scroller.parentElement.querySelector('.kelvin-choice-sheet-footer')?.getBoundingClientRect().top ?? bounds.bottom;
    const offset = Math.min(rect.bottom - Math.min(footerTop, bounds.bottom) + 8, rect.top - bounds.top - 8);
    if (offset > 0) scroller.scrollBy({ top: offset, behavior: 'instant' });
  }, [attempt, page]);
  function dispatch(action) {
    const previous = immediate.current;
    const next = advanceBasics(previous, action);
    if (next === previous) return;
    immediate.current = next;
    if (action.type === 'pick') {
      revealFeedback.current = true;
      (action.index === question.answer ? sfx.ok : sfx.err)();
      if (action.index !== question.answer) onMiss?.(topic.id);
    }
    else if (action.type === 'chartRow') sfx.tap();
    else if (action.type !== 'coolingCheckpoint') { sfx.tap(); intendedFocus.current = 'heading'; }
    if (action.type === 'jump') setView(null);
    onProgress(next);
  }
  const setRow = temp => dispatch({ type: 'chartRow', temp });
  function openView(name) {
    sfx.tap();
    intendedFocus.current = name ? 'heading' : view;
    setView(name);
  }
  const back = view ? () => openView(null)
    : phase === 'check' || phase === 'learn' ? () => dispatch({ type: 'back' }) : undefined;
  const label = view === 'table' ? 'P/T practice table' : view === 'outline' ? 'Your learning route'
    : view === 'reference' ? 'Heat reference' : BASICS_TITLE;
  const correctCount = ROUTE.filter(({ id }) => answers[id] === true).length;
  const primary = (text, onClick, disabled = false, quiet = false) => <button type="button" onClick={onClick} disabled={disabled}
    className={`${button} ${quiet ? T.chip : T.primary} disabled:opacity-60`}>{text}</button>;
  const missed = firstBasicsMiss(answers);
  const nextIndex = nextBasicsIndex(progress);
  const jump = id => dispatch({ type: 'jump', id });
  const teachFooter = stageBack && <div className="kelvin-lesson-footer-pair">
    <NavigationButton direction="previous" label={previousLabel} onClick={() => dispatch({ type: 'back' })} />
    {heat && heatPage < lastHeatPage ? primary(heatSection.next, () => dispatch({ type: 'heat', page: heatPage + 1 }), false, showCoolingModel)
      : focus && !onFocusPage ? primary(focus.next, () => dispatch({ type: 'focus' }))
      : primary('Try one question', () => dispatch({ type: 'try' }))}
  </div>;
  const footer = page === 'overview' ? primary('Start learning', () => dispatch({ type: 'start' }))
    : page === 'outline' ? primary('Back to the lesson', () => openView(null))
    : page === 'result' ? missed ? primary('Retry: ' + missed.short, () => dispatch({ type: 'review', id: missed.id }))
      : onContinue ? primary('Continue to Core', onContinue) : primary('Back to Path', onFinish)
    : page === 'learn' ? (teachFooter || primary('Try one question', () => dispatch({ type: 'try' })))
    : page === 'check' ? primary(review ? 'Back to results' : nextIndex === null ? 'See what you learned' : `Next: ${ROUTE[nextIndex].short}`,
        () => dispatch({ type: 'next' }), attempt === null) : undefined;

  return <ChoiceSheet T={T} fadeEdges label={label} side="right" roomy containPageScroll studyHeight={!compact} className={`kelvin-path-study-sheet${compact ? " kelvin-content-sheet" : stageBack ? " kelvin-basics-cycle-sheet" : ""}`} contentKey={key} footer={footer}
    onClose={onClose} initialFocusRef={heading} returnFocusRef={returnFocusRef} onBack={stageBack ? undefined : back}
    backLabel={view ? 'Back to the lesson' : phase === 'check' ? 'Back to the explanation'
      : review ? 'Back to results' : index > 0 ? 'Previous step' : 'Back to the overview'}
    onEscape={view ? back : undefined}>
    <PhasePane phase={key} fadeOnly>
      <section className={`kelvin-study-flow${stageBack ? " kelvin-basics-cycle-opening" : ""}`}>
        {page === 'overview' ? <>
          <StudyBlockHeading T={T} identity="cycle" heading="h3" leadingRef={heading}
            title={introTitle} titleClass="kelvin-type-title focus:outline-none">
            <p className={`kelvin-type-callout ${T.sub}`}>{introNote}</p>
          </StudyBlockHeading>
          {voice}
          <RouteOutline T={T} answers={answers} onSelect={jump} />
        </> : page === 'outline' ? <>
          <p ref={heading} tabIndex={-1} className={`kelvin-type-callout focus:outline-none ${T.sub}`}>Follow the heat, read the tools, and check what you remember.</p>
          <RouteOutline T={T} answers={answers} index={index} onSelect={jump} />
        </> : page === 'result' ? <>
          <StudyBlockHeading T={T} identity={missed ? 'lessonReview' : 'lessonRemembered'} heading="h3" leadingRef={heading}
            title="What you learned" titleClass="kelvin-type-title focus:outline-none">
            <p className={`kelvin-type-callout ${T.sub}`}>{correctCount} of {ROUTE.length} right. Tap any topic to revisit it and try a different example.</p>
          </StudyBlockHeading>
          <RouteOutline T={T} answers={answers} results onSelect={id => dispatch({ type: 'review', id })} />
          {(missed || onContinue) && <div className="flex flex-wrap gap-2">
            {missed && onContinue && <button type="button" className={secondary} onClick={onContinue}>Continue to Core</button>}
            <button type="button" className={secondary} onClick={onFinish}>Back to Path</button>
          </div>}
        </> : page === 'reference' ? <>
          <p ref={heading} tabIndex={-1} className={`kelvin-type-caption focus:outline-none ${T.sub}`}>Choose a term or conversion from class.</p>
          <HeatClassReference T={T} />
        </> : page === 'table' ? <>
          <p ref={heading} tabIndex={-1} className={`kelvin-type-caption focus:outline-none ${T.sub}`}>Find R‑32 first, then read across the row.</p>
          <RefrigerationVisual topic="chart" full {...{ row, onRow: setRow, lens, T, sfx }} />
          <ChartSourceCue T={T} />
        </> : <>
          {!teaching && routeTools}
          <StudyBlockHeading T={T} identity={topic.identity} heading="h3" leadingRef={heading}
            title={teaching ? (heat ? heatSection.title : onFocusPage ? focus.title : topic.title) : question.stem} titleClass={`${(heat && heatPage > 0) || focus ? "kelvin-type-headline" : "kelvin-type-title"} focus:outline-none`}>
            {heat && heatPage > 0 && <p className={`kelvin-type-caption ${T.sub}`}>Heat · {heatPage + 1} of {HEAT_LEARNING.length}</p>}
            {focus && <p className={`kelvin-type-caption ${T.sub}`}>Part {onFocusPage ? 2 : 1} of 2</p>}
          </StudyBlockHeading>
          {page === 'learn' ? <>
            {(!heat || showCoolingModel) && !onFocusPage && <BasicsTeachingVisual focused guided={!review && showCoolingModel}
              coolingCheckpoint={progress.coolingCheckpoint} onCoolingCheckpoint={value => dispatch({ type: 'coolingCheckpoint', value })}
              {...{ T, lens, sfx, topic, row, setRow, narrationFocus }} />}
            {onFocusPage && <BasicsFocusDetail {...{ topic, T, lens }} />}
            {focus && !onFocusPage && <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam' ? topic.note : topic.learnNote ?? topic.note}</p>}
            {showCoolingModel && <>
              <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam' ? topic.note : topic.learnNote ?? topic.note}</p>
              <RefrigerationFoundation T={T} topic="transfer" />
              <BasicsLoopAccessories T={T} />
            </>}
            {heat && heatSection.id === 'change' && <HeatAndRefrigeration T={T} sfx={sfx} heading={false} />}
            {heat && heatSection.id === 'math' && <HeatWorkedExample T={T} />}
            {heat && heatSection.id === 'capacity' && <CoolingCapacityExample T={T} />}
            {teaching && <div className="flex flex-wrap items-center gap-x-2">
              {routeTools}
              {heat && heatSection.id === 'math' && <button ref={referenceButton} type="button" className={secondary}
                onClick={() => openView('reference')}>Heat reference</button>}
              {topic.id === 'chart' && !onFocusPage && <button ref={fullButton} type="button" className={secondary}
                onClick={() => openView('table')}>More practice rows</button>}
            </div>}
          </> : <>
            {question.lookup ? <RefrigerationVisual topic="chart" T={T} lens={lens} sfx={sfx}
              assessment={question.lookup} row={attempt === null ? null : question.lookup.options[attempt]}
              onRow={temp => dispatch({ type: 'pick', index: question.lookup.options.indexOf(temp) })} />
            : <div role="group" aria-label="Answer choices" className="grid gap-2">
              {question.choices.map((choice, i) => <AnswerChoice T={T} surface={T.sheetCard} outcome={answerOutcome(attempt !== null, i === question.answer, i === attempt)} key={choice} aria-disabled={attempt !== null}
                aria-pressed={attempt === i} onClick={() => dispatch({ type: 'pick', index: i })}
                className={`kelvin-choice-press kelvin-type-body min-h-11 w-full min-w-0 rounded-2xl px-3 py-2.5 text-left`}>{choice}</AnswerChoice>)}
            </div>}
            <div ref={answerFeedback} role="status" aria-atomic="true"
              className={attempt === null ? 'sr-only' : `space-y-1 rounded-2xl px-3 py-2 ${answerFeedbackSurface(T, attempt === question.answer)}`}>
              {attempt !== null && <>
                <p className="kelvin-type-label flex items-center gap-2">{attempt === question.answer && <SuccessMark />}{attempt === question.answer ? 'That’s right' : 'Here’s the clue'}</p>
                <p className="kelvin-type-caption">{question.clue}</p>
              </>}
            </div>
          </>}
        </>}
      </section>
    </PhasePane>
  </ChoiceSheet>;
}
