import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IdentityRow } from './StudyIdentity.jsx';
import { PhasePane } from './learningUI.jsx';
import { answerKelvinGuide, GUIDE_STARTERS } from './kelvinGuide.js';

const glass = 'kelvin-glass-clear kelvin-canvas-control';

export default function KelvinGuide({ T, onAction, guideContext }) {
  const [query, setQuery] = useState('');
  const [reply, setReply] = useState(null);
  const heading = useRef(null);
  const promptLabel = useId();
  const replyId = useId();
  useEffect(() => {
    if (!reply) return;
    heading.current?.focus({ preventScroll:true });
    heading.current?.scrollIntoView({block:'nearest',inline:'nearest'});
  }, [reply]);

  function ask(prompt) {
    const answer = answerKelvinGuide(prompt,guideContext);
    if (!answer) return;
    setQuery('');
    setReply({ prompt:prompt.trim(), answer });
  }

  const { title, body, source, actions } = reply?.answer ?? {};
  return <section className="min-w-0 space-y-3" aria-label="Guide to studying with Kelvin">
    <PhasePane phase={reply?.prompt ?? 'start'} fadeOnly>
      {!reply ? <div className="kelvin-identity-group kelvin-sheet-directory">
        {GUIDE_STARTERS.map(({ title, prompt, identity }) =>
          <IdentityRow key={prompt} T={T} identity={identity} title={title} compact onClick={()=>ask(prompt)} />
        )}
      </div> : <>
        <section aria-labelledby={replyId} className={`min-w-0 space-y-1.5 rounded-[22px] px-3.5 py-3 ${T.sheetCard}`}>
          <h2 id={replyId} ref={heading} tabIndex={-1} className="kelvin-type-title wrap-anywhere outline-none">{title}</h2>
          <p className={`kelvin-type-body ${T.sub}`}>{body}</p>
          {source && <p className={`kelvin-type-caption ${T.muted}`}>{source}</p>}
        </section>
        <div className="kelvin-identity-group kelvin-sheet-directory mt-2">
          {actions.map(action =>
            <IdentityRow key={action.id + (action.value ?? '')} T={T} identity={action.identity}
              title={action.label} compact onClick={()=>onAction(action)} />
          )}
        </div>
      </>}
    </PhasePane>
    <form className="min-w-0 space-y-1.5" onSubmit={event=>{event.preventDefault();ask(query);}}>
      <label htmlFor={`${promptLabel}-ask`} className="sr-only">Ask Kelvin</label>
      <div className={`flex min-w-0 items-center gap-1.5 rounded-full p-0.5 pl-3 ${glass}`}>
        <input id={`${promptLabel}-ask`} type="text" maxLength={160} autoComplete="off"
          placeholder={reply ? "Ask another question" : "Ask about a lesson or tool"} value={query} onChange={event=>setQuery(event.target.value)}
          className="min-h-[44px] min-w-0 flex-1 bg-transparent text-base focus:outline-none" />
        <button type="submit" aria-label="Ask question" disabled={!query.trim()}
          className={`kelvin-choice-press grid size-[44px] shrink-0 place-items-center rounded-full disabled:opacity-40 ${T.primary}`}>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </form>
    {!reply && <p className={`kelvin-type-caption px-1 ${T.muted}`}>Works offline.</p>}
  </section>;
}
