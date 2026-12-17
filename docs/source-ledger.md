# Kelvin source and rights ledger

Scope: independent Section 608 study. This is a record of what Kelvin uses,
not confirmation of redistribution rights or equivalence to a live exam.

| Item | Source and use | Release decision |
| --- | --- | --- |
| Core topics | [EPA test topics](https://www.epa.gov/section608/test-topics) and the ESCO 10th Edition manual, printed pp. 1–16. Kelvin teaches with original scenarios and redraws. | Do not bundle the manual or claim it supplies an official question bank. Check individual figures and excerpts before native release. |
| Short study tables | Manual Figure 2 (printed p. 3) and Figure 6 for R‑454B, represented as interactive tables in `LearningVisual.jsx` and `LearningPtTable.jsx`. Figure 2 was checked visually: R‑32 is 133.1 psig at 45°F and 145.9 at 50°F. The lesson, walkthrough and Lab single-gas example use Figure 2. | Name the source separately from the exam chart. Publication permission for any replicated table layout or excerpt not established here. |
| Separate 2026 P/T reference | [ESCO practice landing page](https://www.escogroup.org/Practice/Default.aspx) lists the 2026 P/T chart. Kelvin’s `escoPt2026.js` identifies that chart as its source; both R‑32 values were spot-checked against the linked PDF, p. 2: 133.0 and 145.8 psig at those temperatures. Drills, Proctor and Universal use the reference; Lab’s wider R‑454B range also uses its data. | Both PDF sides were verified cell by cell (see audit below). Redistribution permission is still unverified. Do not merge tables or change numbers or answer keys to hide the discrepancy. |
| Practice sources | ESCO hosts its own practice tests; independent Core practice and a third-party mock PDF are separate external links. EPA/eCFR citations are supplied with individual cases where applicable. | Link out; do not mirror external questions or present them as certification exam questions. |
| Earlier study guide PDF | The [COAD-hosted older guide](https://coadinc.org/wp-content/uploads/2023/02/EPA-608-Test-Study-Guide.pdf) is a comparison reference, not a substitute for the 10th Edition or current federal source. | Verify edition-sensitive numbers and instructions independently. Public availability does not establish permission to republish. |
| Type I–III | Supplemental study and practice. [EPA test topics](https://www.epa.gov/section608/test-topics) lists the separate exams. | Map each Type objective and its primary citation before describing the course as complete. |

When a source differs, use the table accompanying that question. Keep question
wording, scoring and closed-book tools stable during presentation passes.

## Two-sided P/T data audit · December 13, 2026

Compared the existing Kelvin data, not a new copy, to the [exact two-page ESCO PDF](https://escostrapifiles.blob.core.windows.net/uploads/TP_Chart_091026_ce050d44c5.pdf) linked by ESCO for 10th Edition practice. PDF SHA-256: `439f76b3d6673dc063f3a0539fd8fc8cc68c8cda097a1e1359d2f33e480e5664`.

| PDF side | Kelvin destination | Checked values |
| --- | --- | --- |
| 1: Low and medium pressure | Chart → P/T reference → listed refrigerants; shared assessment reference, unchanged | 40 temperature rows × 10 pressure columns, including 94 blue vacuum readings and 4 unavailable cells. |
| 2: High and very high pressure | Same reference, with the relevant single, bubble and dew columns for each listed refrigerant | 40 × 14, including 11 blue vacuum readings and 14 unavailable cells. |

All **960 pressure cells** matched. The audit matched rows by temperature (including 104°F), ordered columns by their PDF text positions, and used the blue numbers to distinguish in. Hg from psig, not the sign or magnitude. Asterisks remained unavailable and were not treated as zero. Seven printed/text-extraction spacing and decimal artifacts were normalized without changing values (e.g. `26..7` → `26.7`). Example on side 2: the R-32 reading at 45°F is 133.0 psig, distinct from 133.1 in manual Figure 2.

This audit verifies transcription only, not live-exam equivalence, service suitability, or permission to redistribute. No source PDF was added to the app. No chart values, questions, scoring, exam tools, or app assets were changed by this audit.

## Type coverage triage

Compare the current dedicated lessons in `universalLessons.js` with the
[EPA topic outline](https://www.epa.gov/section608/test-topics). The table
is a prioritization, not proof that every supported objective has been
independently reviewed or that a topic never appears in a drill.

| Section | Dedicated lesson coverage now | Check next before claiming full coverage |
| --- | --- | --- |
| I | Appliance identification, recovery, disposal records, access fittings, flammability | Separate older and newer recovery equipment cases; verify pressure/temperature diagnosis and decomposition hazards. |
| II | Classification, evacuation lookup, leak scope, full charge, verification, components, exceptions | Verify leak detection and recovery procedure cases; explicitly map equipment-room safety, compressor precautions, and pressure units. |
| III | Inward leaks, purge units, recovery target, freeze prevention, leak test and oil service | Verify the full recovery exceptions matrix, charging sequence, and equipment-room safety. |

The presence of a four-section simulator does not close these gaps. Use
the latest primary rules, rather than the topic outline alone, when writing
or correcting a number, procedure or safety rule.

The Chapter 9 introductory vignette depicts the standard chlorine/atomic-oxygen cycle, not every ozone-loss pathway. For its two reactions and regenerated chlorine, see [NOAA/WMO, Twenty Questions About the Ozone Layer, Q8](https://csl.noaa.gov/assessments/ozone/2022/twentyquestions/). For the UV-B consequence at Earth's surface, see [EPA, Basic Ozone Layer Science](https://www.epa.gov/ozone-layer-protection/basic-ozone-layer-science). These references inform the lesson illustration and explanation, not the assessment bank.

## Printed high-pressure chart vs. online reference

ESCO 608PM10 (083126), printed page 28 / PDF page 31, has the same 40 temperatures and 14 pressure columns as side 2 of ESCO's separately linked online reference (TP Chart 091026). They are **not interchangeable**: all 80 R-441A bubble/dew cells differ (including some unit and availability differences); the other 480 pressure cells match Kelvin’s transcription of the online chart. At 104°F, for example, the bound R-441A pair is 203/192 psig versus 151.2/97.2 psig online. The comparison used column coordinates, the actual blue numeral color for in. Hg, and the bold 104°F row as a separate check. The app’s study view labels the source; closed-book behavior and data remain unchanged.

## Printed low- and medium-pressure reverse vs. online reference

The unnumbered reverse is PDF page 32, the final physical page of the supplied ESCO 608PM10 (083126) file. Across 40 temperatures and 10 pressure columns, 399 pressure cells matched the online reference transcription in Kelvin, including availability markers. The bound R-124 cell at −25°F is 11.8 in. Hg vacuum; ESCO's online TP Chart 091026 displays 17.8 in. Hg vacuum. The check used cell positions, both printed temperature columns, and the actual blue numeral color for inches of mercury. Values are kept source-specific. The Kelvin note is study-only and appears for R-124.

## Dec. 16 class terminology and compressor recognition

Student notes supplied the five clues; the Kelvin explanations and the scroll-versus-screw Reel check are original study material, not a transcription of an exam item. “Heat intensity” is classroom language for how hot or cold something is, not a measure of energy transferred. Cubic feet are an example of volume units, not the only unit; PSI measures pressure.

Technical references: [Copeland scroll compression](https://www.copeland.com/en-us/products-solutions/compression-technologies-systems/scroll-compressors) for the stationary and orbiting scrolls; [BITZER compressor fundamentals](https://www.bitzer.de/shared_media/html/au-100/Resources/pdf/81064793612641803.pdf#page=38) for the two screw rotors; [ASHRAE Refrigerant Control Devices](https://handbook.ashrae.org/handbooks/R26/IP/r26_ch11/r26_ch11_ip.aspx) for fixed restrictions and valve metering; [NIST unit conversions](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors) for volume and pressure. The companion artwork is a schematic silhouette, not a service or motion diagram. Existing scored questions and saved study keys are unchanged.

Five follow-up Core study drills (core-case-64–68) test the same clues in new scenarios. Feedback highlights the deciding words only after answering. They are not part of the scored Proctor or Universal banks.

## Type II clue-first batch

Five original Type II study cases distinguish bubble from dew for liquid subcooling, match pressure and temperature by location, identify the suction accumulator by flow path, separate initial verification from follow-up in the specified covered repair, and distinguish documented full charge from the amounts recovered or added. Each case links to its lesson or chapter and primary reference. Feedback quotes an exact phrase from its stem after the answer; none of these items enters a scored bank.

## Type III clue-first batch

Three original study cases compare purge run time to measured refrigerant loss, distinguish a brief recovery reading from the absolute pressure on recheck, and separate a pump run command from evidence of water flow. Each case links back to the worked lesson and a primary source. See [EPA Type III test topics](https://www.epa.gov/section608/test-topics#type3) for purging, pressure rechecks, and protection of tube water; see [40 CFR § 82.156](https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F/section-82.156) for the standard low-pressure recovery endpoint. These are study scenarios, not scored or manufacturer service procedures.

## Type I clue-first batch

Three original study cases check net recovered mass against the starting charge, distinguish 0 psig from 4 inches Hg vacuum, and identify a missing address in a signed one-time disposal record. Sources: [40 CFR § 82.156](https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F/section-82.156) and [EPA safe disposal requirements](https://www.epa.gov/section608/stationary-refrigeration-safe-disposal-requirements). Scored banks are unchanged.
