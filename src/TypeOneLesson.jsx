import { useId, useRef } from 'react';
import { ClipboardCheck, ClipboardList, FileCheck2, Flame, Refrigerator, Tag } from 'lucide-react';
import { useIso } from './appHooks.js';
import TypeVisual from './TypeVisual.jsx';
import AccessFittingArt, { accessFittingCaptions } from './AccessFittingArt.jsx';
import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { TYPE_ONE_RECOVERY, TYPE_ONE_RECOVERY_CASES, TYPE_ONE_TECHNIQUE_SOURCE, TYPE_ONE_NAMEPLATES, TYPE_ONE_NAMEPLATE_GUIDE } from './typeOnePath.js';

import { TYPE_ONE_CHARGE_CUE, TYPE_ONE_VENT_CUE, TYPE_ONE_MVAC_SCOPE, TYPE_ONE_DISPOSAL_SCOPE, TYPE_ONE_PASSIVE_SCOPE, TYPE_ONE_STATIC_EXAMPLE, TYPE_ONE_HEAT_EXAMPLE, TYPE_ONE_TOOL_EXAMPLE, TYPE_ONE_RECOVERY_OUTLET_EXAMPLE } from './typeOneExamples.js';

const blue = 'var(--kelvin-blue-data)';
const green = 'var(--kelvin-emerald-data)';
const amber = 'var(--kelvin-amber-soft-ink)';

function Prop({ icon: Icon, x, y = 13, color = 'currentColor' }) {
  return <Icon aria-hidden="true" focusable="false" x={x} y={y} width={42} height={42} stroke={color} strokeWidth={1.65} />;
}

const TYPE_ONE_CASES = {
  small: {
    title: 'Same charge, different answer', label: 'Worked Type I example',
    rows: [
      ['5 lb window unit · Type I', 'It arrived fully assembled, charged, and sealed at the factory. Exactly 5 lb is within the limit.'],
      ['5 lb mini-split · Not Type I', 'Its indoor and outdoor refrigerant lines were joined on site. The weight passes, but the factory-sealed requirement does not.'],
    ],
  },
  'small-disposal': {
    title: 'A freezer at the scrap yard', label: 'Worked disposal example',
    rows: [
      ['An “empty” sticker', 'A one-time supplier says the refrigerant was recovered. The sticker alone does not verify recovery.'],
      ['A signed statement', 'It gives the recoverer’s name and address and the date of recovery. The final processor keeps the signed record on site for three years, on paper or electronically.'],
    ],
    detail: 'A qualifying written contract is a separate option for regular commercial suppliers, not for this one-time drop-off.',
    source: 'https://www.ecfr.gov/current/title-40/section-82.155',
    sourceName: 'Federal rule · Disposal and records',
  },
  'small-access': {
    title: 'A door and a shutoff', label: 'Worked fitting example',
    rows: [
      ['Process stub', 'The small service tube gives access to the sealed refrigeration circuit. If an access fitting is installed, check that the connection is leak-tight before recovery.'],
      ['Low-loss fitting', 'When a service hose is disconnected, this fitting closes, either on its own or manually, to limit what escapes. It does not recover the charge.'],
    ],
    detail: 'A temporary solderless access fitting is not a permanent repair. Remove it at the end of service and leave the circuit sealed as specified for the appliance.',
  },
};

const labels = {
  small: { setup: 'A dorm refrigerator and a split air conditioner', before: ['Dorm fridge', 'Mini-split'], after: ['Sealed at factory', 'Lines joined on site'] },
  'small-disposal': { setup: 'Two ways a supplier might describe an appliance as empty', before: ['“Empty” sticker', 'Signed record'], after: ['Not verification', 'Who, address, and date'] },
};

