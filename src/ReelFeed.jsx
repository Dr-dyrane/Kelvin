import { Bookmark, ChevronDown, Ellipsis, Zap } from 'lucide-react';
import { useState } from 'react';
import { beatCopy } from './learningUI.jsx';
import { shuffleDet } from './examBank.js';
import { renderStem } from './questionText.jsx';
import { HUMAN_REEL_CHECKS } from './humanPractice.js';
import { InteractiveStage } from './LearningVisual.jsx';
import { ReelEquipmentCase } from './RulesStage.jsx';
import './reelFocus.css';

const pill = 'min-h-11 rounded-full px-4 kelvin-type-label';
const titleClass = 'kelvin-type-title';
const choice = 'min-h-11 min-w-0 w-full rounded-2xl px-3 py-2 text-left kelvin-type-callout';

function ReelGate({ entry, T, lens, sfx, selected, onChoose }) {
  const [prompt, ...options] = lens === 'exam'
    ? entry.gate : HUMAN_REEL_CHECKS[Math.floor(Number(entry.gateId.slice(2)) / 4)];
  return <article className={`kelvin-reel-card rounded-[28px] p-4 sm:p-5 flex flex-col justify-center gap-4 ${T.canvasCard}`}>
    <p className={`kelvin-type-caption ${T.sub}`}>Quick check</p>
    <h2 className={titleClass}>{prompt}</h2>
    {options.map((label, index) => <button type="button" key={label} aria-pressed={selected === index}
      onClick={() => { onChoose(index); index === 0 ? sfx.ok() : sfx.err(); }}
      className={`${choice} ${selected === undefined ? T.well : index === 0 ? T.C.emerald.solid : selected === index ? T.C.amber.soft : T.well}`}>{label}</button>)}
  </article>;
}

function ReelCard({ beat, T, lens, sfx, saved, onSave, onManual }) {
  const [quiz, setQuiz] = useState(false);
  const [pick, setPick] = useState(null);
  const [actions, setActions] = useState(false);
  const [diagram, setDiagram] = useState(false);
  const [title, hook] = beatCopy(beat, lens);
  const isEquipment = beat.id === 'c2_1';
  const openQuiz = value => { sfx.tap(); setPick(null); setQuiz(value); setActions(false); };
  return <article className={`kelvin-reel-card rounded-[28px] p-4 sm:p-5 flex min-w-0 flex-col gap-2 ${T.canvasCard}`}>
    <div className="flex min-w-0 items-center justify-between gap-2">
      <span className={`min-w-0 kelvin-type-caption ${T.sub}`}>{diagram ? 'Live diagram' : isEquipment && !quiz ? 'Match the machine' : quiz ? 'Quick check' : `Chapter ${beat.num}`}</span>
      {!diagram && <button type="button" aria-label="Reel actions" aria-expanded={actions}
        className={`size-11 shrink-0 rounded-full grid place-items-center ${actions ? T.well : ''}`}
        onClick={() => { sfx.tap(); setActions(value => !value); }}><Ellipsis size={20} aria-hidden="true" /></button>}
    </div>
    {diagram ? <section className="min-w-0 space-y-3">
      <button type="button" className={`${pill} ${T.chip}`} onClick={() => setDiagram(false)}>Back to reel</button>
      <InteractiveStage kind={beat.stage} chapter={beat.num} T={T} sfx={sfx} lens={lens} focused />
    </section> : actions ? <section aria-label="Reel actions" className="grid gap-2">
      <p className={`kelvin-type-caption ${T.sub}`}>Chapter {beat.num} · {beat.page}</p>
      <button type="button" onClick={onSave} aria-pressed={saved} className={`${pill} ${T.well}`}>{saved ? 'Unsave reel' : 'Save reel'}</button>
      <button type="button" onClick={onManual} className={`${pill} ${T.well}`}>Manual notes</button>
      <button type="button" onClick={() => sfx.speak(beat.id, [title, hook].join('. '))} aria-pressed={sfx.speaking === beat.id}
        className={`${pill} ${T.well}`}>{sfx.speaking === beat.id ? 'Stop reading' : 'Read aloud'}</button>
      <button type="button" onClick={() => { sfx.tap(); setActions(false); setDiagram(true); }} className={`${pill} ${T.well}`}>Show live diagram</button>
      {isEquipment && !quiz && <button type="button" onClick={() => openQuiz(true)} className={`${pill} ${T.well}`}>Try a chapter question</button>}
    </section> : quiz ? <section className="space-y-2">
      <h2 className={titleClass}>{renderStem(beat.qStem, true)}</h2>
      {shuffleDet(beat.qOpts, beat.id).map((option, index) =>
        <button key={option.item} type="button" aria-pressed={pick === index}
          className={`${choice} ${pick === null ? T.well : option.ok ? T.C.emerald.solid : pick === index ? T.C.amber.soft : T.well}`}
          onClick={() => { setPick(index); option.ok ? sfx.ok() : sfx.err(); }}>{option.item}</button>)}
      <button type="button" onClick={() => openQuiz(false)} className={`${pill} ${T.chip}`}>Back to reel</button>
    </section> : isEquipment ? null : <section className="space-y-3 my-auto pb-3">
      <h2 className="kelvin-type-display">{title}</h2>
      <p className={`kelvin-type-body ${T.sub}`}>{hook}</p>
      <button type="button" className={`${pill} inline-flex items-center gap-2 ${T.primary}`} onClick={() => openQuiz(true)}>
        <Zap size={16} aria-hidden="true" /> Check yourself
      </button>
    </section>}
    {isEquipment && <div hidden={diagram || actions || quiz}><ReelEquipmentCase T={T} lens={lens} sfx={sfx} /></div>}
  </article>;
}

