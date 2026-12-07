import { CHAPTERS } from './syllabus.js';
import { SUPPLEMENT_QUESTIONS } from './studySupplements.js';

const EXTRA_QS = [
  ['Rules & Certs',1,'Paper Scantron Section 608 exams require how long for grading center processing?',['7–10 business days','24 hours','30 calendar days','3 years'],'Allow 7–10 business days for paper Scantron sheets.'],
  ['Rules & Certs',2,'Which equipment is NOT covered under Type II certification?',['Small appliances and motor vehicle air-conditioning (MVAC) systems','Field-charged split-systems over 5 lbs.','Commercial rooftops holding 15 lbs.','Walk-in coolers holding 12 lbs.'],'Type II excludes small appliances and MVAC systems.'],
  ['Rules & Certs',4,'All of the following are kept out of the public 608 lookup registry EXCEPT:',['Technician name, city, state, and certification achieved','Social Security Number','Home mailing address and phone','Date of birth and email'],'Name, city, state & cert are public unless you opt out.'],
  ['Cycle & Gauges',5,'Refrigerant leaves the condenser and enters the metering device as a:',['High-pressure, subcooled liquid','Low-pressure, superheated vapor','High-pressure, superheated vapor','Low-temperature flash-gas'],'Condenser removes heat and subcools liquid before the metering device.'],
  ['PT & Math',6,'An R-32 condenser operates at 205.8 psig with a liquid line temperature of 58°F. What is condenser subcooling?',['12°F (70°F saturation minus 58°F liquid line)','22°F','70°F','4°F'],'205.8 psig in R-32 = 70°F condensing temp; 70 − 58 = 12°F subcooling.'],
  ['PT & Math',6,'An R-410A evaporator runs at 118 psig with a suction line temperature of 51°F. What is evaporator superheat?',['11°F (51°F suction minus 40°F saturation)','40°F','67°F','5°F'],'118 psig in R-410A = 40°F boiling temp; 51 − 40 = 11°F superheat.'],
  ['PT & Math',11,'An R-454B condenser runs at 161.1 psig with a liquid line temperature of 49°F. Using Bubble point, what is subcooling?',['11°F (60°F Bubble temp minus 49°F liquid line)','15°F (using Dew by mistake)','60°F','6.7°F'],'Subcooling ALWAYS uses Bubble: 161.1 psig Bubble = 60°F; 60 − 49 = 11°F.'],
  ['PT & Math',11,'An R-454B suction line is at 107.0 psig and 52°F. Using Dew point, what is suction superheat?',['12°F (52°F suction minus 40°F Dew temp)','17°F (using Bubble by mistake)','40°F','8°F'],'Superheat ALWAYS uses Dew: 107.0 psig Dew = 40°F; 52 − 40 = 12°F.'],
  ['PT & Math',11,'Using Figure 6 for R-454B at 6°F, what are the Bubble and Dew pressures?',['Bubble = 53.0 psig (subcooling) and Dew = 50.1 psig (superheat)','Bubble = 50.1 psig and Dew = 53.0 psig','Both equal 54.9 psig','Bubble = 47.8 psig and Dew = 45.1 psig'],'On Figure 6 at 6°F, R-454B Bubble = 53.0 psig and Dew = 50.1 psig.'],
  ['Cycle & Gauges',7,'Which statement is NOT true regarding gauge manifold sets?',['A standard compound gauge measures deep dehydration in microns','The blue compound gauge reads psig and inches of mercury (Hg)','Most red high-pressure gauges read 0 to 800 psig','Digital manifolds use line probes for superheat and subcooling'],'Only a dedicated micron gauge reads deep vacuum in microns.'],
  ['Ozone & ASHRAE',9,'Which gas is the baseline for Global Warming Potential (GWP = 1)?',['Carbon Dioxide (CO₂ / R-744)','CFC-11','HFC-134a','Propane (R-290)'],'R-744 (CO₂) is the GWP = 1 baseline; R-11 is the ODP = 1 baseline.'],
  ['Ozone & ASHRAE',10,'All of the following HFO refrigerants are classified as non-flammable (A1) EXCEPT:',['R-1234yf (classified as A2L mildly flammable)','R-1224yd(Z)','R-1233zd(E)','R-1336mzz(Z)'],'R-1234yf is A2L; 1224yd(Z), 1233zd(E) & 1336mzz(Z) are A1.'],
  ['Blends & Oils',12,'At 104°F liquid-phase temperature, high-pressure refrigerants (R-22, R-410A, R-454B) sit:',['Between 155 psig and 340 psig (Very High >340 psig is R-744)','30 psig or lower','Between 30 psig and 155 psig','Under 15 psig'],'104°F bands: Low ≤30, Med 30–155, High 155–340, Very High >340 (R-744).'],
  ['Law & 3 R’s',13,'If your Section 608 certification card is lost, where must you request a replacement?',['From your certifying organization (NOT the U.S. EPA)','Directly from the U.S. EPA','From your distributor','By retaking Core'],'Replacement cards are issued by your certifying organization, not the EPA.'],
  ['Law & 3 R’s',13,'Under Section 608 Safe Disposal Requirements, who ensures refrigerant was removed?',['The final person in the disposal chain','The original equipment manufacturer','The electric utility','Only MVAC shops'],'The final person in the disposal chain bears Safe Disposal responsibility.'],
  ['Law & 3 R’s',14,'When disposing of 5–50 lb appliances, which item is NOT required in 3-year records?',['Model and serial number of the appliance','Type of refrigerant recovered','Monthly quantity recovered from disposed appliances','Quantity sent for reclamation or destruction'],'EPA does NOT require model/serial numbers on 5–50 lb disposal logs.'],
  ['Vacuum & Safety',15,'Where should a micron gauge be connected, and how is final vacuum verified?',['As far from the vacuum pump as possible; read with system isolated and pump OFF','Directly on the pump intake while running','Through a long 1/4-inch hose while running','On a compound gauge in inches of Hg'],'Place micron gauge far from pump; isolate system and turn pump OFF.'],
  ['Vacuum & Safety',15,'Which practice is NEVER permitted when leak-testing or servicing refrigeration circuits?',['Pressurizing with oxygen or compressed air, or adding odorants to flammable refrigerants','Pressurizing with regulated dry nitrogen plus a trace gas','Using alcohol spray to remove ice from sight glasses','Installing relief valves in parallel rather than series'],'Oxygen/compressed air explodes with oil; odorants are banned.'],
  ['Vacuum & Safety',15,'Which elastomer is NOT compatible with HFOs, and what is the major cause of fatal refrigerant accidents?',['Silicone elastomers are incompatible; oxygen deprivation (asphyxia) is #1','Neoprene is incompatible; frostbite is #1','Silicone is preferred; phosgene is #1 in A1 leaks','Butyl is banned; UV exposure is #1'],'Silicone fails with HFOs (check SDS); asphyxia requires SCBA or evacuation.'],
  ['Tanks & DOT',16,'Which method does NOT control the 80% maximum fill level of a recovery cylinder?',['The pitch of the recovery device','An internal mechanical float device','An electronic shut-off device','Measuring gross weight on an accurate scale'],'Recovery pitch NEVER controls cylinder fill; hydro-test >15 psig every 5 yrs.']
];

