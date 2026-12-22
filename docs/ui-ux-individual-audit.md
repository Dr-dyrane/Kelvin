# Kelvin individual view acceptance matrix

This is the next pass **after** the 1,000-question inventory goal. It is a worklist, not a claim of completed UI acceptance. User-facing design direction: preserve Kelvin's established quiet hierarchy, teach-first learning, tactile transitions, native scroll, clear return paths and compact glass controls. The test should find defects before the learner has to. Do not add motion or decoration merely to check a box.

## How to mark a route

For every row, first open via the stated entry point, then carry out its individual interaction and return. Use a synthetic profile and isolated browser storage. Check 320×640 at 200% text (including offline, reduced motion and contrast), 390×830 at normal text/light and dark, and 1280×900 at normal and enlarged text where the view exists on desktop. Check phone landscape if a view depends on height. All phone checks simulate safe insets unless explicitly performed on hardware. Also verify that the entire final action is reachable, the actual content does not spill sideways, primary touch targets are at least 44×44, visual order matches focus order, and text is not reduced to force a layout.

- `[ ]` = needs current-release verification; a prior harness is a starting point, not automatic clearance.
- `[x]` = checked at named widths/lenses/motion and recorded current release evidence.
- `H` = real physical iPhone/Safari/Home Screen check; Chromium is not hardware evidence.
- For a failure, log route + viewport/theme/size + reproduction + before screenshot/measurement + affected shared token/component. Fix the shared role if appropriate, re-test the original and direct siblings, then mark done. Prefer a specific measured failure over vague polish. Never clear learner progress or alter answer keys to fix UI.

## A. Entry, navigation and shell

| Done | Route/view | Individual interaction and acceptance |
|---|---|---|
| [ ] | Cold launch / splash | Delay CSS and an entry chunk; mark appears, no flash or blank page; recovery/retry is reachable. |
| [ ] | First visit on Path | Start Basics is the clear main action; Ask Kelvin secondary; hero remains visible at normal size. |
| [ ] | Existing learner Path | Resume next unfinished step, not start a second draft; hide completed first-visit pitch. |
| [ ] | Mobile nav and dock | Tap Path, Reel, Chart; active item only, no competing FAB, target and safe-area clearance on final content row. |
| [ ] | Desktop sidebar | Every item fits or wraps legibly; one selected route, same scope after back, no content shifted by focus. |
| [ ] | Track picker | Select each track and reopen; current mark, focus/close, exact section title. |
| [ ] | Path sheet drag | Slow drag, direction reversal, fast release, collapse, expand, dismiss; one surface, native scroll inside, no blank/follower layer. Record frame intervals. |
| [ ] | Shared dialogs | Escape/Back/Close, tap outside and contained scroll; opener regains focus; last control clears bottom dock. |
| [ ] | Study menu/avatar | Menu opens from avatar, selected route and release footer stay legible; return to previous content. |
| [ ] | Lens toggle Learn/Exam | Switch wording without moving state/answer or shrinking main copy; all learning steps preserve position. |
| [ ] | Reduced motion | Re-run gestures, nav and sheet return with Reduce Motion; function identical without decorative movement. |
| [ ] | High contrast / transparency | Opaque fallback preserves reading, chart labels, status and control contrast. |

## B. Basics and Core (each separately)

