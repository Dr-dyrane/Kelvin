# ESCO 608PM10, 10th edition: line and visual coverage

This audit extends [the page-level reinforcement map](./esco-reinforcement.md). It maps meaning, not copied prose. Source: the supplied 32-page PDF, 608PM10 (083126), SHA-256 `0201c0bf91911b417376639e162c8b2eca9154c03f8d0ac8045505c60de3e62b`. Do not publish manual text, figures, QR codes, or scans in this ledger.

Use physical PDF page, printed page, nonblank `pdftotext -layout` line numbers on that page, and visual anchors for figure labels. Overlapping line ranges are intentional when two concepts share a line. Each unit needs an exact lesson, figure, chart, glossary, or other destination; an explicit reference-only reason; or a gap. Coverage must show where the learner sees the conditions, exceptions, units, and tempting wrong interpretation, before the check that relies on them. Coverage mapping is not the same as verifying the learner's path through the app. Verify discovery separately through Ask, Search, and Path.

## First detailed pass: printed pages 3–4

| Physical page / locators | Meaning or visual feature | Kelvin destination or disposition |
| --- | --- | --- |
| 6 L1, L36 | Running furniture | Reference-only; no lesson needed. |
| 6 L2 / Fig. 1 | Loop, direction, pressure-side boundaries, heat in/out | Refrigeration Basics → Cycle and Sides; Lab → How cooling works (`CycleStage`). |
| 6 Fig. 1 accessory labels | Receiver, sight glass, accumulator | Core Chapter 5 and individual Type II explanations. **Discovery gap:** the simplified Basics loop does not point directly to all three optional follow-ons. |
| 6 L3–6 | Compression, inlet and outlet states | Cycle → Compressor. |
| 6 L6–9 | Desuperheat, condensation, subcooling, high-side liquid | Cycle → Condenser. |
| 6 L9–12 | Metering pressure drop, flash vapor, evaporator feed | Cycle → Metering device. |
| 6 L12–16 | Heat pickup, boiling, superheat, suction return | Cycle → Evaporator. |
| 6 L16–17 | Boundaries between high and low sides | Refrigeration Basics → Sides. |
| 6 L18–28 | Saturation and pressure–temperature relationship | Refrigeration Basics → Chart. |
| 6 L29–34 | Meaning of saturation and how to read the relationship | Core Chapter 6 and Basics → Chart. |
| 6 L35 / Fig. 2 | Temperature column and three refrigerant pressure columns | Basics → Chart (`LearningPtTable`, `studyPtRows.js`). All 16 temperature entries and 48 pressure cells checked against the supplied figure. |
| 7 L1, L37 | Running furniture | Reference-only; no lesson needed. |
| 7 L2–5 | Worked R-32 lookup and boiling interpretation | Basics → Chart. Rounded prose, Figure 2 (133.1 psig), and the separate official exam reference (133.0 psig) are distinct sources. |
| 7 L6–14, L15–19, L19–22 / Fig. 3 | Low/high pressure gauges, analog scales, manifold flow, center service connection, hose roles | Basics → Tools, `CycleStage` gauges, and Core Chapter 7. Scale endpoints are instrument examples, not safe limits. |
| 7 L23–26, L30 / Fig. 4 | Digital pressure/temperature probes and the relationship between readings | Basics → Gauges, Lab → P/T Math, and study figure. Reference-only: device branding, product photo, and incidental display readings. |
| 7 L27–31 | Low-loss fittings and the limited scope of incidental release | Basics → Tools, Type I → A tiny door into the system, Core Chapter 13. |
| 7 L32 | Hose pressure ratings | Basics → Tools and Core Chapter 7. |
| 7 L33–36 | Recovery units versus deep vacuum | Basics → Units, Core Chapter 8, and the later-day Basics Memory Check. |
| 7 unnumbered panel | Publisher QR/video | Reference-only; no in-app copy. |

The remainder is inventoried in the page-level map, not marked complete at line level. Next: carry these checks through the rest of Core, then Types I–III and the two chart sides; resolve the accessory discovery gap separately. A required concept must have an explanation before any assessment, and optional artwork should never be the only way to learn it.


## Wording traps checked in the pilot

