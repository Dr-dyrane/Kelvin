import { learningRecallTopics } from './learningRecall.js';
import { quickReviewFor } from './quickReview.js';

// Unseen transfer questions. Nothing here is drawn into ordinary rounds or an
// assessment. Each number refers to the same concept in quickReview.js.
const caseOf = (prompt, right, wrong, why) => ({ prompt, right, wrong, why });
export const RECALL_CASES = {
  1: [caseOf('An uncertified apprentice asks a certified technician to check the work at the end of the shift. Is that enough supervision?', 'No, supervision must be close and continual.', 'Yes, an end-of-shift check is enough.', 'The apprentice exemption requires close, continual supervision.')],
  2: [caseOf('A factory-sealed unit holds exactly 5 lb. Does its charge exceed the small-appliance limit?', 'No, exactly 5 lb is within the limit.', 'Yes, the limit is strictly below 5 lb.', 'The definition includes a charge of five pounds or less.')],
  3: [caseOf('A learner passes Type II but falls one answer short on Core. Which result still needs a passing score?', 'Core', 'Neither; Type II makes up for it.', 'Each required section must be passed on its own.')],
  4: [caseOf('At exam check-in, one document has the appointment time and another is an accepted photo ID. Which identifies the person taking the test?', 'The photo ID', 'The appointment confirmation', 'A confirmation shows the booking, not who is standing there.')],
  5: [caseOf('In cooling mode, room air leaves the indoor coil cooler than it entered. Where did the heat go?', 'Into the refrigerant in the indoor coil', 'Into the room from the indoor coil', 'The evaporator takes heat from the room air into the refrigerant.'),
      caseOf('The air blowing off a home AC’s outdoor coil is warmer than the air going in. What explains that?', 'The refrigerant is giving heat to the outdoor air.', 'The refrigerant is pulling heat from the outdoor air.', 'In cooling mode, the outdoor condenser rejects heat.')],
  6: [caseOf('A vapor pipe measures 58°F. The saturation temperature is 43°F. What is the superheat?', '15°F', '−15°F', 'Subtract saturation from actual vapor temperature: 58 − 43 = 15°F.'),
      caseOf('The chart gives 44°F, and the vapor-line clamp reads 53°F. How far above saturation is the vapor?', '9°F', '−9°F', 'Actual vapor temperature minus chart saturation temperature gives superheat.')],
  7: [caseOf('An open service gauge reads zero at a mountain shop. Which pressure is that zero relative to?', 'The local air pressure', 'A perfect vacuum', 'Gauge zero is relative to local atmospheric pressure.'),
      caseOf('A vented gauge reads 0 psig. Would an absolute sensor at the same spot also read zero?', 'No, it reads the surrounding air pressure.', 'Yes, both kinds of sensor must read zero.', 'Absolute pressure is measured from vacuum, not from the surrounding air.')],
  8: [caseOf('A manifold needle barely moves late in evacuation. Which tool can resolve the deep-vacuum reading?', 'A micron gauge', 'A standard manifold pressure gauge', 'A micron gauge measures on a much finer vacuum scale.')],
  9: [caseOf('Two refrigerants both have zero ODP, but their GWPs differ. Can both ratings be right?', 'Yes, ozone depletion and warming are separate measures.', 'No, equal ODP forces equal GWP.', 'A refrigerant’s ODP doesn’t determine its GWP.')],
  10: [caseOf('A stable CFC reaches the stratosphere. What supplies the energy that can release chlorine from it?', 'Ultraviolet radiation', 'Ordinary oxygen at room temperature', 'UV can break the CFC apart, releasing chlorine.')],
  11: [caseOf('You compare the labels A1 and A3. Which part tells you that their flammability classes differ?', 'The number', 'The letter A', 'The letter describes toxicity; the number and suffix describe flammability.')],
  12: [caseOf('A lower-GWP product is advertised as an alternative. What should you check before deciding it belongs in a particular unit?', 'Whether the equipment is approved for it', 'Only whether its GWP is lower', 'A climate rating doesn’t establish equipment compatibility.')],
  13: [caseOf('For a blend, bubble is 98°F, dew is 103°F, and the liquid line is 90°F. What is the subcooling?', '8°F', '13°F', 'Use bubble minus liquid-line temperature: 98 − 90 = 8°F.')],
  14: [caseOf('For a blend, bubble is 35°F, dew is 41°F, and the vapor line is 52°F. What is the superheat?', '11°F', '17°F', 'Use vapor-line temperature minus dew: 52 − 41 = 11°F.')],
  15: [caseOf('One component escapes faster than another from a leaking blend. What happens to the mix left behind?', 'Its proportions can shift.', 'Its proportions are guaranteed to stay fixed.', 'Unequal loss can change the remaining blend’s composition.')],
  16: [caseOf('Two seals are the same size but made from different materials. What tells you which works with the oil and refrigerant?', 'The equipment maker’s compatibility guidance', 'Their shared dimensions', 'Fit alone doesn’t tell you whether a material is chemically compatible.')],
  17: [caseOf('A bottle of moisture-absorbing oil sits open while the shop is humid. What can the oil pick up?', 'Moisture from the air', 'Nothing; it only absorbs liquid water.', 'Hygroscopic oil can absorb moisture from air.')],
  19: [caseOf('Someone says refrigerant mixed with nitrogen can be released just because it contains nitrogen. Is that a valid reason?', 'No, adding nitrogen doesn’t exempt the regulated refrigerant.', 'Yes, nitrogen overrides the rule.', 'The refrigerant is still present in the mixture.')],
  20: [caseOf('A cylinder of used refrigerant has been processed. What verifies that it’s reclaimed?', 'Confirmation it meets the applicable purity standard', 'A clean-looking filter', 'Reclamation requires meeting and verifying the applicable purity standard.')],
  21: [caseOf('Used refrigerant was cleaned for the original owner. Can a shop treat that cleaning alone as proof it can resell the refrigerant?', 'No, cleaning isn’t proof of reclamation.', 'Yes, any cleaning is enough.', 'Recycling for reuse and reclaiming for resale are different.')],
  22: [caseOf('Two systems reach the same low vacuum reading. After isolation, one holds and the other rises. Which observation helps distinguish them?', 'How each reading changes after isolation', 'The single matching reading before isolation', 'The standing trend gives information the initial reading can’t.')],
  23: [caseOf('A large refrigerant leak occurs in a poorly ventilated area, but the air still looks clear. What risk can be hidden?', 'The refrigerant may have displaced oxygen.', 'No risk if the air looks clear.', 'Oxygen displacement isn’t visible.')],
  24: [caseOf('A recovery cylinder doesn’t sound full. What should you use to check its fill?', 'Weight compared with the cylinder’s allowed fill', 'The sound as the cylinder moves', 'Use measured weight and the cylinder limit, not sound.')],
  25: [caseOf('A shop has an empty disposable cylinder and an approved reusable recovery cylinder. Which can receive recovered refrigerant?', 'The approved reusable recovery cylinder', 'The disposable cylinder if it is clean', 'An empty disposable cylinder isn’t approved for recovery.')],
};
export const recallCasesFor = id => Object.hasOwn(learningRecallTopics, id) ? [learningRecallTopics[id].item, ...(learningRecallTopics[id].followUps ?? [])]
  : /^core-case-\d+$/.test(id) ? RECALL_CASES[Number(id.slice(10))] : undefined;
export const recallTitle = id => typeof id === 'string' ? learningRecallTopics[id]?.title ?? quickReviewFor(id)?.title : undefined;
export const recallSection = id => learningRecallTopics[id]?.section ?? 'Core';