| Done | Route/view | Individual interaction and acceptance |
|---|---|---|
| [ ] | Fresh Basics walkthrough | Each of six illustrated explanations and distinct transfer checks; feedback is read before Continue; wrong answer persists on return. |
| [ ] | Basics recap | Last lesson → recap → next lesson / retry; no duplicate progress or unearned mastery. |
| [ ] | Core 1 · Your own card | Study options → About exam → Chapter 1 notes; readable exam scope and proctor links; exact Back. |
| [ ] | Core 2 · Which machine? | Tap a machine illustration and match its category; same feedback and position after opening notes. |
| [ ] | Core 3 · What counts as a pass | Choose score example, verify arithmetic and separate sections; trial and reveal distinct. |
| [ ] | Core 4 · What to bring | View allowed/excluded items; no duplicate heading; link and check return. |
| [ ] | Core 5 · How cooling works | Trace stages and cycle direction; each stage reveals its explanation; diagram and next target remain reachable. |
| [ ] | Core 6 · When liquids boil | Match gauge/scale and scrub P/T example; axis, units, curve and result update together; Back keeps question. |
| [ ] | Core 7 · Read the dials | Read compound/high/center roles and clamp states; gauges and result have scalable labels. |
| [ ] | Core 8 · Get the pipes dry | Micron units and recovery/dehydration distinction; reveal, isolated check and reopen same progress. |
| [ ] | Core 9 · Earth’s sunscreen | Chlorine cycle controls reveal the repeated reaction; labels remain legible; no off-view autoplay. |
| [ ] | Core 10 · What the labels warn about | A/B and flammability groups; safety meaning not communicated by color alone; return same answer. |
| [ ] | Core 11 · When a mix boils | Bubble/dew and glide figure; correct columns and independently labeled state; no clipped chart. |
| [ ] | Core 12 · Oil that drinks water | Oil compatibility and pressure-group figure; explanation and optional notes reflow. |
| [ ] | Core 13 · When old machines go | Scoped law/phaseout and disposal explanations; citation visible; practice separate. |
| [ ] | Core 14 · Catch it, clean it, reuse it | Recovery/recycling/reclamation compared; disposal worked record; correct action and source route. |
| [ ] | Core 15 · Moisture vs. leak | Vacuum trend wheel/scrub; both traces identifiable, plot units and explanation preserved. |
| [ ] | Core 16 · Leave room in the tank | Cylinder markings/scale and fill model; never hide safety limit; correct transfer feedback. |
| [ ] | Core trail checkpoint | Choose any chapter, preview sheet, choose Continue, Back to correct stop; no clipping in tall/short text. |
| [ ] | Unit topic picker | Exact target chapter highlighted; Explore chapter, return to trail topic and scroll. |
| [ ] | Unit field guide | Open chapters' field-guide examples; each has one clear task and valid return. |
| [ ] | Manual notes | Open from an answered lesson, expand prose, scroll all tables/links, back to same step and answer. |
| [ ] | Classic match/keypad | Match options and enter/delete/check numeric answer; labels and output real and keyboard accessible. |

## C. Every Type lesson (not just the shared header)

| Done | Route/view | Individual interaction and acceptance |
|---|---|---|
| [ ] | Type I · What counts as small? | Work order → appliance definition; compare factory and field connection, preserve choice. |
| [ ] | Type I · Where does the gas go? | Running/stopped compressor comparison → recovery target → worked pressure mismatch → check; keep precise clue and source. |
| [ ] | Type I · Empty isn’t proof | Check disposal statement and records; open disclosure and close without losing answer. |
| [ ] | Type I · A tiny door into the system | Show process stub/access and low-loss fitting state; avoid redundant affordances. |
| [ ] | Type I · Read the label first | Compare specific refrigerant labels, safety and nameplate context; aligned label at large text. |
| [ ] | Type II · Read the work order | Identify appropriate appliance class from real clues, reveal illustrated answer, exact return. |
| [ ] | Type II · Find the right row | Charge/date/class table and selection; wrong answer stays visible; local units not clipped. |
| [ ] | Type II · A top-up isn’t a fix | Leak clue, verification and room alarm case; avoid conflating physical/location and regulated leak rate. |
| [ ] | Type II · Know what full means | Full-charge denominator and range example; exact calculation and correct source. |
| [ ] | Type II · Make the repair count | Initial/follow-up ticket progression; correct clock labels, two states and return. |
| [ ] | Type II · Two tanks, two jobs | Receiver/accumulator selections, stable labels; route shows each vessel’s purpose. |
| [ ] | Type II · Separate the leak | Isolate two sections; rule condition shown, not overgeneralized; alternate labels readable. |
| [ ] | Type II · Gauge, chart, or thermometer? | Match pressure and clamp location, select chart and practice, preserve original working. |
| [ ] | Type II · New unit or retrofit? | Distinguish listing/retrofit work orders without state leaks; return from source. |
| [ ] | Type III · A leak can pull air in | Air entry/purge path, distinct leak and alarm, signs not diagnosis; preserve choices. |
| [ ] | Type III · Twenty-five on which scale? | Show absolute scale and rebound; no ambiguous gauge/absolute unit, actual boundary clearly labeled. |
| [ ] | Type III · Cold enough to freeze | Freeze protection and circulation/flow check, show why risk changes. |
| [ ] | Type III · A test can make things worse | Approved warming vs purge-risk condition; source scope and safety text visible. |
| [ ] | Type III · Gas hides in oil | Oil pressure and rebound example; controls preserve exact reading/next check. |
| [ ] | Type trail checkpoints/resume | For each of the three trails, open one draft and then its sibling; answering sibling must preserve old position and answer. |

