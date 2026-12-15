# Kelvin refinement audit and pass plan

**Baseline:** production source at `760437a` (lighting pass, Dec 7, 2026).
**Scope:** Path through assessment and release readiness. This is a backlog, not
a claim that every screen or real iPhone behavior has passed. No app changes are
part of this audit.

## Use the same method on every pass

1. **Find the actual moment of friction.** Start at the same entry point as the
   learner. Observe what they see before the tap, what changes when they tap,
   and what remains after back, dismiss, rotate, or resume. Name the problem
   before styling it.
2. **Give one thing priority.** Use one primary task or visual. Shorten repeated
   titles, metadata, and help before shrinking important type. Keep just enough
   text to interpret icons, charts, states, and safety warnings. Essential
   context must survive without hover, color, or motion.
3. **Teach with a visible clue.** Show what changes on the machine or chart.
   Let learners predict, reveal the reason, then apply it in a different case
   without a hint. Learn and Exam share the same model and state; only the
   terminology changes. Sam is a trainee who can be wrong, not a narrator
   added to every lesson.
4. **Fix the shared role, not every instance.** Check the existing type,
   surface, icon, illustration, and motion contracts first. Keep page
   composition local where jobs differ. A vignette, technical plate, and
   interactive simulator are not interchangeable.
5. **Make motion explain direction or cause.** The glyph pulls back before it
   turns; forward and back differ. Native scrolling owns momentum. A small
   settle is interruptible. Never make logic or navigation wait for decoration.
   Check cancellation, focus return, and Reduce Motion.
6. **Prove the fix in context.** Capture a before and after; exercise the real
   controls on the smallest relevant viewport and a representative device.
   Preserve local drafts, results, assessment boundaries, and neighboring
   layout. Record what was tested, not what was merely intended.

## Verified findings and open decisions

| Finding | Evidence and status | Where to look |
| --- | --- | --- |
| **Reel controls clip at large text** | **Reproduced.** In Chromium at 320×568, set the root text size from 16px to 32px (200%) and open Reel. Multiple `Reel actions` buttons end at x=394–413 CSS px, beyond the 320px view. The main container still reports 320px scroll width because overflow is clipped. A page-level overflow assertion alone misses the bug. | `ReelFeed.jsx`, `reelFocus.css`; reserve stable space for actions and allow the title/controls to wrap. Keep the original snap behavior. |
| **The coached flow is not yet a course-wide pattern** | **Observed.** Chapter 6 has gauge → amber chart trace → unhinted comparison. Other Core missions still open with a text prediction and generally show the illustration at the clue. Preserve what works in Chapter 2; pilot Chapters 5 and 7 next rather than applying one template everywhere. | `CourseMission.jsx`, `PressureMissionBeat.jsx`, `FirstLesson.jsx`, `courseMissions.js`. |
| **P/T values need clearly identified sources** | **Source distinction observed, not declared an error.** The short Figure 2 study table uses R‑32 at 45°F = 133.1 psig and 50°F = 145.9 psig. The ESCO 2026 reference data used by the exam aid has 133.0 and 145.8 respectively. Do not “fix” this by overwriting a table or answer. Verify edition/source, label both clearly, and audit the question/aids that use each. | `LearningVisual.jsx`, `LearningPtTable.jsx`, `escoPt2026.js`, `StudyReference.jsx`, exam data. |
| **Not all overlays have the same implementation** | **Observed in source.** Search, general pickers and assessments use `ChoiceSheet`; Type lessons use `NativeSheet`; full-screen lessons use their own surface; Stories owns its native dialog. Shared colors and timing do not imply identical focus, keyboard, or Home Screen behavior. | `ChoiceSheet.jsx`, `NativeSheet.jsx`, `LessonPlayer.jsx`, `lessonDepth.jsx`, `StoryPlayer.jsx`, `App.jsx`. |
| **Offline smoke works, but physical iPhone release gate is open** | **Browser smoke passed** after one online load: service-worker control, offline reload, saved mission reopening, and opening a Story. Physical iPhone Safari vs. Home Screen, standalone status/home areas, screen-reader behavior, and cross-release cache updates are **not verified here**. | `public/sw.js`, `index.html`, `App.jsx`, `lessonDepth.jsx`, [release gates](apple-release.md). |
| **Requirements and release docs need a single scope statement** | **Observed.** README describes Type starter drills; Study Experience also describes Type lessons and a Universal simulator. Those practice features can coexist with Core-first scope. Reconcile the descriptions without calling the app a complete Universal curriculum or official question bank. | [README](../README.md), [study experience](study-experience.md), [release gates](apple-release.md). |

