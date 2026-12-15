# Kelvin visual hierarchy audit

## Release standard
One clear focal heading or teaching object and one primary action when there is a next step. Give true heroes a 600-weight Geist heading, use 500 for supporting headings when needed, and keep reading text regular. Use muted supporting copy at readable contrast; use tabular numbers for counters and a single location for the same metric. Keep the dock calm and let the selected tab carry the emphasis. These are roles, not blanket selectors.

Keep the full lesson, accessible names, contrast modes, larger text, safe areas, Reduce Motion, offline use, assessment logic and navigation intact. Keep instructional context and exam-critical cues on screen when needed. Audit a view's loading, empty, resume, feedback/error and completion states where meaningful.

## First batch: Path
- Shared hero role applied to first visit, Core lesson/mission/resume/recall/handoff, and the Types I–III Path heroes. Track-level progress stays in the track picker; chapter/step subtitles remain visible and less prominent. Unit/checkpoint counts still communicate a different scope. Trail headings intentionally stay a step below the hero.
- Next: audit lesson/story phases and nested sheets, then Reel, Chart/Lab, Search, Guide/study console/settings/profile/progress/notifications, Drills/Proctor presentation, and startup/offline/error states.
- Browser checks do not replace real iPhone/Home Screen review.

## Interaction and motion checks
For each affected view, record the visible response and user control, not the number of animations. Check press/selection/error feedback; finite motion and interruptibility; direct touch, scrolling and keyboard; useful disclosure and exits; accessible loading, empty and recovery states. Treat fast acknowledgment as a target, not an iPhone timing claim. Keep native scrolling, the current offline splash, and static feedback under Reduce Motion. Actual iPhone motion and tactile feedback are separate checks.

- P/T practice curve and reference curve: touch acknowledges without committing a reading before intent resolves. Vertical scrolling leaves readings alone, horizontal drags control the reticle, and native pinch zoom and the keyboard slider remain available. Reduced Motion gets a static emphasis cue.

## Lessons, reading and checks
- Core chapter reading and Story cards now distinguish the reading title from the quiet chapter marker. In a Core check the question comes before the optional glossary; the glossary and source information remain available. Core and Types I–III checks use the same sentence-sized answer and focus/press treatment, with persistent selection under Reduce Motion. Answer keys and progression remain untouched.
- Type check prompts are headings; the navigation title still tells a learner where they are. Lesson step counts and Story metadata keep the existing Geist face with tabular digits. No changes to study-sheet geometry, timing, Proctor, or stored progress.
- Validation: chapter/Type entry, topic switcher, manual notes, diagram disclosures, practice, resume, and feedback are covered by the lesson continuity and deep learning browser journeys. Story forward and disclosure are checked in the Explore journey. Physical iPhone sign-off remains separate.

## Cold launch and offline states
- The installed web app can open from its complete saved shell immediately. First visits, reloads and parameterized links still fetch normally. Try again explicitly requests a fresh shell; playback caches and progress remain untouched.
- Following Apple's launch guidance, the inline opening view uses Kelvin's real appearance and a static outline of Path navigation. No logo, fake text, or timed intro. The outline leaves on the first styled commit in either motion mode; timeout and failed-load recovery remain available.
- Safari controls the surface before a first, uncached HTML response. Physical iPhone Home Screen handoff remains a device check.

## Reel, Chart and Lab
- Reel reading and equipment titles share the medium-weight, balanced reading role; both quick-check variants use the question role. Chapter markers stay quiet. Existing press states, feedback, swipe release and sheet actions are unchanged.
- Refrigerant search has a quiet, tabular count and the empty-state reset returns focus to the lookup. Chart guide sections separate safety, pressure and environmental notes without new cards; boiling points stay one step deeper with a clear return.
- The live P/T stage gives the reading and plot more visual weight than the directions. Its labels now use flexible text roles instead of fixed 11px; gas, curve, slider and calculations are unchanged.
- Browser coverage: Explore journey at 320px offline with 150% text and Reduce Motion, and at 390px dark. It checks chart search/reset, comparison, guide/boiling reference, curve/table, Lab gestures, and Reel release/no backwards jerk. Actual iPhone feel remains a device check.
- Next: Search and Guide, then study console/settings/profile/progress/notifications, dialogs, and practice presentation.

