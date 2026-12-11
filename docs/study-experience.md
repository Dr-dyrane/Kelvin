# Kelvin study experience

- `App.jsx` coordinates routes, overlays, and persisted study state.
- `studyNavigation.js` owns the tab list and each compact dock action. `MobileDock.jsx` renders the same routes and manages scroll minimization.
- `syllabus.js` and `refrigerants.js` hold the shared lesson and chart data. `studySelectors.js` derives the Next Lesson, reels, chart filters, and Search results.
- `LessonPlayer.jsx` owns lesson interactions. `lessonProgress.js` distinguishes a completed lesson, an answer that needs practice, and a later successful review.
- `ExamSheet.jsx`, `examBank.js`, and the reference chart are the closed-book practice boundary. Keep game UI and rewards outside that surface.
- `tokens.css`, `typography.css`, and `motion.css` own presentation roles shared across screens.

Run `npm test` for the study and navigation rules and `npm run build` for the PWA. For changes to the learning flow, also smoke-test Chapter 2, pause/resume, the four compact dock slots, Search with the keyboard open, and the 25-question Proctor chart on a narrow screen. Keep existing persisted progress and offline behavior intact.

For the first game prototype, work with one short lesson end to end. Track what the learner can apply in a new example and what they remember later; don't treat a tap, screen view, or time spent as mastery.

## Surface rules

- Keep the plum and burgundy canvas continuous. Lesson copy, illustrations,
  answer choices and reference charts preserve readable content surfaces.
  The canvas cards use shared frosted material in Light and Dark, with
  a solid tonal counterpart in Contrast and Reduce Transparency.
- Use regular glass for floating navigation and actions (dock, lesson
  continuation, Search field and dismissal). Prefer one material per group.
  Keep keypad and gauge controls within the content surface.
- Keep the sheet body dense enough to read. Let content scroll beneath the
  lesson action, with space at the end and a scroll-edge fade for legibility.
- Reduce Transparency and the contrast theme fall back to solid controls.
  Proctor uses the shared toolbar and surfaces, but keeps the same question
  bank, no answer hints, the same aids, and the same scoring.
- Lab and Chart use native pickers for choices that don't need to be visible
  all the time. Lab initially mounts one visual, with P/T math behind a
  disclosure. Proctor mounts only the question or one reference panel.

## Chapter 2 mission pilot

- Start on Path with the mission; the fridge warm-up remains optional.
- Predict with the two matching-weight machines, trace the field-connected
  pipes, then answer a different equipment case before seeing the explanation.
- A first-try transfer earns the Path checkpoint; simply finishing still
  lets learners continue. Repeat runs use other cases before repeating.
- Retain saved steps and answers and never backfill a checkpoint from old
  completion records. After at least 24 hours, ask a different recall
  question; only success records Remembered. A saved lesson takes priority
  over the suggestion to recall, and recall can be skipped.
- Small-appliance examples follow the EPA Section 608 definitions. The
  Proctor bank, assessment tools and scoring are outside this pilot.

## Core missions beyond Chapter 2

Chapters 3–16 default to a short prediction, a clue, and a separate check.
Existing full-chapter drafts resume in the original player; new missions
also offer the full chapter. Only the first attempt at a transfer case
can earn Applied. Another successful, delayed answer earns Remembered.
Path recommends the newest saved draft first, then an available recall
check, then the next chapter. Recall is optional. No cloud profile or
streak is needed.


## Type practice and references

Open a Type from Path or Drills. Each Type now has 27 independently authored
questions, with feedback and primary references. Its progress stays on the
device and is separate from Core and closed-book results.

Drills links to a third-party 100-question mock hosted on the author's
site. The PDF opens externally; Kelvin does not store or reproduce it.
The mock is independent practice, not part of ESCO's question sets or
Kelvin's closed-book Proctor.

Core is the default study route through printed page 16. Core Drills names
the external sources separately: ESCO’s official 10th-edition practice
landing page, the independent online Core set, and the third-party mock
PDF (Core is its first section). Publisher pages show their own questions;
Kelvin does not import the external practice sets into its drills.


Core Drills includes a 25-item **New Core cases** set in its selector and
in the full Core practice pool. The cases are original, cover the first
16 chapters, and link to a primary source and the relevant Kelvin lesson
after answering. The separate 25-question closed-book Core Proctor
continues to draw from its original 44-item pool.

## Universal study path

Path keeps Core as the first recommendation. Under **Choose your equipment**, learners can open any Type, resume an unfinished lesson, or take the separate four-section practice exam.

- **Type I · Small appliances:** equipment identification, recovery targets, safe disposal, service access, and flammable refrigerants.
- **Type II · Pressurized systems:** classification, the evacuation table, leak-rate scope, full charge, repair and verification, system components, and recovery exceptions.
- **Type III · Low-pressure chillers:** inward leaks and purge units, absolute recovery pressure, freeze prevention, leak-test safety, and oil service.