export const EXAM_BANK = [
  ...CHAPTERS.map((c, i) => ({
    id: `q_ch${c.num}`, dom: i < 4 ? 'Rules & Certs' : i < 8 ? 'Cycle & Gauges' : i < 10 ? 'Ozone & ASHRAE' : i < 12 ? 'Blends & Oils' : i < 14 ? 'Law & 3 R’s' : i < 15 ? 'Vacuum & Safety' : 'Tanks & DOT',
    chNum: c.num, stem: c.num === 6 ? c.qStem.replace("Using Figure 2", "Using the P/T chart") : c.qStem, opts: c.qOpts,
    trap: c.num === 6
      ? 'On the ESCO 2026 P/T chart, 133.0 psig in the R-32 column lines up with 45°F. This is the saturation temperature, not the measured pipe temperature.'
      : c.trap
  })),
  ...EXTRA_QS.map(([dom, chNum, stem, opts, trap], i) => ({ id: `q_ex${i}`, dom, chNum, stem, opts, trap })),
  ...SUPPLEMENT_QUESTIONS.map(([dom, chNum, stem, opts, trap], i) => ({
    id: 'q_sup' + i, dom, chNum, stem, opts, trap
  }))
];

export function shuffleDet(arr, seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619);
  const out = arr.map((item, idx) => ({ item, ok: idx === 0 }));
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    const j = Math.abs(h) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