## Search and Kelvin Guide
- Search keeps its existing field and filters. A no-result lookup shows one recovery action that clears the query and category and returns to the field; matched results still route to their original destinations.
- Guide places Ask Kelvin above clearly labeled suggestions, using the shared reading title, visible field focus, and an explicit return from an answer to the suggested questions. Responses, lesson links and offline data are unchanged.
- These are position and focus cues, not added motion. Explore checks Search and Guide in narrow offline/enlarged/Reduce Motion and dark phone-browser layouts. Real iOS keyboard and VoiceOver remain device checks.
- Next: study console, settings, profile, progress and notifications.

## Study console, settings and reminders
- My Study keeps one next step with a shared reading title. Progress separates finished lessons by track from the weekly practice goal, and preserves the existing score and saved-item data.
- Profile returns focus to the date field after clearing it. Appearance, reset confirmation, backup, and offline audio retain their existing controls and press feedback; no new motion.
- Reminders distinguishes unverified availability from an explicitly off schedule. Device permission and Home Screen guidance stay visible when applicable. No notification or subscription is requested as part of this pass.
- Ownership checks cover profile, settings, progress, reset confirmation, offline audio/recovery, and reminder presentation on narrow/enlarged and dark phone-browser layouts.
- Next: shared dialogs and Drills/Proctor presentation only, with no scoring or question changes.

## Practice, Proctor and shared dialogs
- An unanswered Drill option and its back control now use the shared press response. Revealed choices stay static and long answers can wrap. The restored mobile Drills fade and progression are unchanged.
- Quick Round feedback and score use the same reading-title role. Questions, pass thresholds, feedback content, scoring and saved attempts are unchanged. Proctor and Universal required no visual change.
- The practice journey checks responsive dialogs, native scroll and fade, immediate press versus revealed state, focus and exits to/from references, keep-attempt confirmation, and closed-book answer/flag restoration at 320px offline with 150% text and Reduce Motion and at 390px dark.
- Main visual coverage is recorded above. Verify live launch/recovery and phone journeys together before handing off remaining physical-device checks.

## Mobile study-sheet header edge
- iPhone feedback showed a hard cut below the Refrigeration basics heading. Basics, the loop-to-gauges walkthrough, field guides/diagrams and unit topic sheets share an opt-in header fade using the existing edge-glass tokens. The scrollport keeps its reading inset and footer; custom headers, exams, and unrelated sheets are unchanged.
- High contrast and Reduce Transparency keep a solid boundary, and keyboard focus can disable the content mask. Physical Safari verification remains separate.

## Learning destinations
- Basics uses one named-step directory in the overview, during study, and for targeted review. Rows open explanations, mark only answered steps completed, and retain saved picks and retry results. Guided Next and Back remain. Reaching the last step out of order leads to unfinished work instead of counting skipped steps.
- Core and Types I–III topic sheets use the same row component. Named lesson rows open the explanation without dropping saved choices; Continue still resumes. The compact loop-to-gauges walkthrough already had direct step buttons; switching examples now retains its recall answers. Read-only labels and closed-book navigation stay unchanged.

- Follow-up device screenshots identified a separate bottom edge above the pinned lesson action. Opted-in study readers now extend the scrollport under both pinned controls, with matching soft washes and end padding. The first-open reading position resets after dialog autofocus. The browser journey checks both edges at shorter heights, footer tap targets, larger text, offline operation and the solid high-contrast fallback.

