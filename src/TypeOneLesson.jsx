import { useId, useRef } from 'react';
import { ClipboardCheck, ClipboardList, FileCheck2, Refrigerator, Unplug } from 'lucide-react';
import { useIso } from './appHooks.js';
import TypeVisual from './TypeVisual.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { TYPE_ONE_RECOVERY } from './typeOnePath.js';

const blue = 'var(--kelvin-blue-data)';
const green = 'var(--kelvin-emerald-data)';
const amber = 'var(--kelvin-amber-soft-ink)';

function Prop({ icon: Icon, x, y = 13, color = 'currentColor' }) {
  return <Icon x={x} y={y} width={42} height={42} stroke={color} strokeWidth={1.65} />;
}

const labels = {
  small: { setup: 'A dorm refrigerator and a split air conditioner', before: ['Dorm fridge', 'Mini-split'], after: ['Sealed at factory', 'Lines joined on site'] },
  'small-disposal': { setup: 'Two ways a supplier might describe an appliance as empty', before: ['“Empty” sticker', 'Signed record'], after: ['Not verification', 'Who, address, and date'] },
  'small-access': { setup: 'Two parts of a disconnected hose fitting', before: ['Service hose', 'Appliance connection'], after: ['Fitting closes', 'Less refrigerant escapes'] },
};

function TypeOneDiagram({ id, active }) {
  const uid = useId();
  const copy = labels[id];
  const tone = active ? green : 'currentColor';
  return <figure className="kelvin-mission-preview kelvin-core-bench kelvin-core-scene grid justify-items-center rounded-[23px] px-2 py-2">
    <svg role="img" aria-labelledby={uid} viewBox="0 0 240 70" className="kelvin-study-vignette kelvin-study-vignette--compact"
      fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      <title id={uid}>{copy.setup}</title>
      {id === 'small' ? <>
        <Prop icon={Refrigerator} x={40} color={tone} />
        <rect x="149" y="17" width="63" height="31" rx="6" />
        <path d="M156 38h48m7-12h10v34h-32" stroke={active ? amber : 'currentColor'} />
        {active && <path d="M186 55v10m-5-5h10" stroke={amber} className="kelvin-mission-reveal" />}
      </> : id === 'small-disposal' ? <>
        <Prop icon={ClipboardList} x={40} />
        <Prop icon={active ? FileCheck2 : ClipboardCheck} x={159} color={tone} />
        {active && <path d="m47 60 8 8m0-8-8 8" stroke={amber} className="kelvin-mission-reveal" />}
      </> : <>
        <path d="M22 31h51v-9h27v24H73v-9H22" stroke={blue} />
        <Prop icon={Unplug} x={155} />
        {active && <path d="M94 24v20m-8 0 8-10 6 10" stroke={green} className="kelvin-mission-reveal" />}
      </>}
    </svg>
    <figcaption className="kelvin-type-caption kelvin-core-bench-labels">
      {(active ? copy.after : copy.before).map(label => <span key={label}>{label}</span>)}
    </figcaption>
  </figure>;
}

function RecoveryTargets({ T }) {
  return <StudyDisclosure T={T} label="Recovery targets">
    <p className={`kelvin-type-callout ${T.sub}`}>Use the manufacture date of the recovery machine, not the fridge.</p>
    <dl className="kelvin-identity-group kelvin-sheet-directory">
      {TYPE_ONE_RECOVERY.map(([date, condition, value]) => <div key={date + condition} className="kelvin-identity-fact">
        <dt className="kelvin-identity-row-label">
          <span className="block kelvin-type-row-title">{date}</span>
          <span className={`block kelvin-type-caption ${T.sub}`}>{condition}</span>
        </dt>
        <dd className="kelvin-identity-value kelvin-type-label tabular-nums">{value}</dd>
      </div>)}
    </dl>
  </StudyDisclosure>;
}

export default function TypeOneLesson({ item, cue, active, lens, T, onReveal }) {
  const feedback = useRef(null);
  const revealTrigger = useRef(null);
  const restore = useRef(false);
  useIso(() => {
    if (restore.current) (active ? feedback.current : revealTrigger.current)?.focus({ preventScroll: true });
    restore.current = false;
  }, [active]);
  function toggle(event) {
    restore.current = event.detail === 0;
    onReveal();
  }
  return <>
    {item.variant ? <TypeVisual domain="type1" variant={item.variant} active={active} /> : <TypeOneDiagram id={item.id} active={active} />}
    {!active ? <button type="button" ref={revealTrigger} onClick={toggle}
      className={`kelvin-choice-press kelvin-type-label min-h-11 w-full rounded-full px-3 ${T.chip}`}>{cue.reveal}</button>
      : <>
        <p ref={feedback} tabIndex={-1} role="status" className={`kelvin-mission-reveal kelvin-type-callout rounded-2xl p-3 ${T.C.blue.soft}`}>{lens === 'exam' ? item.exam : item.learn}</p>
        {item.id === 'small-recover' && <>
          <RecoveryTargets T={T} />
          <StudyDisclosure T={T} label="When pressure doesn’t match" shortcut="ptTable">
            <p className={`kelvin-type-callout ${T.sub}`}>Start with the nameplate. If the known refrigerant has liquid and vapor together at a stable temperature, compare the gauge reading with its P/T chart. Higher pressure can point to air or other gases that don’t condense. It does not prove which refrigerant is inside.</p>
          </StudyDisclosure>
        </>}
        {lens !== 'exam' && <StudyDisclosure T={T} label="Exam wording"><p className="kelvin-type-callout">{item.exam}</p></StudyDisclosure>}
        {item.detail && item.id !== 'small-recover' && <StudyDisclosure T={T} label="Good to know"><p className="kelvin-type-callout">{item.detail}</p></StudyDisclosure>}
        <button type="button" onClick={toggle} className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}>Reset diagram</button>
      </>}
  </>;
}
