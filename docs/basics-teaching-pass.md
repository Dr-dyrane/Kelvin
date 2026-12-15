# Basics: teaching before the check

This pass audits the existing six-step route from the ESCO manual’s printed
pages 3–4. No check stems, answer keys, scoring, official table cells, or
saved-progress keys changed.

| Step | Visible on the teaching screen | Checked separately |
| --- | --- | --- |
| Follow the heat | Existing model: track heat indoors to outdoors. Optional paced audio and an ungraded prediction. | Identify the indoor coil on a fresh prompt. |
| Find high and low | Both pressure changes are visible before the model. Compressor raises vapor pressure; metering device drops pressure and some liquid flashes. | Identify the next part in a changed prompt. |
| Read the chart | Pick the refrigerant first, find the pressure in its column, then read across. Manual Figure 2 practice and the separate exam reference are clearly distinguished. | Look up a different R-32 pressure in the same study source. |
| Know the gauges | Pressure and actual pipe temperature each get a dedicated cue; the manifold and fittings remain explorable. | Choose the tool for a direct measurement. |
| Work out superheat | Carry the same pressure and saturation pair into a worked subtraction with a hypothetical clamp reading. | Calculate with new temperatures. |
| Use the right units | Recovery and deep-vacuum drying show separate jobs, tools, and units without requiring a tap. | Identify the unit for deep dehydration and distinguish it from a recovery target. |

