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
- The branded mark already paints in HTML before the JS and stylesheet finish. The installed web app previously waited up to 1.5 seconds for the document before that HTML was available. A normal launch now returns the complete saved shell immediately, while first visits, reloads and parameterized links still fetch normally. Try again explicitly requests a fresh shell; playback caches and progress remain untouched.
- Safari controls the surface before a first, uncached HTML response. The actual iPhone Home Screen handoff still needs a device check; browser tests only verify web paint and cache behavior.
- Splash motion: the inline K is visible from first paint and settles once. The same overlay fades off the already-rendered app instead of being removed mid-frame. The app accepts input during the fade, Reduce Motion skips it, and the offline launch budget and recovery path remain unchanged.
- The mark fades and scales in for 150 ms; the full overlay fades out for 150 ms. The background paints immediately, and the two animations run in order. If the app is ready early it waits only for the remainder of the entrance; if it is ready later it starts the fade immediately. The overlay becomes non-interactive as soon as the app is ready.

## Reel, Chart and Lab
- Reel reading and equipment titles share the medium-weight, balanced reading role; both quick-check variants use the question role. Chapter markers stay quiet. Existing press states, feedback, swipe release and sheet actions are unchanged.
- Refrigerant search has a quiet, tabular count and the empty-state reset returns focus to the lookup. Chart guide sections separate safety, pressure and environmental notes without new cards; boiling points stay one step deeper with a clear return.
- The live P/T stage gives the reading and plot more visual weight than the directions. Its labels now use flexible text roles instead of fixed 11px; gas, curve, slider and calculations are unchanged.
- Browser coverage: Explore journey at 320px offline with 150% text and Reduce Motion, and at 390px dark. It checks chart search/reset, comparison, guide/boiling reference, curve/table, Lab gestures, and Reel release/no backwards jerk. Actual iPhone feel remains a device check.
- Next: Search and Guide, then study console/settings/profile/progress/notifications, dialogs, and practice presentation.
