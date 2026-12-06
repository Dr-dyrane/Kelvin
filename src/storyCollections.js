// The new short decks have their own Learn and Exam copy. Their questions
// continue to come from the referenced Core chapter, not the proctor bank.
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
];

export function getStoryCollections(human) {
  return COLLECTIONS.map(({ cards, ...deck }) => ({
    ...deck,
    items: cards.map(([chapter, art, learn, exam]) => [...(human ? learn : exam), chapter, art]),
  }));
}