## Reel: one opening row (v296)
- Replaced the opening toolbar's identity badge, persistent swipe hint, wide filter and competing Next button with the title and one Filter icon. A little more of the next reel shows above the unchanged dock on taller phones. Short screens and enlarged text can scroll without squeezing the lesson.
- On downward scroll, Filter stays at the upper left and Next appears on the right. At the top, keyboard focus reveals Next without moving the row. Filter describes the selected option, shows a selected treatment, and restores focus on close. The existing scroll owner, soft edge bleed, Saved state, and teaching flow stay intact.
- Before/after phone captures: local header went from 105 to 44 CSS px at 320px and 53 to 44 at 390px (default text). Browser journeys cover the opening layout, large text, Reduce Motion, short-swipe settling without a layout jump, touch and keyboard Next, Saved/filter return, and Story/Reel sheet exits. Physical iPhone Safari/Home Screen motion is not signed off.
- Next Path-led check: compare Core and Type lesson outline, explanation, check, and result sheets at phone size; refine any remaining duplicate chrome or competing actions without changing progression.

## Reels: illustration, details and action rail (v298)
- Illustrations lead. The supporting copy and learning action now sit low on the left; existing Diagram/Details and More controls are stacked on the right with separate accessible names and 44px targets. The equipment exercise keeps its four choices full width.
- Removed the visible mobile Next arrow in both toolbar states. Vertical swipe still uses the existing settle behavior. Keyboard focus still reveals Next, and desktop keeps the visible control. Filter stays left on scroll. The dock, answers, saved reels, and narration behavior are unchanged.

## Reels: direct shortcuts (v299)
- Replaced More with direct Diagram/Details, Manual notes, Read aloud and Save controls. The equipment reel has Chapter question in the first slot, and keeps the answer grid intact. The rail reuses the dock's 24px glyph size with 44px touch targets.
- Active narration cues appear with the reel copy; Save, audio, quiz and reference actions retain their existing behavior.

- v300: Reels shortcuts use bare icons on the canvas with visibly wider spacing. Their 44px tap areas remain invisible, with an outline for keyboard focus only. The dock and sheet controls keep their existing glass styles.

## Narrow lesson reading (v301)
- Compared the Core Chapter 5 preview and explanation with Type I's outline, explanation, check, and completion at 320px with 150% text and at 390px. The Core reading lead was the largest verified issue: a decorative book and the audio button shared columns with the lesson text. At 320px the title wrapped to three lines, the teaching sentence ran below the fold, and no illustration was visible.
- Chapter metadata and Read aloud now share a small row. Title, teaching copy, caption, and figure use the full reading width. The audio button stays 44px; the illustration is visible on initial open at 320px and the heading is one line. Applied only to the shared Core reading lead (the mission explanation and full chapter reader). Lesson order, answer choices, completion and saved progress are unchanged.
- Type I explanation and check remain scrollable without horizontal overflow. Type completion is the next concrete candidate: it repeats the full section outline between Next lesson and the optional practice case, even though Back already returns to that outline.

- v302: In Reels, the bare shortcuts overlap the right edge of the artwork plane, not a separate column. The drawing keeps a clear margin around the icons; its caption and answers stay below. Icons are 20px and takeaways use the smaller 15px reading role. Targets are still 44px and the dock is unchanged.

- v305–306: Reel artwork is centered across the whole card. The overlay rail does not displace it. An upward swipe to later reels hides the top controls, including Filter; reversing brings them back. Keyboard access, safe-area fade, and the bottom dock are retained.

## Type I–III lesson completion (v307)
- The finished screen names the lesson, shows track progress, and previews the saved or next lesson. Continue/Next remains the single primary action; the existing targeted practice is secondary until the section is complete. Back brings up the original full outline, with saved lessons and completion marks.
- No lesson ordering, saved answers, progress, practice question IDs, or closed-book behavior changed. Narrow and larger-text checks cover focus, exact resumed answers, and the separation of completion from the outline.

## Chart and Lab study route (v308)
- Chart’s P/T shortcut now opens the full published reference table in one tap. Its Curve is the same published data drawn as a graph; changing view keeps the selected reading. The manual’s Figure 2 lookup remains available as a worked example, and Back returns the reference to the same gas, row and scroll position.
- Lab stays distinct: its curve lets the learner try a simulated gauge reading and pipe-temperature calculation. The existing Lab entry, calculations and scope stay unchanged. The refrigerant directory, amber table selection, source notes, printed manual examples, and closed-book chart all keep their current data.