function TypeOneDiagram({ id, active }) {
  const uid = useId();
  const access = id === 'small-access';
  const captions = access ? accessFittingCaptions[active ? 'closed' : 'open'] : labels[id][active ? 'after' : 'before'];
  const tone = active ? green : 'currentColor';
  return <figure className="kelvin-mission-preview kelvin-core-bench kelvin-core-scene kelvin-type-pair-art grid justify-items-center rounded-[23px] px-2 py-2">
    {access ? <AccessFittingArt closed={active} /> : <svg role="img" aria-labelledby={uid} viewBox="0 0 240 70" className="kelvin-study-vignette kelvin-study-vignette--compact"
      fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      <title id={uid}>{labels[id].setup}</title>
      {id === 'small' ? <>
        <Prop icon={Refrigerator} x={40} color={tone} />
        <rect x="149" y="17" width="63" height="31" rx="6" />
        <path d="M156 38h48m7-12h10v34h-32" stroke={active ? amber : 'currentColor'} />
        {active && <path d="M186 55v10m-5-5h10" stroke={amber} className="kelvin-mission-reveal" />}
      </> : <>
        <Prop icon={ClipboardList} x={40} />
        <Prop icon={active ? FileCheck2 : ClipboardCheck} x={159} color={tone} />
        {active && <path d="m47 60 8 8m0-8-8 8" stroke={amber} className="kelvin-mission-reveal" />}
      </>}
    </svg>}
    <figcaption className="kelvin-type-caption kelvin-core-bench-labels">
      {captions.map(label => <span key={label}>{label}</span>)}
    </figcaption>
  </figure>;
}

function TypeOneWorkedCase({ T, example }) {
  return <section aria-label={example.label} className="kelvin-study-flow">
    <h3 className="kelvin-type-reading-title">{example.title}</h3>
    <dl className="kelvin-study-flow">
      {example.rows.map(([label, note]) => <div key={label} className="kelvin-copy-group">
        <dt className="kelvin-type-label">{label}</dt>
        <dd className={`kelvin-type-body ${T.sub}`}>{note}</dd>
      </div>)}
    </dl>
    {example.readings && <dl aria-label="Stable cylinder readings"
      className={`kelvin-identity-group rounded-2xl p-1 ${T.well}`}>
      {example.readings.map(([label, value]) => <div key={label} className="kelvin-identity-fact">
        <dt className="kelvin-identity-row-label kelvin-type-label">{label}</dt>
        <dd className="kelvin-identity-value kelvin-type-label tabular-nums">{value}</dd>
      </div>)}
    </dl>}
    {example.detail && <p className={`kelvin-type-body ${T.sub}`}>{example.detail}</p>}
    {example.source && <a href={example.source} target="_blank" rel="noreferrer"
      className="inline-flex min-h-11 items-center underline underline-offset-4 kelvin-type-caption">{example.sourceName}</a>}
  </section>;
}

function RecoveryAccess({ T, headingRef }) {
  return <section aria-label="Compressor comparison" className="kelvin-study-flow gap-1">
    <div className="kelvin-copy-heading gap-1">
      <h3 ref={headingRef} tabIndex={-1} className="kelvin-type-row-title">Compare targets</h3>
      <p className={`kelvin-type-caption ${T.sub}`}>Certified · 2020</p>
    </div>
    <dl aria-label="Recovery targets by compressor condition" className="kelvin-identity-group kelvin-sheet-directory">
      {TYPE_ONE_RECOVERY_CASES.map(({ id, ports, target }) => (
        <div key={id} className="kelvin-identity-fact min-h-0 px-1.5 py-1">
          <dt className="flex flex-1 min-w-0 items-center gap-2 kelvin-type-caption kelvin-weight-medium">
            <svg aria-hidden="true" focusable="false" viewBox="0 0 42 42" width="28" height="28" className="shrink-0">
              <rect x="1" y="1" width="40" height="40" rx="20" fill="var(--kelvin-inset)" />
              <path d="M12 15h18M12 27h18" stroke="currentColor" strokeOpacity=".34" strokeWidth="2" strokeLinecap="round" />
              <circle cx="27" cy="15" r="4" fill={amber} />
              {ports.length === 2 && <circle cx="15" cy="27" r="4" fill={blue} className="kelvin-mission-reveal" />}
            </svg>
            <span className="min-w-0"><span className="sr-only">Compressor: </span>{id === 'working' ? 'Working' : 'Stopped'}</span>
          </dt>
          <dd className="kelvin-identity-value kelvin-type-label tabular-nums">{target}</dd>
        </div>
      ))}
    </dl>
    <div className="kelvin-copy-group">
      {TYPE_ONE_RECOVERY_CASES.map(({ id, why }) => <p key={id} className={`kelvin-type-body ${T.sub}`}>{why}</p>)}
      <p className={`kelvin-type-body ${T.sub}`}>With a recovery machine made before Nov 15, 1993, the percentage target is 80% either way. The 4 in Hg vacuum alternative is a separate target, not another percentage.</p>
    </div>
    <a href={TYPE_ONE_TECHNIQUE_SOURCE} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline kelvin-type-caption">EPA study outline ↗</a>
  </section>;
}

