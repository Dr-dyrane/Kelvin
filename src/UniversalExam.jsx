import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Award, Calculator, ChevronLeft, Flag, List, Thermometer, X } from 'lucide-react';
import { EXAM_BANK, shuffleDet } from './examBank.js';
import { OfficialPtChart } from './StudyReference.jsx';
import NativeSheet from './NativeSheet.jsx';
import { StudyPicker } from './StudyControls.jsx';
import { db, useStore } from './appHooks.js';
import { BADGES, BADGES_KEY, REVIEW_LOG_KEY, awardResults, earnBadge, getUniversalReview, recordFirstReview } from './universalReview.js';
import { UniversalBadgesSheet, UniversalReviewSheet } from './UniversalRewards.jsx';
import {
  hydrateUniversal, INITIAL_CALCULATOR, PASS_MARK, PER_SECTION, pressCalculator,
  questionKey, scoreUniversal, SECTIONS, startUniversal, TOTAL, UNIVERSAL_KEY,
} from './universalExam.js';

const calcKeys = ['7','8','9','÷','4','5','6','×','1','2','3','−','C','0','.','+','='];
const calcLabels = { C: 'Clear', '÷': 'Divide', '×': 'Multiply', '−': 'Subtract', '+': 'Add', '.': 'Decimal point', '=': 'Equals' };
const iconButton = 'grid size-11 shrink-0 place-items-center rounded-full kelvin-glass-choice';
const fullButton = 'kelvin-type-label min-h-11 rounded-full px-3';
const card = 'min-w-0 space-y-3 rounded-[28px] p-4 sm:p-5';

