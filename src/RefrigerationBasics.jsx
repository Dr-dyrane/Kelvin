import { useRef, useState } from 'react';
import StudyNarration from './StudyNarration.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import { NavigationGlyph } from './SheetNavigation.jsx';
import { PhasePane, StudyBlockHeading } from './learningUI.jsx';
import { IdentityNote, IdentityOrb, IdentityRow } from './StudyIdentity.jsx';
import { useIso } from './appHooks.js';
import RefrigerationVisual from './RefrigerationVisual.jsx';
import { advanceBasics, BASICS_CASE as CASE, BASICS_ROUTE as ROUTE, BASICS_TITLE, firstBasicsMiss } from './refrigerationBasics.js';

const button = 'kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-4';
const introTitle = 'See how an AC moves heat';
const introNote = 'Six short steps. Start with what happens inside the AC, then learn to read the tools.';
const secondary = 'kelvin-choice-press kelvin-type-caption justify-self-start min-h-11 rounded-full px-3 kelvin-canvas-control kelvin-glass-clear';

function RouteOutline({ T, answers, index, started }) {
  return <ol className="kelvin-identity-group">
    {ROUTE.map(({ id, short, identity }, i) => <li key={id} aria-current={started && i === index ? 'step' : undefined}
      className="flex min-h-11 min-w-0 items-center gap-2 px-2 py-1">
      <IdentityOrb T={T} identity={identity} compact quiet={!started || i !== index} featured={started && i === index} />
      <span className="kelvin-type-row-title min-w-0 flex-1">{short}</span>
      <span className={`kelvin-type-caption shrink-0 tabular-nums ${T.sub}`}>{!started ? i + 1 :
        i === index ? 'Current' : answers[id] === true ? 'Got it' : answers[id] === false ? 'Revisit' : 'Up next'}</span>
    </li>)}
  </ol>;
}

function WorkedMath({ T }) {
  return <figure className={`rounded-[22px] px-3 py-3 space-y-2 ${T.well}`}>
    <figcaption className="kelvin-type-label">An example on the vapor line</figcaption>
    <div className={`kelvin-type-caption space-y-1 tabular-nums ${T.sub}`}>
      <p>{CASE.pipe}°F measured at the pipe</p>
      <p>{CASE.saturation}°F looked up on the chart</p>
    </div>
    <p className="kelvin-type-headline tabular-nums">{CASE.pipe}°F − {CASE.saturation}°F = {CASE.pipe - CASE.saturation}°F superheat</p>
  </figure>;
}

export function BasicsTeachingVisual({ T, lens, sfx, topic, row, setRow, cutaway = true, narrationFocus, guided = false }) {
  if (topic.id === 'gauges') return <>
    <WorkedMath T={T} />
    <p className={`kelvin-type-caption ${T.sub}`}>On the liquid line, subcooling is the other way round: saturation temperature minus measured liquid temperature.</p>
  </>;
  if (topic.id === 'units') return <div className={`rounded-[22px] px-3 py-3 space-y-3 ${T.well}`}>
    <IdentityNote T={T} identity="storyRecovery">Recover refrigerant: psig, in. Hg or mm Hg</IdentityNote>
    <IdentityNote T={T} identity="vacuum">Dry the system: microns on a deep-vacuum gauge</IdentityNote>
  </div>;
  return <>
    <RefrigerationVisual topic={topic.id} cutaway={cutaway} narrationFocus={narrationFocus} guided={guided} {...{ row, onRow: setRow, lens, T, sfx }} />
    {topic.id === 'sides' && <p className={`kelvin-type-caption ${T.sub}`}>Follow the cycle: liquid leaves the condenser below saturation (subcooled); vapor leaves the evaporator above saturation (superheated).</p>}
    {topic.id === 'tools' && <p className={`kelvin-type-caption ${T.sub}`}>Many red gauges go to 800 psig. Use gauges and hoses rated for the refrigerant, with low-loss fittings to limit release when connecting or disconnecting.</p>}
  </>;
}

