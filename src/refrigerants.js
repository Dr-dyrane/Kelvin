function normalizeSearchText(value) {
  return value.normalize('NFKC').toLowerCase();
}

// Accept keyboard-friendly designations and formulas; keep the displayed labels.
export function normalizeRefrigerantQuery(value) {
  return normalizeSearchText(value).trim().replace(/^r\s*[-‐‑‒–—−]?\s*(?=\d+[a-z]*(?:\([a-z]+\)?)?$)/u, 'r-');
}

export function matchesRefrigerantQuery(query, ...fields) {
  return !query || normalizeSearchText(fields.join(' ')).includes(query);
}

export const REFRIGERANTS = [
  ['R-11','CFC','Trichlorofluoromethane','1 (Base)','4750',4750,'Low','A1','Centrifugal Chillers','Low-pressure CFC (≤30 psig @ 104°F); ODP baseline = 1.0.'],
  ['R-12','CFC','Dichlorodifluoromethane','1','10900',10900,'Medium','A1','Auto & Domestic/Comm. Refrig.','Phased-out CFC; service only with recovered/reclaimed supply.'],
  ['R-22','HCFC','Monochlorodifluoromethane','0.055','1810',1810,'High','A1','Comfort Cooling','Single-component HCFC; NEVER top off with R-410A or drop-ins.'],
  ['R-123','HCFC','Dichlorotrifluoroethane','0.012','77',77,'Low','B1','Commercial Chillers','Higher-toxicity (B1) low-pressure chiller refrigerant.'],
  ['R-502','CFC/HCFC','R-115 (51.2%) / R-22 (48.8%)','0.283','4657',4657,'High','A1','Low-Temp Commercial Refrig.','500-series azeotropic blend. ESCO 10th ed. lists ODP 0.283 in the page 16 master table; its page 5 summary disagrees. Use the source specified by the question.'],
  ['R-32','HFC','Difluoromethane','0','675',675,'Very High','A2L','Comfort Cooling','Single-component A2L; 2L velocity criterion at most 10 cm/s under test conditions; 133.1 psig = 45°F on Fig. 2.'],
  ['R-134a','HFC','Tetrafluoroethane','0','1430',1430,'Medium','A1','Auto, Domestic & Comm. Refrig.','Medium-pressure A1 HFC (30–155 psig @ 104°F) using POE/PAG oil.'],
  ['R-404A','HFC','R-143a (52%) / R-125 (44%) / R-134a (4%)','0','3920',3920,'High','A1','Med/Low-Temp Commercial','400-series blend with high GWP (3920). Withdraw as liquid and follow the equipment charging instructions.'],
  ['R-407C','HFC','R-32 (23%) / R-125 (25%) / R-134a (52%)','0','1770',1770,'High','A1','Comfort Cooling R-22 Retrofit','400-series zeotrope with glide; follow the equipment maker’s approved retrofit and lubricant guidance.'],
  ['R-410A','HFC','R-32 (50%) / R-125 (50%)','0','2088',2088,'High','A1','Comfort Cooling','Near-azeotropic 400-series A1 HFC; high pressure requiring rated gauges.'],
  ['R-422B','HFC','R-125 (55%) / R-134a (42%) / R-600a (3%)','0','2530',2530,'High','A1','Medium and low-temperature refrigeration','ESCO page 16 reference entry. R-422B and R-422D have different compositions; the table entry does not authorize a retrofit.'],
  ['R-422D','HFC','R-125 (65.1%) / R-134a (31.5%) / R-600a (3.4%)','0','2729',2729,'High','A1','Med/Low-Temp HCFC Retrofit','SNAP retrofit blend; EPA approves ZERO direct drop-in replacements.'],
  ['R-448A','HFC/HFO','R-32 (26%) / R-125 (26%) / R-1234yf (20%) / R-134a (21%) / R-1234ze(E) (7%)','0','1387',1387,'High','A1','Commercial and industrial refrigeration','Zeotropic blend. GWP 1,387 uses IPCC AR4; the supplier also lists 1,273 under AR5. Compare values on the same basis.'],
  ['R-454A','HFC/HFO','R-32 (35%) / R-1234yf (65%)','0','238',238,'High','A2L','Med-Temp Comm./Ind. Refrig.','A2L zeotropic blend. Follow the supplier’s cylinder markings and approved charging method.'],
  ['R-454B','HFC/HFO','R-32 (68.9%) / R-1234yf (31.1%)','0','466',466,'High','A2L','Comfort Cooling','A2L blend. Bubble for liquid subcooling; dew for vapor superheat. Verify equipment and fitting compatibility.'],
  ['R-454C','HFC/HFO','R-32 (21.5%) / R-1234yf (78.5%)','0','146',146,'High','A2L','Med-Temp & Comfort Cooling','Lower-GWP A2L blend. Verify equipment markings and use conditions for the application.'],
  ['R-441A','HC','R-290 propane (54.8%) / R-600 butane (36.1%) / R-600a isobutane (6.0%) / R-170 ethane (3.1%)','0','<5',4,'High','A3','Home fridges and freezers, vending machines, and self-contained commercial refrigeration','Higher-flammability A3 hydrocarbon blend; use approved leak-test and evacuation procedures.'],
  ['R-170','HC','Ethane','0','3',3,'Very High','A3','Ultra-Low Temp Refrigeration','Natural A3 hydrocarbon (GWP 3); ground recovery gear & zero odorants.'],
  ['R-290','HC','Propane','0','3',3,'High','A3','Commercial & Process Refrig.','A3 refrigerant-grade propane. Venting exemptions depend on the application; fuel-grade propane is not a substitute.'],
  ['R-600','HC','Butane','0','3',3,'Medium','A3','Blended with HC Refrigerants','Medium-pressure A3 hydrocarbon component (GWP 3, ODP 0).'],
  ['R-600a','HC','Isobutane','0','3',3,'Medium','A3','Household small appliances and commercial or industrial process refrigeration','A3 refrigerant. Some specified end uses have venting exemptions; read equipment markings and the applicable rule.'],
  ['R-744','Inorganic','Carbon Dioxide (CO₂)','0','1 (Base)',1,'Very High','A1','Comm. & Ind. Process Refrig.','GWP baseline = 1. Very high by critical temperature, which is below 104°F. No liquid saturation reading at 104°F.'],
  ['R-717','Inorganic','Ammonia (NH₃)','0','0',0,'High','B2L','Comfort cooling and commercial or industrial process refrigeration','Higher toxicity and lower burning velocity (B2L). Section 608 venting exemptions depend on the application.'],
  ['R-1234yf','HFO','2,3,3,3-tetrafluoropropene','0','<1',1,'Medium','A2L','Automotive','A2L HFO with a carbon–carbon double bond. Check lubricant and seal compatibility for the equipment.'],
  ['R-1234ze(E)','HFO','trans-1,3,3,3-tetrafluoro-1-propene','0','6',6,'Medium','A2L','Chillers, Heat Pumps & Vending','Medium-pressure A2L HFO; verify seal compatibility with the equipment or component maker.'],
  ['R-1233zd(E)','HFO (HCFO)','trans-1-chloro-3,3,3-trifluoropropene','0.00034','1-4.5',3,'Low','A1','Chillers and Foam Blowing','Non-flammable (A1) low-pressure chiller HFO/HCFO.'],
  ['R-1336mzz(Z)','HFO','1,1,1,4,4,4-hexafluoro-2-butene','0','2',2,'Low','A1','Industrial heat pumps and direct-to-chip data center cooling','Non-flammable (A1) low-pressure HFO (≤30 psig @ 104°F).'],
  ['R-1224yd(Z)','HFO (HCFO)','1-chloro-2,3,3,3-tetrafluoropropene','0.00023','<1',1,'Low','A1','Industrial Chillers & Heat Pumps','Non-flammable (A1) low-pressure HCFO for centrifugal chillers.']
].map(([ref, family, name, odp, gwp, gwpNum, pressure, ashrae, use, rule]) => ({ ref, family, name, odp, gwp, gwpNum, pressure, ashrae, use, rule }));

export const COMPARE_PRESETS = [['R-410A','R-454B'],['R-22','R-407C'],['R-134a','R-1234yf'],['R-502','R-404A']];

export const REFRIGERANT_COMPOSITION_NOTES = {
  'R-448A': {
    text: 'ASHRAE identifies the five components by mass. The supplier lists 100-year GWP of 1,387 on IPCC AR4 and 1,273 on AR5; neither number is a pressure reading.',
    url: 'https://advancedmaterials.honeywell.com/content/dam/sustainability/en/documents/document-lists/technical/SolsticeN40-Refrigerant-DataSheet.pdf#page=1',
  },
  'R-422B': {
    text: 'ESCO 10th edition page 16 names R-422B. ASHRAE lists 55% R-125, 42% R-134a, and 3% R-600a. This is not R-422D.',
    url: 'https://www.ashrae.org/technical-resources/standards-and-guidelines/ashrae-refrigerant-designations',
  },
  'R-422D': {
    text: 'This is R-422D, a distinct blend. The supplied ESCO 10th edition page 16 lists R-422B instead.',
    url: 'https://www.ashrae.org/technical-resources/standards-and-guidelines/ashrae-refrigerant-designations',
  },
};
