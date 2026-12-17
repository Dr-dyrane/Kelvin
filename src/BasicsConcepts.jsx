import { IdentityNote } from './StudyIdentity.jsx';
import { BASICS_CASE } from './refrigerationBasics.js';

function Cue({ T, identity, title, children }) {
  return <IdentityNote T={T} identity={identity}>
    <span className="kelvin-type-label block">{title}</span>
    <span className="block">{children}</span>
  </IdentityNote>;
}

const inset = 'rounded-[22px] px-3 py-3 space-y-2';

export function PressureBoundaries({ T, lens }) {
  const exam = lens === 'exam';
  return <div className={`${inset} ${T.well}`} role="group" aria-label="Where the pressure changes">
    <Cue T={T} identity="pressure" title="Compressor">
      {exam ? 'Vapor pump: raises the pressure of refrigerant vapor.' : 'Think vapor pump. It takes in vapor and raises its pressure.'}
    </Cue>
    <Cue T={T} identity="pt" title="Metering device">
      The pressure drops here. A fixed orifice has a bore (opening) that stays the same size. It is one kind of metering device; an expansion valve can vary its opening.
    </Cue>
  </div>;
}

export function GaugeOrClamp({ T, lens }) {
  return <div className={`${inset} ${T.well}`} role="group" aria-label="Pressure and pipe temperature">
    <Cue T={T} identity="pressure" title={lens === 'exam' ? 'Pressure gauge' : 'Gauge'}>
      Reads pressure. Use that reading with the right chart to look up the saturation temperature.
    </Cue>
    <Cue T={T} identity="storyHeat" title="Pipe clamp thermometer">
      Reads the actual temperature of the pipe directly.
    </Cue>
  </div>;
}

export function WorkedSuperheat({ T }) {
  const { pressure, saturation, pipe } = BASICS_CASE;
  return <figure className={`${inset} ${T.well}`}>
    <figcaption className="kelvin-type-label">Same R‑32 example, one more reading</figcaption>
    <ol className={`space-y-1 list-decimal ps-5 kelvin-type-caption tabular-nums ${T.sub}`}>
      <li><strong>Gauge:</strong> {pressure} psig.</li>
      <li><strong>P/T chart:</strong> {saturation}°F saturation temperature.</li>
      <li><strong>Pipe clamp:</strong> {pipe}°F actual pipe temperature.</li>
    </ol>
    <p className="kelvin-type-headline tabular-nums">{pipe}°F − {saturation}°F = {pipe - saturation}°F superheat</p>
  </figure>;
}

export function WorkedSubcooling({ T }) {
  // These are illustrative temperatures from a separate high-side example.
  const saturation = 100;
  const pipe = 92;
  return <figure className="kelvin-copy-group px-1">
    <figcaption className="kelvin-type-label">On the liquid line: subcooling</figcaption>
    <p className={`kelvin-type-caption ${T.sub}`}>Outside, the condenser cools the liquid below its chart temperature. This time the pipe is cooler, so subtract the clamp reading from the chart reading.</p>
    <p className="kelvin-type-label tabular-nums">{saturation}°F (chart) − {pipe}°F (clamp) = {saturation - pipe}°F subcooling</p>
  </figure>;
}

export function RecoveryOrDrying({ T }) {
  return <div className={`${inset} ${T.well}`} role="group" aria-label="Recovery versus deep vacuum">
    <Cue T={T} identity="storyRecovery" title="Recover the refrigerant">
      A recovery machine moves refrigerant out of the system into a cylinder. Targets can be in psig, in. Hg, or mm Hg.
    </Cue>
    <Cue T={T} identity="vacuum" title="Dry the system">
      After recovery, a vacuum pump removes air and moisture. Read deep vacuum in microns on a micron gauge.
    </Cue>
  </div>;
}

export function ChartSourceCue({ T }) {
  return <p className={`kelvin-type-caption ${T.sub}`}>The manual’s study table and the exam chart can differ slightly. Use the chart supplied with the question.</p>;
}

export function ManifoldSafetyNote({ T }) {
  return <p className={`kelvin-type-caption px-1 ${T.sub}`}>
    Use a manifold and hoses pressure-rated for the refrigerant and low-loss fittings on service and recovery hoses.
    A trace release can qualify as de minimis only when it occurs during good-faith recovery or recycling and the applicable rules are followed.
  </p>;
}