export default function RefrigerationBasics({ T, lens, sfx, onClose, returnFocusRef, progress, onProgress, onFinish, onMiss, onContinue }) {
  const { phase, index, answers, attempt, review } = progress;
  const topic = ROUTE[index];
  const question = review ? topic.retry : topic;
  const [view, setView] = useState(null);
  const [row, setRow] = useState(CASE.saturation);
  const heading = useRef(null);
  const fullButton = useRef(null);
  const routeButton = useRef(null);
  const answerFeedback = useRef(null);
  const revealFeedback = useRef(false);
  const intendedFocus = useRef(null);
  const immediate = useRef(progress);
  immediate.current = progress;
  const page = view ?? phase;
  const key = `${page}:${index}:${review}`;
  const [narrationFocus, setNarrationFocus] = useState(null);
  const voice = (page === 'overview' || (page === 'learn' && (topic.id !== 'cycle' || review))) && (
    <StudyNarration key={key} id={page === 'overview' ? 'overview' : topic.id} T={T} onFocus={setNarrationFocus} />
  );
  const compact = ['overview', 'outline', 'result'].includes(page);
  useIso(() => {
    const target = intendedFocus.current === 'table' ? fullButton.current : intendedFocus.current === 'outline' ? routeButton.current : heading.current;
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
    const offset = Math.min(rect.bottom - bounds.bottom + 8, rect.top - bounds.top - 8);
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
    else { sfx.tap(); intendedFocus.current = 'heading'; }
    if (index !== next.index) setRow(CASE.saturation);
    onProgress(next);
  }
  function openView(name) {
    sfx.tap();
    intendedFocus.current = name ? 'heading' : view;
    if (name === 'table' || view === 'table') setRow(CASE.saturation);
    setView(name);
  }
  const back = view ? () => openView(null)
    : phase === 'check' || (phase === 'learn' && review) ? () => dispatch({ type: 'back' }) : undefined;
  const label = view === 'table' ? 'P/T practice table' : view === 'outline' ? 'Your learning route' : BASICS_TITLE;
  const correctCount = ROUTE.filter(({ id }) => answers[id] === true).length;
  const primary = (text, onClick, disabled = false) => <button type="button" onClick={onClick} disabled={disabled}
    className={`${button} ${T.primary} disabled:opacity-60`}>{text}</button>;
  const missed = firstBasicsMiss(answers);
  const footer = page === 'overview' ? primary('Start learning', () => dispatch({ type: 'start' }))
    : page === 'outline' ? primary('Back to the lesson', () => openView(null))
    : page === 'result' ? missed ? primary('Retry: ' + missed.short, () => dispatch({ type: 'review', id: missed.id }))
      : onContinue ? primary('Continue to Core', onContinue) : primary('Back to Path', onFinish)
    : page === 'learn' ? primary('Try one question', () => dispatch({ type: 'try' }))
    : page === 'check' ? primary(review ? 'Back to results' : index === ROUTE.length - 1 ? 'See what you learned' : `Next: ${ROUTE[index + 1].short}`,
        () => dispatch({ type: 'next' }), attempt === null) : undefined;

  return <ChoiceSheet T={T} label={label} side="right" roomy containPageScroll studyHeight={!compact} className={compact ? "kelvin-content-sheet" : ""} contentKey={key} footer={footer}
    onClose={onClose} initialFocusRef={heading} returnFocusRef={returnFocusRef} onBack={back}
    backLabel={view ? 'Back to the lesson' : phase === 'check' ? 'Back to the explanation' : 'Back to results'}
    onEscape={view ? back : undefined}>
    <PhasePane phase={key} fadeOnly>
      <section className="kelvin-study-flow">
        {page === 'overview' ? <>
          <StudyBlockHeading T={T} identity="cycle" heading="h3" leadingRef={heading}
            title={introTitle} titleClass="kelvin-type-title focus:outline-none">
            <p className={`kelvin-type-callout ${T.sub}`}>{introNote}</p>
          </StudyBlockHeading>
          {voice}
          <RouteOutline T={T} answers={answers} index={index} started={false} />
        </> : page === 'outline' ? <>
          <p ref={heading} tabIndex={-1} className={`kelvin-type-callout focus:outline-none ${T.sub}`}>Follow the heat, read the tools, and check what you remember.</p>
          <RouteOutline T={T} answers={answers} index={index} started />
        </> : page === 'result' ? <>
          <StudyBlockHeading T={T} identity={missed ? 'lessonReview' : 'lessonRemembered'} heading="h3" leadingRef={heading}
            title="What you learned" titleClass="kelvin-type-title focus:outline-none">
            <p className={`kelvin-type-callout ${T.sub}`}>{correctCount} of {ROUTE.length} right. Tap any topic to revisit it and try a different example.</p>
          </StudyBlockHeading>
          <div className="kelvin-identity-group kelvin-sheet-directory">
            {ROUTE.map(({ id, short }) => <IdentityRow key={id} T={T} compact identity={answers[id] ? 'lessonRemembered' : 'lessonReview'}
              title={short} value={answers[id] ? 'Got it' : 'Revisit'} onClick={() => dispatch({ type: 'review', id })} />)}
          </div>
          {(missed || onContinue) && <div className="flex flex-wrap gap-2">
            {missed && onContinue && <button type="button" className={secondary} onClick={onContinue}>Continue to Core</button>}
            <button type="button" className={secondary} onClick={onFinish}>Back to Path</button>
          </div>}
        </> : page === 'table' ? <>
          <p ref={heading} tabIndex={-1} className={`kelvin-type-caption focus:outline-none ${T.sub}`}>Find R‑32 first, then read across the row.</p>
          <RefrigerationVisual topic="chart" full {...{ row, onRow: setRow, lens, T, sfx }} />
        </> : <>
          <div className="kelvin-basics-tools">
            <button type="button" ref={routeButton} className={`${secondary} inline-flex items-center gap-1.5`} onClick={() => openView('outline')} aria-label="See the full learning route">
              {review ? `Review · ${topic.short}` : `Step ${index + 1} of ${ROUTE.length}`}
              <NavigationGlyph direction="picker" size={14} />
            </button>
            {voice}
          </div>
          <StudyBlockHeading T={T} identity={topic.identity} heading="h3" leadingRef={heading}
            title={page === 'learn' ? topic.title : question.stem} titleClass="kelvin-type-title focus:outline-none">
            {page === 'learn' && <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam' ? topic.note : topic.learnNote ?? topic.note}</p>}
          </StudyBlockHeading>
          {page === 'learn' ? <>
            <BasicsTeachingVisual guided={!review && topic.id === 'cycle'} {...{ T, lens, sfx, topic, row, setRow, narrationFocus }} />
            {topic.id === 'chart' && <button ref={fullButton} type="button" className={secondary} onClick={() => openView('table')}>More practice rows</button>}
          </> : <>
            {question.lookup ? <RefrigerationVisual topic="chart" T={T} lens={lens} sfx={sfx}
              assessment={question.lookup} row={attempt === null ? null : question.lookup.options[attempt]}
              onRow={temp => dispatch({ type: 'pick', index: question.lookup.options.indexOf(temp) })} />
            : <div role="group" aria-label="Answer choices" className="grid gap-2">
              {question.choices.map((choice, i) => <button type="button" key={choice} aria-disabled={attempt !== null}
                aria-pressed={attempt === i} onClick={() => dispatch({ type: 'pick', index: i })}
                className={`kelvin-choice-press kelvin-type-body min-h-11 w-full min-w-0 rounded-2xl px-3 py-2.5 text-left ${attempt === null
                  ? T.sheetCard : i === question.answer ? T.C.emerald.soft : i === attempt ? T.C.amber.soft : T.sheetCard}`}>{choice}</button>)}
            </div>}
            <div ref={answerFeedback} role="status" aria-atomic="true"
              className={attempt === null ? 'sr-only' : `space-y-1 rounded-2xl px-3 py-2 ${attempt === question.answer ? T.C.emerald.soft : T.C.amber.soft}`}>
              {attempt !== null && <>
                <p className="kelvin-type-label">{attempt === question.answer ? 'That’s right' : 'Here’s the clue'}</p>
                <p className="kelvin-type-caption">{question.clue}</p>
              </>}
            </div>
          </>}
        </>}
      </section>
    </PhasePane>
  </ChoiceSheet>;
}