The lessons open with everyday explanations. Six original SVG equipment diagrams show cause and effect on tap, with a static reduced-motion state. Each lesson has a short recall check and a primary reference. Each Type has 27 independent practice questions. Kelvin does not bundle the ESCO manual or copy its art or questions into this expansion.

The separate Universal simulator draws 25 questions per section, requires 18 in each section, and saves flags, answers, and position locally. The P/T chart and basic calculator are its only reference tools. It does not change the existing Core practice test or its score history.

### Quick round

`Path → Study options → Core practice → Quick round` opens three short, source-linked Core cases in the phone bottom sheet. It picks across different topics and gives recently missed topics priority, using a different case when available. A completed set doesn't repeat its exact questions in the immediately following round. Explanations appear after an answer; feedback doesn't certify mastery. In-progress answers and recent attempts are stored on the device. No streaks, timers, or changes to either practice exam.

### Universal results and badges

After submitting, the results offer one review. A lower-scoring section with answered misses takes priority; repeated misses on a mapped topic direct the learner to that topic's existing lessons and a separate practice question. Skipped questions affect scores but don't count as evidence of a misconception. Review feedback never appears during the closed-book run and doesn't change the score.

Badges mark a passed practice section, all four passed in one attempt, or a first-try correction on a fresh review question. They stay on the device and are available under Universal results or Study options. They aren't certification or evidence of delayed retention.

### Reliability pass

Phone tabs keep their own scroll positions for the current session. Open a new tab at its top; return to the place left in a visited tab. Search opens the specific question and keeps the answer out of the search listing. Learn and Exam remain available offline after the app is cached. Type lesson drafts preserve the diagram, question order, and selected feedback.

Share `/?quick=1` to open the existing Quick Round sheet directly over Path. The link is consumed once; closing the sheet or refreshing does not reopen it. Quick Round is also available from the first Study options view.

## First visits and offline study

Path’s **Need a hand?** link and the Study menu open Kelvin Guide. It runs
entirely inside the app with three quick starts, plain-language lookup in
Kelvin’s bundled lessons and refrigerant chart, and actions that open the
actual next lesson or tool. Questions are not saved or sent anywhere; out-of-
scope requests get a clear fallback, not a guessed answer. Keep action IDs
mapped to real routes as the app grows.

The launch screen is part of the HTML shell and uses an inline mark and
system fonts. It shows when loading takes time, respects Reduce Motion, and
is removed when the app mounts. After the first successful online install,
the service worker can open the saved shell offline. A device that has never
loaded Kelvin still needs internet once.

## Refrigeration basics

The Core card and Guide open a focused lesson built on the existing printed
pages 3–4 walkthrough (cooling cycle, P/T chart, gauges). The optional
`/?basics=1` class link starts there directly and works after the app is
cached. Each picture is followed by one new example and immediate feedback.
The reference walkthrough keeps its direct step controls. The checks
are original practice, not claims about an instructor’s quiz or the ESCO
question bank. A session result is not proctor credit or durable mastery.

### A later-day memory check

A Quick Round miss puts its exact Core concept in the next-day queue. Same-day
correction and its badge do not mark the Path concept Remembered. On a later
local date, Path offers an unused example with no hint before the answer.
Only a correct answer to that example earns the concept-specific marker.
An unsuccessful example stays missed in ordinary review; another delayed
check is offered only when an unused example exists. Memory checks are stored
with local progress and included in backups; they do not change exam scores,
weekly Quick Round counts, or whole-chapter mastery.

### Rotatable cooling cutaway