function RefrigerantNameplates({ T }) {
  return <section aria-label="Example refrigerant nameplates" className="min-w-0 space-y-2">
    <p className={`kelvin-type-caption ${T.sub}`}>Find the line marked <strong>Refrigerant</strong>. Here’s what three different labels mean.</p>
    <ul className="kelvin-identity-group kelvin-sheet-directory">
      {TYPE_ONE_NAMEPLATES.map(({ marking, family, tone, clue }) => {
        const Icon = tone === 'amber' ? Flame : Tag;
        return <li key={marking} className="flex min-w-0 items-start gap-2 px-2 py-2">
          <span className={`grid size-[34px] shrink-0 place-items-center rounded-full ${T.C[tone].soft}`} aria-hidden="true"><Icon size={16} /></span>
          <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <strong className="kelvin-type-row-title">{marking}</strong>
              <span className={`kelvin-type-caption ${T.sub}`}>{family}</span>
            </p>
            <p className={`kelvin-type-caption ${T.sub}`}>{clue}</p>
          </div>
        </li>;
      })}
    </ul>
    <figure aria-label="Example A3 warning label" className={`min-w-0 rounded-2xl p-3 kelvin-copy-group ${T.well}`}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Flame size={17} aria-hidden="true" />
        <strong className="kelvin-type-row-title">R-600a</strong>
        <span className={`kelvin-type-caption ${T.sub}`}>A3 · Highly flammable</span>
      </div>
      <figcaption className={`kelvin-type-caption ${T.sub}`}>The warning tells you about the fire risk. The R-number tells you which refrigerant the fridge was designed for.</figcaption>
    </figure>
    <p className="kelvin-type-callout">EPA lists R-600a, R-290, and R-441A for qualifying new household refrigerators and freezers designed for that refrigerant. That listing doesn’t allow a retrofit of a fridge made for a different refrigerant.</p>
    <StudyDisclosure T={T} fadeEdges label="150 grams or 150 GWP?">
      <p className={`kelvin-type-body ${T.sub}`}>{TYPE_ONE_CHARGE_CUE}</p>
      <p className={`kelvin-type-body ${T.sub}`}>Grams tell you how much refrigerant is in a circuit. GWP compares climate impact. Check the appliance nameplate for its intended charge, not either regulatory limit.</p>
      <a href="https://www.epa.gov/snap/rule-22-final-rule-notice" className="underline kelvin-type-caption">EPA SNAP Rule 22</a>
    </StudyDisclosure>
    <StudyDisclosure T={T} label="Find the flammability warnings">
      <p className="kelvin-type-body">On the household appliance example, look for permanent warnings near exposed tubing, the evaporator, the machine compartment and the exterior. Red warns of flammability; the nameplate identifies the refrigerant. A household allowance does not authorize the same refrigerant in a split system.</p>
      <p className="kelvin-type-body">Follow the appliance procedure and SDS for eye and hand protection. Use the specified regulator and relief protection with nitrogen. If a large release happens in an enclosed space, leave and follow the site emergency plan. Don't re-enter to investigate.</p>
    </StudyDisclosure>
    <StudyDisclosure T={T} label="Check a refrigerant swap">
      <LessonTransferCheck T={T}
        prompt="A household freezer’s label says R-134a. A coworker suggests switching it to R-600a because a new freezer nearby uses it. Is that allowed?"
        options={[[false,'Yes, because a similar new freezer uses it.'],[true,'No. The older freezer was designed for a different refrigerant.']]}
        explanation="R-600a may be used in qualifying new household equipment designed for it. A warning label on a different freezer doesn’t authorize an R-600a retrofit." />
    </StudyDisclosure>
    <p className="kelvin-type-callout">Missing or conflicting labels? Check the model’s service documentation and any documented retrofit. Don’t guess from the appliance’s age, oil, or a single pressure reading.</p>
    <StudyDisclosure T={T} label="Why the oil matters">
      <p className="kelvin-type-callout">Older R-12 systems often used mineral oil. Many household R-134a compressors use polyolester (POE). That difference matters for compatibility, but oil alone doesn’t tell you which refrigerant is inside.</p>
    </StudyDisclosure>
    <StudyDisclosure T={T} label="Try a nameplate">
      <section aria-label="Refrigerant label check" className="kelvin-study-flow">
        <LessonTransferCheck T={T}
          prompt="A faded label reads HFC-134a. Which refrigerant does that label identify?"
          options={[[false,'R-12'],[true,'R-134a']]}
          explanation="HFC-134a and R-134a name the same refrigerant. R-12 is CFC-12. A label identifies the specified refrigerant; it isn’t permission to swap one for another." />
      </section>
    </StudyDisclosure>
    <StudyDisclosure T={T} fadeEdges label="Why heat still matters" shortcut="safety">
      <TypeOneWorkedCase T={T} example={TYPE_ONE_HEAT_EXAMPLE} />
    </StudyDisclosure>
    <a href={TYPE_ONE_NAMEPLATE_GUIDE} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline kelvin-type-caption">See EPA label examples ↗</a>
  </section>;
}