A narrow 200% text smoke did not find controls protruding horizontally on the
tested Path, Chart and Lab screen states, Search, Core Proctor, or the Type
chooser. It did not measure every label, overlay phase, keyboard position,
or text-contrast pair. Build and all 59 repository tests passed at this baseline.
Automated browser checks for these passes should be versioned and repeatable;
the repository's test command currently runs Node tests, not the browser sweeps.

## Ordered passes

### P0 · Protect the learning contract and the physical release gate

- **Device pass.** On a physical iPhone in both Safari and Home Screen, test
  a long Path scroll, open/close Chapter 6 and the Type sheet, open Search and
  type, move through a Story, and switch between tabs. Check edge-to-edge
  background, dock restoration, safe-area padding, keyboard dismissal, focus,
  and swipe/scroll isolation. Do not clear a learner's saved progress to update.
- **Offline update pass.** In a test profile, install online and save a draft.
  Cold launch in Airplane Mode, resume, browse a diagram and a Story, and
  reopen a saved practice session. Then publish a test build with a new cache
  name and verify migration without losing progress. Safari and Home Screen
  storage are not assumed to synchronize.
- **Data and rights pass.** Create a source ledger for the two P/T references,
  old vs. updated guides, official practice links, and study claims that depend
  on the edition. Record provenance and usage rights for art, tables, excerpts,
  and questions. No answer-bank or Proctor changes without a separately
  reviewed content correction. Keep closed-book tools, ordering, scores,
  and persistence as regression fixtures.

### P1 · Reflow, navigation, and discoverability

- **Reel first.** Reproduce the clipped action button, then fix the shared
  card header at 320 CSS px and 200% text. Keep the filter, Next button,
  card gap, and swipe cue distinguishable. Long feedback should scroll
  inside the active reel, and a swipe should still land on the next card.
- **Pass the same checks across the shell.** Test cold entry, optional
  certification info, quiet Path utilities, the end of the trail, Chart
  search/filter/reset, Lab pickers, and the Search keyboard; verify context
  after back/dismiss. Keep a larger 44 CSS px touch target as the product
  standard for frequent touch controls. Make non-text controls and chart
  axes legible in light/dark/contrast without reliance on a colored glow.
- **Overlay test matrix.** Record one test per family: picker → detail → back,
  Search → exact item, Compare Gases → picker → return, Type lessons →
  phase → back, and Story → close. Verify Escape, swipe-drag where provided,
  focus restoration, and no background scroll. Migrate the legacy Type sheet
  only if a real-device or accessibility finding justifies it.

### P2 · Expand the visual lesson pattern without adding noise

- **Chapters 5 and 7 next.** Connect the loop and gauge readings to Chapter 6
  using the existing pages 3–4 walkthrough. One opening task per screen;
  explain the active coil, chart row, or clamp only when it answers the
  question. Save mid-case and resume in either lens. Keep “Read the full
  chapter” and the direct chart/diagram shortcuts.
- **Progress that means something.** Keep completion, first-try application,
  and delayed recall distinct. Show the most useful next action after a miss.
  Do not add a second badge screen, artificial streak pressure, or a character
  to every tab. Let one short interaction establish the pattern before moving
  on to ozone, safety classes and blends.
- **Do not invent evidence of speed.** Use the prior printed-page comparison
  and established worked-example patterns to decide what to prototype.
  Capture the tap path and what is visible before feedback, not claims about
  learning speed or retention that haven't been measured.

### P3 · Artwork and motion engineering