export default function ReelFeed({ feed, scrollRef, filter, onFilter, T, lens, sfx, savedBeats,
  onSave, onManual, solvedGates, onSolve }) {
  const [showFilter, setShowFilter] = useState(false);
  return <section className="kelvin-reel-layout min-w-0">
    <header className="flex items-center justify-between gap-2 min-w-0">
      <h1 className="kelvin-type-label">Reel</h1>
      <button type="button" aria-label="Reel filters" aria-expanded={showFilter}
        onClick={() => { sfx.tap(); setShowFilter(v => !v); }}
        className={`min-h-11 inline-flex items-center gap-1 px-2 rounded-full kelvin-type-caption ${T.sub}`}>
        {filter === 'Saved' ? `Saved (${savedBeats.length})` : filter === 'All' ? 'All reels' : filter}
        <ChevronDown size={15} aria-hidden="true" />
      </button>
    </header>
    {showFilter && <div role="group" aria-label="Reel filters" className="flex flex-wrap gap-1 pb-2">
      {['All', 'Saved', 'Intro', 'Core'].map(f => <button key={f} type="button"
        className={`${pill} kelvin-glass-choice ${T.well}`} aria-pressed={filter === f}
        onClick={() => { setShowFilter(false); onFilter(f); }}>{f === 'Saved' ? `Saved (${savedBeats.length})` : f}</button>)}
    </div>}
    <div ref={scrollRef} className="kelvin-reel-scroll no-scrollbar" tabIndex={0} role="region" aria-label="Reel feed">
      {feed.length === 0 && <div className={`kelvin-reel-card rounded-[28px] p-5 space-y-3 ${T.canvasCard}`}>
        <Bookmark size={24} aria-hidden="true" />
        <h2 className={titleClass}>No saved reels yet</h2>
        <button type="button" onClick={() => onFilter('All')} className={`${pill} ${T.primary}`}>Browse all reels</button>
      </div>}
      {feed.map(entry => entry.type === 'gate'
        ? <ReelGate key={entry.gateId} entry={entry} lens={lens} T={T} sfx={sfx} selected={solvedGates[entry.gateId]} onChoose={index => onSolve(entry.gateId, index)} />
        : <ReelCard key={entry.beat.id} beat={entry.beat} T={T} lens={lens} sfx={sfx} saved={savedBeats.includes(entry.beat.id)}
          onSave={() => onSave(entry.beat.id)} onManual={() => onManual(entry.beat.chId)} />)}
    </div>
  </section>;
}
