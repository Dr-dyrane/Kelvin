import { useId } from 'react';
import { ArrowRight, Check, CircleHelp } from 'lucide-react';

// Keep observations distinct from the formal exam language.  These are original
// scenarios, not items copied from the exam or from its closed-book simulator.
const cases = {
  '3:0': ['Two scorecards', 'The two scores are 17/25 on the basics and 24/25 on the equipment section. Did both pass?', 'Core is 17/25 and Type II is 24/25. Did both sections meet the cutoff?', 'No. One falls short.', 'Yes. The average is high enough.', 'Each section needs its own passing score. A higher score elsewhere won’t make up for 17.', 'The minimum is 70% per section, so the first passing whole-number score is 18/25.'],
  '3:1': ['The last section', 'You passed an equipment section but missed the basics. What do you need to pass now?', 'You passed Type II but failed Core. Which section is still required for Type II certification?', 'The basics', 'The same equipment section again', 'Keep the score you earned. Pass the basics next.', 'You must pass Core and at least one Type section. Retake the section you failed.'],
  '4:0': ['Clear the desk', 'Your phone has a calculator. Can it stay on the desk for the test?', 'Does a phone in calculator mode qualify as a four-function calculator in a closed-book exam?', 'No. Turn it off and put it away.', 'Yes, if it’s in airplane mode.', 'Use a basic calculator, not the calculator on your phone.', 'A basic four-function calculator and the P/T chart are the permitted study aids in this format.'],
  '4:1': ['Check in', 'You can pull up the name on your registration. What proves it’s really you?', 'What identification should you bring to verify your identity with the proctor?', 'Government-issued photo ID', 'A screenshot of my registration', 'The photo ID connects your name to the person at the desk.', 'Bring government-issued photo identification and follow your test provider’s check-in instructions.'],
  '5:1': ['Where the heat goes', 'A room cooler is moving heat. Which coil gives the heat back to the outdoors?', 'Which component rejects heat as high-pressure refrigerant vapor condenses?', 'The outdoor coil', 'The indoor cooling coil', 'Heat picked up indoors has to leave somewhere. The outside coil gives it to the outdoor air.', 'In cooling mode, the condenser rejects heat and condenses refrigerant. The evaporator absorbs heat indoors.'],
  '6:1': ['Follow the right row', 'For the same cooling fluid, the gauge reading goes up. Does the chart’s boiling temperature go up or down?', 'For a given refrigerant at saturation, what happens to saturation temperature as pressure increases?', 'It goes up.', 'It goes down.', 'It works like a pressure cooker. The liquid boils at a higher temperature when it’s under more pressure.', 'Read the saturation curve for the same refrigerant; use a separate pipe thermometer for actual line temperature.'],
  '7:1': ['Use both tools', 'The pressure tells you where boiling starts. What tells you how warm the pipe actually is?', 'Which tool supplies actual line temperature for calculating superheat or subcooling?', 'A thermometer clipped to the pipe', 'The pressure dial by itself', 'The chart gives a reference point. The clip tells you what’s happening on the pipe.', 'Measure line temperature with a clamp probe and compare it to saturation temperature from the gauge pressure.'],
  '8:1': ['Read the tiny changes', 'The old gas is already collected. Which gauge shows the tiny pressure left as you dry the pipes?', 'Which instrument is used to measure a deep dehydration vacuum?', 'The small digital vacuum gauge', 'The ordinary blue dial', 'The blue dial is fine for bigger changes. The little digital gauge can distinguish much smaller ones.', 'Use a micron gauge for dehydration. Recovery evacuation requirements use different units.'],
  '9:1': ['Sunscreen or blanket?', 'A gas doesn’t damage Earth’s sunscreen. Does that automatically mean it can’t trap heat?', 'Does zero ozone depletion potential guarantee zero global warming potential?', 'No. Those are different effects.', 'Yes. The two ratings always match.', 'A gas can leave the ozone layer alone and still act like a blanket.', 'ODP describes ozone depletion. GWP describes warming relative to carbon dioxide.'],
  '10:1': ['Read both parts', 'Two gases share the letter A, but one has a 1 and the other a 3. Which warning changed?', 'What changes between an ASHRAE safety designation of A1 and A3?', 'How readily flame spreads', 'The letter’s breathing-risk category', 'The letter stayed the same. The number tells you about fire behavior.', 'A indicates the lower toxicity class; the numeral indicates the flammability class under the standard test.'],
  '11:1': ['Which end of boiling?', 'You’re checking the liquid line. Do you look up where the first bubble appears or where the last liquid is gone?', 'For subcooling on a zeotropic blend, which saturation reference is used?', 'Where the first bubble appears', 'Where the last liquid disappears', 'Start with the liquid side of the change. For the gas side, use the other end.', 'Use bubble point for liquid subcooling and dew point for vapor superheat.'],
  '12:1': ['Cap the bottle', 'An oil acts like a dry sponge. Why is leaving its cap off in a humid room a bad idea?', 'Why minimize exposure of hygroscopic POE oil to ambient air?', 'It takes up water from the air.', 'It can’t take up water until it touches liquid.', 'Water doesn’t have to be dripping to get in. Damp air has water in it too.', 'Hygroscopic oil absorbs moisture from ambient air. Follow the equipment manufacturer’s lubricant guidance.'],
  '13:0': ['Lost your card?', 'You lost the card you earned. Who can help replace it?', 'Who should a Section 608 technician contact for a replacement certification card?', 'The organization that issued it', 'The EPA office that writes the rules', 'Go back to the group that tested and certified you.', 'Request a replacement from your certifying organization.'],
  '13:1': ['What’s still inside?', 'Someone adds another gas to a unit that’s still full, then says it’s fine to release. Did adding gas change the rule?', 'Does adding nitrogen to a charged system permit intentional release of the regulated refrigerant?', 'No. The original gas is still there.', 'Yes. Mixing it makes release okay.', 'Adding something doesn’t remove what was already in the unit.', 'Adding nitrogen does not exempt intentional venting of regulated refrigerant from the applicable prohibition.'],
  '14:1': ['Same owner or resale?', 'A shop cleaned used gas for the original owner. Is that the same as having it tested for resale to someone new?', 'Is recycled refrigerant automatically reclaimed to AHRI Standard 700 for resale to a new owner?', 'No. Resale needs verified purity.', 'Yes. Cleaning once is enough.', 'Cleaning and testing for new-gas purity are different jobs.', 'Reclamation for resale to a new owner requires processing and verification to the applicable AHRI 700 purity standard.'],
  '15:1': ['Read the shape', 'For a moment, the line climbs. Then it levels off. Is that more like trapped water or air steadily flowing in?', 'What does an isolated vacuum rise that levels off suggest, compared with a steady rise?', 'Trapped water may still be inside.', 'A continuing leak is the only explanation.', 'The shape matters. A line that keeps climbing behaves differently from one that settles.', 'A plateau can indicate retained moisture; a sustained rise can indicate a system leak. Use appropriate diagnostics to confirm.'],
  '16:1': ['Trust the scale', 'The tank is filling. The machine starts sounding different. Does that tell you the tank is safely full?', 'Can recovery-machine pitch be used to determine the recovery cylinder fill limit?', 'No. Check the weight.', 'Yes. Stop when the sound changes.', 'The sound isn’t a measurement. Use a scale and the approved limit for that tank.', 'Verify the recovery-cylinder fill by weight against its applicable limit; do not rely on machine pitch.'],
};

