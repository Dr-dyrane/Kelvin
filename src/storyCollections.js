// Core stories have their own Learn and Exam copy. Optional recall prompts
// belong to the story, never the Proctor bank.
const COLLECTIONS = [
  {
    id: 'heat',
    label: 'Follow the heat',
    ring: 'from-[#F59E0B] via-[#DC2626] to-[#6D28D9]',
    cards: [
      [5, 'c5_1', ['Where does the heat go?', 'The indoor coil picks up heat. The outdoor coil lets it go.'],
        ['Evaporator → condenser', 'The evaporator absorbs heat indoors; the condenser rejects it outdoors.']],
      [5, 'c5_2', ['A little liquid boils', 'After the narrow opening, the pressure drops and some liquid turns to vapor.'],
        ['Flash gas', 'The metering device lowers pressure. Part of the liquid flashes to vapor.']],
      [6, 'c6_1', ['Think pressure cooker', 'Push the pressure up and the liquid has to get hotter before it boils.'],
        ['Saturation follows pressure', 'For the same refrigerant, a higher saturation pressure corresponds to a higher saturation temperature.']],
      [7, 'c7_2', ['Two tools, two readings', 'The gauge tells you pressure. The clamp tells you how warm the pipe is.'],
        ['Manifold vs. line clamp', 'Read pressure at the manifold and actual line temperature with the clamp.']],
    ],
  },
  {
    id: 'tools',
    label: 'Read the tools',
    ring: 'from-[#0066CC] via-[#6D28D9] to-[#0A84FF]',
    cards: [
      [7, 'c7_1', ['Blue low, red high', 'The blue gauge reads the low side. The red gauge reads the high side.'],
        ['Low and high sides', 'On the manifold, the blue compound gauge is the low side; the red gauge is the high side.']],
      [8, 'c8_2', ['A closer look at dry', 'A micron gauge can show tiny pressure changes a service gauge won’t show clearly.'],
        ['Microns for dehydration', 'Use a micron gauge for deep vacuum; recovery readings use psig or inches of mercury.']],
      [15, 'c15_1', ['Level or still climbing?', 'After the pump is isolated, a rise that levels off can point to moisture. A steady climb can point to a leak.'],
        ['Standing vacuum test', 'A pressure rise that levels off suggests moisture; a continued rise suggests leakage.']],
      [16, 'c16_1', ['Leave room in the tank', 'The liquid needs room to expand. Check the amount with a scale, not by listening to the pump.'],
        ['Recovery cylinder fill', 'Do not exceed 80% by volume. Use a scale to monitor fill, not a change in machine pitch.']],
    ],
  },
  {
    id: 'recovery',
    label: 'The Three R’s',
    ring: 'from-[#15803D] via-[#0F766E] to-[#0A84FF]',
    cards: [
      [14, 'c14_recover', ['Get it into a tank', 'You moved the refrigerant out of the system. You haven’t cleaned it yet.'],
        ['Recover: collect', 'Recovery removes refrigerant and stores it in an external container without necessarily testing or processing it.'],
        { prompt: 'You moved the refrigerant into a recovery cylinder without cleaning it. Which R is that?', answer: 'Recover.' }],
      [14, 'c14_recycle', ['Clean it for the same owner', 'The gas gets cleaned so the same owner can use it again.'],
        ['Recycle: same owner', 'Recycling cleans refrigerant for reuse in equipment of the same owner, without meeting all reclamation requirements.'],
        { prompt: 'You clean refrigerant for another unit owned by the same customer. Which R is that?', answer: 'Recycle. The owner is the same.' }],
      [14, 'c14_reclaim', ['Purity has to be proven', 'Looking clean isn’t enough. The refrigerant has to pass a purity test.'],
        ['Reclaim: verify purity', 'Reclamation reprocesses refrigerant to applicable AHRI 700-based specifications and verifies it by analysis.'],
        { prompt: 'Which R requires checking that the refrigerant meets the purity specifications?', answer: 'Reclaim. Purity has to be verified.' }],
      [14, 'c14_2', ['The buyer is someone new', 'Same owner is one thing. Selling used refrigerant to a new owner is different.'],
        ['Resale to a new owner', 'Before used refrigerant is resold to a new owner, it must be reclaimed by an EPA-certified reclaimer.'],
        { prompt: 'You want to resell recovered refrigerant to a new owner. Is just cleaning it enough?', answer: 'No. It must be reclaimed by an EPA-certified reclaimer.' }],
    ],
  },
  {
    id: 'climate',
    label: 'Ozone & warming',
    ring: 'from-[#0066CC] via-[#15803D] to-[#7C3AED]',
    cards: [
      [9, 'c9_uv', ['Earth’s sunscreen', 'High above Earth, ozone absorbs much of the Sun’s harmful UV.'],
        ['Stratospheric ozone', 'The stratospheric ozone layer absorbs harmful ultraviolet radiation.'],
        { prompt: 'Which layer helps shield the surface from harmful UV?', answer: 'The stratospheric ozone layer.' }],
      [9, 'c9_odp', ['Compare damage to ozone', 'Use R-11 as the reference. Its ozone-damage score is 1.'],
        ['ODP: R-11 is the baseline', 'Ozone depletion potential compares equal masses against CFC-11 (R-11), which has an ODP of 1.'],
        { prompt: 'Which refrigerant is the ODP reference at 1?', answer: 'CFC-11, also called R-11.' }],
      [9, 'c9_gwp', ['Compare heat trapped', 'For warming, the reference changes to carbon dioxide. Its score is 1.'],
        ['GWP: CO₂ is the baseline', 'Global warming potential compares warming from equal masses over a specified period. CO₂ has a GWP of 1.'],
        { prompt: 'Which gas has a GWP of 1 by definition?', answer: 'Carbon dioxide (CO₂).' }],
      [9, 'c9_2', ['Two scores, two jobs', 'A gas can leave the ozone layer alone and still trap heat.'],
        ['Zero ODP ≠ zero GWP', 'A refrigerant with no ozone depletion potential can still have a significant global warming potential.'],
        { prompt: 'A refrigerant has zero ODP. Does that tell you it has zero GWP?', answer: 'No. ODP measures ozone damage; GWP measures warming.' }],
    ],
  },
];

export function getStoryCollections(human) {
  return COLLECTIONS.map(({ cards, ...deck }) => ({
    ...deck,
    items: cards.map(([chapter, art, learn, exam, retrieval]) => [...(human ? learn : exam), chapter, art, retrieval]),
  }));
}
