import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight } from 'lucide-react';
import { IdentityRow } from './StudyIdentity.jsx';
import { PhasePane, StudyBlockHeading, StudySection } from './learningUI.jsx';
import StudyNarration from './StudyNarration.jsx';
import GuidePtCard from './GuidePtCard.jsx';
import GuideSprint from './GuideSprint.jsx';
import { guideSprintQuestions } from './guideSprint.js';
import { answerKelvinGuide, getKelvinGreeting, getKelvinContextStarter, GUIDE_EXAMPLES, GUIDE_STARTERS } from './kelvinGuide.js';

const glass = 'kelvin-glass-clear kelvin-canvas-control';

export default function KelvinGuide({ T, onAction, guideContext, visible, sfx, resetRef, onThreadChange, composerTarget }) {
  const [query, setQuery] = useState('');
  const [turns, setTurns] = useState([]);
  const [showExamples, setShowExamples] = useState(false);
  const suggestionList = useRef(null);
  const suggestionReturn = useRef(null);
  const heading = useRef(null);
  const input = useRef(null);
  const promptLabel = useId();
  const replyId = useId();
  const greetingId = useId();
  const suggestionsId = useId();
  const thread = turns.length > 0;

  useEffect(() => {
    if (!thread) return;
    heading.current?.focus({ preventScroll:true });
    heading.current?.scrollIntoView({block:'nearest',inline:'nearest'});
  }, [turns, thread]);
  useEffect(() => {
    if (thread || !suggestionReturn.current) return;
    const list = suggestionList.current;
    const prompt = suggestionReturn.current;
    suggestionReturn.current = null;
    if (prompt === 'composer') input.current?.focus({ preventScroll:true });
    else {
      const row = Array.from(list?.children ?? []).find(el => el.dataset.guidePrompt === prompt);
      (row?.querySelector('button') ?? list?.querySelector('button'))?.focus();
    }
  }, [showExamples, thread]);

  function ask(prompt, fromSuggestion = false) {
    const answer = answerKelvinGuide(prompt, { ...guideContext, inlineSprint:true, inlinePt:true, previousAnswer:turns.at(-1)?.answer });
    if (!answer) return;
    if (!thread) suggestionReturn.current = fromSuggestion ? prompt : 'composer';
    const items = answer.kind === 'sprint' ? guideSprintQuestions(guideContext) : null;
    input.current?.blur();
    setQuery('');
    setTurns(prev => [...prev, { prompt:prompt.trim(), answer, items }]);
    onThreadChange?.(true);
  }
  function reset() {
    setQuery('');
    setTurns([]);
    onThreadChange?.(false);
  }
  useEffect(() => {
    if (!visible || !resetRef) return;
    resetRef.current = reset;
    return () => { resetRef.current = null; };
  }, [visible, resetRef, onThreadChange]);
  useEffect(() => () => onThreadChange?.(false), [onThreadChange]);

  const greeting = getKelvinGreeting(guideContext);
  const initial = !thread && !showExamples;
  const contextStarter = getKelvinContextStarter(guideContext);
  const baseSuggestions = showExamples
    ? [...GUIDE_STARTERS, ...GUIDE_EXAMPLES.map(prompt => ({ title:prompt, prompt, identity:'guide' }))]
    : GUIDE_STARTERS.filter(({ identity }) => !(identity === 'chapter' && (guideContext?.basicsPrimary || greeting.action.id === 'continue')));
  const suggestions = contextStarter ? [contextStarter, ...baseSuggestions] : baseSuggestions;
  const composer = <form className="min-w-0" onSubmit={event=>{event.preventDefault();ask(query);}}>
    <label htmlFor={`${promptLabel}-ask`} className="sr-only">Ask Kelvin</label>
    <div className={`flex min-w-0 items-center gap-1.5 rounded-full p-0.5 pl-3 focus-within:outline-2 focus-within:outline-offset-2 ${glass}`}>
      <input ref={input} id={`${promptLabel}-ask`} type="text" enterKeyHint="send" maxLength={160} autoComplete="off"
        placeholder={thread ? 'Ask another question' : 'Ask about a lesson or tool'} value={query} onChange={event=>setQuery(event.target.value)}
        className="min-h-[44px] min-w-0 flex-1 bg-transparent kelvin-type-field focus:outline-none" />
      <button type="submit" aria-label="Ask question" disabled={!query.trim()}
        className={`kelvin-choice-press grid size-[44px] shrink-0 place-items-center rounded-full disabled:opacity-40 ${T.primary}`}>
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </div>
  </form>;
  return <section className="min-w-0 space-y-3" aria-label="Guide to studying with Kelvin">
    {initial && <StudySection T={T} compact aria-labelledby={greetingId}>
      <StudyBlockHeading T={T} identity="kelvinCoach" id={greetingId} title={greeting.title} titleClass="kelvin-type-reading-title" compact quiet>
        <p className={`kelvin-type-body ${T.sub}`}>{greeting.body}</p>
      </StudyBlockHeading>
      <div className="flex min-w-0 flex-wrap items-start gap-x-2">
        <button type="button" onClick={() => greeting.action.id === 'quick' ? ask('I have five minutes', true) : onAction(greeting.action)}
          className={`kelvin-choice-press kelvin-type-caption min-h-11 rounded-full px-3 ${T.primary}`}>{greeting.action.label}</button>
        {visible && <StudyNarration key={greeting.narration} id={greeting.narration} T={T} label="Hear Kelvin" />}
      </div>
    </StudySection>}
    {!thread && composer}
    {visible && thread && composerTarget && createPortal(composer, composerTarget)}
    <PhasePane phase={thread ? 'thread' : showExamples ? 'suggestions' : 'start'} fadeOnly>
      {!thread ? <section className="kelvin-copy-group" aria-labelledby={suggestionsId}>
        <h2 id={suggestionsId} className={`kelvin-type-label px-1 ${T.sub}`}>Suggested questions</h2>
        <ul ref={suggestionList} className="kelvin-identity-group kelvin-sheet-directory">
          {suggestions.map(({ title, prompt, identity, detail }) =>
            <li key={prompt} data-guide-prompt={prompt}><IdentityRow T={T} identity={identity} title={title} detail={prompt === 'Explain this topic' ? detail : undefined} compact onClick={()=>ask(prompt, true)} /></li>
          )}
        </ul>
      </section> : <ol className="space-y-4 min-w-0" aria-label="Kelvin conversation">
        {turns.map(({ prompt, answer: { kind, title, body, source, actions, narration }, items }, index) => <li key={index} className="space-y-2 min-w-0">
          <p className={`ml-auto w-fit max-w-full wrap-anywhere rounded-2xl px-3 py-2 kelvin-type-body ${T.well}`}>
            <span className="sr-only">You: </span>{prompt}
          </p>
          <StudySection T={T} compact aria-labelledby={`${replyId}-${index}`}>
            <StudyBlockHeading T={T} identity="kelvinCoach" id={`${replyId}-${index}`} leadingRef={index === turns.length - 1 ? heading : undefined}
              title={title} titleClass="kelvin-type-reading-title outline-none" compact quiet>
              <p className={`kelvin-type-body ${T.sub}`}>{body}</p>
              {source && <p className={`kelvin-type-caption ${T.muted}`}>{source}</p>}
            </StudyBlockHeading>
            {visible && narration && <StudyNarration id={narration} T={T} />}
          </StudySection>
          {kind === 'ptCard' && <GuidePtCard T={T} onOpenLab={() => onAction({ id:'lab', value:'pt' })} />}
          {items && <GuideSprint T={T} sfx={sfx} questions={items} onAction={onAction} />}
          {actions.length > 0 && <div className="kelvin-identity-group kelvin-sheet-directory">
            {actions.map(action => <IdentityRow key={action.id + (action.value ?? '')} T={T} identity={action.identity}
              title={action.label} compact onClick={()=>onAction(action)} />)}
          </div>}
        </li>)}
      </ol>}
    </PhasePane>
    {!thread && !showExamples && <button type="button" onClick={() => {
      setQuery(''); suggestionReturn.current = GUIDE_STARTERS[0].prompt; setShowExamples(true);
    }} className={`kelvin-choice-press min-h-11 rounded-full px-2 kelvin-type-caption ${T.sub}`}>More suggestions</button>}
  </section>;
}
