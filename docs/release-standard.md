# Kelvin release standard

**Goal:** A first-time learner can open Kelvin, know where to start, and explain the idea after one guided example and one check, without needing the PDF to orient themselves. The PDF and official references remain available for depth and verification. Clear and useful beats ornamental.

## Definition of done

- **One job per view.** A recognizable title, one visual or question in focus, one obvious next action. Use a clearly placed previous-step chevron beside Continue in Core; Close is separate. A sheet’s header Back means parent view. Avoid duplicate buttons, headings, and dev terminology.
- **Teach → try → recall.** Put the essential rule and worked example on the main route; reserve optional detail for an intentional tap. Show correct and incorrect feedback before leaving the question. Never use a visual alone to convey a rule or a result.
- **Coherent design, not a blanket restyle.** Edit the shared component or tokens when the defect is shared, then check sibling consumers. Use the established glass, typography, icon and motion vocabulary. Soft edge bleed for chrome; keep text and charts readable. Short sheets stay compact. Larger diagrams earn available space without pushing the primary action off screen.
- **Phone acceptance.** On a narrow and normal phone viewport, check top and bottom safe areas, no sideways overflow, 44px main touch targets, focus restoration, the last accessible sheet control, and no scroll passing to the page beneath. Check Light/Dark, large text, Reduce Motion, and an opaque contrast or reduced-transparency fallback. Verify a true offline reopening after the first successful online load.
- **Protect the class version.** Preserve draft/answer history and user progress. Keep source-backed Learn/Exam distinctions and the ESCO reference boundaries. Do not change exam questions, scoring, or Proctor behavior as a side effect. No new paid service. Attach tests to confirmed regressions.
- **Release in coherent batches.** Record each entry path, issue, sibling views checked, and evidence. Run `npm test`, `npm run build`, and relevant journey checks. Verify the production commit and shell. Keep emulated checks separate from Home Screen Safari device checks. Off-device testing is not iPhone sign-off.

## Audit queue and evidence

| Batch | View families and entry paths | Status |
| --- | --- | --- |
| 1 · First use → recall | Fresh launch, Path → Start basics, all six visual lesson/check pairs, saved feedback on Back and reopen, recap and targeted retry | Browser smoke suite; see results below. First install, VoiceOver and Safari still need a device pass. |
| 2 · Study and resume | Core and Types I–III Path, every checkpoint, chapter player and mission, Topics, manual notes, every lesson diagram/disclosure, Source links, transition to practice | Browser audit covers the 15 Core trail chapters and 19 Type lessons; see scope and remaining checks below. |
| 3 · Explore | Reel states, filters, saved/empty, Stories, Chart directory, gas details and Compare, P/T figures, Lab activities and pickers, Search and result links | Browser journeys cover Search, Reel/Stories, Chart, and all eight Lab entries; see remaining hardware checks below. |
| 4 · Practice and review | Practice hub, Core and Type drills, Quick Round/daily practice, memory-check list and correction, test tools, Core/Universal exam resume and results/badges | Browser journeys cover drill feedback, practice days, recall, and assessment reopen. Proctor audited without behavior changes. |
| 5 · Ownership & recovery | Profile and settings, appearance/contrast, replay and reset confirmation, offline audio, reminders, progress report, keyboard, loading/404/error paths | Browser checks cover profile, appearance, reset and backup safeguards, the audio pack, and startup recovery. |
| 6 · Hardware sign-off | iPhone Safari and Home Screen: real gestures, home/status areas, keyboard, VoiceOver, larger text, offline launcher and narration | Pending the [consolidated iPhone check](iphone-release-check.md). |

When a new issue is confirmed, record whether it blocks learning, hides or loses work, or is polish. Fix in that order. An outstanding device check does not justify repeatedly deploying unverified guesses.

## Running the first journey check

Run `npm run build` and serve `dist` (for example, `npm run preview`). With Playwright and Chromium locally available, run `node scripts/check-learner-journey.mjs`. Default target: `http://localhost:4173`. Use `KELVIN_TEST_URL` for a different test origin. The runner can use an existing Playwright installation and browser through `KELVIN_PLAYWRIGHT_MODULE` and `KELVIN_BROWSER_EXECUTABLE`; it adds no production dependency.

The runner starts fresh in isolated browser contexts, verifies the actual first-time route, checks intermediate feedback, and includes a 320px offline/large-text/Reduce Motion case. It does not modify regular learner data. Extend journey coverage as each batch is audited rather than substituting a checklist for actual interactions.

### First-pass evidence (Dec 11, 2026)

- Passed the first journey in Chromium at 390×830 (dark) and 320×640 (light, 150% text, Reduce Motion, offline after caching). Both used 47px/34px simulated safe areas. The runner deliberately misses once, verifies feedback on reopen and Back, completes all six steps, then corrects that missed concept with a different example.
- This proves the first learning loop against the browser checks, not a timed comparison with a PDF and not physical iPhone behavior. Batch 2 begins with Core/Types checkpoint and lesson continuity; shared sheet variants are checked as each journey opens them.

### Study and resume (Dec 11, 2026)