export function hasCoreTransfer(chapter, step) {
  return Boolean(cases[`${chapter}:${step}`]);
}

export default function CoreTransfer({ chapter, step, lens, T, selected, onSelect, sfx }) {
  const id = useId();
  const [title, learn, exam, answer, distractor, why, examWhy] = cases[`${chapter}:${step}`];
  const order = (chapter + step) % 2 === 0 ? [answer, distractor] : [distractor, answer];
  const ok = selected !== null && order[selected] === answer;
  const isExam = lens === 'exam';
  return <section aria-labelledby={id} className={`min-w-0 rounded-[26px] p-4 space-y-3 ${T.card}`}>
    <div className="flex min-w-0 items-start gap-3">
      <div className={`grid size-10 shrink-0 place-items-center rounded-full ${T.C.blue.soft}`}><CircleHelp aria-hidden="true" className="size-5"/></div>
      <div className="min-w-0"><h3 id={id} className="kelvin-type-headline ">{title}</h3><p className={`kelvin-type-callout mt-0.5 ${T.sub}`}>{isExam ? exam : learn}</p></div>
    </div>
    <div role="group" aria-labelledby={id} className="space-y-2">
      {order.map((label, index) => <button key={label} type="button" aria-pressed={selected === index}
        disabled={ok} onClick={() => { label === answer ? sfx.ok() : sfx.tap(); onSelect(index); }}
        className={`kelvin-weight-semibold flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left text-sm ${selected === index ? ok ? T.C.emerald.solid : T.C.amber.solid : T.well}`}>
        <span>{label}</span>{ok && selected === index ? <Check aria-hidden="true" className="size-4 shrink-0"/> : <ArrowRight aria-hidden="true" className="size-4 shrink-0"/>}
      </button>)}
    </div>
    {selected !== null && <p role="status" className={`kelvin-type-callout rounded-2xl p-3 ${ok ? T.C.emerald.soft : T.C.amber.soft}`}>{ok ? 'That’s it. ' : 'Take another look. '}{isExam ? examWhy : why}</p>}
  </section>;
}

// A mission prediction is a choice before the explanation, not a scored quiz.
export function CoreMissionScenario({ chapter, title, hook, lens, T, selected, onSelect, visual }) {
  const id = useId();
  const row = cases[`${chapter}:1`] ?? cases[`${chapter}:0`];
  const [, learn, exam, answer, distractor] = row;
  const choices = chapter % 2 ? [distractor, answer] : [answer, distractor];
  return <section aria-labelledby={id} className={`kelvin-course-card rounded-[28px] space-y-3 ${T.card}`}>
    <h2 id={id} className="kelvin-type-title">{title}</h2>
    {visual}
    {hook && <p className={`kelvin-type-caption ${T.sub}`}>{hook}</p>}
    <p className="kelvin-type-body">{lens === 'exam' ? exam : learn}</p>
    <div className="grid gap-2" role="group" aria-labelledby={id}>
      {choices.map((label, i) => <button type="button" key={label}
        aria-pressed={selected === i} aria-disabled={selected !== null} onClick={() => { if (selected === null) onSelect(i); }}
        className={`kelvin-type-callout min-h-11 rounded-2xl p-3 text-left ${selected === i ? T.C.violet.soft : T.well}`}>{label}</button>)}
    </div>
  </section>;
}
