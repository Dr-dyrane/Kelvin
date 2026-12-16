# Types I–III coverage and first-time flow
Audited December 11, 2026 UTC. This is a crosswalk against the [public EPA study outline](https://www.epa.gov/section608/test-topics), [eCFR Subpart F](https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F), and the [ESCO 2026 materials and chart](https://escogroup.org/Training/Epa608.aspx). It does not claim access to the protected exam bank or identical coverage of every 10th Edition page.

## Content crosswalk
Kelvin has 5 Type I, 9 Type II, and 5 Type III guided lessons. Each Type has 27 original items (12 starter questions and 15 scenarios). The release preserves the item IDs, answer keys, order logic, and scoring. These are independent practice, not official ESCO questions. [ESCO’s official free practice](https://www.escogroup.org/Practice/Default.aspx) remains a separate resource.

| Track | Covered in the app | Still needs a dedicated source-reviewed lesson or check |
|---|---|---|
| Type I | Small-appliance definition; compressor condition and equipment date; 80%/90% or the separate 4 in Hg vacuum alternative; safe disposal and records; temporary access and low-loss fittings; flammable refrigerant nameplates, heat hazards and noncondensables; legacy R-12/R-134a nameplates; high- and low-side access in a stopped-compressor passive-recovery case. | The two named Type I gaps from this pass are now addressed; legacy equipment examples are not field procedures. |
| Type II | Scope; standard evacuation and isolation exceptions; liquid-first and rebound checks; refrigerant separation; receiver vs. accumulator; full charge and repair records; covered leak-rate thresholds; gauge vs. absolute pressure; worked R-410A pressure/temperature example; SNAP new-versus-retrofit listings by end use. | Machinery-room alarm purpose is taught with a worked distinction; design and setpoints remain reference-only. |
| Type III | Air infiltration and purging; low-pressure definition; liquid followed by vapor; standard absolute recovery target and narrow repair exceptions; water freeze protection; vapor-first charging; oil pressure; chronic leaks and purge records in drills. | Equipment-specific recovery-device and test limits remain reference-only unless supported for a particular model. A worked comfort-cooling case separates purge clues from inspection triggers. |

## Verified distinctions in this pass
- **Type I:** The small-appliance weight boundary includes exactly 5 lb and requires a factory-sealed circuit. The 80%/90% test depends on the recovery machine’s manufacture date and whether the appliance compressor works, not the age of the fridge. A safe-disposal certification exception does not by itself waive recovery and documentation for covered refrigerants. See [§82.152](https://www.ecfr.gov/current/title-40/section-82.152), [§82.156](https://www.ecfr.gov/current/title-40/section-82.156), and [EPA safe disposal](https://www.epa.gov/section608/stationary-refrigeration-safe-disposal-requirements).
- **Type II:** The lesson includes the medium-, high-, and very high-pressure rows, both equipment-date columns, and the inclusive 200 lb split. The basic worked case still uses the on-or-after column. The stationary Type II scope includes medium-pressure equipment; §82.161 treats MVAC-like service separately. The 10/20/30 percent teaching is scoped to covered ozone-depleting appliances under §82.157. Separate [EPA AIM leak rules](https://www.epa.gov/hfcs/resources-managing-hfc-use-and-reuse) are not merged into those answers.
- **Type III:** Standard evacuation is 25 mm Hg absolute. The conditional non-major repair provision uses a ceiling of 0 psig; the oil-change provision uses a separate 5 psig ceiling. The R-123 P/T lookup shows published saturation readings, not an evacuation target. See [§82.156](https://www.ecfr.gov/current/title-40/section-82.156).
- **Chart scope:** The manual directory has 26 refrigerants; the ESCO 2026 chart has 18 unique gases, two of which are not in the directory. The combined picker has 28 entries. Ten directory entries lack readings in this specific chart. Kelvin marks those as not listed rather than extrapolating or silently substituting data. All 960 published chart cells, including blanks and vacuum units, were checked against the source PDF. A source-backed supplemental study chart could be added later; the official Proctor chart should remain unchanged.

## First mount, voice, and AI
On a clean browser profile the primary action starts Refrigeration Basics, while Core and all three Type paths stay available. The Guide now points to the same Basics walkthrough when it's the recommended next step, including a partial offline draft. Do not put a Tour, AI prompt, account form, or new permission gate in front of the first lesson.

Optional Read aloud uses the device's speech capabilities on the overview and the six teaching steps. It reads the current explanation, not the question or the answer. It stops on step changes and dismissal, starts only on request, and never disables the written lesson. Installed voices and offline speech availability vary by device. The course itself still works offline after caching. No voice recording or model API was added.

Keep the bundled Guide as the first-line help. An AI tutor would only be worth evaluating if students repeatedly ask supported follow-up questions that the lessons, glossary, or Guide cannot address. If that happens, keep it out of Proctor, require a citation to an approved lesson, and show a clear offline fallback and an uncertainty response instead of guessing.

### Type II chart follow-through

The guided R-410A lesson uses the [ESCO 2026 P/T chart, p. 2](https://escostrapifiles.blob.core.windows.net/uploads/TP_Chart_091026_ce050d44c5.pdf): 118 psig → 40°F for the worked example and 130 psig → 45°F for the check. Suction-line temperatures (52°F and 60°F) are hypothetical. [Carrier describes the distinction](https://www.transcentral.carrier.com/CPGTechPubs/ops_service/t362_primeline/T-362_primeline/4_Microprocessor/4_Microprocessor.htm) between measured suction temperature and calculated saturation temperature. The exercises calculate superheat from paired readings and make no charge recommendation. No Proctor or question bank changes.

### Type I recovery follow-through

The existing **Where does the gas go?** lesson now compares a working compressor with a stopped one before the same check. In the system-dependent example, a working compressor can move refrigerant toward the high side. If it cannot run, refrigerant may remain on either side, so both access points may be needed. This is a concept comparison, not a hookup or service procedure. The [EPA Type I test outline](https://www.epa.gov/section608/test-topics#type1) and [ESCO’s older public prep material](https://www.escogroup.org/documents/608pm/files/assets/basic-html/page13.html) ground the access explanation; [§82.156(b)](https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(b)) governs the recovery targets. Access choices are not themselves legal recovery targets. Older recovery equipment and the 4 in Hg vacuum alternative remain in **Recovery targets**. Existing checks, practice items, and progress IDs are unchanged.

### Type I nameplate follow-through

**Read the label first** now shows illustrative R-12/CFC-12, R-134a/HFC-134a, and R-600a/isobutane markings before the same safety check. The original label indicates the factory specification; missing or conflicting labels require model documentation and any documented retrofit, not a guess based on age, oil, or one pressure reading. The examples are not a refrigerant approval or swap guide. The optional oil note is scoped to older R-12 equipment and household R-134a compressors, not all R-134a applications. Sources: [EPA label examples](https://www.epa.gov/system/files/documents/2025-06/appliances_v4_508.pdf#page=2), [EPA test topics](https://www.epa.gov/section608/test-topics), [EPA household SNAP listings](https://www.epa.gov/snap/substitutes-household-refrigerators-and-freezers), and [Secop household refrigeration guidance](https://www.secop.com/fileadmin/user_upload/technical-literature/guidelines/service_on_household_refrigerators_and_freezers_08-2012_desg620c102.pdf#page=2). Existing checks, practice items, and progress IDs are unchanged.

### Type II substitute listings

**New unit or retrofit?** uses two work orders in the same end use to show why the application alone is not enough. EPA’s [residential and light-commercial AC/heat-pump listings](https://www.epa.gov/snap/substitutes-residential-and-light-commercial-air-conditioning-and-heat-pumps) list R-454B as **N** with use conditions. The [published SNAP rule](https://www.govinfo.gov/content/pkg/FR-2021-05-06/pdf/2021-08968.pdf) explains that the named refrigerants require new equipment specifically designed and identified for them, not conversion of equipment made for other refrigerants. The lesson makes no claim about specific installation dates or other end uses and does not merge SNAP listings at this end use with AIM Technology Transitions requirements. The new lesson has its own original check and later recall. Existing banks, Proctor, and lesson IDs are unchanged.

### Type III worked examples
All five existing lessons show a model before their unchanged prediction and independent check. Freeze prevention distinguishes recovery from charging. The test example rejects a pressure borrowed from a different machine; equipment limits are not generic exam facts. An oil reading of 7 psig exceeds the 5 psig ceiling in the oil-change provision of [§82.156(a)(1)(iii)](https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(a)(1)(iii)); the 25 mm Hg absolute table value is separate. Equipment-specific recovery-device limits remain model-specific reference material.

### Detection, location and inspection
The Type II leak lesson distinguishes a fixed room alarm, a technician locating the leak, and the narrow federal automatic-monitoring exception. [ASHRAE Standard 15 addendum q, §8.9.5](https://www.ashrae.org/file%20library/technical%20resources/standards%20and%20guidelines/standards%20addenda/15_2022_q_20240930.pdf#page=6) grounds the room-alarm purpose; applicable editions, setpoints and installation details are outside this lesson. The Type III purge lesson's optional worked case uses a fictional 100 lb R-123 comfort chiller with a calculated 12% leak rate and no qualifying continuous detection system. This stays within [§82.157(a), (c) and (g)](https://www.ecfr.gov/current/title-40/section-82.157); its inspection schedule is not an AIM requirement. [§82.152](https://www.ecfr.gov/current/title-40/section-82.152) supplies the distinction between observing loss and locating it. Existing checks and scoring are unchanged.

### Type I objective map (December 12)

The objective baseline is the [EPA Type I public outline](https://www.epa.gov/section608/test-topics#type1); the legal targets come from [40 CFR §82.156(b)](https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(b)). Examples and checks are independent practice. The linked code identifiers are repository references, not student-facing labels.

| Objective | Explanation → worked example | Separate practice |
|---|---|---|
| Small-appliance definition, including the 5 lb boundary | `small` → `TYPE_ONE_CASES.small`: same charge, factory-sealed vs. field-connected | `tp-1-2`, `uni-1-1` |
| Recovery targets by equipment date and compressor condition; vacuum alternative | `small-recover` → `RecoveryAccess` compares newer equipment on two compressor conditions, then older equipment and the separate vacuum route | `tp-1-3` to `tp-1-6`, `uni-1-15` |
| Passive recovery with working or stopped compressor | `small-recover` → `TYPE_ONE_RECOVERY_CASES` compares compressor assistance and high/low access. Older hands-on techniques in the outline are not modeled as generic service instructions; use approved equipment and model procedures. | `uni-1-2` to `uni-1-4` |
| Compare P/T; recognize possible noncondensables without assuming identity | `small-recover` → `TYPE_ONE_STATIC_EXAMPLE`: known R-134a at 70°F, published chart value and higher hypothetical gauge reading. `small-safety` teaches nameplate and records for identification. | `uni-1-6` |
| Temporary access, resealing, and low-loss fittings | `small-access` → `TYPE_ONE_CASES['small-access']`: shutoff vs. access, with removal of temporary solderless fittings | `tp-1-11`, `tp-1-12`, `uni-1-5` |
| Legacy R-12/R-134a recognition and no assumed drop-in | `small-safety` → `TYPE_ONE_NAMEPLATES`: contrast illustrative labels and what they permit you to conclude | `uni-1-12` and `uni-1-13` apply the separate no-drop-in principle. The in-lesson unscored “Try a nameplate” tests HFC-134a notation against R-12. |
| Decomposition hazard from heat | `small-safety` → `TYPE_ONE_HEAT_EXAMPLE`: R-134a case sourced to the manufacturer, distinguishing hazardous fumes from flammability | `uni-1-14` |
| Safe disposal and records | `small-disposal` → `TYPE_ONE_CASES['small-disposal']`: sticker vs. signed statement, retention, commercial arrangement | `tp-1-8` to `tp-1-10`, `uni-1-7` to `uni-1-11` |

### Type II objective map (December 12)

Sources: [EPA Type II study topics](https://www.epa.gov/section608/test-topics#type2), [federal service practices](https://www.ecfr.gov/current/title-40/section-82.156), [leak repair](https://www.ecfr.gov/current/title-40/section-82.157), and [EPA SNAP listings](https://www.epa.gov/snap). A practice ID by itself does not count as a worked example. The EPA outline contains legacy wording; current regulatory scope and limits take precedence for teaching legal requirements. These are not claims about the protected ESCO exam bank.

| Objective | Explanation → worked example | Separate practice or remaining gap |
|---|---|---|
| Equipment and refrigerant identification | `type2-class` → `WORK_ORDER_CASES`: factory-sealed vs. field-connected; `type2-recover` → `RecoveryFinishExample` uses the nameplate on the next job | `tp-2-1`; Type II now has a conflicting-label worked case and an unscored missing-label scenario; a P/T match alone does not identify the charge. [EPA recovery guidance](https://www.epa.gov/sites/default/files/2017-09/documents/hurricane_season_appliance_disposal.pdf#page=4) supports segregation of unknown recovered refrigerant. |
| Detect likely leaks and test before charging | `type2-leak` → `ROOM_ALARM_EXAMPLE` and `TYPE_II_LEAK_TEST_EXAMPLE`: room alarm vs. leak location, oily residue and high superheat as clues, repair then verify before recharge | `uni-2-6`, `uni-2-7`. Do not generalize the outline’s legacy trace R-22 note into a charging or venting instruction. |
| Leak rates, full charge, repair timing, verification and records | `type2-leak` → `SECTION_608_LEAK_RATES` and covered threshold case; `type2-charge` → `CHARGE_EXAMPLE`; `type2-paper` → `REPAIR_CHOICES` and initial/follow-up verification | `tp-2-8`, `tp-2-9`, `uni-2-13`–`uni-2-15`; The late-part worked example covers filing and documenting the request, verifies other significant repairs on time, and tests the binding deadline with a distinct unscored case. Do not merge AIM leak rules into §82.157. |
| Recovery sequence, pressure rebound, and refrigerant separation | `type2-recover` → `RecoveryFinishExample`: remove bulk liquid, verify rebound on the vacuum scale, then consider a different refrigerant on the next job | `uni-2-8`–`uni-2-10`. Model-specific heating/chilling to speed transfer is not presented as a generic instruction. |
| Standard evacuation and narrow exceptions | `type2-recover` → `RECOVERY_WORKED_CELL` and `TYPE_II_TABLE_ONE`; `type2-exceptions` → `ISOLATION_CHOICES` | `tp-2-2`–`tp-2-4`, `tp-2-7`, `uni-2-1`–`uni-2-5`. Separate `MAJOR_REPAIR_EXAMPLE` covers both branches of §82.152 before `tp-2-6` and `uni-2-12`; `PASSIVE_RECOVERY_EXAMPLE` contrasts full charge with refrigerant left, including the §82.156(e) permanent pump-out exception, before `tp-2-5`. |
| Interpret pressure, temperature, and units | `type2-pt` → `TYPE_II_PT_EXAMPLE` R-410A suction measurement and chart lookup | Distinct `TYPE_II_PT_CHECK`, plus `tp-2-11`. A worked conversion follows the chart demonstration, then an unscored check uses a different local atmospheric pressure. The original chart lookup stays in psig. |
| Refrigerant state and component roles | `type2-components` → `TANK_LOCATIONS`: receiver vs. suction accumulator; Core cooling loop covers the evaporator | `tp-2-10`, `uni-2-11`. |
| Retrofit restrictions | `type2-snap` → `SNAP_WORK_ORDERS` contrasts new-only and retrofit use for one application | Existing `type2-snap` in-lesson transfer; no blanket refrigerant permission. |
| Compressor and machinery-room safety | `type2-leak` → `ROOM_ALARM_EXAMPLE`; `type2-recover` → `TYPE_II_COMPRESSOR_EXAMPLE`: a request to bump a sealed compressor after evacuation | `tp-2-12` checks the vacuum-start decision. An unscored Type II alarm case tests why a running fan does not authorize entry while the alarm is active, grounded in [ASHRAE Standard 15 addendum q](https://www.ashrae.org/file%20library/technical%20resources/standards%20and%20guidelines/standards%20addenda/15_2022_q_20240930.pdf#page=14). Plant alarm design and settings are edition- and installation-specific. |

### Type III objective map (December 12)

Sources: [EPA Type III study topics](https://www.epa.gov/section608/test-topics#type3), [40 CFR §82.152](https://www.ecfr.gov/current/title-40/section-82.152), [§82.156 service practices](https://www.ecfr.gov/current/title-40/section-82.156), [§82.157 leak repair](https://www.ecfr.gov/current/title-40/section-82.157), and the [ESCO 2026 P/T chart](https://escostrapifiles.blob.core.windows.net/uploads/TP_Chart_091026_ce050d44c5.pdf). Use the outline for study scope, the regulation for federal requirements, and the specific manufacturer’s instructions for field limits and procedures.

| Objective | Explanation → worked example | Separate practice or remaining gap |
|---|---|---|
| Identify low-pressure equipment, explain air entry and the purge | `type3-purge` → `TYPE_THREE_EXAMPLES['type3-purge']`: room air enters a below-atmosphere chiller and the purge removes it | `tp-3-1`–`tp-3-5`, `uni-3-1`–`uni-3-3`; A worked R-123 lookup at 104°F converts from gauge to absolute before comparing with the strict federal cutoff. A distinct unscored 46 psia check follows; legacy question stems and keys are unchanged. |
| Choose a leak-test approach and distinguish a non-major repair | `type3-warm` → rejects shop air and another machine’s limit, illustrates controlled heat; `type3-recover` distinguishes the narrow non-major limit from ordinary evacuation | `uni-3-4`, `uni-3-5`, `tp-3-10`. `ChillerRecoveryExample` works the ≤85°F branch before the separate scenario in `uni-3-5`; the above-85°F branch stays linked to §82.156(a)(1)(ii), not generalized to an equipment procedure. Do not present a model-specific pressure or recovery machine cutout as universal. |
| Covered leak thresholds, inspections, and chronic leak reporting | `type3-purge` → `PURGE_INSPECTION_EXAMPLE`: purge clue vs. calculated rate and when inspection applies | Shared `tp-2-8`/ `tp-2-9` for thresholds; `uni-3-13`/ `uni-3-14` for separate purge exclusion and reporting. An offline chronic-reporting case teaches exact 125% inclusion, the March 1 deadline, and a distinct 120% transfer check under [§82.157(a), (j)](https://www.ecfr.gov/current/title-40/section-82.157). |
| Evacuation, bulk liquid, remaining vapor, and rebound | `type3-recover` → 35 mm Hg absolute worked reading vs. 25 mm Hg absolute target; `type3-oil` models refrigerant coming out of oil | `tp-3-6`/ `tp-3-7`/ `tp-3-11`, `uni-3-6`–`uni-3-8` and `uni-3-15`. The standard low-pressure Table 1 entry does not change by the recovery machine date; separate leaking-system exceptions still apply. `ChillerRecoveryExample` compares major repair and qualifying non-major work, then checks disposal in a separate unscored scenario. |
| Freeze protection and charging entry/sequence | `type3-freeze` → water-tube worked example, plus `CHILLER_CHARGE_EXAMPLE` separates evaporator charging location from vapor-first sequence | `tp-3-8`/ `tp-3-9`, `uni-3-9`–`uni-3-11`. The example gives no amount, hookup, or pressure instructions. |
| Oil service and hot-oil reference | `type3-oil` → 7 psig example compared with federal 5 psig ceiling | `tp-3-12`, `uni-3-12`. The outline mentions oil temperature; §82.156 sets the pressure limit, not a universal oil temperature. Keep temperature and procedure model-specific. |
| Low-pressure P/T interpretation | `type3-recover` → opens the actual R-123 chart and distinguishes saturation readings from evacuation targets | Worked 80°F lookup (1.2 in Hg vacuum), then a distinct unscored 85°F lookup (0.9 psig) using the same published ESCO data as the full chart. |
| Machinery-room alarm safety | Type II `ROOM_ALARM_EXAMPLE` explains an alarm is not a leak location | `ChillerAlarmExample` in `type3-purge` adds an R-123 room-alarm scenario and a separate unscored case where the purge log is normal. Do not assume the public outline is sufficient to specify alarm design; equipment, code edition, and applicable installation rules determine requirements. |

### Type II full-charge spaced follow-up

The first delayed check distinguishes the full charge from the amount lost.
If missed, a later local day offers a different decision: compare two
field-piped installations that use the same outdoor unit, and choose an
equipment-specific calculation rather than copying the other unit’s charge.
The feedback connects piping volume and component sizes to the result.
[40 CFR §82.152, full-charge definition](https://www.ecfr.gov/current/title-40/section-82.152)
supports the calculation as one method, not the only method. No charge
setting, scored question, or searchable bank entry was added.

### Type II leaking-component exception: when it applies

The first delayed check still asks which part keeps the normal target.
After a miss, the later-day comparison asks whether the leak actually
makes the normal target unattainable or would substantially contaminate
the recovered refrigerant. A leak alone is not enough. Learn review now
states that distinction before the next check.
[40 CFR §82.156(a)(2)](https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(a)(2)).
This is original unscored recall, not a procedure or an additional
searchable question.

### Basics superheat spaced follow-up

The first delayed check keeps the original subtraction. A fresh check
after a miss asks whether pressure taken after a known pressure drop can
be paired with pipe temperature upstream. This tests whether the inputs
belong together rather than repeating the same math with new numbers.
The read-only Learn recap states the same-location principle. See
[Danfoss scroll application guide, superheat measurements](https://assets.danfoss.com/documents/latest/580994/AB478735922007en-010201.pdf#page=67).
No physical hookup, target, scored question, or searchable bank entry was added.

### Type I disposal proof spaced follow-up

The first delayed check still tests whether a sticker alone verifies
recovery. After a miss, the learner sees an apparently complete signed
statement that the supplier confirms is false. Correct form is not proof
that recovery occurred. The read-only recap teaches that distinction.
[40 CFR §82.155(b)(2)(i)](https://www.ecfr.gov/current/title-40/section-82.155#p-82.155(b)(2)(i)).
This is an original delayed memory check, not a scored or searchable bank
entry. No recovery procedure is added.

### Delayed Type III oil-service transfer

After a missed oil-service memory check, a later local day asks an original
work-order question: does a recorded 4 psig from yesterday’s oil service
also verify evacuation for standard disposal of the whole chiller? No.
[40 CFR §82.156(a)(1)(iii) and Table 1](https://www.ecfr.gov/current/title-40/part-82/section-82.156)
separate the qualifying oil-change ceiling (5 psig) from the normal
low-pressure disposal target (25 mm Hg absolute, absent an applicable
exception). The initial numerical check, lesson progress, searchable question
bank, Exam and Proctor are unchanged.

### Type II: an opening can make a repair major

Kelvin-authored Practice case `reference-ii-major-opening-time` tests a
different route to major repair under [40 CFR § 82.152](https://www.ecfr.gov/current/title-40/part-82/section-82.152):
an opening greater than 4 square inches stays uncovered for more than 15
minutes, without removal of a listed component. The repair classification
is separate from the full-charge lookup in [§ 82.156](https://www.ecfr.gov/current/title-40/part-82/section-82.156).
The existing worked example is available on lesson entry without solving
the unrelated leak-isolation interaction. Practice/search only; no
official question copied and no Proctor or Universal change.