## D. Explore and reference

| Done | Route/view | Individual interaction and acceptance |
|---|---|---|
| [ ] | Reel default feed | Enter cold, swipe up/down, toolbars fold, current card stays attached; art and controls clear dock. |
| [ ] | Reel Heat filter | Filter, read, perform one check, return exact card and filter. |
| [ ] | Reel Intro/Core filters | Switch each and verify controls/select markers; no content-position jumps. |
| [ ] | Worksheet feed | Open provided and unavailable worksheet route; clear reason and back without fake progress. |
| [ ] | Saved Reels | Save/remove, reopen, empty-state action on last removal; focus follows visible control. |
| [ ] | Story shelf | Each story collection entry, focus target and touch size; one title per view. |
| [ ] | Story playback | Pause while touching, release, close midanimation, back same slide; Reduce Motion. |
| [ ] | Chart directory | Search by gas/family/use, all filters, empty reset; result count and active state match actual. |
| [ ] | Refrigerant detail | Each of four phases reachable; label/data not mixed; return exact gas row. |
| [ ] | Compare Gases | Choose each gas in picker; preserve comparison after cancel/back; values include source limitations. |
| [ ] | Chart guide → boiling points | Open nested list, back to previous row and scroll position. |
| [ ] | Official P/T table | Both published table sides; wide data scroll independent; asterisk and Hg preserved. |
| [ ] | Curve / P/T explorer | Move across plot, correct table cell and temperature; vertical scroll doesn't scrub; unavailable values honest. |
| [ ] | Search All | Type known topic, gas and lesson; accurate result labels; exact navigation and focus. |
| [ ] | Search Chapters | Choose chapter; reopen same query and scope without losing selection. |
| [ ] | Search Gases | Open gas detail then return to appropriate search position. |
| [ ] | Search Practice | Select newly added Core and each Type by exact clue; answer, source, detour, return. |
| [ ] | Search no-match and reset | No misleading empty state; reset and Ask offer intended route, keyboard focus remains. |
| [ ] | Lab · Boiling & pipe temperatures | Chart/superheat and subcooling, labels/controls work in both lenses. |
| [ ] | Lab · How cooling works | Trace full loop with each visible part; touch targets separate from overlapping art. |
| [ ] | Lab · Moisture or leak? | Isolate wheel and plot; vertical scroll remains native; both trend labels visible. |
| [ ] | Lab · Earth’s shield | Play/pause and manual stages; static Reduce Motion output. |
| [ ] | Lab · Fill a tank | Fill controls and scale reachable at narrow text/insets; safe teaching limit shown. |
| [ ] | Lab · Which machine? | Select each category; no answer revealed by color; clear feedback. |
| [ ] | Lab · Compare gases | Compare pair and choose another without losing Lab context. |
| [ ] | Lab · Study diagrams | Select each available chapter diagram from picker, verify labels, actual art, and return. |

## E. Practice, assessment, help and progress

| Done | Route/view | Individual interaction and acceptance |
|---|---|---|
| [ ] | Practice hub | Core practice / Proctor / Types / Universal distinguished; no incorrect empty/copy. |
| [ ] | Core drills (all/domain/focus/new) | Each filter, question indices, guessing, correct and wrong feedback; exact return from chapter. |
| [ ] | Type I drill bank | Exact search or practice route, feedback and source, detour, answer and filter persistence. |
| [ ] | Type II drill bank | New depth case and old question, stable scoring and exact Back from related lesson. |
| [ ] | Type III drill bank | New depth case and old question, no lost answer on reload, clear cue and source. |
| [ ] | Quick Round | Start from first lesson/independent entry; complete three questions, reopen interrupted and see feedback. |
| [ ] | Daily check-in / weekly goal | Show actual completion, clear next step; no fabricated history. |
| [ ] | Core Proctor | Start, answer/flag, list, calculator, close/reopen same session, restart cancel and submit; no answer reveal before submit. |
| [ ] | Universal setup | Start new, choose sections/lens information; source boundaries; 100 distinct questions. |
| [ ] | Universal attempt | Navigate position, flag, calculator, list, review submit/cancel; reload resumes; unanswered not mistaken for misses before results. |
| [ ] | Universal results | Per-section scores, exact missed topics, badge/return; practice correction cannot rewrite exam result. |
| [ ] | Practice badges | Earn and view only after actual qualifying behavior; no scoring changes. |
| [ ] | My Study | Next step, due and missed only when applicable; correct accessible shortcuts and return. |
| [ ] | Memory checks | Due/empty state, source explanation, fresh ungraded variant and return; no replay as fresh. |
| [ ] | Exact targeted review | Missed question, matching teaching and independent check; no fake recommendation from unsupported item. |
| [ ] | Readiness | Each section actual latest evidence and missed/due topic; correct a miss then verify score remains unchanged. |
| [ ] | Progress | All four section counts, scores and weekly goal; no decorative fake readiness precision. |
| [ ] | Ask Kelvin launcher | Open from Path, Search, Chart, and current practice context; contextual suggestions accurate and quiet. |
| [ ] | Ask Kelvin thread | First answer, follow-up same topic, composer visible and 44px, back to launcher and focus. |
| [ ] | Ask Kelvin P/T card | Inline published chart values and interactive result; opens exact worked visual. |
| [ ] | Ask Kelvin five-minute sprint | Three distinct checks, valid source and optional narration; no score/memory writes. |
| [ ] | Ask Kelvin unsupported topic | Honest, concise fallback and usable search/lesson action; no made-up facts or provider dependency. |