Sources: the [ESCO certification page](https://escogroup.org/Training/Epa608.aspx)
lists the separate exam chart. [EPA recovery definitions](https://www.epa.gov/section608/recovering-recycling-and-reclaiming-refrigerants)
and [service practice requirements](https://www.epa.gov/section608/stationary-refrigeration-service-practice-requirements)
cover the regulatory recovery context; this teaching example isn't a field
procedure. The Types I–III source review remains tracked in
[type-coverage-audit.md](type-coverage-audit.md).

## Heat & refrigeration: classroom notes into Core

Use the class's “Heat & Heat Transfer” notes as a topic map, not as copy
for the app. Keep the first model and its controls above the question. The
new examples are teaching aids, not extra scored steps or exam items.

| Pages in the class scan | Basics destination | Core reinforcement |
| --- | --- | --- |
| 1–4: heat vs temperature, units, warm-to-cool flow and three transfer modes | Follow the heat: the AC example, three ways heat moves, scales | Ch. 5: three transfer modes in one AC |
| 5–7: sensible vs latent heat, water/ice graph, specific heat and heat calculations | Follow the heat: interactive warming/melting, worked BTU examples | Ch. 5: same practice visual and formula distinction |
| 8–9, 15–16: subcooling, loop, compressor/metering and capacity | Follow the heat, Find high and low, Work out superheat | Ch. 5: loop and capacity |
| 10–13: pressure scales, manifold, and deep vacuum | Know the gauges; Use the right units | Ch. 7: gauge zero; Ch. 8: deep-vacuum gauge |
| 14: how compression changes the gas | Find high and low; Read the chart | Ch. 6: boiling point versus gas compression at constant temperature |

References: [Army OD1747, Ch. 3](https://device.report/m/2c0c7e7ac45ea80d7baf4482f54a77cd452252aa1a1e3bdab55f8ba2de8ec701.pdf#page=55);
[Navy NAVEDTRA 14265A, Ch. 12](https://media.defense.gov/2014/Jun/20/2002655943/-1/-1/1/140620-N-ZZ182-6584.pdf#page=226);
[OpenStax Physics 2e, 14.2–14.3](https://openstax.org/books/college-physics-2e/pages/14-3-phase-change-and-latent-heat);
[NIST temperature conversions](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9);
[Trane Air Conditioning Clinic, Refrigeration Cycle](https://www.rabtho.com/wp-content/uploads/2015/10/Refrigeration-Cycle.pdf#page=10).
The legacy Army/Navy sources are for physics, not present-day refrigerant rules,
equipment specifications, or current ESCO chart values. The classroom sketch
omits the metering device; Kelvin's four-component loop retains it. Atom
structure and detailed scale conversions are background, not new checkpoints.

Path names the combined topic. The Reels feed now reuses the melting diagram
in “Still 32°F. Where did the heat go?” and uses the cycle art to teach
cooling capacity. Drills adds five original exam-style cases covering
melting, forced convection vs. conduction, tonnage, Boyle's law, and
gauge-to-absolute pressure. The 25-question closed-book Proctor draw,
official sources and chart data, scoring rules, and existing item IDs are
unchanged.

### v372: one idea in view

The six Basics checkpoints retain their IDs and scored behavior. “Follow the
heat” now teaches four focused pages in its existing bottom sheet: the cooling
loop and three transfer modes; warming versus melting; a worked BTU example;
and cooling capacity. The left caret returns one page, closing resumes at
the same page, and the same check follows the last example. Heat, matter,
state changes, temperature scales, and conversions from the class scan can
be revisited through the Heat reference in the worked example. The Basics
pressure and gauge pages lead with their tools and explain the supporting
ideas underneath. Core 5 keeps one diagram first and offers the matching
heat comparison in a sheet instead of stacking it with that explanation.
Reels and the practice banks carry the same terminology and are unchanged.

### v374: the same focus for tools and pressure

The remaining five Basics topics use the same sheet, with their own
explanation page rather than a long stack:

- High and low: locate the pressure boundaries, then explain compression.
- P/T: use the worked chart row, then learn why the boiling point moves.
- Gauges: inspect the manifold and clamp, then explain gauge zero.
- Pipe math: work superheat, then work subcooling on its own.
- Recovery and drying: compare the two jobs, then pick the right vacuum gauge.

The six existing checks, source chart, and answer state are unchanged.
A left caret goes back within the topic before moving to the previous topic;
the existing route list still jumps to the first explanation. Closing and
reopening resumes the current explanation, including offline. The fuller
P/T table returns to the lesson without resetting the selected row.

### Guided Core follow-through (v375)

Chapters 5–8 now present their existing illustrated explanation, a separate
worked example, and then the existing prediction, evidence and transfer
question. Examples cover fridge heat flow, chart vs. clamp (10°F superheat),
gauge vs. absolute zero, and the difference a micron gauge can resolve.
The shared lesson footer stays available without scrolling through the
example. Back, Save and close, and the Path resume card return learners to
the same example, with original assessment step IDs and answers intact.
The topic list still opens an explanation first. Manual notes, the full
chapter option, the Chapter 5 heat graph, narration and closed-book Proctor
are unchanged. This pass does not convert Classic lessons or other chapters.

### Sensible heat transfer drill (v377)

Class notes pp. 3 and 6–7 distinguish temperature from the amount of heat
transferred. Basics demonstrates a known temperature change and asks how much
heat moved; the existing Reels and Drills already cover phase changes,
transfer methods, cooling capacity, and pressure. The missing practice was
the reverse: hold heat input constant and predict how changing the mass
changes the temperature rise. Original drill `core-case-31` uses unequal
water masses and equal BTU input. It applies [OpenStax §14.2](https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity)
without requiring a new formula or any field procedure. Search for “each
absorbs 60 BTU” to open the drill. The original exam bank, Proctor, Quick
Round and earlier IDs are unchanged.

### Core Chapter 9: ozone and warming (v378)

On a 320px view with 150% text, the practice CTA was about two viewport heights
below the opening fold. The guided lesson now opens on the existing illustrated
reading, follows with a comparison of R-12 and R-134a, then shows the chlorine
cycle before starting the original prediction and practice. One persistent
footer action advances each view. The UV-B reference and EPA comparison link
are still available; Learn/Exam wording, narration, and assessment keys are
unchanged. A saved reaction page resumes on the reaction, not on the question.
The Classic chapter and other guided missions remain as they were.

### Radiation and natural convection drill (v380)

Class notes p. 4 distinguishes radiation, natural convection, and forced
convection. Core already checks fan-driven convection and conduction through
a coil wall. It did not check radiation or buoyancy-driven air movement as
correct application choices. A new original Core drill (`core-case-32`) follows
sunlight to a floor and then heat moving upward with the nearby air. The
explanation calls out the change of mechanism and the absence of a fan.
References: [DOE heat transfer handbook](https://www.energy.gov/ehss/articles/doe-hdbk-10122-92),
[OpenStax convection](https://openstax.org/books/college-physics-2e/pages/14-6-convection)
and [OpenStax radiation](https://openstax.org/books/college-physics-2e/pages/14-7-radiation).
Search for “sunlight warms a concrete floor.” No changes to the existing
drills, Reels, Quick Round, exam bank or Proctor.

### Core Chapter 10: read the two safety-code parts (v381)

The long three-refrigerant comparison formerly preceded the practice CTA.
After the illustrated explanation, two focused examples each hold one part
of the code constant: A1 vs. A2L for different flammability, and A1 vs. B1
for different toxicity. The examples use the existing R-134a, R-32 and R-123
assignments. [ASHRAE Standard 34 safety classifications](https://www.ashrae.org/technical-resources/standards-and-guidelines/ashrae-refrigerant-designations)
describe relative toxicity and standardized flame testing, not compatibility.
The existing source link, Explore tools, Learn/Exam, questions, scoring and
saved answers are retained. A learner who closes during a comparison returns
to that comparison; a preexisting practice draft still resumes in practice.

### Freezing and direction of heat transfer (v383)

Class notes pp. 5–7 pair melting and freezing as opposite energy transfers at
the same temperature. The existing ice graph and core-case-26 cover melting,
and the outdoor-coil lessons already check heat rejection during condensation.
The new original Core drill (core-case-33) asks for how much heat leaves
3 lb of water while it freezes at 32°F at standard pressure. It tests the
direction of energy transfer as well as the latent-heat calculation, rather
than another melting recognition item. [OpenStax §14.3](https://openstax.org/books/college-physics-2e/pages/14-3-phase-change-and-latent-heat)
explains why the energy removed to freeze is the same magnitude as the energy
added to melt. Search for “a freezer turns 3 lb.” The graph, Quick Round,
Reels, exam bank, and Proctor are unchanged.

### Core Chapter 11: one worked blend problem at a time (v384)

The former guided lesson stacked composition, a two-position calculation
panel and then practice below the introductory reading. The shared lesson
footer now moves through composition, a bubble-point liquid example, and a
dew-point vapor example in separate views. Each calculation uses its existing
R-454B chart and pipe readings, labels the correct point, and names the glide
at that example's pressure. Save and close resumes the exact example; Back
returns to the prior calculation and preserves answers. The supporting
manufacturer references remain in the lesson. No change to the existing
practice, scoring, audio, or Classic chapter.

### Temperature readings versus temperature differences (v386)

Class notes pp. 2–3 teach temperature scales; Kelvin already explains
temperature differences in the Heat reference and practices superheat with
readings already in Fahrenheit. The new original Core drill (core-case-34)
starts with a Celsius clamp reading and chart reference, then converts the
difference to Fahrenheit. [NIST distinguishes individual temperatures from
temperature intervals](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9).
In a difference the 32-degree offset cancels, leaving only the factor of 1.8.
Search for “suction pipe measures 12.” All values are hypothetical; no chart
cells, existing questions, Quick Round, exam bank or Proctor change.

### Core Chapter 12: oil and pressure groups (v387)

The shared guided lesson now separates the chapter reading, an open-versus-capped
POE oil example, and the gauge-to-absolute pressure calculation. The pressure
example retains 104°F, 30.2 psig plus 14.7 psi of local air pressure equals
44.9 psia, and the exact federal below-45-psia cutoff. The rough gauge number
is still identified as a shortcut. [40 CFR §82.152](https://www.ecfr.gov/current/title-40/section-82.152)
is the definitions source. The example is not a typical operating pressure.
Close/resume and Back preserve the exact teaching page, the prediction and
the later practice. Narration, Classic, tools and scoring are unchanged.

### Notes-to-practice coverage check (v389)

| Notes | Current application, not just a definition |
| --- | --- |
| pp. 1–4: temperature, transferred energy, and mechanisms | Heat worked example; equal input with unequal masses (Core drill 31); radiation and buoyant air (32); temperature differences for superheat (34). Absolute zero and scale names stay reference material. |
| pp. 5–7: phase and energy | Warming/melting graph and Reel; recognize latent fusion (26); calculate energy removed during freezing (33). |
| pp. 8–9, 15–16: subcooling, the cooling loop, capacity | Worked chart/clamp readings, loop views, outdoor heat rejection and capacity Reel; Core Drills on the indoor coil (5), superheat (6), and capacity (28). |
| pp. 10–13: gauge/absolute pressure and deep vacuum | Worked gauge zero and micron examples; choose the gauge (8); use local atmosphere (30). New Core drill 35 converts between mm Hg absolute and microns, rather than repeating instrument selection. |
| p. 14: compression and boiling point | Pressure/temperature preview, pressure-cooker example and the isothermal Boyle's-law drill (29). The isothermal simplification isn't presented as compressor behavior. |

Core drill 35 uses a hypothetical training chamber, not an EPA recovery
target or a manufacturer evacuation instruction. [Fieldpiece's vacuum gauge
manual](https://resources.fieldpiece.com/wp-content/uploads/2020/12/Opman-SVG3-v26.pdf#page=1)
shows equivalent mm Hg and micron display units. Search for “training
chamber’s vacuum log.” Original assessment items, Reels, Quick Round and
Proctor are unchanged.

### Core Chapter 13: keep the venting cases separate (v390)

The chapter now gives the nitrogen-mixture example, the small good-faith
release example, and the use-specific substitute exemption separate views.
The learner sees the governing distinction on each view before the original
practice. [EPA's venting guidance](https://www.epa.gov/section608/stationary-refrigeration-prohibition-venting-refrigerants)
and [40 CFR §82.154(a)](https://www.ecfr.gov/current/title-40/section-82.154#p-82.154(a))
remain the references. A small deliberate release is not the same as a trace
incidental to compliant recovery. A listed substitute exemption is not a
general safety clearance. Close/resume and Back preserve the exact example;
the existing narration, Classic reading, questions and scoring are unchanged.

### Heating and melting in one problem (v392)

Class notes pp. 5–7 and the existing heating graph teach two stages with
different energy calculations. Existing drills practiced them separately.
Original Core drill 36 uses both: warm a 2 lb ice sample to 32°F, then melt
it without warming the resulting water. It asks for the total, not just
the phase-change amount. [OpenStax §14.3](https://openstax.org/books/college-physics-2e/pages/14-3-phase-change-and-latent-heat)
separates temperature changes from phase changes on the heating curve.
Search for “a lab ice sample weighs.” Reels, earlier drills, Quick Round,
the exam bank and Proctor stay unchanged.

### Core Chapter 14: three recovery examples (v393)

The guided sheet now separates recover/recycle/reclaim, the equipment label,
and the disposal record. Same-owner reuse is distinct from resale; an
electrical mark or personal certification is not equipment coverage; and the
disposal record uses the unit's full charge, not the recovered weight. Each
page opens on the distinction, with a fixed action to keep moving. EPA links
and the same-owner example remain. Back and close/resume preserve the exact
example and the original practice answers. Classic, narration and scoring
are unchanged.

### Core Chapter 15: separate three service clues (v394)

Vacuum trend, leak location, and red service marks now each have their own
teaching page. The existing vacuum graph, location example, Figure 12
schematic, pressure-limit caution and sources remain. Each page leads with
what the clue can or cannot tell you. The existing practice follows the
examples; exact resume, Back, narration, Classic, and scoring are unchanged.

### Match the gauge and clamp to one point (v396)

The class notes pair the P/T chart and line temperature. Earlier checks
supply the matching pressure or saturation value; they don't ask learners
to choose between two points on the same suction line. Core drill 37 uses
hypothetical evaporator-outlet and compressor-inlet chart values to show
how mixing locations can overstate outlet superheat. [Parker Sporlan's
guide](https://www.parker.com/content/dam/Parker-com/Literature/Sporlan/Sporlan-pdf-files/Sporlan-pdf-Miscellanous/Form-10-135_52013.pdf#page=5)
explains this pressure-drop distinction. Search for “a clamp at the
evaporator outlet reads.” No calibration or service instruction is implied;
charts, Reels, earlier questions, Quick Round, and Proctor do not change.

### Core Chapter 16: cylinder weight and shipping labels (v397)

The guided reading, cylinder-and-scale example, and transport-label example
each have a separate page before the original practice. The 42 lb example
limit and 43 lb scale reading lead the weight page, followed by the example
art and the distinction between disposable and approved recovery cylinders.
The shipping page starts by separating transport hazard from refrigerant
identity. The existing diagrams and [49 CFR §173.115](https://www.ecfr.gov/current/title-49/section-173.115)
reference remain. Exact resume, Back, Classic, narration, and existing
questions and scoring are unchanged.

### How long a phase change takes (v399)

Class notes pp. 5–7 distinguish fusion from vaporization, and give the energy
per pound for each. Existing practice stopped at melting or freezing; it
didn't test vaporization or convert transferred energy and a constant
heating rate into time. Core drill 38 contrasts the two plateaus. The heater
starts with each sample at its phase-change temperature and assumes no heat
loss. [OpenStax §14.3](https://openstax.org/books/college-physics-2e/pages/14-3-phase-change-and-latent-heat)
gives values equivalent to about 144 and 970 BTU/lb at standard pressure.
Search for “144 BTU/h heater melts.” Earlier questions, Reels, Quick Round,
the exam bank, and Proctor do not change.

### What moves the air? (v402)

The classroom transfer modes already have lesson and drill coverage, but
Heat & cooling Reels did not illustrate natural versus forced airflow. The
new reel uses a radiator and fan coil to show the reason air moves in each
case; the original unscored check uses a different device. [OpenStax §14.6](https://openstax.org/books/college-physics-2e/pages/14-6-convection)
supports buoyancy versus fan-driven flow. The diagram and text teach before
the check. Existing clips, questions, Quick Round, and Proctor are unchanged.

### Guided orientation in Core Chapters 3–4 (v400, v403)

The guided score and check-in chapters now put each worked example on a
separate page before the existing practice. Chapter 3 compares the Core and
Type section scores, not their average. Chapter 4 distinguishes check-in ID
from the approved tools for an existing closed-book example and sends the
learner back to their testing provider for site-specific instructions. See
[ESCO exam formats](https://www.escogroup.org/Training/Epa608.aspx).
No new personal details are requested. The fixed lesson actions, saved
example, original practice and Classic reading remain available.

### Same mass and warming, different materials (v405)

The class notes' sensible-heat calculation includes different specific
heats for water and air. Drill 31 changes mass while keeping the material
the same; new Core drill 39 holds mass and warming constant and changes
the material. The approximation for dry air at constant pressure is
supported by the [DOE thermodynamics handbook](https://www.energy.gov/sites/default/files/2026-04/DOE-HDBK-1012-92_VOL1.pdf#page=124).
The calculation follows [OpenStax §14.2](https://openstax.org/books/college-physics-2e/pages/14-2-temperature-change-and-heat-capacity)
and involves no phase change. Search “a pound of dry air”. No changes to
earlier questions, Reels, Quick Round, scoring, or Proctor.

### Close Chapter 1 back to its source (v406)

Study options → Getting started → About the ESCO Exam & Certification
opens Chapter 1 notes. Save and close now returns to that same About
sheet with focus on the notes row, rather than dismissing the whole
journey. The row resumes the saved Classic step, and the sheet's back
button returns to Getting started. Completing the lesson follows the
existing result path. No changes to the Classic steps or assessments.

### Why the outdoor coil rejects more heat (v411)

The notes' cycle and capacity topics already have practice on which coil
absorbs heat and how to convert cooling capacity. Core Drill 40 introduces
the missing energy balance: in a steady idealized loop, 9,600 BTU/h picked
up indoors plus 2,400 BTU/h added to the refrigerant by the compressor must
leave the outdoor coil. The example distinguishes heat rejection from
indoor cooling capacity and is not a real unit rating or sizing rule.
[OpenStax University Physics §4.3](https://openstax.org/books/university-physics-volume-2/pages/4-3-refrigerators-and-heat-pumps)
explains this refrigerator energy balance. Search “the indoor coil absorbs
heat.” No changes to older practice, Reels, or Proctor.

### Resume the selected P/T practice row (v413)

Previously, closing the Basics lesson saved the learning page but reset
the highlighted Figure 2 row to 45°F. Reopening now resumes the chosen
practice row, including after offline use. The same choice is shared by
the short view and the full practice table. Older saves still open at
45°F and the practice row never sets a scored lookup answer. Chart values,
question order, scoring, and audio are unchanged.

### How a reading crosses gauge zero (v415)

Class notes pp. 10–13 introduce the gauge and absolute scales. The prior
Core Drill converts one positive gauge reading to absolute pressure.
Drill 41 keeps the vessel at 13 psia and changes the local air reference
(14 psia versus 12 psia), so one gauge reads −1 psig and the other +1.
This checks why a negative gauge reading is not negative absolute
pressure, not a target for servicing a system. [OpenStax §11.6](https://openstax.org/books/college-physics-2e/pages/11-6-gauge-pressure-absolute-pressure-and-pressure-measurement)
explains the reference offset. Search “a training vessel stays at 13.”
Prior practice, Reels, assessment banks and Proctor are unchanged.

### Continue to the next unfinished Basics topic (v416)

Named steps remain freely tappable. If a learner finishes a late topic
first, Next finds the first unanswered topic ahead, or wraps to the
earlier unanswered topic when necessary. It no longer points to an
already answered check on the way to the summary. Tested by finishing
the vacuum topic first and still getting five correct out of six after
the deliberate miss on heat. The review remains explicit and Back,
original answers, retries, summaries and Proctor are unchanged.

### Why bubbles appear before the coil (v418)

The cycle lesson and earlier Reels locate the pressure drop, but their
checks do not ask why the remaining liquid cools. This Reel reuses the
visible metering-device cross-section, explains energy for the first
bubbles in the idealized model, then asks a fresh question. The next
four-Reel check keeps the existing cadence and asks what happens to
the remaining liquid in the indoor coil. [Copeland’s fundamentals, p. 31](https://media.copeland.com/6c9290aa-5a33-4c40-9e64-b16d00375bf1/AE101-Fundamentals%20of%20Refrigeration.pdf#page=31)
supports the explanation. No steady-state target, field procedure,
assessment item or changes to existing gate IDs.

### Ask Kelvin opens the lesson in one tap (v419)

A learner who asks where an AC sends heat and chooses the recommendation
now lands directly on the existing cooling-loop explanation, like
the Path button, rather than seeing a second Start learning prompt.
The recommendation resumes an in-progress lesson on its exact step;
closing restores the Ask Kelvin trigger. Shared class links and
the settings replay still have their orientation page. Questions,
narration and saved results are unchanged.

### What saturation pressure cannot tell you (v421)

The class notes introduce P/T gauges and the two-phase cooling loop.
Existing checks identify a saturation temperature or compare it with
a clamp reading. Core Drill 42 asks whether two sealed lab vessels
with different amounts of liquid can have equal vapor pressure.
It fixes the pure refrigerant and steady temperature, with liquid
and vapor present in both. Under those conditions, the pressure
does not measure the liquid amount. [DOE Fundamentals Handbook](https://www.navsea.navy.mil/Portals/103/Documents/NNPTC/Thermo/doe_htff_v1.pdf#page=60)
distinguishes saturation conditions from the liquid/vapor proportions.
Search “two sealed lab vessels.” This is a hypothetical comparison,
not a charging test. No changes to prior practice, Reels, or Proctor.

### End Basics with a real destination (v422)

If all Core lessons are finished and no draft is open, Basics results
offer Back to Path instead of a Continue to Core action that just
dismissed the results. If a saved Core lesson is in progress, Continue
still opens the exact saved example and returns focus to Path on close.
No changes to assessment, mastery, routes, or existing review choices.

### Use the lesson’s language to find practice (v424)

Search → Practice previously required a literal phrase from the question.
Queries such as “specific heat,” “gauge zero,” “heat rejection,” and
“saturation pressure” now find the existing cases that teach those ideas.
Literal question text still wins over topic matches, and every result
opens the exact original case. No new scored items, answer changes,
reordering of the drill pool, or changes to Proctor.

### Resume the exact cooling-loop part (v425)

Closing the first Basics explanation and returning from Lab used to
restart the in-card walkthrough at the indoor coil. Kelvin now saves
the current part and the original unscored heat prediction. Resuming
restores that spot silently rather than replaying audio. Replay still
starts at the first part intentionally. Lab and other diagram views
retain their independent controls; scored checks, narration and the
trace badge are unchanged.

### Review a missed heat-balance drill in My Study (v427)

If Core Drill 40 is missed, My Study can now teach the concept and ask a
different question. It holds outdoor heat rejection constant and asks
which idealized unit must remove more indoor heat when their compressor
inputs differ. The explanation reuses the cooling loop and the
[refrigerator energy balance](https://openstax.org/books/university-physics-volume-2/pages/4-3-refrigerators-and-heat-pumps).
Correcting it clears only the matching question from the retry queue.
The original drill, scoring and Proctor are unchanged.

### Raising gas pressure without shrinking its volume (v430)

Page 14 of the class notes connects pressure, volume, and temperature.
Boyle’s law practice already holds temperature steady. Drill 43 instead
holds volume and gas amount steady in an ideal-gas simulation. It tests
why a change from 20°C to 40°C doesn’t double absolute pressure: use the
ratio of the temperatures in kelvins. This is a single-phase gas example,
not a refrigerant saturation chart or equipment procedure. See
[OpenStax §13.3](https://openstax.org/books/college-physics/pages/13-3-the-ideal-gas-law).
Search “absolute temperature” under Practice. Existing questions and the
closed-book Proctor bank are unchanged.

### Keep the practice reading while checking a reference (v431)

Lab remembers the selected refrigerant, temperature range, curve position,
superheat/subcooling mode and pipe input while the learner visits another
Kelvin tab or Lab tool. The workspace is session-local; a fresh app launch,
lesson example and Reel still begin with their own defaults. The ESCO
reference, assessment chart, scoring and service-worker progress storage
are unchanged.

### Same gas, different boundary (v433)

Drill 43 tests a rigid chamber. The new Chapter 6 Reel explains one worked
example in that setting (300 K to 330 K, 100 to 110 kPa absolute), then
asks what changes if the container grows by the same proportion as the
absolute temperature. The fixed-amount ideal-gas ratio (pressure proportional
to temperature divided by volume) gives no change when the factors cancel.
[OpenStax Chemistry §9.2](https://openstax.org/books/chemistry-2e/pages/9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law)
supports both factors. The visual reuses the gauge glyph, not a saturation
chart. These are simulation readings; the Reel does not change Proctor,
the drill bank, scored lessons or existing Reel cadence.

### Resume an unscored Reel check after looking something up (v434)

Switching to Chart or another tab no longer closes the open Reel check or
erases the learner’s selection and explanation. State is kept only for the
current app session; choosing Back to reel and reopening the check starts
a new attempt. Manual notes still return to their original Reel action.
Questions, scoring, lesson progress and Proctor are unchanged.

### Separate vapor pressure from refrigerant weight (v436)

After a miss on Drill 42, My Study explains why two-phase equilibrium
pressure does not measure the amount in a vessel. The worked example
subtracts tare from gross weight; the optional transfer uses two vessels
with different tare weights, one with higher gross weight but less
refrigerant. The [DOE thermodynamics handbook](https://www.navsea.navy.mil/Portals/103/Documents/NNPTC/Thermo/doe_htff_v1.pdf#page=59)
supports the saturation distinction. The weighing example is hypothetical,
not a charging method or fill target. Only a correct follow-up clears
the exact miss; no score, Proctor or existing question changes.

### Carry the selected refrigerant into its P/T readings (v437)

Chart → refrigerant → Safety & pressure offers the existing ESCO reference
for that gas when published readings are available. Table and Curve share
the same source. Back returns to the actual safety row and closing returns
to the filtered directory; there is no second gas picker or nested sheet.
The general Chart reference and Proctor chart are unchanged.

### Water outside, refrigerant inside (v439)

The existing heat lessons teach that the refrigerant boils inside the
indoor coil. A new Reel applies phase change to room air: moisture can
condense on the outside of a coil below the air’s dew point. It shows
both fluids separately, explains a worked 60°F versus 55°F comparison,
and offers a new unscored check. The air’s dew point is not the blend dew
column in a refrigerant chart. Source: [DOE HVAC report, PDF p. 181](https://www.energy.gov/sites/prod/files/2014/03/f12/Non-Vapor%20Compression%20HVAC%20Report.pdf#page=181).
The temperatures are examples, not setpoints or diagnostic instructions.

### Return to the action that opened a reference (v440)

The shared study pickers, disclosures and P/T reference row explicitly
return focus to the opener. That remains true if a touch activates the
control without focusing it first. Reopening the original lesson still
uses its own saved example and answers. No changes to sheet navigation,
reference values, timing, questions or scoring.

### v443: Cylinder fitting rotation
Chapter 16’s shared “Left can be tight” preview compares right- and left-hand thread rotation with labeled, mirrored arrows. It does not depict the red band as part of a fitting, or use paint or thread direction to identify a refrigerant. This visual illustrates handedness only; the full cylinder comparison and practice scoring are unchanged. Sources: [AHRI Guideline K-2024, valve outlet connections](https://www.ahrinet.org/system/files/2024-04/AHRI%20Guideline%20K-2024%20%28I-P%29.pdf#page=8) (recovery cylinders), [Chemours A2L cylinder guide](https://www.chemours.com/en/-/media/files/opteon/case-studies/o-mwa2ls-moving-into-2024-with-a2ls-article.pdf#page=3) (disposable examples).

### v444: When the cooling coil also dries the air
After the ice example and “Why the cold coil drips” Reel, original Core Drill 44 asks students to interpret equal air-temperature drops with and without condensation. The Reel tests *when* droplets form; the Drill tests *what kind of heat was removed*. Search “coil dehumidification” to reach it. [U.S. Department of Energy, Residential Mechanical Precooling, printed p. 3](https://www1.eere.energy.gov/buildings/publications/pdfs/building_america/residential-mechanical-precooling.pdf#page=12) distinguishes temperature reduction from moisture removal. No service targets, question-bank transcription, or Proctor changes.

### v445: The three parts of a disposal record
Chapter 14’s disposal-record preview now distinguishes the recovery job, the monthly totals by refrigerant, and transfers for reclamation or destruction rather than showing a generic receipt. The illustration is a memory aid, not a required form; the worked 12 lb appliance example still gives the exact requirements. Type I and Type II paperwork previews retain their neutral icon so this particular disposal rule isn’t implied for them. Source: [40 CFR §82.156(a)(3)](https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(a)(3)).

### v446: An illustrated follow-up for a heat-transfer miss
Missing original Core Drill 44 now opens a targeted My Study review with the existing indoor-coil drawing. Instead of repeating the two-run drill, it asks which of the simultaneous phase changes gives up heat: water condensing on the outside, not refrigerant boiling inside. Only a correct follow-up clears that miss; no change to the drill result, assessment bank, or Proctor. [OpenStax on latent heat and condensation](https://openstax.org/books/college-physics-2e/pages/14-3-phase-change-and-latent-heat).

### v448: See what belongs at the check-in desk
The shared Chapter 4 illustration labels a photo ID, a four-function calculator, and a phone that should be put away. The phone has a clear prohibition symbol, so the distinction does not depend on color or a subtle slash. This is the existing closed-book example, not a universal packing policy; students should follow the proctor’s directions. See the [RSES EPA 608 proctor script, p. 1](https://rses.org/resource/resmgr/proctors/04.2025_epa_608_proctor_scri.pdf#page=1) for one published test-center setup, and [ESCO’s testing options](https://escogroup.org/Training/Epa608.aspx).

### v449: Cooling rate is not the amount of heat removed
The classroom notes end with 12,000 BTU/h per ton, and the existing Reel already covers the conversion. Original Core Drill 45 now carries the concept into time: a constant cooling rate of 24,000 BTU/h for half an hour removes the same total heat as 12,000 BTU/h for an hour. Search “cooling capacity over time.” This compares idealized heat-removal totals, not field performance or electrical energy use. [ASHRAE defines the ton of refrigeration as a cooling rate](https://terminology.ashrae.org/?entry=ton+of+refrigeration).

### v451: Use a known cooling rate to work out time
My Study now gives a missed cooling-capacity drill a short worked example and a separate retry. The original drill compares the total heat removed during two runs. The retry instead gives a heat amount and a constant rate and asks for the elapsed time. This is a classroom calculation, not a prediction of time for real equipment to cool a room. It uses the same [ASHRAE rate definition](https://terminology.ashrae.org/?entry=ton+of+refrigeration) as Core Drill 45 and does not add a scored question.