Refrigeration basics starts with a small native SVG projection of an original
split-system model. Drag horizontally or use the turn buttons; follow
evaporator → compressor → condenser → metering device through one closed
path. The model uses actual depth coordinates but no WebGL or asset fetch.
The controls remain usable with Reduce Motion, and the short directional
pulse is disabled in that mode. This is a teaching schematic, not service
instructions; the existing Cycle and Gauges tools are unchanged.
Cooling roles follow the [DOE cooling reference](https://www.energy.gov/sites/prod/files/2016/11/f34/HomeCooling101.pdf).

The first time the model reaches the condenser, the learner predicts where
the heat goes. The outward heat arrow and moving pipe trace wait until an
answer. Both choices get the explanation that heat leaves and refrigerant
stays in the loop. This prediction is ungraded and separate from the
walkthrough questions and exam.

The guided Refrigeration Basics cooling model also offers an optional trace after the four parts have been shown. The markers follow the model as it rotates. A clean four-part run earns one local Cooling loop badge; a run with a miss still lets the learner finish and retry from a new angle. The guided quiz and exam results do not count this exercise.

On Path, the Oath trail uses scroll position to ease the lesson orbs through depth without moving their touch targets. One label takes focus at a time; the nearby orbs remain visible, connected by the ribbon. The browser still owns scrolling. A small optional settling motion only runs after a nearby vertical gesture stops. With Reduce Motion the trail is flat and lesson labels stay visible.

The Core trail pilots camera travel in Unit 2 only. The camera looks ahead along the ribbon and the illuminated ribbon bends with scroll progress, while its endpoints remain registered to stationary lesson controls. The original trail remains available without the projection asset or with Reduce Motion.

Use one teaching idea and its illustration before practice. A checkpoint preview introduces the idea and opens the lesson from its footer. The longer lesson keeps the opening explanation visible, with optional live diagrams, glossary, and shop notes in sheets. Guided Core missions show the idea before the ungraded case; scored questions and saved-progress formats are unchanged. Continue sits below the lesson scrollport rather than covering the final diagram or answer.

### Refrigeration Basics: teaching and coverage contract (printed pp. 3–4)

The first-time Core Path leads to Basics. Existing learners resume their course,
and new learners can go straight to Core lessons if they prefer. The class deep
link opens Basics directly. This primer does not award course or exam credit.

| Required idea | Where it is taught | Fresh check |
| --- | --- | --- |
| Where the evaporator absorbs heat and the condenser rejects it | Follow the heat: cutaway and heat path | Locate heat pickup in another example |
| Compressor and metering device divide the pressure sides; flash gas and exit states | Find high and low: divided loop and state callouts | Identify the device that changes pressure |
| Saturation and reading the correct P/T column | Read the chart: Figure 2 worked lookup | Predict the effect of a changed saturation pressure |
| Blue, red, yellow and the line clamp; suitable instruments and low-loss fittings | Know the gauges: clickable manifold and field note | Choose the instrument for a direct reading |
| Measured versus reference temperature; superheat and distinction from subcooling | Work out superheat: labeled readings and worked subtraction | Apply the subtraction to a new pair of readings |
| Recovery versus dehydration and their units | Use the right units: side-by-side meaning in two simple rows | Choose units from the job described |

The route and current step are visible without revealing answers. Every result
links to that topic and another original example; an incorrect answer is never
marked as learned. Full figures remain in the reference path. Progress is stored
locally on the device and is separate from scored assessments.

Settings → Study progress offers a temporary replay of the first Basics visit.
It starts at the route overview and never updates the learner’s saved run.
Reset study progress is separate and requires explicit confirmation. It clears
local lessons, drafts, practice scores, and badges and returns to the starting
Path, while preserving profile, theme, reminders, sound, and saved Reels.
Study backup now includes Basics results and drafts; unfinished proctored
attempts are still excluded from backups.

### Balance and learning transfer

Shared sheet gutters, stack spacing, motion timing and scroll containment apply
to learning, chart and comparison tools, Search, Settings, and assessment
chrome. Type lesson directories and results use the same compact list and
handoff for Types I, II and III. Course options remain available below one
primary action. No closed-book question, reference, scoring or timer changes.

In Basics, Figure 2 teaches with one worked R‑32 lookup and distinct rows for
the first try, retry, and next-day check. Practice selects a row on the table,
not an unrelated pressure-trend question. Results suggest the first missed
topic or Core and keep the full topic list available. Basics and Type lesson
misses can schedule one separate, later-day case in the existing on-device
review queue. Type cases only appear on their own Path; immediate corrections
never award later-day credit. First-visit replay never queues a real review.

### Returning to review

The Drills badge and My Study both include due memory checks from Core and
Types I–III. A shared list names each topic and track; a single sheet handles
the list, retrieval, and feedback. Same-day mistakes only appear in the memory
list on a later local date. A Core case available both as a drill retry and a
memory check contributes only once to the badge. The practice banks, closed-book
assessments, reminders, and saved lesson drafts are unchanged.

A missed memory check offers **Review this topic** in the same sheet. It uses
the linked Basics explanation and visual, the Core clue and worked example, or
the matching Type lesson excerpt. The preview never starts a lesson or records
an answer. Back restores the original result and focus; closing it does not
mark the topic remembered or change any draft, assessment score, or badge.

### Switching topics without dropping a draft

The Cycle, P/T, and Gauges controls in the first cooling walkthrough change the
visual and explanation together. A guided view gets its visual from the
current chapter instead of a previously opened lab diagram.

On the Core trail, multi-reference headers without their own walkthrough
open the unit’s lesson directory. Each Core lesson can reach the same
directory through **Topics**, without leaving the current unit first.
The list keeps course order and shows the current chapter or a saved draft.
Changing chapters preserves earlier drafts and does not award completion.

### First tap to first check
`Start basics` opens the first teaching step immediately. A learner can hear
the explanation, follow the heat in the AC model, or open the complete six-step
route. The class link and first-visit replay keep their optional overview.
Returning learners resume their saved step or answer. After answering, reveal
the explanation within the sheet if needed without shifting keyboard focus
or scrolling the Path behind it. Progress and scoring rules do not change.