- Followed the real mobile Path into Core Chapters 2–16 and all 19 lessons in Types I–III. Checked the Core checkpoint, manual notes, topic picker, and diagram where available on entry; checked the Type teaching interaction, its available disclosures and check layout. The optional exam introduction remains separate from the trail.
- Fixed two Types I–III continuity defects. Opening and finishing a second lesson in the same track no longer erases the first lesson’s step or answer. Correct and incorrect feedback now scrolls into view inside the lesson, including when resuming a saved answer. The track surfaces unfinished drafts, and study reset/export still use the existing storage keys.
- Fixed clipped manual prose on a narrow screen with large text: long slash-delimited terms wrap without changing the words, type size or numeric tables.
- Run `node scripts/check-lesson-continuity.mjs` with the browser and URL options above. The focused Type I regression can run with `KELVIN_TEST_TYPE_RESUME=1`. The audit covers both 320×640 with 150% text/offline/Reduce Motion and 390×830 with normal motion, using simulated insets. The regression checks both wrong and right feedback, exact reselected answers, and answer order after opening, finishing, and leaving a sibling lesson.
- The final browser pass below extends entry/disclosure coverage into the Core mission branches. This is not an exhaustive learning-content or exam audit. Native Safari scrolling, VoiceOver, and actual Home Screen safe areas are reserved for the hardware pass.

### Explore (Dec 11, 2026)

- Fixed three places that lost the learner’s place: closing a Search result reliably returns focus to the Search button for lessons or the directory row for gases; Escape in a gas detail returns to its overview and the row that opened it; removing the last saved Reel focuses the empty-state action rather than the document.
- Followed Search through empty results, clear, an ozone chapter, and an exact refrigerant result. On Chart, checked directory search and filtering, all four detail phases, single-sheet Compare and gas picker, and the published P/T table and curve including a gas without published values. On Lab, exercised all eight entries including pipe math, gauge mode, vacuum, safety classes, cylinder threads, the machine sorter, Compare, and figures.
- On Reel, exercised saved and empty states, the inline check, next card and its disclosure, then opened a Story from Study options and advanced. No curriculum, official chart data, or exam behavior changed.
- Run `node scripts/check-explore-journey.mjs` with the browser options above. It checks 320×640 offline after installation at 150% text with Reduce Motion, plus 390×830 with normal motion. This is not physical iPhone keyboard, VoiceOver, or touch-gesture verification. The Practice batch will exercise assessment entry from Search and focused review branches.

### Practice and review (Dec 11, 2026)

- Core and Type drill feedback could land beneath the sheet footer, including on return to an answered question. Reused the Type lesson scroll behavior so the feedback starts in view without scrolling the page underneath. Longer explanations remain scrollable. An incorrect answer now has an explicit “Here’s the clue” heading. Choices, question text, scoring, and Proctor behavior were not changed.
- `node scripts/check-practice-journey.mjs` follows the real entry paths: drill resources and calculator; Type I answer saved through reload; exact Core prompt selected from Search, missed, and corrected from the review queue; Quick Round back/reopen; daily practice check-in; and a due recall with its teaching panel. It also checks same-session Core Proctor reopen with its answer/flag preserved and cancellation of Restart, plus Universal resume after reload, submission, and badges using test-only progress.
- These are browser checks (320px offline, 150% text, Reduce Motion; 390px normal motion). Core Proctor reopen in this pass means close/reopen in the app, not persistence across browser reload. No claim of a full question-bank audit or physical-device validation.

### Ownership and recovery (Dec 11, 2026)

- On Settings subpages, Escape now follows the visible Back control. For example, Appearance returns to Settings without closing the entire study panel. The Close button still closes the panel. The same Back behavior preserves the confirmation step for a study reset or an imported file.
- `node scripts/check-ownership-journey.mjs` checks the name and exam date, Light/Dark and the contrast override, progress meters, replay without changing saved work, reset cancellation, bad backup rejection and preview without import, and a confirmed reset on test-only data. Reset retains the profile and saved Reels.
- Tested all bundled narration files in the offline pack, including a byte-range request and an actual Basics playback after reloading offline. Verified that a missing app bundle offers a working retry, the offline 404 returns to the installed shell, and the live missing path returns Kelvin’s static 404. Reminders remain off; no real notification was sent or tested here.
- Do not reset real progress as part of the iPhone handoff; use Replay first visit instead.

### Final browser pass (Dec 11, 2026)

- `node scripts/check-deep-learning.mjs` completes the first Core mission and the 14 guided missions, opens their available hands-on diagrams, and verifies the pressure and ozone answers persist after closing and going back. It also runs the classic match and keypad path and checks an earned correction badge without changing the original Universal score.
- The classic keypad had two unnamed icon controls. They now announce “Delete last digit” and “Check number,” and a wrong number gives a text status. Long unit names can wrap. Questions, correct answers, and Proctor/Universal assessment behavior did not change.
- The browser pass ran at 320px offline, 150% text with Reduce Motion, and 390px with normal motion. The remaining class-release gate is actual Safari and Home Screen behavior, outlined in the [iPhone release check](iphone-release-check.md). Web Push and the separate native haptic project are not part of that gate.