## Chart and Lab opening screens (v309)
- Chart pairs its title with a single clear P/T chart button, then gives search and filter their own row. Compare and Guide live beside the result count instead of taking up a full tools section.
- Lab keeps Back and its compact chooser in one header. The selected experiment owns the first teaching surface and controls. The Path return and selected experiment are preserved when switching views.
- The full published reference still opens in one tap. Published values, experiment behavior, the Reels layout and closed-book flow did not change.

## Lab pipe math context (v311)
- The Lab math sheet repeats the selected refrigerant, gauge pressure and chart temperature in a quiet readout. The learner can see what is held fixed while changing the pipe temperature without closing the sheet. Exam wording distinguishes bubble and dew for blends. The plotted reading and calculations are otherwise unchanged.

## Search, Guide, and Chart return focus (v312)
- Search retains its query and category, including when it hands off to a lesson or Chart. No new entry or parallel results surface.
- Back to suggestions in Kelvin Guide returns to the exact question the learner tapped, at the same disclosure level. Typed questions keep the shortcut to all suggestions.
- Closing refrigerant details returns focus to the directory row that opened them, even if touch activation did not focus the row. The current lookup and filter remain in place; Search-to-Chart return behavior is unchanged.

## Path resume typography (v313)
- The Core resume heading keeps the screen title size but uses Medium instead of Semibold. The saved step becomes 15px Regular supporting text with clearer contrast, and the chapter/step marker stays 12px Regular at standard text size. The action label, icon, layout and other heading roles are unchanged.

## Study menu and Settings sheet return (v314)
- Back returns to the exact row that opened the next view, including Appearance, Reminders, Offline audio, Study progress and the My Study progress report. It keeps the parent sheet’s place instead of sending the learner to the title. Close still exits to the original launcher.
- Cancelling Reset study progress returns to the reset row; no progress, notification settings or display preferences were changed by the verification.

## Reels library (v315)
- Added 14 original, illustrated Core reinforcement cards and four quick gates. The first 30 cards, filters, dock, toolbar and gestures are unchanged. New reels use a distinct Learn/Exam explanation, a separate recall prompt, and stable Save IDs.
- New illustrations reuse Kelvin’s own related figures. Until matching recordings exist, new cards have no Read aloud action; narration on the original 30 cards remains available. This feed does not write scores or add questions to the certification practice bank.

## Pages 3–4: one cooling check (v317)
- The existing Cycle guide follows one running R-32 unit through heat direction, the low-side pressure lookup, and the suction-line clamp. Its 133.1 psig / 45°F / 55°F example stays tied to the manual study table, not the rounded exam reference.
- The focused sheet keeps a quiet step marker, a medium reading heading, one main visual and the existing step shortcuts. Gauge readings sit directly on the sheet as labeled values instead of a nested gray card. Check yourself comes after the readings, leaving only the step shortcuts pinned; the answer summary also sits directly on the sheet.
- A fresh explain-it prompt asks what to check before changing the charge. Both worked calculations, full table, vacuum units, prior recall items, scroll-edge treatment and all score/progress rules are retained.

## Standalone P/T, Cycle and Gauges sheets (v318)
- The worked pressure lookup puts the instruction and readout on the sheet itself, preserving the colored data table and amber straightedge. The lookup practice opens only after the example, with its own short prompt. Chart tools is a secondary link and the tools directory sits directly on the sheet.
- Standalone Cycle and Gauges keep their interactive drawings in a single illustration well, with the selected explanation on the canvas under it. The main Cycle guide, Reels and Lab layouts are unchanged.
- Back retains the example's reading position and selected row; reference Back retains the chosen refrigerant, row and directory position. Full study and exam tables, published values and assessment behavior are unchanged.

## Lesson diagrams and Core figure sheets (v319)
- The first refrigeration lesson’s live diagram and Lab’s cycle share the flatter Cycle/Gauges treatment: the illustration has a single background and the explanation has room directly below it. Lesson diagrams scroll behind the same soft edge used in the field guides.
- Standalone figures and manual figures opened from the lesson diagram panel share the figure layout. Ozone and Safety classes keep their illustration, selectors and all teaching steps without another reading card. Bubble & dew keeps the colored table and current reading.
- The chart data, drawings, diagram interactions, and assessments are unchanged. Switching from the live lesson diagram to the manual figure and back retains the live selection.