export default function UniversalExam({ open = true, onClose, T, sfx, typeBanks }) {
  const banks = useMemo(() => ({ ...typeBanks, Core: EXAM_BANK }), [typeBanks]);
  const [saved, setSaved] = useState(() => db.get(UNIVERSAL_KEY, null));
  const [panel, setPanel] = useState(null);
  const [resultsSheet, setResultsSheet] = useState(null);
  const [badges, setBadges] = useStore(BADGES_KEY, {});
  const [reviewLog, setReviewLog] = useState(() => db.get(REVIEW_LOG_KEY, {}));
  const [gridSection, setGridSection] = useState(0);
  const [calc, setCalc] = useState(INITIAL_CALCULATOR);
  const titleRef = useRef(null);
  const restoreRef = useRef(null);
  const data = useMemo(() => hydrateUniversal(banks, saved), [banks, saved]);
  const { attempt, pools } = data ?? {};
  const position = attempt?.position ?? 0;
  const section = Math.floor(position / PER_SECTION);
  const index = position % PER_SECTION;
  const q = pools?.[section][index];
  const qKey = q ? questionKey(section, q.id) : '';
  const options = useMemo(() => q ? shuffleDet(q.opts, 'universal:' + attempt.seed + ':' + qKey) : [], [q, attempt?.seed, qKey]);
  const answered = Object.keys(attempt?.answers ?? {}).length;
  const flagged = attempt?.flags[qKey] === true;
  const results = useMemo(() => attempt?.submitted ? scoreUniversal(pools, attempt.answers) : null, [attempt, pools]);
  const review = useMemo(() => getUniversalReview(pools, attempt), [pools, attempt]);
  const badgeCount = BADGES.filter(item => badges?.[item.id] === true).length;
  const pickedReview = attempt && reviewLog?.[attempt.seed];

  useEffect(() => {
    if (results) setBadges(previous => awardResults(previous, results));
  }, [results, setBadges]);

  function onReviewAnswer(answer) {
    if (!attempt?.submitted || !review || !review.opts.includes(answer)) return;
    const next = recordFirstReview(reviewLog, attempt.seed, answer);
    if (next === reviewLog) return;
    db.set(REVIEW_LOG_KEY, next);
    setReviewLog(next);
    if (answer === review.opts[0]) setBadges(old => earnBadge(old, 'correction'));
  }
  const passed = results?.every((result) => result.passed);
  const contentKey = panel ?? (results ? 'results' : qKey || 'intro');

  useEffect(() => {
    if (!open) { setPanel(null); setCalc(INITIAL_CALCULATOR); return undefined; }
    restoreRef.current = document.activeElement;
    return () => {
      const previous = restoreRef.current;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (open) titleRef.current?.focus({ preventScroll: true });
  }, [open, contentKey]);

  const update = (next) => {
    // Persist before React renders so an immediate close or reload cannot lose the last answer.
    db.set(UNIVERSAL_KEY, next);
    setSaved(next);
  };
  const start = () => {
    const seed = String(Date.now()) + '-' + Math.random().toString(36).slice(2);
    const next = startUniversal(banks, seed);
    if (next) { sfx?.tap(); setCalc(INITIAL_CALCULATOR); setPanel(null); setResultsSheet(null); update(next); }
  };
  const changePanel = (next) => { sfx?.tap(); if (next === 'grid') setGridSection(section); setPanel((state) => state === next ? null : next); };
  const jump = (next) => {
    sfx?.tap();
    setPanel(null);
    update({ ...attempt, position: Math.min(TOTAL - 1, Math.max(0, next)) });
  };
  const submit = () => {
    setPanel(null);
    update({ ...attempt, submitted: true });
    sfx?.tap();
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (panel) setPanel(null); else onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const dialog = event.currentTarget.closest('[role="dialog"]');
    const controls = [...(dialog?.querySelectorAll('button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href], summary, [tabindex="0"]') ?? [])]
      .filter((element) => element.getClientRects().length);
    if (!controls.length) return;
    const first = controls[0], last = controls.at(-1);
    if ((event.shiftKey && (document.activeElement === first || document.activeElement === titleRef.current)) ||
        (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };

  // Handle keyboard events from the header, controls, and footer without changing NativeSheet for Core.
  useEffect(() => {
    if (!open) return undefined;
    const dialog = titleRef.current?.closest('[role="dialog"]');
    if (!dialog) return undefined;
    const handle = (event) => onKeyDown(event);
    dialog.addEventListener('keydown', handle);
    return () => dialog.removeEventListener('keydown', handle);
  }, [open, panel, onClose]);

  const header = (
    <div className="flex min-w-0 items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="kelvin-type-label">Universal practice</p>
        {q && !results && <p className={`kelvin-type-caption tabular-nums ${T.sub}`}>{SECTIONS[section]} · {answered}/{TOTAL} answered</p>}
      </div>
      <div className={`flex shrink-0 rounded-full ${T.glass}`}>
        {q && !results && <>
          <button type="button" className={iconButton} aria-label="P/T chart" title="P/T chart" aria-pressed={panel === 'pt'} onClick={() => changePanel('pt')}><Thermometer size={16} aria-hidden="true" /></button>
          <button type="button" className={iconButton} aria-label="Calculator" title="Calculator" aria-pressed={panel === 'calculator'} onClick={() => changePanel('calculator')}><Calculator size={16} aria-hidden="true" /></button>
          <button type="button" className={iconButton} aria-label="Question list" title="Question list" aria-pressed={panel === 'grid'} onClick={() => changePanel('grid')}><List size={16} aria-hidden="true" /></button>
        </>}
        <button type="button" className={iconButton} aria-label={q && !results ? 'Save and close Universal practice' : 'Close Universal practice'} onClick={onClose}><X size={16} aria-hidden="true" /></button>
      </div>
    </div>
  );
  let footer;
  if (panel) {
    footer = panel === 'submit' ? (
      <div className="flex items-stretch gap-2">
        <button type="button" className={`${fullButton} flex-1 ${T.glass}`} onClick={() => setPanel(null)}>Go back</button>
        <button type="button" className={`${fullButton} flex-1 ${T.C.blue.solid}`} onClick={submit}>Submit exam</button>
      </div>
    ) : <button type="button" className={`${fullButton} w-full ${T.glass}`} onClick={() => setPanel(null)}>Back to question</button>;
  } else if (!q || results) {
    footer = <button type="button" className={`${fullButton} w-full ${results && review && !pickedReview ? T.chip : T.C.blue.solid}`} onClick={start}>{results ? 'Start a new exam' : 'Start 100 questions'}</button>;
  } else {
    const nextLabel = position === TOTAL - 1 ? 'Review and submit' :
      index === PER_SECTION - 1 ? 'Next section' : attempt.answers[qKey] ? 'Next question' : 'Skip for now';
    footer = (
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" aria-label="Previous question" disabled={position === 0} onClick={() => jump(position - 1)}
          className={`${iconButton} disabled:opacity-40 ${T.orb}`}><ChevronLeft size={19} aria-hidden="true" /></button>
        <button type="button" className={`${fullButton} min-w-0 flex-1 ${T.C.blue.solid}`} onClick={() => position === TOTAL - 1 ? changePanel('submit') : jump(position + 1)}>{nextLabel}</button>
      </div>
    );
  }

  return (
    <>
    <NativeSheet open={open} defaultFull frost showHandle={false} onClose={onClose} T={T} header={header} footer={footer}
      contentKey={contentKey} label="Universal practice exam">
      {panel === 'pt' ? (
        <section className="space-y-3 min-w-0">
          <h2 ref={titleRef} tabIndex={-1} className="kelvin-type-headline">Pressure–temperature chart</h2>
          <OfficialPtChart T={T} />
        </section>
      ) : panel === 'calculator' ? (
        <section className={`${card} ${T.sheetCard}`}>
          <h2 ref={titleRef} tabIndex={-1} className="kelvin-type-headline">Calculator</h2>
          <output aria-label="Calculator display" aria-live="polite" className={`block min-w-0 break-all px-3 py-2 rounded-xl text-right kelvin-type-value tabular-nums ${T.well}`}>{calc.display}</output>
          <div className="grid grid-cols-4 gap-2">
            {calcKeys.map((key) => (
              <button key={key} type="button" aria-label={calcLabels[key] ?? key}
                className={`${fullButton} min-w-0 ${key === '=' ? 'col-span-4 ' + T.C.blue.solid : T.well}`}
                onClick={() => { sfx?.tap(); setCalc((state) => pressCalculator(state, key)); }}>{key}</button>
            ))}
          </div>
        </section>
      ) : panel === 'grid' ? (
        <section className="min-w-0 space-y-3">
          <h2 ref={titleRef} tabIndex={-1} className="kelvin-type-headline">Questions</h2>
          <StudyPicker T={T} label="Exam section" value={gridSection} onChange={value => setGridSection(Number(value))} side="left"
            options={SECTIONS.map((name, i) => [i, name, `${pools[i].filter(q => attempt.answers[questionKey(i, q.id)]).length}/${PER_SECTION} answered`])} />
          <div className={`grid min-w-0 grid-cols-5 gap-1.5 rounded-2xl p-3 ${T.sheetCard}`}>
            {pools[gridSection].map((item, j) => {
              const i = gridSection;
              const key = questionKey(i, item.id);
              const flag = attempt.flags[key];
              const selection = attempt.answers[key];
              const current = position === i * PER_SECTION + j;
              return <button key={key} type="button" aria-current={current ? 'step' : undefined}
                aria-label={`${SECTIONS[i]}, question ${j + 1}, ${selection ? 'answered' : 'unanswered'}${flag ? ', flagged' : ''}`}
                onClick={() => jump(i * PER_SECTION + j)}
                className={`flex min-h-11 min-w-0 items-center justify-center gap-0.5 rounded-full kelvin-type-small tabular-nums ${current ? T.C.blue.solid : flag ? T.C.amber.soft : selection ? T.C.emerald.soft : T.well}`}>
                {j + 1}{flag && <Flag className="size-3 shrink-0" aria-hidden="true" />}
              </button>;
            })}
          </div>
          <button type="button" className={`${fullButton} w-full ${T.chip}`} onClick={() => setPanel('submit')}>Review and submit</button>
        </section>
      ) : panel === 'submit' ? (
        <section className={`${card} ${T.sheetCard}`}>
          <h2 ref={titleRef} tabIndex={-1} className="kelvin-type-headline">Ready to submit?</h2>
          <p className={`kelvin-type-callout ${T.sub}`}>{answered === TOTAL ? 'All 100 questions have an answer.' : `${TOTAL - answered} unanswered. Skipped questions count as incorrect.`}</p>
          <p className={`kelvin-type-callout ${T.sub}`}>You’ll see a score for each section. You can’t change answers after submitting.</p>
          <button type="button" className={`${fullButton} ${T.chip}`} onClick={() => changePanel('grid')}>Open question list</button>
        </section>
      ) : results ? (
        <section className={`${card} ${T.sheetCard}`}>
          <div className={`grid size-12 place-items-center rounded-full ${passed ? T.C.emerald.soft : T.C.amber.soft}`}><Award size={22} aria-hidden="true" /></div>
          <h2 ref={titleRef} tabIndex={-1} className="kelvin-type-headline">{passed ? 'All four sections passed' : 'Your Universal results'}</h2>
          <p className={`kelvin-type-callout ${T.sub}`}>{PASS_MARK}/{PER_SECTION} is required in each section.</p>
          {review && <button type="button" onClick={() => { sfx.tap(); setResultsSheet('review'); }}
            className={`${fullButton} kelvin-choice-press flex w-full items-center justify-between gap-2 text-left ${T.primary}`}>
            {pickedReview ? 'See review:' : 'Review'} {review.topic.toLowerCase()}<ArrowRight size={16} className="shrink-0" aria-hidden="true" />
          </button>}
          <ul className="space-y-2">
            {results.map(({ name, correct, passed: sectionPassed }) => (
              <li key={name} className={`flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2 ${T.well}`}>
                <span className="kelvin-type-label">{name}</span>
                <span className={`kelvin-type-caption rounded-full px-3 py-1 tabular-nums ${sectionPassed ? T.C.emerald.soft : T.C.amber.soft}`}>{correct}/{PER_SECTION} · {sectionPassed ? 'Passed' : 'Below pass mark'}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => { sfx.tap(); setResultsSheet('badges'); }}
            className={`${fullButton} kelvin-choice-press flex items-center gap-2 ${T.chip}`}>
            <Award size={16} aria-hidden="true" /> Badges{badgeCount > 0 ? ' · ' + badgeCount : ''}
          </button>
          <p className={`kelvin-type-caption ${T.sub}`}>This is practice, not a certification result.</p>
        </section>
      ) : q ? (
        <section className={`${card} ${T.sheetCard}`}>
          <div className="flex items-center justify-between gap-2">
            <p className={`kelvin-type-caption tabular-nums ${T.sub}`}>Section {section + 1} of 4 · Question {index + 1} of {PER_SECTION}</p>
            <button type="button" aria-pressed={flagged} className={`${fullButton} flex shrink-0 items-center gap-1 ${flagged ? T.C.amber.soft : T.chip}`}
              onClick={() => { sfx?.tap(); update({ ...attempt, flags: { ...attempt.flags, [qKey]: !flagged } }); }}>
              <Flag className="size-3" aria-hidden="true" />{flagged ? 'Flagged' : 'Flag'}</button>
          </div>
          <h2 ref={titleRef} tabIndex={-1} className="kelvin-type-headline break-words">{q.stem}</h2>
          <div role="group" aria-label="Answer choices" className="space-y-2">
            {options.map(({ item }) => {
              const selected = attempt.answers[qKey] === item;
              return <button type="button" key={item} aria-pressed={selected}
                className={`kelvin-type-callout min-h-11 w-full min-w-0 break-words rounded-2xl px-3.5 py-3 text-left ${selected ? T.C.blue.solid : T.well}`}
                onClick={() => { sfx?.tap(); update({ ...attempt, answers: { ...attempt.answers, [qKey]: item } }); }}>{item}</button>;
            })}
          </div>
        </section>
      ) : (
        <section className={`${card} ${T.sheetCard}`}>
          <h2 ref={titleRef} tabIndex={-1} className="kelvin-type-headline">Four sections. One run.</h2>
          <p className={`kelvin-type-callout ${T.sub}`}>25 questions each in Core, Type I, Type II, and Type III. Aim for at least {PASS_MARK}/{PER_SECTION} in every section.</p>
          <p className={`kelvin-type-callout ${T.sub}`}>Use the P/T chart and basic calculator. Your answers stay on this device if you need a break.</p>
        </section>
      )}
    </NativeSheet>
    {open && results && review && resultsSheet === 'review' && <UniversalReviewSheet review={review}
      T={T} seed={attempt.seed} sfx={sfx} picked={pickedReview} onAnswer={onReviewAnswer} onClose={() => setResultsSheet(null)} />}
    {open && results && resultsSheet === 'badges' && <UniversalBadgesSheet badges={badges} T={T} onClose={() => setResultsSheet(null)} />}
    </>
  );
}