- **Art catalog pass.** Inventory the 34 reusable vignettes, 10 Core reference
  topics, six Type equipment art variants, and live Lab scenes. For each,
  record intended teaching cue, reference, where it appears, and a readable
  static description. Reuse a named diagram when the cue is the same; keep
  richer reference geometry and simulation state independent. Check
  320px labels, contrast, color-independent line/shape vocabulary, and
  keyboard equivalents for interactive SVG parts. Prioritize heat flow,
  P/T lookup, gauge vs. clamp, and vacuum interpretation.
- **Color/material pass.** Preserve plum/burgundy canvas and continuous
  home-area paint. The Lab art light, Reel art wash, and spotlight halo are
  local. No extra layering on Chart rows, dense reading cards, or Proctor.
  Keep the amber straightedge and existing refrigerant-column cues. Audit
  computed colors on actual adjacent surfaces, not token hex values in
  isolation. Leave high-contrast and reduced-transparency paths solid.
- **Motion and performance pass.** Reuse `motion.css`, `useIconTurn`,
  `usePhaseReveal`, and the shared exit fallback before inventing a new
  curve or timer. Keep Story reading time and lab physics separate from UI
  easing. Test interruption, repeated taps, and preference changes;
  measure the Path/Reel scroll and active SVGs on a real iPhone before
  adding blur, more animation, or a continuous 3D scene.

### P4 · Coverage and release

- **Core-first scope stays honest.** After the visual Core passes, map the
  Type I–III lessons, drills, and Universal simulator to learning objectives.
  Flag unverified or missing coverage and validate primary sources rather
  than filling gaps from an unofficial exam bank.
- **Release checklist.** Reconcile product claims, content rights, verified
  accessibility behavior, and the PWA vs. native path. Do not call the web
  release an App Store submission or award entry. See [Apple release
  readiness](apple-release.md) for the separate gates.

## Acceptance checklist for each merged pass

- User journey and baseline build named; before/after reviewed.
- Works at 320px and a representative current iPhone width; 200% text is
  tested separately. Check clipped controls by element bounds, not only
  page scroll width. Legitimate data-table scrolling is local and labeled.
- Touch, keyboard, focus return, Reduce Motion, and interrupted actions
  checked; no key information requires a hover, color cue, or animation.
- App keeps the same reachable lessons and saved progress. Verify impact on
  P/T sources and closed-book behavior when a change shares those components.
- Unit tests and production build pass; note device/browser and actual limits.
- A distinct pass can be reverted without undoing unrelated design work.

