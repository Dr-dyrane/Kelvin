import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IdentityRow } from './StudyIdentity.jsx';
import { PhasePane, StudyBlockHeading, StudySection } from './learningUI.jsx';
import StudyNarration from './StudyNarration.jsx';
import { answerKelvinGuide, getKelvinGreeting, GUIDE_EXAMPLES, GUIDE_STARTERS } from './kelvinGuide.js';

const glass = 'kelvin-glass-clear kelvin-canvas-control';

export default function KelvinGuide({ T, onAction, guideContext, visible }) {
  const [query, setQuery] = useState('');
  const [reply, setReply] = useState(null);
  const [showExamples, setShowExamples] = useState(false);
  const suggestionList = useRef(null);
  const suggestionReturn = useRef(null);
  const heading = useRef(null);
  const promptLabel = useId();
  const replyId = useId();
  const greetingId = useId();
  const suggestionsId = useId();
  useEffect(() => {
    if (!reply) return;
    heading.current?.focus({ preventScroll:true });
    heading.current?.scrollIntoView({block:'nearest',inline:'nearest'});
  }, [reply]);
  useEffect(() => {
    if (reply || (!showExamples && !suggestionReturn.current)) return;
    const list = suggestionList.current;
    const row = Array.from(list?.children ?? []).find(el => el.dataset.guidePrompt === suggestionReturn.current);
    (row?.querySelector('button') ?? list?.querySelector('button'))?.focus();
    suggestionReturn.current = null;
  }, [showExamples, reply]);

  function ask(prompt, fromSuggestion = false) {
    const answer = answerKelvinGuide(prompt,guideContext);
    if (!answer) return;
    setQuery('');
    suggestionReturn.current = fromSuggestion ? prompt : null;
    setReply({ prompt:prompt.trim(), answer });
  }

  const { title, body, source, actions, narration } = reply?.answer ?? {};
  const greeting = getKelvinGreeting(guideContext);
  const initial = !reply && !showExamples;

  const suggestions = showExamples
    ? [...GUIDE_STARTERS, ...GUIDE_EXAMPLES.map(prompt => ({ title:prompt, prompt, identity:'guide' }))]
    : GUIDE_STARTERS.filter(({ identity }) => !((identity === 'chapter' && (guideContext?.basicsPrimary || greeting.action.id === 'continue')) || (identity === 'round' && greeting.action.id === 'quick')));
  function revealSuggestions() {
    setQuery('');
    setReply(null);
    if (!suggestionReturn.current) setShowExamples(true);
  }
  return <section className="min-w-0 space-y-3" aria-label="Guide to studying with Kelvin">
    {initial && <StudySection T={T} compact aria-labelledby={greetingId}>
      <StudyBlockHeading T={T} identity="kelvinCoach" id={greetingId} title={greeting.title} titleClass="kelvin-type-reading-title" compact quiet>
        <p className={`kelvin-type-body ${T.sub}`}>{greeting.body}</p>
      </StudyBlockHeading>
      <div className="flex min-w-0 flex-wrap items-start gap-x-2">
        <button type="button" onClick={() => onAction(greeting.action)}
          className={`kelvin-choice-press kelvin-type-caption min-h-11 rounded-full px-3 ${T.primary}`}>{greeting.action.label}</button>
        {visible && <StudyNarration key={greeting.narration} id={greeting.narration} T={T} label="Hear Kelvin" />}
      </div>
    </StudySection>}
    <form className="min-w-0 space-y-1.5" onSubmit={event=>{event.preventDefault();ask(query);}}>
      <label htmlFor={`${promptLabel}-ask`} className="sr-only">Ask Kelvin</label>
      <div className={`flex min-w-0 items-center gap-1.5 rounded-full p-0.5 pl-3 focus-within:outline-2 focus-within:outline-offset-2 ${glass}`}>
        <input id={`${promptLabel}-ask`} type="text" maxLength={160} autoComplete="off"
          placeholder={reply ? "Ask another question" : "Ask about a lesson or tool"} value={query} onChange={event=>setQuery(event.target.value)}
          className="min-h-[44px] min-w-0 flex-1 bg-transparent kelvin-type-field focus:outline-none" />
        <button type="submit" aria-label="Ask question" disabled={!query.trim()}
          className={`kelvin-choice-press grid size-[44px] shrink-0 place-items-center rounded-full disabled:opacity-40 ${T.primary}`}>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </form>
    <PhasePane phase={reply?.prompt ?? (showExamples ? 'suggestions' : 'start')} fadeOnly>
      {!reply ? <section className="kelvin-copy-group" aria-labelledby={suggestionsId}>
        <h2 id={suggestionsId} className={`kelvin-type-label px-1 ${T.sub}`}>Suggested questions</h2>
        <ul ref={suggestionList} className="kelvin-identity-group kelvin-sheet-directory">
          {suggestions.map(({ title, prompt, identity }) =>
            <li key={prompt} data-guide-prompt={prompt}><IdentityRow T={T} identity={identity} title={title} compact onClick={()=>ask(prompt, true)} /></li>
          )}
        </ul>
      </section> : <>
        <StudySection T={T} compact aria-labelledby={replyId}>
          <StudyBlockHeading T={T} identity="kelvinCoach" id={replyId} leadingRef={heading} title={title} titleClass="kelvin-type-reading-title outline-none" compact quiet>
            <p className={`kelvin-type-body ${T.sub}`}>{body}</p>
            {source && <p className={`kelvin-type-caption ${T.muted}`}>{source}</p>}
          </StudyBlockHeading>
          {visible && narration && <StudyNarration key={reply.prompt} id={narration} T={T} />}
        </StudySection>
        <div className="kelvin-identity-group kelvin-sheet-directory mt-2">
          {actions.map(action =>
            <IdentityRow key={action.id + (action.value ?? '')} T={T} identity={action.identity}
              title={action.label} compact onClick={()=>onAction(action)} />
          )}
        </div>
      </>}
    </PhasePane>
    {reply || !showExamples ? <button type="button" onClick={revealSuggestions}
      className={`kelvin-choice-press min-h-11 rounded-full px-2 kelvin-type-caption ${T.sub}`}>{reply ? 'Back to suggestions' : 'More suggestions'}</button> : null}
  </section>;
}