## Type I recovery and safety examples (v320)
- Checked the pressure-mismatch, recovery-target and heat-safety sheets at narrow and regular phone widths. Worked explanations sit directly on the sheet. The solid data surface is reserved for the three settled cylinder readings, so chart and gauge values are easy to compare.
- The new cylinder prompt comes after the complete worked example and is still unscored. Recovery targets use quiet, separated rows with a clear distinction between percentages and the vacuum alternative. The same soft sheet edges are used on the longer examples. Source links, numerical values and existing answer feedback remain intact.

## Cooling walkthrough uses the Lab visual reference (v321)
- Compared Lab → How cooling works with Path → Cycle, chart & gauges in Exam and Learn. The walkthrough had been rendering the shared stage in its older framed layout, without Lab’s local artwork light.
- Cycle and Gauges now use the same single illustration surface, warm/cool light and reading hierarchy as Lab. The component explanation and R-32 context follow the figure, so the illustration appears sooner at large text sizes. The walkthrough keeps the pressure-side overlay, gauge readings, and pinned Cycle/P/T/Gauges steps. The light remains disabled at higher contrast and reduced transparency.
- This changes presentation only. The R-32 worked example, chart, input and recall sequence, Lab controls, and progress behavior remain unchanged.

## Type II inspection, records and recovery sheets (v322)
- Before/after phone renders show the inspection cadence and record owner first. Supporting schedules and records sit on the sheet itself, not in another panel, with the full conditions and original checks in their existing order.
- The recovery example puts the 10 in. Hg target and the 8 in. Hg reading together after isolation. The corrected hierarchy makes the pressure rise visible before the supporting technique notes. The table, source links, answer feedback, navigation and assessment data are unchanged.

## Walkthrough gauges follow Lab’s manifold (v323)
- Gauges opens on the instrument instead of putting a lesson heading in front of it. The selected part, mode control, and case explanation follow the diagram. The existing Cycle / P/T / Gauges step selector stays pinned.
- Lab and the walkthrough share the manifold’s face labels and probe legend. Only the sample reading and needle angle differ; the walkthrough keeps its 133.1 psig / 55°F example, and the temperature remains in the worked readings and clamp explanation. No chart or score changes.

## Walkthrough Cycle uses Lab’s Heat flow artwork (v324)
- Path → Cycle, chart & gauges → Cycle now opens on the same default loop and Learn labels as Lab → How cooling works → Heat flow. The pressure-side overlay is on demand in both. Step navigation stays on the walkthrough; the Lab mode switch is not duplicated.
- Tap a component for the same focused explanation, then read the walkthrough’s R-32 case setup. Gauges, the P/T table and worked calculations, recall and progress were not changed. The browser test compares the rendered initial SVG across both real entry points.

## Type III chiller illustrations and deeper examples (v325)
- Before/after phone renders show the Type III worked illustrations closer to their headings. The purge, recovery and freeze diagrams use a single locally lit illustration well; their explanations follow it on the sheet. The visible arrows and the original prediction/check sequence are unchanged.
- The recovery comparison brings the standard 25 mm Hg absolute target and the qualifying 0 psig ceiling into separate labeled readings. Charging and alarm sheets lead with the key idea, then the existing conditions and source or practice. No regulatory numbers or scored assessments changed.

## Vacuum simulator artwork (v326)
- Lab → Moisture or leak? and Chapter 15 → Explore the diagram now open on one short instruction and the same full-width illustration. The valve and trace share a single lit surface so the learner can see what pressing the valve does. The first tap target stays clear of the pump drawing at larger text sizes.
- Legend, sample choice, and the existing diagnosis remain available without surrounding the artwork with another card. The 500 µm line, moisture band, sample behavior, practice and recovery notes are unchanged. The lesson's Diagram switch retains the live selection; closing restores focus.