References: [Apple Layout](https://developer.apple.com/design/human-interface-guidelines/layout),
[Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials),
[WCAG Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow),
[WCAG Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast),
[EPA Section 608 test topics](https://www.epa.gov/section608/test-topics).

### Pass log · Reel reflow

The Reel header and its actions can wrap without shrinking the text. The
icon-only actions maintain a 44px target; the feed keeps a usable vertical
scrollport without requiring its minimum height to scale 1:1 with text.
Check 320×568 at 200% by measuring each button against its own card, opening
and closing Actions and Details, and using Back after a quiz. Keep native
swipe and mandatory snap; tall feedback can still be read in the active card.

The 200% screenshot also exposed crowding in the shared mobile dock and
header. Treat large-text chrome (including truncation of dock labels) as a
separate shell pass rather than hiding tab names or changing other pages as
part of the Reel fix.

### Pass log · Mobile header and dock reflow

The regular-width dock remains a four-tab capsule. When its usable width is
small relative to type, the same labels and controls reflow into two rows.
The active highlight follows the selected cell; Search stays detached, and
the compact dock still expands without moving keyboard focus away from
the selected tab. Header icon targets stay 44 CSS px rather than scaling with
the type. Learn and Exam grow within the space left between them.

Verify by measuring the entire label and target, not just page overflow.
Try 320px at 200%, all four tab positions, Search open and close, the safe
bottom inset, and keyboard expansion. Repeat at regular size to confirm the
single row survives. Physical iPhone Safari, Home Screen, and VoiceOver
remain separate release checks.

### Pass log · Drills assessment presentation

The iPhone screenshot shows the Core **Drills** sheet, not a Proctor run.
A topic selector, three external practice links, a confidence control, and
a footer that repeats the question count compete with the actual question.
The fixed footer also leaves a limited first view of the answer list.

In the next assessment presentation pass, give the stem and choices the
visual lead. Make the current topic and progress compact, group external
sources behind one clearly named optional entry, and retain the confidence
choice without giving it more visual weight than the answers. Keep the
question area independently scrollable, the footer clear of the safe area,
and the controls usable at 320px with 200% text. Reuse Kelvin's type,
surface, and motion roles; no decorative glow on questions or answers.

This is a presentation pass, not an assessment rewrite. Verify the same
Drills questions, option order, feedback, confidence recording, progression,
and saved state. Keep Proctor's closed-book aids, questions, flags, results,
and scoring unchanged. Check that external study links remain reachable
in Drills and do not appear during a closed-book run.


The Core Drills presentation now has a compact topic picker, one Resources
entry, one question counter, and a quiet confidence selector. Resources
are a different view in the same sheet; Back or Escape restores the same
question and the Resources trigger. The former three external links are
unchanged destinations, not visible during Proctor. Proctor keeps its
existing toolbar, flags, reference aids, questions, and scoring.

### Pass log · Path checkpoint orbs

Path stops use the same topic icons and color roles as the study tools.
A check still means a remembered or applied lesson; the amber retry icon
still means more practice. The current-step outline and scroll spotlight
keep their separate cues, so color is not the only way to read progress.
Contrast preferences flatten the orb finish without removing the glyph.

### Pass log · Make the review badge actionable

The lightning badge counts due lessons and saved Core questions. The
default Drills view now shows the matching review actions and counts only
when there is work to do. Memory Refresh opens the existing lesson recall
sheet; Retry missed questions opens the saved questions without revealing
old answers. Completing reviews updates the badge. Proctor is unchanged.
The review shortcuts now use the same translucent sheet-list material as
Resources and Study Options, with its solid accessibility fallback.

### Pass log · Core bench and release recheck

- P0: Two built releases with different JavaScript filenames were served at
  one origin. After an online install, a real Chapter 6 draft reopened
  offline and a Story played. An online worker update retired the old cache;
  the new build then cold-loaded offline with the same answer and revealed
  step. This was Chromium, not standalone iOS. The physical Safari/Home
  Screen, VoiceOver and performance gates are still open.
- P0/P4: [Source and rights ledger](source-ledger.md) distinguishes the
  printed Figure 2 teaching table, spot-checked 2026 chart values, and
  external practice. The lesson labels the study table; no chart cells,
  questions or scoring were changed. Type coverage and rights are separate
  from simulator availability or an App Store submission.
- P1: Rechecked Compare Gases (same sheet, picker/back, focus and Lab reuse),
  Type diagrams and phase navigation, and Search/dock at 320–430px and large
  text. No migration of the Type overlay without a reproduced interaction
  fault; physical keyboard/inset behavior still needs device testing.
- P2/P3: Chapter 5 shows a neutral two-coil scene, then traces heat into the
  indoor coil and out of the outdoor coil. Chapter 7 shows a gauge and
  clamp, then distinguishes their readings. Each keeps the question before
  the reveal and the original, unhinted transfer. The art has static
  descriptions, clear labels, existing color/motion roles and Reduce Motion.
  Later Core visuals and the full motion/art inventory remain open.

### Pass log · P/T feedback follows the active reference

The Core R-32 lookup explanation now names the 2026 chart and its 133.0 psig
row. Chapter 6 still teaches with the printed Figure 2 example (133.1 psig).
The assessment prompt, 45°F key, tables, and scoring are unchanged; a test
guards the source split.

### Pass log · Visual-first Core complete

Chapter 2 retains its equipment mission and Chapters 5–7 keep their existing
bench scenes. Chapters 3–4 and 8–16 now open with a short visual situation.
The clue changes that same scene and labels what matters; a new example
then checks transfer without the clue. Ozone versus warming, safety codes,
blend endpoints, and the solid-versus-dashed vacuum traces have distinct
shapes or labels, not color alone. Full chapters, diagrams, existing drafts,
delayed recall, exam content and scoring are unchanged.

Kelvin stays a PWA. Alexander is already testing on a physical iPhone;
the screenshots he reports are real-device evidence. The browser sweep
adds repeatable narrow/large-text and keyboard checks, not a claim that
every Safari, VoiceOver or standalone case has been tested.

### Pass log · Type I lesson-to-practice path

Type I keeps its five lesson IDs and 27 practice questions. Each lesson
starts with a visual and reveals one clue before its original check. At
completion, the learner can move to the next lesson or a matched case in
Drills. Closing the case returns to Type I. The check and diagram state
still resume locally. Core and the assessment banks and scoring are unchanged.

Recovery choices were checked against [40 CFR § 82.156(b)](https://www.ecfr.gov/current/title-40/chapter-I/subchapter-C/part-82/subpart-F/section-82.156):
use the recovery equipment date, distinguish working and nonworking
compressors on newer equipment, and keep the 4 inches Hg vacuum
alternative separate. [EPA safe-disposal guidance](https://www.epa.gov/section608/stationary-refrigeration-safe-disposal-requirements)
distinguishes the signed statement from a qualifying regular-supplier
contract; a sticker does not verify recovery. This completes the Type I
learning flow, not an exhaustive audit of every EPA test topic or a change
to the native app plan.

### Pass log · Type I trail and full P/T browsing

Path defaults to Core and has a Type I switch. Type I reuses the winding
trail and topic orbs with five tappable checkpoints, its own progress, and
a direct resume action. Core, Type I and their saved state stay separate.

The scanned manual p. 16 is a 26-entry refrigerant directory, not a
saturation dataset. The separate ESCO 2026 P/T chart has 18 refrigerants
(16 overlap the directory). Chart and Lab now offer its per-gas Table and
Curve, including bubble/dew channels, vacuum readings in source units, and
visible missing values. The ten directory-only refrigerants are named but
show no curve or table values. Manual Figure 2, the four-gas teaching lab,
and Proctor remain separate with their original numbers.

### Pass log · Compact trail and reference controls

The Core / Type I and Curve / Table switches now use Kelvin's shared
compact segmented control. A 32px visual pill sits inside two 44px
minimum targets; the labels keep their text sizing and the solid
appearance alternative. The expanded P/T reference uses existing
materials and refrigerant identities. Its table and curve share the
selected temperature, and the amber table straightedge has a text arrow
as well as color. The printed figures, pressure data and exams are untouched.

### Pass log · Trail and sheet layout review

- **Path:** Core stays the default. All three Type trails use real lesson
  waypoints and resume actions rather than placeholder roadmaps. A draft in
  one Type no longer replaces a draft in another. Path browsing does not
  reclassify a lesson, set a score, or change Core progress.
- **Chart:** Removed the competing P/T buttons seen in the iPhone screenshot.
  One P/T entry opens the worked example. The manual table, teaching curve and
  full 2026 reference live under **Chart tools** in that sheet. Moving back
  restores the button that opened each view. Boiling points remain their own
  tool; they are not the same as a pressure-dependent saturation curve.
- **Study sheets:** The diagram directory now uses the same translucent
  list treatment as Search, Resources and Study options.
- **Review:** Chromium sweep included Path, Story browsing/player, Study
  options and Quick Round; Search entry/results; Reel feed and action sheet;
  Chart, compare, P/T phases and boiling points; Lab and the tool picker;
  Drills, Resources, Proctor and its chart. Checked at 390px dark, 320px
  light with 200% text, and 430px tinted. This does not claim every content
  combination, physical keyboard, VoiceOver or standalone iPhone state.

The visual review also moved Lab's full P/T reference below the teaching
curve so the gas that controls the active exercise comes first. Search
keeps two lines of secondary preview instead of competing with the result
title; exact drill stems and visible badges are not shortened.

| Surface | What to keep watching |
| --- | --- |
| Path and Type lessons | One resume action; separate course state; no extra action in the ribbon. Type II/III trail access does not imply their curricula received Type I's visual rewrite. |
| Reel and Story | Preserve the swipe cue, one focal visual, same-sheet actions and return location. Evaluate whether a persistent progress cue adds anything before adding it. |
| Chart, Compare and Lab | Keep tools distinct from filters and charts solid. Next visual pass should check first-viewport hierarchy on the remaining equipment illustrations, one stage at a time. |
| Search, Study and assessment | Keep text, focus and dismissal usable with the keyboard; leave the question, scores and closed-book aids untouched. Verify iPhone standalone behavior from device feedback. |

### Universal Path and a shared P/T plot

- Universal is a guide through the existing Core, Type I, Type II, and Type III trails, not a fifth course. Its main action resumes unfinished work; once the four trails are complete, it opens the existing Universal practice exam. Choose any trail directly from the same view.
- The simulation and the published lookup previously had independent layouts and different color keys. They now share axes, series identities, touch scrubbing, and a keyboard-operable slider. The two stay separate for accuracy: the practice curve can interpolate between teaching anchors, while the 2026 reference opens on its exact table and the optional curve selects only published rows.
- Chart visual direction: use restrained tints, quieter grid lines, and a guide line tied to the current reading. Liquid and vapor are distinguished by solid vs. dashed marks as well as color. Decorative motion respects Reduce Motion and never moves known values between readings.
- Still open: apply this visual clarity to the remaining equipment illustrations one at a time; validate PWA gestures on physical iPhone without replacing existing assessment or manual data.

### Four tracks, one Path; depth without distorted data

- Universal stays an exam destination. The Path switch shows the four actual study tracks with equal touch targets, and the mission card carries learners to their next unfinished track.
- Type I–III use the same mission hierarchy and winding waypoints as Core. Their own lesson order, saved progress, and equipment context stay intact.
- The P/T chart uses a softly lit plot surface and a dimensional selection marker. Its axes, actual data position, line style, and touch mapping remain flat and unchanged. This adds depth to the material, not to the numbers.
- The pipe math controls add a Kelvin-drawn cutaway of the clamp on the selected coil's outlet. The flow cue plays briefly on mode change; Reduce Motion shows the same location and direction without movement.

### Type II pilot: Read the work order

- One visual decision first: two systems with the same charge, but only one refrigerant circuit was joined on site. Selecting a work order exposes the physical clue and explains why weight alone is insufficient.
- The original quick check is a new equipment case, not a repeat of the pictured choices. The finish screen offers the next lesson or an existing matched drill. Existing question IDs, saved answer choices, and exam scoring are unchanged.
- Scope: first Type II lesson only. Review the flow on iPhone before applying the pattern to other Type II or Type III lessons.

### Type II: Find the right row

- Match a 180 lb high-pressure work order to the 2020 recovery-equipment column in an interactive excerpt of 40 CFR § 82.156(a), Table 1. Highlight the right cell after a choice and explain why zero vacuum does not mean skip recovery.
- Keep the existing 240 lb quick check as transfer across the 200 lb boundary. Link the existing medium-pressure 210 lb drill as another case; no answers, official reference data, or exam logic changed. Previously saved lesson/check drafts remain valid.

### Type II: A top-up isn’t a fix

- A qualitative service history shows two top-ups and repeat loss. Learners choose the next move, then see why repeat loss calls for investigation rather than another blind top-up. The diagram deliberately has no measured values or implied annual leak rate.
- The optional Section 608 notes state the refrigerant and charge scope before showing the thresholds in § 82.157; AIM Act applicability is separate. The existing commercial-refrigeration check and matched comfort-cooling drill retain their original wording and scoring.
- Shared Type II guide wiring now handles prediction persistence, reveal/reset, and matched-drill routing for the three visual lessons.

### Type II: Know what full means

- Match two pieces of a work order: the amount added on this visit and the system's documented full charge. A proportional bar and the worked fraction show which number belongs underneath. The refill percentage is explicitly not an annual leak rate.
- The four full-charge determination routes remain behind a disclosure based on 40 CFR § 82.152. The original no-hint denominator check and existing recovery practice are unchanged; only this lesson's entry and practice handoff are new.

### Type II: Make the repair count

- A service ticket tells one story: the leak was repaired without opening the circuit and the initial test passed. Learners choose whether to close the ticket. The reveal adds the missing follow-up and both records.
- Optional notes distinguish when the repair clock starts from when the follow-up is due, within the covered § 82.157 scenario. The existing quick check and linked retail-rack practice keep their original answers. Proctor and reference tables are untouched.

### Type II: Two tanks, two jobs

- Pick a route before either vessel is named. The original cutaways reveal the receiver after the condenser and the accumulator on the compressor return. Text makes the distinction independent of color or shell shape.
- The original quick check still tests compressor protection without a visible hint. The linked practice case asks about receiver storage, not the same question.

### Type II: Separate the leak

- The last Type II lesson shows the split between leaking and nonleaking portions. The exception is not a shortcut for the whole system; the isolated nonleaking portion still uses its applicable Table 1 level when opened or disposed of.
- Notes link to § 82.156(a)(2) and identify the conditions and pressure ceiling. The original check asks about the nonleaking part; the existing linked drill flips the question to the leaking part.
- All seven Type II lessons now have an interactive first decision and lead to an unchanged recall check and a related drill. Type III remains next; existing assessment behavior is unchanged.

### Type III and release reliability

- All five Type III lessons now open on a visual prediction. The series covers air entering a low-pressure shell, vapor remaining after bulk liquid recovery, the direction of heat transfer and freeze risk, approved warming rather than shop air, and pressure rebound as refrigerant leaves oil. Existing checks, drill banks, scoring, and saved answers stay intact.
- Missing links have a stand-alone page with a real 404 status on the host; missing assets no longer masquerade as the app. The offline worker pairs a cached shell with its hashed assets, retains the quick-round entry, and uses that shell for a temporary server error at home. The React recovery screen offers both retry and reload without touching saved work.
- Equipment illustrations are built as a separate, preloaded bundle so the main entry can stay smaller without delaying offline use. The design checks enforce normal-text contrast for opaque reading/status roles and protect regular body type and the 16 px search field minimum. This is not a blanket contrast certification for translucent glass.
- Verified rollout gates: a draft saved in the prior release resumes and completes offline after the update; Type III route, Quick Round, P/T controls, Core Proctor and Universal practice still work. Physical iPhone Safari/Home Screen remains the device check, especially keyboard and safe-area behavior.

### Illustration and motion refinements

- **Read the work order** uses the two illustrated units as the choices. This removes the two duplicate text buttons. At larger text sizes each choice stacks with its art beside its label; the selection reveals and traces the meaningful pipework using the shared, reduced-motion-aware timing.
- **Moisture vs. Leak** shows suction direction while the pump is connected and keeps the physical hose visible when flow stops. Plot labels are larger and the moisture example is explained in a wrapping legend, not printed over the curve.

### Motion and illustration pass across Lab and lessons

- The cooling rig highlights the part being explained, traces one continuous cycle, and connects the teaching pressure to the actual gauge needle. Removing duplicate controls made the illustration the control without removing keyboard access.
- Ozone shows the same atom moving between labeled endpoints; the safety illustration shows flame spread rather than a taller shape. Manual steps are readable with motion off, and automatic motion stops when the illustration is out of view or the tab is hidden.
- The refillable tank puts the control beside the level and inlet feedback. The disposable fitting visibly seats in the indicated direction, with a static result when animation is reduced.
- The work-order lesson, Lab sorter, and Reel case use the same AC cutaways. The four sorter answers reflow at larger text sizes. Story and lesson exits start from the actual interrupted pose; a resting finger pauses story advance.
- P/T scrubbing normally applies at most one pointer update per frame and commits the final pointer position. Vertical swipes over the plot stay scroll gestures. Curve geometry stays cached per refrigerant/range and the result no longer re-enters on every reading. Published rows, calculation anchors, and exam behavior are unchanged.

### First lesson to a short round

- Story playback holds until the reading touch ends, even after the browser takes over a vertical pan. Swipe direction still uses Pointer Events and does not block native scrolling or zoom.
- After a successful first mission, the next lesson remains primary. A secondary shortcut opens the existing mixed Core Quick Round and restores focus on dismissal.
- The round names the topics missed, in learner-facing language. Question selection, answer keys, scoring, and both proctored exams are unchanged.

### A second chance on the idea you missed

- Quick Round results link each wrong answer to its own illustrated clue and a different, ungraded example. The same sheet returns learners to their original score and then Path. The pressure examples use the existing plot and published chart rows; no need to find the right curve in Lab.
- The first untouched round launched from the first lesson begins with the equipment rule the learner just used, then previews two broader Core topics. Saved rounds, direct entry, later adaptive rounds, and both exams retain their existing behavior.

### Quieter recent views

- My Study puts the next action and due reviews first. Progress and recent
  scores share one optional pane in the same sheet. Backup options are an
  existing Settings destination, no longer a full block on the first view;
  choosing a file replaces those options with a confirmation and a back caret.
- Kelvin Guide keeps its entry choices, the ask field, and one answer at a
  time. No repeated headline, question echo, or second set of suggestion
  chips. Notification settings show the relevant state once.
- Refrigeration Basics keeps the same sheet and uses the shared, reduced-
  motion-aware transition between a visual, its check, and the result.
  The full chart remains optional; no scoring or curriculum changes.
- Keep smaller shared type roles for supporting copy; keep text inputs large
  enough for mobile focus. Do not shrink exam stems or chart data globally
  to make screens look quieter.

### December 10 regression and materials pass

Compared the 22 Kelvin commits after `1993d7a` through `2c5b4f8` (U.S. Eastern date) with the app before that sequence. The published Core drill and exam banks, official P/T tables, refrigerant catalog, certification tracks, and Core manual passages were preserved. The Chapter 9 introduction deliberately changed how it explains the chlorine cycle; its UV-B health and environmental context is still available directly from the lesson. The original closed-book rules and scoring remain separate from teaching UI.

Use canvas glass on the outside of guided practice and short answer cards, and a light wash for grouped rows on top of an already blurred sheet. Keep table rows, plots, answer choices, and accessibility fallbacks legible. Short refrigerant detail sheets size to their content under the phone cap, while the search and assessment sheets keep independent scrolling layouts.

A Core mission now remembers that the learner opened practice even before their first answer. Earlier drafts still resume based on a stored answer or later step; the storage key and backup format did not change.

### Illustration readability

The compact Chapter 9 illustration shows the two reactions using atoms as well as formulas. Its live Lab version waits for Play or a step tap; reduced motion retains all four frames without autoplay. The study P/T vignette reuses the Figure 2 row from the existing data module. It displays 45°F and 133.1 psig and stays visible in the full Chapter 6 lesson, before the transfer prompt. This is not the official exam chart. The vacuum vignette labels the axes and separates moisture from a leak by line shape and dashing as well as color. No quiz questions, scores, or threshold values changed.

### December 12 teaching motion pass

- Cooling loop: selecting a part traces its outgoing pipe once. Gauge
  selection highlights the existing reading without moving the needle;
  only switching the simulated measurement changes it. Clamp selection
  traces both pipe-to-probe connections.
- Standing vacuum: the wheel follows a horizontal turn directly and
  leaves vertical touch gestures to native scroll. A brief cue at the
  trace tip and a persistent status label pair valve closure with the
  plot. Reduced Motion retains the plotted observations and status but
  not the pulse. Chart values, time, and diagnosis behavior are unchanged.

- Reel chrome: keep the content inset steady when the toolbar folds away.
  Its snap destination can move with the visible controls without shifting
  the outgoing card under a finger; the edge bleed still follows the toolbar.

### Path at larger text and a reference for Ask Kelvin

The first-visit Path headline and supporting line are shorter so Start basics
and the secondary Ask Kelvin action remain reachable above the dock at
320 px / 150% text. The full Heat & Refrigeration Basics title remains in
the lesson. The artwork still follows the actions when space is tight;
the change does not shrink type or targets.

[Alinea Invest's Allie screenshot](https://www.alinea-invest.com/press/top-mobile-investing-apps-in-2026)
and [Apple's editorial screenshots](https://apps.apple.com/us/iphone/story/id1821559513)
are references for aided UI, not a palette change: a short answer, one
relevant visual, and one clear next action. For Kelvin, that means a brief
answer, a diagram when it clarifies the topic, and a direct lesson action.
The existing offline guide, palette, and navigation remain unchanged.