## F. Ownership and recovery

| Done | Route/view | Individual interaction and acceptance |
|---|---|---|
| [ ] | Settings profile | Name/date edit and clear, keyboard doesn't obscure controls; state stays after reload. |
| [ ] | Appearance | Light/Dark/system, high contrast overlay, all themes and status legibility; focus returned. |
| [ ] | Audio controls | Toggle sound, playback controls separate from progression; no autoplay when disabled. |
| [ ] | Offline Audio | Install/download status, actual cached file range playback offline, clear failure guidance without false success. |
| [ ] | Reminders | Permission denied/off/default UI, no surprise notification or external action. |
| [ ] | Progress settings replay | Replay first visit with existing progress preserved. |
| [ ] | Reset confirmation | Cancel then test-only reset; preserve profile, saved content and unrelated site data. |
| [ ] | Backup download | Export test-only large practice/missed history and validated score evidence; no credential/unrelated data. |
| [ ] | Backup import preview | Reject malformed and oversized file; valid preview, cancel preserves data; actual fixture restore verifies round trip. |
| [ ] | Offline reopening | Install current shell, offline fresh reload and representative lessons/drills/guide; no download error or blank chunk. |
| [ ] | Release update | Old version → fresh version with opened draft, no forced reload mid-attempt; version footer and data correct afterward. |
| [ ] | Startup failure and 404 | Correct recovery message, retry/return to installed shell; no reset instruction. |

## G. Hardware acceptance (H)

| Done | Real device route | Individual acceptance |
|---|---|---|
| [ ] H | Safari Path and Reel | Slow and rapid touch swipes, direction reversal, native scroll and safe-area return. |
| [ ] H | Safari lesson and Chart dialog | Keyboard overlay, actual toolbar insets, swipe/back/close, no zoom or clipped controls. |
| [ ] H | VoiceOver with Larger Text | Read one Basics/Core lesson, one Type lesson, calculator/keypad, search results and answer feedback. |
| [ ] H | Safari Reduce Motion | Same functions without forced animation; press/drag and scroll behavior remains clear. |
| [ ] H | Home Screen PWA install | Version display, actual status/home-indicator area and orientation, return to Path. |
| [ ] H | Home Screen offline/Airplane Mode | Fully close/reopen, real downloaded narration, resume old draft, Ask Kelvin local answer and actual practice case. |
| [ ] H | Actual update across versions | Open installed old shell, finish attempt before refresh; new release loads without resetting profile, history, lesson or audio cache. |
| [ ] H | Actual drill detour | Lab → Drills → exact question → chapter → back; same answer/confidence/filter/focus without storage reset. |

## Evidence ledger

Use existing reproducible browser scripts as a start: `check-learner-journey`, `check-lesson-continuity`, `check-deep-learning`, `check-explore-journey`, `check-practice-journey`, `check-ownership-journey`, `check-guide-context`, `check-guide-pt`, `check-guide-sprint`, `check-exam-readiness`, `check-readiness-submissions`, `check-offline-upgrade`, and the targeted scripts named after each diagram, lesson, gesture or failure. `docs/release-standard.md`, `docs/iphone-release-check.md`, `docs/path-sheet-motion.md`, and `docs/design-system.md` remain the governing acceptance contracts. Add actual release/date/viewport/test-log details to each completed row in a future UI pass. Do not bulk-mark rows based on a green build. Production verification requires exact release and offline shell plus independent hardware sign-off.