## Cylinder simulator artwork (v327)
- Lab → Fill a tank and Chapters 14 and 16 now show the relevant cylinder just below the two mode controls. The fill and thread drawing each have one locally lit illustration well, with the controls and reading text on the sheet rather than nested cards.
- The 80% line, float action, scale reading, A1/A2L fitting details and cylinder safety explanations are unchanged. The thread demo honors Reduce Motion; switching to the lesson reference and back retains the live mode. No assessment changes.

## Live ozone and safety diagrams (v328)
- Lab → Earth’s shield and the Chapter 9–10 live diagrams open on the shared illustration immediately after the mode selector. The long introductory card no longer pushes the reaction or flame example below the fold; the existing steps, class buttons and explanatory notes remain.
- The selected atom, reaction equations, all eight safety classes, examples and qualitative flame cue are retained. Switching to the study reference keeps the live selection. Standalone study figures, questions and progress were not changed.

## Saved mission on Path (v329)
- The Core resume heading has a larger, heavier display role. The screenshot case, Chapter 12, no longer repeats the mission title underneath itself. Chapter and step sit directly below it; a distinct step name can still appear as quieter supporting text.
- Chapter 2’s preview uses the quiet icon, regular type, and a softer ribbon while a different saved mission is the primary action. The chapter remains reachable; first-visit Path, resume destination, scoring and saved progress are unchanged.

## Path resume preview restores its emphasis on scroll (v330)
- Increased the saved-mission heading again. Its narrow layout still puts Continue above the dock at 150% text in the Chapter 12 case.
- Chapter 2 only uses the quieter title, icon, and ribbon while peeking below the hero. Its normal emphasis returns as the trail reaches the upper half of the viewport. Scrolling back restores the preview treatment; there is no dependency on motion preference.

## Path preview settles without a layout jump (v331)
- The Chapter 2 preview eases its title weight, size appearance and ink while the orb crossfades and ribbon brightens. Their layout boxes stay fixed, and scrolling back reverses the effect. Reduce Motion changes emphasis without animation.

## Equipment sorter (v332)
- Lab → Which machine?, the Path equipment guide, and the live equipment diagram in Chapter 3 share a single locally lit equipment surface before the working notes. At 320 px and 150% text, the visible window-unit drawing on entry moves above the dock in Lab and above the lower sheet edge in the lesson. The Path guide keeps its worked classification visible without another card.
- All four machines, the field-connected mini-split distinction, Universal coverage, and the passing-score explanation are unchanged. The Reels exercise and closed-book assessment were not edited.

## Saved Type lessons on Path (v333)
- Types I–III now use the same headline and compact resume metadata as Core. The saved lesson and its exact step (Explanation or Quick check) sit above Continue; the long introductory copy remains for new lessons. On a 320 px viewport with 150% text, the Type II recovery resume button clears the dock.
- When a different lesson is ready to resume, the first checkpoint starts quiet behind the hero. Its ink, scale, icon and ribbon ease into normal emphasis as the trail rises. Type titles keep a steady weight so longer checkpoint names never rewrap during the handoff. Reduce Motion skips the animation. Resume destinations, answers and Proctor were unchanged.

## Readable lesson outlines at larger text (v334)
- At 320 px and 150% text, the Core Topics sheet previously left so little room beside “Reading now” that the title and chapter number broke in the middle of words. The shared outline row now puts text status below the title, next to its existing context; numeric step markers, completion marks, and disclosure chevrons keep their roles.
- Type I–III outlines lead with the track, completion, and Continue before the lesson rows. The longer equipment examples are still available beneath the list instead of pushing the first selectable lesson out of view. Selecting a named row still opens its explanation, and a direct Continue still resumes the saved step. Questions and progress behavior were unchanged.

## Saved Type quick-check identity (v335)
- A saved Type quick check used to open under “Make the call,” losing the lesson name shown on Path. Both phases now keep the same compact lesson heading and combine Type and step in one line below. The question remains the most prominent text in the reading area; the progress indicator, Back and Close controls retain their roles.
- Applies only to Type I–III study lessons. Named outline rows still start on the explanation; direct resume still restores the saved check and answer. Stems, choice order, grading and closed-book Proctor are unchanged.