| Manual anchor | Detail that changes the answer | Kelvin handoff |
| --- | --- | --- |
| Printed 3, Fig. 1 | Heat enters at the indoor evaporator and leaves at the outdoor condenser in the cooling example; the restrictions and compressor divide the pressure sides. | Cycle and Sides teach the arrows before practice. |
| Printed 3–4, Fig. 2 and example | One lookup can be rounded differently across the prose, the study figure, and the separate exam chart. Follow the source specified by the question. | Basics chart and Core 6; preserve source-specific values. |
| Printed 4, Fig. 3 | 800 psig on an example dial is a scale marking, not authorization to test or run equipment at that pressure. | Corrected legacy Core 7 study prompt and explanation; keyed number unchanged. |
| Printed 4, fitting/disconnection paragraph | Small is not enough: the incidental-release exception applies only to qualifying releases during good-faith recovery or recycling. | Corrected legacy Core 8 copy to match the qualified Core 13 explanation and [40 CFR § 82.154](https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F/section-82.154). |
| Printed 4, last body paragraph | The unit and the reference point matter; a recovery endpoint does not verify dehydration. | Basics → Units, Core 8, and later-day Memory Check. |

## Printed pages 5–8

| Physical page / locators | Meaning or visual feature | Kelvin destination or disposition |
| --- | --- | --- |
| 8 L1, L43; L2 | Running furniture; Core applies across certification tracks | Furniture reference-only. Core Chapters 1–3 and Path distinguish Core and Types. |
| 8 L3–18 | Ozone, UV-B, health and environmental effects; ODP reference | Core 9 lesson and Lab ozone. ODP and GWP are not the same measure. |
| 8 L4–16 | ODP comparison table | Chart → Impact. R-502 is an intra-manual discrepancy: printed p. 5 gives 0.02–0.03, while p. 16 gives 0.283, the figure shown in Kelvin. Preserve the table identity rather than reconciling silently. R-22 and R-123 examples use different precision. |
| 8 L19–26 / Fig. 5 | Breakdown, oxygen molecule, chlorine monoxide; repeated ozone loss | Core 9 and Lab ozone. The figure shows the first reaction only. The app’s worked sequence shows atomic oxygen reacting with chlorine monoxide to regenerate chlorine. The chlorine example is a possibility, not a fixed count or universal atmospheric lifetime. |
| 8 L27–42 | Persistence and family composition; GWP horizon, baseline, and comparison table | Core 9 and Chart Impact. Compare the same time horizon and assessment. R-448A is in the official P/T reference, but its Impact-directory entry is a gap. |
| 9 L1, L49; L2–9 | Running furniture; GWP comparisons across families | Furniture reference-only; Core 9 and Chart Impact. Lower ozone impact is not proof of lower warming impact. |
| 9 L10–37 | Toxicity/flammability axes and eight-cell grid; 2L rate | Core 10 and Lab safety. A1 describes lower toxicity and no flame propagation under the classification tests, not absence of risk. Manual writes a strict inequality for 2L; ASHRAE says no more than 100 mm/s under specified test conditions. Different example gases in the printed grid are reference-only pending designation verification. |
| 9 L38–48 | CFC identity; normal boiling-point and blend examples | Core 9–10 and Chart. R-113 and R-114 are in the normal-boiling-point reference, not individual directory cards. R-500 lacks a composition card; R-502 has one. Do not treat a blend column as pure-gas saturation data. |
| 10 L1, L43; L2–8 | Running furniture; HCFC composition and boiling-point examples | Furniture reference-only; Core 10, Chart and boiling reference. |
| 10 L9–17 | HFC examples, including retrofit blend | Core 10 and Chart. Directory now lists R-422B separately from R-422D; they are not aliases. |
| 10 L18–30 | Double bond, safety classes, use and oil; HFO/HCFO examples | Core 10, Chart and label checks. Chlorinated HCFO examples can have small nonzero ODP; use equipment-specific oil/compatibility guidance. The manual’s unsuffixed R-1234ze value is reference-only, not interchangeable with the specific E isomer. Chart’s R-1234yf use summary is narrower than the manual examples. |
| 10 L31–42 | Hydrocarbons; refrigerant grade vs fuel; example uses and values | Core 10, Type I nameplates, Chart. R-441A is a blend; use the P/T source for its stated phase, not the pure normal-boiling table. |
| 11 L1, L49; L2–11 | Running furniture; factory blends and 500-series near-single behavior | Furniture reference-only; Core 11. A series label is not permission to top up. |
| 11 L12–25 | 400-series glide, phase columns, and fractionation | Core 11 worked blend example and Lab P/T Math. Removing a blend from its cylinder as liquid is not the same as directing liquid into an appliance; use the manufacturer’s approved charging procedure. |
| 11 L26–36, L44 / Fig. 6 | Axes, units, phase columns, and R-454B worked chart | Core 11 / P/T Math / Reels. All 20 pressure readings verified against the supplied figure. Read bubble for liquid subcooling and dew for vapor superheat. |
| 11 L38–44 | Blend-ratio changes including R-407C | Core 11 worked example and Chart. |
| 11 L45–48 | Similar P/T does not make a replacement interchangeable | Type II → New unit or retrofit; Core 10 worked SNAP lookup. Match the end use, equipment and listing conditions. |

