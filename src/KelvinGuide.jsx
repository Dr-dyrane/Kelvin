import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Sparkles, RotateCcw } from 'lucide-react';
import { IdentityOrb, IdentityRow } from './StudyIdentity.jsx';
import { PhasePane } from './learningUI.jsx';
import { answerKelvinGuide, GUIDE_EXAMPLES, GUIDE_STARTERS } from './kelvinGuide.js';

const glass = 'kelvin-glass-clear kelvin-canvas-control';
const pill = 'kelvin-choice-press kelvin-type-caption min-h-[44px] min-w-0 rounded-full px-3 wrap-anywhere';

export default function KelvinGuide({ T, onAction, guideContext }) {
  const [query, setQuery] = useState('');
  const [reply, setReply] = useState(null);
  const heading = useRef(null);
  const input = useRef(null);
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

  const { title, body, source, actions, related } = reply?.answer ?? {};
  return <section className="min-w-0 space-y-3" aria-label="Guide to studying with Kelvin">
    {!reply ? <>
      <div className="kelvin-identity-fact">
        <IdentityOrb T={T} icon={[Sparkles,'violet']} />
        <div className="min-w-0 space-y-0.5">
          <h2 className="kelvin-type-title">What would you like to do?</h2>
          <p className={`kelvin-type-caption ${T.sub}`}>Find your next step, or ask about a term in the lessons.</p>
        </div>
      </div>
      <div className="kelvin-identity-group kelvin-sheet-directory">
        {GUIDE_STARTERS.map(({ title, detail, prompt, identity }) =>
          <IdentityRow key={prompt} T={T} identity={identity} title={title} detail={detail} compact onClick={()=>ask(prompt)} />
        )}
      </div>
    </> : <PhasePane phase={reply.prompt} fadeOnly>
      <section aria-labelledby={replyId} className={`min-w-0 space-y-2 rounded-[22px] px-3.5 py-3 ${glass}`}>
        <p className={`kelvin-type-caption wrap-anywhere ${T.muted}`}>{reply.prompt}</p>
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
    </PhasePane>}
    <form className="min-w-0 space-y-1.5" onSubmit={event=>{event.preventDefault();ask(query);}}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2">
        <label id={promptLabel} htmlFor={`${promptLabel}-ask`} className="kelvin-type-label px-1">Ask Kelvin</label>
        {reply && <button type="button" className={`${pill} inline-flex items-center gap-1.5 ${glass}`} onClick={()=>{
          setReply(null);setQuery('');input.current?.focus({preventScroll:true});
        }}><RotateCcw size={14} className="shrink-0" aria-hidden="true" />Start over</button>}
      </div>
      <div className={`flex min-w-0 items-center gap-1.5 rounded-full p-0.5 pl-3 ${glass}`}>
        <input id={`${promptLabel}-ask`} ref={input} type="text" maxLength={160} autoComplete="off"
          placeholder="Ask about a lesson or tool" value={query} onChange={event=>setQuery(event.target.value)}
          className="min-h-[44px] min-w-0 flex-1 bg-transparent text-base focus:outline-none" />
        <button type="submit" aria-label="Ask question" disabled={!query.trim()}
          className={`kelvin-choice-press grid size-[44px] shrink-0 place-items-center rounded-full disabled:opacity-40 ${T.primary}`}>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </form>
    <div aria-label="Suggested questions" role="group" className="flex min-w-0 flex-wrap gap-1.5">
      {(related ?? GUIDE_EXAMPLES).map(example =>
        <button key={example} type="button" className={`${pill} max-w-full text-start ${glass}`} onClick={()=>ask(example)}>{example}</button>
      )}
    </div>
    <p className={`kelvin-type-caption px-1 ${T.muted}`}>Uses Kelvin’s lessons. Works offline.</p>
  </section>;
}