## Search recovery above a short keyboard (v336)
- At 320 px and 150% text with a short simulated keyboard viewport, Practice wrapped behind the results area and the no-results recovery action was below the first visible screen. The four categories now fit on one line at that tested size without shrinking their touch targets; the empty state leads with “No matches” and “Start over,” with the extra tip below.
- Verified the short viewport, all four category targets, reset and refocus, keyboard dismissal and return to the original Search control in browser simulation. Search data and destination routing were unchanged. This is not a physical iPhone keyboard test.

## First cooling lesson and Ask Kelvin (v337)
- On a 320px viewport at 150% text, the decorative preview used to put both Start basics and Ask Kelvin below the initial screen. In that compact layout, the existing actions now come before the preview. Wider layouts and the illustration itself are unchanged.
- Before: “Where does heat go?” pointed beginners straight to Chapter 5, away from their Refrigeration Basics walkthrough. When Basics is the recommended start, the existing Guide now gives one plain-language explanation and opens or resumes Basics. Explicit chapter requests and the usual Guide behavior after Basics are unchanged. No new character, narration, or autoplay.

## Read the whole cooling loop on a narrow phone (v338)
- At 320px with 150% text, the Lab’s introductory paragraph and wide gaps pushed the lower half of the cooling loop behind the dock. At narrow widths, the existing Heat flow/Gauges switch now leads into the unchanged drawing, with the existing explanation below it. Wider Lab views, the walkthrough figures, and the lesson sheet layouts are unchanged.
- The Lab chooser still remembers its selected tool on return. Back to Path restores the Lab trigger and preserves the learner’s saved Basics step.

## Lab opens on the full pressure–temperature curve (v339)
- At 320px and 150% text, the Lab introduction previously pushed most of the first curve and its temperature axis behind the dock. The compact Lab layout keeps the refrigerant selector, live readings and full-size curve together before the explanatory text. It tells learners they can drag the curve or use the slider.
- The default R-32 reading remains 133.1 psig at 45.0°F. The blend range and labels, calculation, and the ESCO chart reference are unchanged. The chart directory and the P/T lesson sheets keep their existing layouts.

## Memory checks return to My Study (v340)
- Entering Memory checks from My Study used to drop the learner back on Path when they closed the list or selected Done. Both exits now restore My Study and its parent navigation. Focus returns to Memory checks if it is still available; when the last item has been used, focus goes to the next study action instead.
- Memory questions, feedback, score records, and scheduling are unchanged. The correction’s Back button still returns to the result, and Path and Drills entry behavior is unchanged.

## Missed-question practice returns to My Study (v341)
- Closing or finishing Retry missed questions from My Study now returns to the same study panel and keeps its parent navigation. If the retry is still available, focus returns to that row; if the last miss was cleared, it goes to the next study action.
- The existing missed-only question selection, feedback, and answer persistence remain intact. Normal Drills and closed-book Proctor keep their existing exits and behavior.

## Due lesson reviews return to My Study (v342)
- Closing or finishing a due lesson review now restores My Study and its parent. Focus returns to Lessons due if it remains available, or to the next study action if that was the last lesson.
- The question, explanation, review schedule, and direct Path and Drills entry are unchanged.

## Saved Reels shortcut hands off focus to the feed (v343)
- The Saved shortcut in Study previously opened the right feed but put keyboard focus back on Study menu. Focus now lands on the Saved Reels region; when it is empty, the next Tab reaches Browse all reels.
- The existing save and unsave interactions, empty state, and path back via Study menu remain the same.

## Core reading and live loop hierarchy (v344)
- Compared Chapter 5 and its live diagram at 320px with 150% text in Light and 390px in Dark. The old reading put the source and a standalone audio row ahead of the title and pushed part of its drawing below the footer; the live sheet put a paragraph before the controls and cropped the opening loop at 320px.
- Reading now leads with the full-width title, places its source and optional audio together, and shows the illustration before supporting copy. The Chapter 5/7 live sheet follows the compact Lab hierarchy: controls, full drawing, then the existing explanation. The reference diagram, selected part, voice, and lesson behavior are unchanged.