function RecoveryTargets({ T }) {
  return <StudyDisclosure T={T} fadeEdges label="Recovery targets">
    <p className={`kelvin-type-body ${T.sub}`}>Use the manufacture date of the recovery machine, not the fridge.</p>
    <dl className="kelvin-identity-group">
      {TYPE_ONE_RECOVERY.map(([date, condition, value]) => <div key={date + condition} className="kelvin-identity-fact">
        <dt className="kelvin-identity-row-label">
          <span className="block kelvin-type-row-title">{date}</span>
          <span className={`block kelvin-type-caption ${T.sub}`}>{condition}</span>
        </dt>
        <dd className="kelvin-identity-value kelvin-type-label tabular-nums">{value}</dd>
      </div>)}
    </dl>
    <p className={`kelvin-type-body ${T.sub}`}>For the percentage method, use what the cylinder gained, not what the cylinder weighs in total. If it gains 9 oz from a full 10 oz charge, that’s 90% recovered.</p>
    <p className={`kelvin-type-body ${T.sub}`}>On the vacuum method, 0 psig is room pressure. Look for 4 inches Hg vacuum, below room pressure.</p>
  </StudyDisclosure>;
}

export default function TypeOneLesson({ item, cue, active, lens, T, onReveal }) {
  const feedback = useRef(null);
  const revealTrigger = useRef(null);
  const restore = useRef(false);
  const requested = useRef(false);
  const recovery = item.id === 'small-recover';
  useIso(() => {
    if (restore.current) (active ? feedback.current : revealTrigger.current)?.focus({ preventScroll: true });
    if (requested.current && recovery && active) {
      const heading = feedback.current;
      const pane = heading?.closest('[data-kelvin-sheet-scroll]');
      const pair = heading?.parentElement?.nextElementSibling;
      if (pane && pair) {
        const frame = pane.getBoundingClientRect();
        const title = heading.getBoundingClientRect();
        const bottom = pair.getBoundingClientRect().bottom;
        const gutter = 8;
        if (title.top < frame.top || bottom > frame.bottom - gutter) {
          const revealEnd = bottom - frame.bottom + gutter;
          const keepTitle = title.top - frame.top - gutter;
          pane.scrollTo({ top: pane.scrollTop + Math.min(revealEnd, keepTitle), behavior: 'instant' });
        }
      }
    }
    restore.current = false;
    requested.current = false;
  }, [active, recovery]);
  function toggle(event) {
    restore.current = event.detail === 0;
    requested.current = !active;
    onReveal();
  }
  const nameplate = item.id === 'small-safety';
  return <>
    {(recovery || nameplate) && active ? null : item.variant ? <TypeVisual domain="type1" variant={item.variant} active={active} /> : <TypeOneDiagram id={item.id} active={active} />}
    {!active ? <button type="button" ref={revealTrigger} onClick={toggle}
      className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-3 ${T.chip}`}>{cue.reveal}</button>
      : <>
        {!recovery && <p ref={feedback} tabIndex={-1} role="status" className={`kelvin-mission-reveal kelvin-type-callout rounded-2xl p-3 ${T.C.blue.soft}`}>{lens === 'exam' ? item.exam : item.learn}</p>}
        {TYPE_ONE_CASES[item.id] && <TypeOneWorkedCase T={T} example={TYPE_ONE_CASES[item.id]} />}
        {item.id === 'small' && <StudyDisclosure T={T} label="Which credential covers this job?">
          <p className="kelvin-type-body">For covered small-appliance service involving the refrigerant circuit, use Type I or Universal certification. A field-connected split system does not qualify just because its charge is small. Passenger-vehicle A/C follows Section 609; an MVAC-like system follows its separate route. Disposal and regulated refrigerant sales have their own rules.</p>
        </StudyDisclosure>}
        {item.id === 'small-access' && <StudyDisclosure T={T} label="What does zero gauge pressure prove?">
          <p className="kelvin-type-body">0 psig means pressure equals the surrounding air at the measurement point. It is not 4 inches Hg vacuum, and a blocked metering device can isolate a charge elsewhere. Verify access and the recovery requirement for this appliance; follow its service instructions instead of guessing from one gauge.</p>
        </StudyDisclosure>}
        {item.id === 'small' && <StudyDisclosure T={T} label="What about an off-road cab?">
          <section aria-label="Worked MVAC-like classification example" className="kelvin-study-flow">
            <p className="kelvin-type-body">An off-road excavator’s open-drive air conditioner has a 4 lb full charge of R-134a and cools the operator’s cab. A dorm fridge also holds 4 lb. Only the factory-sealed fridge is a small appliance here.</p>
            <p className={`kelvin-type-body ${T.sub}`}>{TYPE_ONE_MVAC_SCOPE}</p>
            <a href="https://www.ecfr.gov/current/title-40/section-82.161#p-82.161(a)(1)(v)" target="_blank" rel="noreferrer"
              className="inline-flex min-h-11 items-center underline kelvin-type-caption">Federal MVAC-like service rule ↗</a>
          </section>
        </StudyDisclosure>}
        {item.id === 'small-disposal' && <StudyDisclosure T={T} label="Do you need a Type I card?">
          <p className="kelvin-type-body">{TYPE_ONE_DISPOSAL_SCOPE}</p>
          <p className={`kelvin-type-caption ${T.sub}`}>If the recycler performs the recovery, the equipment still has to meet the applicable performance standards.</p>
          <a href="https://www.epa.gov/section608/stationary-refrigeration-safe-disposal-requirements" target="_blank" rel="noreferrer"
            className="inline-flex min-h-11 items-center underline kelvin-type-caption">EPA safe-disposal requirements ↗</a>
        </StudyDisclosure>}
        {nameplate && <RefrigerantNameplates T={T} />}
        {recovery && <>
          <RecoveryAccess T={T} headingRef={feedback} />
          <p className={`kelvin-type-body ${T.sub}`}>{lens === 'exam' ? item.exam : item.learn}</p>
          <TypeOneWorkedCase T={T} example={TYPE_ONE_TOOL_EXAMPLE} />
          <StudyDisclosure T={T} fadeEdges label="Does a small leak allow venting?">
            <p className={`kelvin-type-body ${T.sub}`}>{TYPE_ONE_VENT_CUE}</p>
            <p className={`kelvin-type-body ${T.sub}`}>The leak-repair rules have separate starting points: 50 lb for covered ozone-depleting refrigerants under § 82.157 and 15 lb for covered HFCs and substitutes under § 84.106. The venting rule is separate.</p>
            <a href="https://www.ecfr.gov/current/title-40/section-82.154" className="underline kelvin-type-caption">Federal venting rule</a>
          </StudyDisclosure>
          <StudyDisclosure T={T} label="Check which tool to use">
            <p className="kelvin-type-body">{TYPE_ONE_PASSIVE_SCOPE}</p>
            <p className={`kelvin-type-caption ${T.sub}`}>The 15 lb recovery-equipment boundary does not redefine a Type I appliance. Its factory-charge limit is still 5 lb.</p>
            <a href="https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(e)" target="_blank" rel="noreferrer"
              className="inline-flex min-h-11 items-center underline kelvin-type-caption">Federal recovery-equipment boundary ↗</a>
            <LessonTransferCheck T={T}
              prompt="A sealed dorm fridge still contains refrigerant. Your teammate brings a standard vacuum pump. What does the job need first?"
              options={[[false, 'The vacuum pump to collect the refrigerant'], [true, 'Certified refrigerant recovery equipment']]}
              explanation="A vacuum pump removes air and moisture after recovery. Certified equipment captures the refrigerant before you open the circuit." />
          </StudyDisclosure>
          <StudyDisclosure T={T} fadeEdges label="Recovery machine shuts off">
            <TypeOneWorkedCase T={T} example={TYPE_ONE_RECOVERY_OUTLET_EXAMPLE} />
          </StudyDisclosure>
          <RecoveryTargets T={T} />
          <StudyDisclosure T={T} fadeEdges label="When pressure doesn’t match" shortcut="ptTable">
            <TypeOneWorkedCase T={T} example={TYPE_ONE_STATIC_EXAMPLE} />
            <section aria-label="Try a different cylinder" className="kelvin-study-section kelvin-study-flow">
              <h3 className="kelvin-type-reading-title">Try a different cylinder</h3>
              <LessonTransferCheck T={T}
                prompt="A labeled recovery cylinder contains liquid and vapor. It just came out of cold storage, and the gauge is still climbing. Can you use the chart to decide whether the refrigerant is contaminated yet?"
                options={[[false, 'Yes. The pressure is already on the gauge.'], [true, 'No. Wait for temperature and pressure to stabilize.']]}
                explanation="The chart describes refrigerant at equilibrium. While the cylinder warms, the measured temperature can differ from the refrigerant temperature. Compare only once both readings are steady; a mismatch is a clue, not an identification." />
            </section>
          </StudyDisclosure>
        </>}
        {lens !== 'exam' && <StudyDisclosure T={T} label="Exam wording"><p className="kelvin-type-callout">{item.exam}</p></StudyDisclosure>}
        {item.detail && !recovery && <StudyDisclosure T={T} label="Good to know"><p className="kelvin-type-callout">{item.detail}</p></StudyDisclosure>}
        <button type="button" onClick={toggle} className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}>Reset diagram</button>
      </>}
  </>;
}
