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
| 10 L9–17 | HFC examples, including retrofit blend | Core 10 and Chart. Directory coverage gap for R-422B; R-422D is distinct and must not be an alias. |
| 10 L18–30 | Double bond, safety classes, use and oil; HFO/HCFO examples | Core 10, Chart and label checks. Chlorinated HCFO examples can have small nonzero ODP; use equipment-specific oil/compatibility guidance. The manual’s unsuffixed R-1234ze value is reference-only, not interchangeable with the specific E isomer. Chart’s R-1234yf use summary is narrower than the manual examples. |
| 10 L31–42 | Hydrocarbons; refrigerant grade vs fuel; example uses and values | Core 10, Type I nameplates, Chart. R-441A is a blend; use the P/T source for its stated phase, not the pure normal-boiling table. |
| 11 L1, L49; L2–11 | Running furniture; factory blends and 500-series near-single behavior | Furniture reference-only; Core 11. A series label is not permission to top up. |
| 11 L12–25 | 400-series glide, phase columns, and fractionation | Core 11 worked blend example and Lab P/T Math. Removing a blend from its cylinder as liquid is not the same as directing liquid into an appliance; use the manufacturer’s approved charging procedure. |
| 11 L26–36, L44 / Fig. 6 | Axes, units, phase columns, and R-454B worked chart | Core 11 / P/T Math / Reels. All 20 pressure readings verified against the supplied figure. Read bubble for liquid subcooling and dew for vapor superheat. |
| 11 L38–44 | Blend-ratio changes including R-407C | Core 11 worked example and Chart. |
| 11 L45–48 | Similar P/T does not make a replacement interchangeable | Type II → New unit or retrofit; Core 10 worked SNAP lookup. Match the end use, equipment and listing conditions. |

Primary references for discrepancies: [EPA ozone science](https://www.epa.gov/ozone-layer-protection/basic-ozone-layer-science), [NOAA/WMO Q8](https://csl.noaa.gov/assessments/ozone/2022/twentyquestions/), [ASHRAE Handbook, Refrigerants](https://handbook.ashrae.org/handbooks/F25/SI/f25_ch29/f25_ch29_si.aspx). Correct the exposed learning copy without changing scored item IDs, answer keys, or order. Legacy scored wording that still implies fixed ozone destruction, a strict 2L cutoff, or a universal charging method remains a separately tracked consistency issue. Next start printed p. 9 and continue in order; cross-check chart/reference gaps separately.