## Core Manual notes and Topics (v346)
- Manual notes duplicated the learning surface with a heavy source card and a framed figure; at 320px with 150% text the dense source paragraph filled the first screen. Notes now use one reading surface. The chapter title and quiet page cue lead; the compact cycle and manifold illustrations appear before the intact source paragraph, while longer tables and figure sets stay after the notes. The shop cue uses the same small icon-led structure as other study sections.
- Removed the redundant unit-sheet subtitle. The moisture lesson uses a distinct droplet symbol rather than repeating the preceding dial. Topic destinations, progress and close-to-opener behavior are unchanged.

## Type I recovery comparison · chapter detail (v349)
- At 320px/150%, tapping Compare opened on a full-height blue prose callout; neither recovery result appeared above the footer. Both existing cases now appear together first: working compressor 90%, stopped 80%, under the certified 2020 recovery-machine context. The shared comparison list keeps each result paired with its condition without burying it beside a long paragraph.
- The explanations, older-equipment and vacuum alternative, reference link, equipment example and source wording all remain in the lesson. No answer, deadline, recovery value, artwork, or chapter behavior changed. Keyboard reveal focuses the comparison heading.

## Type II repair ticket · chapter detail (v352)
- At 320px/150%, the old introduction covered the first screen and the choices were offscreen. On answer, the ticket repeated before the feedback. The lesson now opens on the two completed ticket rows, the before-recharge context and both repair choices. After reply, a brief result leads the unchanged lesson explanation; the ticket then adds follow-up verification. The inspection distinction and detailed notes remain available on the same route.
- Inspection, recordkeeping, and extension sheets keep their existing case wording and checks. No repair windows, assessment data, diagram assets, or scoring changed.

## Type III charging point and order (v355)
- Under **Cold enough to freeze → Where the charge goes**, the former opening was a continuous explanation; at 320px with 150% text the charging point and order were not visible together. The detail now opens with two labeled rows, **Where: Evaporator charging valve** and **Order: Vapor first**, followed by the existing freeze mechanism, training context, manufacturer caveat, and EPA study link.
- The lesson art, prediction, quick check, and all pressure and recovery values are untouched. Tested the two cues above the lower edge together, plus closing back to the charging detail opener.

## Type III prediction feedback and retry position (v358)
- **Gas hides in oil**, 320px with 150% text: a tap or keyboard answer kept the scroll position from the previous question, with the trailing setup above the result and the key explanation fading under the footer. Keyboard retry focused a question that was almost entirely below that footer. The same result layout is shared by the Type III guided lessons.
- After an explicit answer, the sheet now leads with a short action/result line, then the unchanged explanation, art, and technical notes. The existing scenario still appears before the prediction. A retry brings the prediction back into view; only keyboard actions move focus. Resuming an existing saved state does not force a scroll. Assessment content, pressure values, progress and the illustrations are unchanged.

## Reels reverse swipe at the end of the feed (v361)
- A simulated 124px reverse touch at the bottom of the 390px Dark feed reopened the toolbar and jumped back roughly 3,800px. The 320px/150% Reduce Motion feed did not jump, and a full forward scroll could reach the final action above the dock on both sizes.
- Keep the measured phone card height across both toolbar states. This prevents a temporary reduction in the scroll range from clamping the feed far above the current reel. Taller cards still grow and scroll normally, and the last card still clears the dock. No changes to titles, art, gestures, the dock, or progress storage.

### Classic number check (v409)

On the 320 px / 150% Classic review, the old nested card and fill ring put the entire number pad below the lesson footer. The prompt now sits directly on the lesson canvas; an inline value, unit and optional hint sit above the first visible row of the familiar three-column keypad. The remaining rows can scroll within the same lesson. Existing Learn/Exam wording, Keypad/Exam check switching, correct and incorrect feedback, Back, draft and completion rules remain unchanged.

### Classic Exam check (v412)

At 320 px / 150%, the old card and reminder left no answer on screen
after switching from the Keypad. The first answer now appears under the
unchanged question on the shared lesson canvas. The confidence control
sits after the choices and feedback, and still changes the same saved
value. Checked exact answer and confidence on reopen. This is a Classic
lesson layout change only, not a change to Proctor or grading.