Primary references for discrepancies: [EPA ozone science](https://www.epa.gov/ozone-layer-protection/basic-ozone-layer-science), [NOAA/WMO Q8](https://csl.noaa.gov/assessments/ozone/2022/twentyquestions/), [ASHRAE Handbook, Refrigerants](https://handbook.ashrae.org/handbooks/F25/SI/f25_ch29/f25_ch29_si.aspx). Correct the exposed learning copy without changing scored item IDs, answer keys, or order. Legacy scored wording that still implies fixed ozone destruction, a strict 2L cutoff, or a universal charging method remains a separately tracked consistency issue. Next start printed p. 9 and continue in order; cross-check chart/reference gaps separately.

## Printed pages 9–12

| Physical page / locators | Meaning or visual feature | Kelvin destination or disposition |
| --- | --- | --- |
| 12 L1, L44; L2–15 | Furniture; pressure classes, rounded guide bands and examples | Core 12 → Safety & pressure and Chart pressure guide. The legal definition uses absolute pressure boundaries plus critical temperature where applicable. Printed p. 9 places R-32 in high pressure; the printed master table and Kelvin label it very high. Preserve the source distinction. |
| 12 L16–27 | Oil families, miscibility, moisture and acid risk | Core 12 → Thirsty POE Oil and Type II → Why warm the oil? Exact lubricant and retrofit compatibility follow equipment instructions, not an absolute family shortcut. |
| 12 L28–43 | Montreal Protocol versus Section 608, sales, phaseout, legacy service and replacement scope | Core 13 and certification orientation; Core 10/Type II SNAP worked listing. Production/import phaseout is not a blanket ban on service or permission to substitute. Check the sales category and rule separately. |
| 13 L1, L47; L2–14 / Fig. 7 | Furniture; credential scope, card and issuing body | Core 13 original credential illustration and Core 1–2. Sample ID, appearance, and issuer marks reference-only. Card possession wording is handbook guidance, not the complete federal documentation baseline. |
| 13 L15–28 | Legacy systems, refrigerant mixing, recovery before opening, final disposal | Core 13/16 and Type I → Empty isn’t proof. SNAP listing scope comes before replacement and a disposable cylinder is not a recovery container. |
| 13 L29–45 | Venting, limited trace release, final release, penalties and local rules | Core 13 scoped example. Not every natural refrigerant is exempt for every end use; a nitrogen mixture does not automatically qualify. Fixed dollar figures and unverified local requirements are reference-only; older shortcuts elsewhere in Kelvin need a consistency pass. |
| 13 L46; 14 L1, L44, L2–19 | AHRI purity, same-owner reuse, process access and records | Core 14, Type I process stub and disposal, and Type II repair records. The three-year disposal log band is strictly above 5 and below 50 lb. Don’t apply that log to every service or confuse it with signed supplier proof. |
| 14 L20–24 | AIM Act notice | Reference-only in a Section 608 lesson. Part 84 scope, exemptions, dates, and charge conditions are separate from Part 82. |
| 14 L25–43; 15 L1,L2,L37 / Fig. 8 | Recover/recycle/reclaim, certified recovery equipment, figure handoff | Core 14 and Lab cylinders; original training artwork shows what an equipment label is for, not an official mark. Model-specific parts, logos and controls reference-only. AHRI 740 is equipment-related; AHRI 700 concerns verified refrigerant purity. |
| 15 L3–16 | Recovery restrictions, ambient effects, trapped liquid, avoiding mixed refrigerants | Core 14/16 and Lab cylinder; preserve the separate trapped-liquid expansion scenario. Reused refrigerant does not become verified reclaim by being filtered. |
| 15 L17–33 | Approved detection versus finding the leak, gas selection and no odorants | Core 15 → Locate the leak and Type II → Before you recharge. Nitrogen/trace condition and maker-approved test procedure are not a universal permission or pressure setting. |
| 15 L34–36 | Deep evacuation and contamination removal | Basics → Units, Core 15 and Lab vacuum. Remove air and moisture only after properly recovering refrigerant; the discussion continues on printed p. 13. |
## Printed pages 13–16

| Physical page / locators | Meaning or visual feature | Kelvin destination or disposition |
| --- | --- | --- |
| 16 L1, L37; L2–7 / Fig. 9 | Furniture; moisture/acid, micron reading and recovering before evacuation | Core 8 and 15, Lab Moisture vs. Leak. The product photo and sample display are reference-only. The study target is not a substitute for the manufacturer's specified endpoint or proof that it holds. |
| 16 L8–22 / Figs. 10–11 | Size, temperature, moisture and restrictions on evacuation; pump and hose arrangement; far-side isolated reading | Core 15 → Find the micron gauge and Lab vacuum schematic. Manufacturer-dependent sizes, brand and heating instructions are reference-only. Recovery machine and dehydrating pump are separate tools. |
| 16 L23–26 | Standing-vacuum trends | Core 15 and Lab. A pause or a continuous rise is a clue, not independent proof of moisture or the exact leak. |
| 16 L27–36 | PPE, ground connection, nitrogen control and pressure relief | Core 15 safety. Equipment-specific settings and arrangements remain in the manufacturer’s procedure; do not teach a universal pressure. |
| 17 L1, L39; L2–13 | Furniture; prohibited test gases, limits, high temperature and ignition hazards | Core 15 → locate the leak and safety notes. Use the exact nameplate/manufacturer limit, not a chart or a gauge-scale maximum. Identify ignition risk, not a field demo. |
| 17 L14–29 | SDS and material compatibility; oxygen displacement; different A2L and A3 risks | Core 15 → chemical safety information, Core 10 and Type I → Read the label first. Exact elastomer claims are a wording audit gap: equipment compatibility depends on the actual material and maker's data; A1 is not “non-toxic” or safe in an enclosed leak. Product-specific emergency response is reference-only. |
| 17 L30–38 / Fig. 12 | Red marks on probable service connections; local sight-glass note | Core 15’s required marking example and independent question. One inch each way is the manual example, not a universal marking spec. The separate sight-glass technique is equipment-specific reference, not part of the marking rule. |
| 18 L1, L40; L2–18 / Fig. 13 | Furniture; recovery cylinder condition, identification, heating and fill safeguards | Core 16 and Lab cylinder section. A scale, float, or cutoff can track fill; angle cannot. Label and qualification matter, not color alone. Avoid applying the book’s weight/fill shorthand or requalification interval to every cylinder specification without checking. |
| 18 L19–24 / Fig. 14 | Disposable cylinder versus recovery cylinder; A2L/A1 closure examples; thread | Core 16 illustrated comparison. Disposable is not a recovery container. The pictured valve and thread are examples, not an identification rule for every cylinder. Manufacturer or disposal preparation instructions remain reference-only. |
| 18 L25–39 / Fig. 15 | Shipping contents label versus transport hazard and cylinder markings | Core 16 required worked contrast plus fresh check. DOT paperwork, exact packaging, and hazard class requirements are reference-only and depend on the shipment; the red stripe alone does not settle them. |
| 19 L1–61 | Master comparison table layout, 26 refrigerant rows and footnotes | Chart → gas lookup and compare. See the existing [row-level audit](./esco-reinforcement.md) for identity, composition, pressure groups and data basis. If a value conflicts, use the table identified in the question. Within this PDF the p. 16 row reads R-422B; it is not interchangeable with the R-422D entry in Kelvin. Rechecked the rotated image, corrected the coarse audit, and added a separate Chart entry for R-422B. The manual itself marks this a reference, not a full-table memorization task. |
| 19 L62–63 | Page number and running furniture | Reference-only. |

## Printed pages 17–19: Type I

| Physical page / locators | Meaning or visual feature | Kelvin destination or disposition |
| --- | --- | --- |
| 20 L1, L15, L35, L44 | Headings and running furniture | Reference-only. |
| 20 L2–14 | Certification; factory seal, 5 lb inclusive, split/MVAC-like exclusions, sales and retrofit | Type I → What counts as small? gives the exact-5-lb comparison; Core 13 covers credential and sales scope; Type II → Read the work order / New unit or retrofit. **Gap:** make the MVAC-like exclusion explicit in Type I even when the charge is small. Do not treat the manual sales shorthand as exhaustive or an end-use listing as a drop-in approval. |
| 20 L16–21 | Certified equipment versus job target; typical fill safeguards | Type I → Where does the gas go? → Recovery targets and Core 16 / Lab → Fill a tank. The 90/80 percentage branch depends on recovery equipment date and appliance compressor condition; the four-inch option is separate. |
| 20 L22–28 | Self-contained availability; small-appliance exception; dependent equipment and 15 lb | Type I → Where does the gas go? compares the two equipment types. Type II practice includes >15 lb full charge and the permanently attached pump-out exception under § 82.156(e). **Gap:** explain the availability exception in Type I; it does not waive certification or recovery. Setup and container configuration stay in equipment instructions. |
| 20 L29–34 | Connection controls and different jobs for recovery and evacuation | Type I → A tiny door into the system / Two pumps, two jobs. Using a vacuum pump to prepare an empty vessel is not using it to move refrigerant into a pressurized vessel. The manual’s equipment setup is reference-only; use a suitable certified recovery method. |
| 20 L36–43 | Leaking small appliance, segregating recovered refrigerant, R-744 | Core 13/16 and Type I → Read the label first. Section 608's leak-repair rules do not make every small-appliance leak a mandatory repair; that is not a waiver of applicable recovery and safety requirements. The CO₂ venting exemption is not a pressure-safety shortcut. **Gap:** link both distinctions from Type I. |
| 21 L1, L36 | Running furniture | Reference-only. |
| 21 L2–10, L24–30 | Known refrigerant, liquid present, steady cylinder readings, likely contamination, 80°F example | Type I → Where does the gas go? → When pressure doesn’t match. The exam reference shows 86.7 psig for R-134a at 80°F, approximately 87 psig as in the manual. Wrong condition or no remaining liquid invalidates a saturation comparison. A mismatch is not identification; a shutoff while recovering is not a settled cylinder measurement. |
| 21 L11–16 / Figs. 16–17 | Service stub, temporary piercing access, leak-tight joint, removal after service | Type I → A tiny door into the system / A door and a shutoff. Kelvin illustrates the tube, connection and separation; photographs, brand, packaging, fasteners, hex key and assembly positions are reference-only, not hookup guidance. |
| 21 L17–23 | Access choices, trapped refrigerant and contextual zero | Type I → Where does the gas go? compares working and stopped compressors and the vacuum endpoint. Heater use, completely blocked metering-device hookup and the initial piercing-valve observation are equipment/context reference, not universal steps. Do not turn 0 psig into proof of an empty system, or confuse it with the 4 in Hg vacuum target. |
| 21 L31–35 | Burnout contamination and nitrogen release scope | Core 12 → Lubricants & Retrofits and Core 13/15 venting/leak checks. Odor is a clue, not a detection method to perform; verify oil condition and use manufacturer cleanup guidance. Pure nitrogen is not the same as nitrogen with added or entrained refrigerant. |
| 22 L1–2, L15, L29 | Headings and running furniture | Reference-only. |
| 22 L3–14 and charge table | A3, qualifying new household units versus retrofit, Rule 22 examples | Type I → Read the label first (worked retrofit contrast), Core 10 → SNAP, Type II → New unit or retrofit. Treat 150 g (about 5.3 oz) as the cited listing/standard example, not an all-A3 or all-end-use ceiling. **Gap:** make that numerical trap discoverable without making it a universal rule. |
| 22 L16–19 / Fig. 18 | Warning, R-number, trained service, compatible parts and damage/disposal notices | Type I → Read the label first separates the standardized refrigerant identity from fire warning. Exact label design, manufacturer wording and equipment-specific mark placement remain reference-only; refer to the applicable listing and equipment documentation. |
| 22 L20–28 | PPE, nitrogen regulator, no mixing, oxygen displacement and decomposition | Core 15/16 and Type I → Why heat still matters. A nonflammability class is not a guarantee of breathing or heat safety. Use the exact refrigerant SDS and emergency procedures; do not assume all refrigerants behave identically or teach entry/ventilation from the manual’s classroom example. |

Primary sources for this batch: [EPA Test Topics](https://www.epa.gov/section608/test-topics), [§ 82.156](https://www.ecfr.gov/current/title-40/section-82.156), [§ 82.154](https://www.ecfr.gov/current/title-40/section-82.154), and [EPA SNAP Rule 22](https://www.epa.gov/snap/rule-22-final-rule-notice). Next open printed p. 20 / physical p. 23. Keep the noted Type I gaps open.
