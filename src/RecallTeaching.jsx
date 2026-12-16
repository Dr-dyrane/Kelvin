import { useState } from 'react';
import { BASICS_CASE } from './refrigerationBasics.js';
import { BasicsTeachingVisual } from './RefrigerationBasics.jsx';
import { QuickReviewClue } from './QuickReview.jsx';
import TypeVisual from './TypeVisual.jsx';
import TypeThreeArt from './TypeThreeArt.jsx';
import { TYPE_TRAILS } from './typeTrails.js';
import { IdentityNote } from './StudyIdentity.jsx';
import { StudyBlockHeading } from './learningUI.jsx';

// A short read-only lesson: its diagram has local controls, never a course draft.
export default function RecallTeaching({ T, id, lesson, lens, sfx, onBack, actionLabel = 'Back to result' }) {
  const [row, setRow] = useState(BASICS_CASE.saturation);
  const [active, setActive] = useState(false);
  const { kind, item, domain } = lesson;
  const cue = item.identity ?? (domain ? TYPE_TRAILS[domain].units[0].chs.find(ch => ch.id === item.id)?.identity : null);
  const title = kind === 'basics' ? item.short : item.title;
  const summary = kind === 'basics'
    ? (lens === 'exam' ? item.note : lesson.studyLead ?? item.note)
    : (lens === 'exam' ? item.exam : lesson.studyLead ?? item.learn);

  return <section className="kelvin-study-flow" aria-label={title}>
    {kind !== 'core' && <StudyBlockHeading T={T} identity={kind === 'basics' ? item.identity : cue ?? 'chapter'} title={title} heading="h3" compact>
      <p className={`kelvin-type-callout ${T.sub}`}>{summary}</p>
    </StudyBlockHeading>}
    {kind === 'basics' ? <>
      <BasicsTeachingVisual {...{ T, lens, sfx, topic: item, row, setRow }} cutaway={false} />
    </> : kind === 'core' ? <QuickReviewClue T={T} id={id} item={item} heading={title} /> : <>
      {domain === 'type3' ? <div className={`rounded-[20px] p-2 ${T.well}`}><TypeThreeArt lessonId={item.id} shown={active} /></div>
        : item.variant ? <TypeVisual domain={domain} variant={item.variant} active={active} />
        : <IdentityNote T={T} identity={cue ?? 'chapter'}>{lens === 'exam' ? item.learn : item.exam}</IdentityNote>}
      {(domain === 'type3' || item.variant) && <button type="button" aria-pressed={active}
        className={`kelvin-choice-press justify-self-start min-h-11 rounded-full px-4 kelvin-type-caption ${T.chip}`}
        onClick={() => { sfx.tap(); setActive(value => !value); }}>{active ? 'Reset diagram' : 'Show what happens'}</button>}
      {item.detail && lens === 'exam' && <p className={`kelvin-type-caption ${T.sub}`}>{item.detail}</p>}
    </>}
    <button type="button" className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-4 ${T.primary}`}
      onClick={onBack}>{actionLabel}</button>
  </section>;
}
