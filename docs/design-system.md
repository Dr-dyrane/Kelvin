# Kelvin design system: material roles and mobile review

For current findings and what to tackle next, see the [refinement audit and pass plan](refinement-passes.md).

Kelvin is a web app. Its CSS suggests the depth and clarity of iOS Liquid Glass, but it does not get the system's adaptive refraction or native per-pixel contrast behavior. Use materials to separate surface roles, not as decoration. Dark uses smoked charcoal with a quiet wine glow, not an all-over purple tint. Light and Contrast keep their existing palettes.

| Surface | Treatment | Usage |
| --- | --- | --- |
| Canvas | Theme-specific canvas: pale plum, smoked charcoal, or high contrast | Ambient stage and safe-area paint; no blur on the document itself |
| Floating navigation | Regular-style glass with a readable tint | Main dock, search orb, top controls, desktop sidebar; thin selection fills, not more layers of blur |
| Immersive controls | Clear-style glass with a slight bright edge and white symbols | Play, close, previous, and next over Stories' controlled dark gradients; not applied to text-heavy controls or reading cards |
| Content | Matte or canvas-soft surfaces, with solid reading and answer cards | Path, Reel, Chart, Lab. Let the canvas tint come through without text from another view bleeding into questions or tables |
| Disclosure | One frosted outer sheet, solid content wells | Shared choice sheets use progressive internal phases; keep slide direction, focus, and safe-area behavior consistent |
| Accessibility | Opaque, high-contrast alternative | Use solid controls for the contrast theme, increased contrast or reduced transparency; keep canvas tint translucent if only blur is unavailable; Reduce Motion works independently |

Apple recommends [Regular and Clear for different jobs](https://developer.apple.com/design/human-interface-guidelines/materials), and [avoids stacking glass or applying it to a full table of content](https://developer.apple.com/videos/play/wwdc2025/219/). A successful glass surface preserves both background atmosphere and control legibility. It should never depend on color or movement alone.

For browsing surfaces, put the heading, description, and ordinary list rows directly on the canvas. Path keeps its scroll rhythm without large framed stops, and Chart's directory uses its existing row separators without a second glass plate. My Study likewise places Next up and its directory directly on the sheet, with the shared section gap after the primary action. Give drawings small, softly rounded wells when the extra contrast helps; reserve glass for the dock and controls. Kelvin uses the official Geist Sans variable font (one self-hosted WOFF2, pinned through `geist`, with the [SIL OFL notice](/licenses/geist.txt)). Keep headings and reading copy regular, and use Medium for interactive labels. Focused question and score roles stay distinct. The font is prefetched for offline use; native fonts remain immediate fallbacks, including startup and error screens.

For [larger text, adapt the layout rather than shrinking type](https://developer.apple.com/design/human-interface-guidelines/layout). Keep compact illustration-and-label rows where they fit. At a text-relative container breakpoint, give the label the full row and center the drawing above it. Let rows grow, preserve reading order and tap targets, and verify the same content at standard, intermediate, and 200% text on narrow phones. A viewport width alone does not tell you whether the copy fits.

Before adding a view or control, look for an existing one that does the same job. Update or reuse it rather than starting a parallel pattern. The offline launch uses one centered, filled Kelvin orb; loading feedback appears only if opening takes longer, and there is no required splash delay.

## Where the experience stands

- **Established:** shared theme and type tokens; semantic color and icon identity; four recognizable destinations; edge-to-edge mobile bottom sheets with one step at a time; predictable touch, focus, and motion. Stories offer paced, illustrated review; Path is still the primary learning route.
- **Unified:** Search, Core drills/Proctor, and Universal practice share the native sheet frame, including motion, focus, and containment. Search fits the visual viewport when the keyboard is open. Assessments keep their own fixed controls, independently scrolling question area, and unchanged state and scoring rules.
- **Next:** run a real iPhone Safari and Home Screen pass in light, dark, increased contrast, and Reduce Transparency. Check typing and dismissal in Search, safe-area restoration, focus and text zoom, and device scroll performance. Some supplementary views still use the older overlay; migrate them only when it improves a specific journey.


## Type and visual-first study

- Default body text uses 17 CSS px and regular weight. Question stems retain headline emphasis. Shared list titles use 15 px, labels 14 px, and supporting descriptions 13 px with legible secondary ink. Keep semibold for clear headings and key results. Use the system font stack, preserve flow at larger browser text sizes, and keep 44 CSS px targets on compact actions. This is the web interpretation of [Apple Typography](https://developer.apple.com/design/human-interface-guidelines/typography) and [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), not native Dynamic Type.
- Path offers a direct reference chooser and visual shortcuts in each Core unit. Study visuals supplement lessons without gating progress. Chart opens the same worked pressure example in place; Reel offers a direct diagram where one matches the topic.
- Reading aids use a single scroll-contained sheet. Returning to Chart or the Path trail restores the existing search/filter, location and focus. Reveal and feedback inside a teaching task remain intentional, rather than being treated as disclosure menus.


## Spatial Path

Path keeps native scrolling. After native momentum fades near a waypoint, an interruptible ease-in-out Bézier settle aligns that icon with the same focus line used by the caption reveal. It stays in focus until the learner moves on. Path reserves room below the finish so the last icon can reach that line. Stops outside the small capture zone and Reduce Motion stay untouched. The larger winding turns come from a Three.js perspective curve projected into an SVG; the canvas-free layer loads only near Path. The fallback follows the same anchors when offline or in Reduce Motion. Captions and hit areas remain in the DOM. Only waypoint faces move when passing the focus zone. This follows Dyrane Weddings’ split between native scrolling, visual depth, and readable controls without importing its continuous scene renderer.

Path shows one waypoint label at a time as the corresponding icon lifts in the focus band; the label wipes outward from the icon. The next lesson label is the fallback when no stop is in focus. Hover or keyboard focus takes priority, and touch opens the lesson preview. Only the Continue action dominates the landing area; Diagrams, Study, and Stories share one secondary row. In Chart and the Lab picker, secondary descriptions are optional pointer/keyboard previews, not the sole route to information. Reel puts the explanatory takeaway in its existing tap-to-open sheet. Keep search disambiguation, essential safety text and assessment prompts visible.

### Path-led page hierarchy

Keep one strong activity and group optional destinations in `StudyTools` with
`StudyTool` (Path and Chart). Use `StudyPageHeader` for Reel, Chart and Lab,
with at most the controls necessary to change the current view. Keep large
browsing cards out of the way of the main activity. In sheets, a list of
destinations uses `kelvin-sheet-directory` to let the existing shell show
through, including review shortcuts in Drills. Do not use the solid inset
role for a list of destinations. Reuse Kelvin’s row, typography, icon and
press patterns before introducing a new variant. Check the closest existing
surface side by side in Light, Dark and Tinted, including large text and
Reduce Transparency. Reading panes, instructional figures, chart scales
and assessment content keep their own solid or data-specific surfaces.


Full-screen lesson lighting and the action-footer fade both land on the
document's home-edge color, which is also the browser theme color. Keep the
bottom safe-area padding; none of the controls should reach under the system
gesture area.

### Chapter 6 pilot: visual-first lesson beats

Inside this lesson only, surface the equipment and one question before the
explanation. Prediction shows only the gauge; the next step traces the amber
Figure 2 row and gives Sam one line. The final case compares chart and clamp
readings without feedback before the learner answers. Learn and Exam use the
same visuals and state, with terminology appropriate to each lens. Other
missions, practice questions and Proctor keep their existing presentation.

Motion durations and easing live in the shared token file. Lesson close
reads the same duration as the CSS animation and has a short fallback if
the animation never ends. Turning on Reduce Motion during a return closes
it immediately. Each answer and advance is accepted once per mission step;
learners do not wait for animation to finish before taking a valid action.
The pressure trace moves a highlight, not the already-readable numbers.

### Pull back, then turn

Kelvin's directional cue uses the shared icon-turn duration and scale: the
glyph gets smaller before it rotates. Forward and back turn in opposite
directions. A fan can make one full turn; directional arrows get a short turn
and settle back to their intended direction. Use it on intentional changes,
not idle decoration. The control's hit area stays put and the action never
waits for the icon. Skip or cancel the motion with Reduce Motion.

### Instructional artwork

Core mission clues reuse the matching Reel diagram, not a generic symbol.
A diagram should answer a specific visual question: follow a heat path,
trace a chart row, distinguish a gauge from a clamp, or see what changes
when a cylinder fills. Keep readings and units independent of animation.
The reference sheets keep their labeled technical views and text controls;
illustrations are schematics, not service hookup diagrams. The scope remains
[the EPA Section 608 test topics](https://www.epa.gov/section608/test-topics);
this does not change exam questions or scoring.

### Where motion and artwork live

- `motion.css` owns interface timing and easing. CSS controls, overlays,
  icon turns and JS pane reveals use those values. The timed exit backstop
  reads the same token instead of guessing a separate duration. App
  state, focus, and scoring never depend on an animation finishing.
- Story reading time, Path's scroll behavior, lab event timelines and
  refrigerant flow are separate from interface transitions. Give motion
  that teaches a physical process its own clock; don't make it match a
  button press. Proctor timing and assessment behavior stay independent.
- `illustrationCatalog.js` assigns shared vignette IDs, captions,
  descriptions and colors. `StudyIllustration.jsx` renders those vignettes
  independently of Path, Reel, Stories, Quick Round and Core lessons.
  Full technical reference plates and stateful Lab simulations keep
  their own geometry. Don't duplicate a picture just because a new
  surface needs it, and don't force interactive controls into a vignette.

### Local lighting

Canvas color is still shared by launch, main views and lesson edges. Local
illustration light lives behind the active Lab equipment and Reel artwork,
not behind text, control groups, chart rows or assessments. It is quieter in
light mode and removed in the contrast and reduced-transparency variants.
The Path halo appears on the spotlighted icon only; motion-reduced Path
keeps its existing static state. Do not add a competing glow to glass controls.

### Release quality gates

Guided equipment lessons use a common prediction, reveal, no-hint quick check,
and relevant practice handoff. State, assessment questions, and drawing code
live separately. New figures use the same appearance and motion roles;
meaning is also available in text. The static missing-page view is intentionally
self-contained so it still works if no app assets load. The in-app recovery
screen uses Kelvin's normal surfaces and never clears saved records.

Run `npm test` and `npm run build` before release. Normal-text contrast
for opaque reading and status roles, body weight, field sizing, and CSS cascade
order are covered by checks. Review glass on the rendered background and
test mobile viewport, text enlargement, and reduced motion separately.

### Deeper sheets

Use the same `ChoiceSheet` dialog for a deeper view, not a stack of dialogs.
Set its title to the current view and pass `onBack` and a descriptive
`backLabel` (for assistive technology only). The shared header gives Back and
Close equal touch targets and centers the title between them. Back goes one
step; Close dismisses the sheet. Keep the outer dialog and scroll containment
mounted, focus the new title when entering a picker, and restore focus to the
selected row when returning where the row is still present. Full desktop pages
can use their sidebar and page navigation rather than emulating a mobile sheet.

Use the shared `IdentityRow` and semantic orb colors for grouped navigation
and actions. Keep theme previews, switches, form inputs, and report metrics
distinct: they are controls or data, not links to another view.

The shared header and its back/close buttons live in `SheetNavigation.jsx`.
Use `ChoiceSheet` for in-sheet steps, and the same `SheetHeader` in legacy
sheets. For choices like card flips, use the same `NavigationButton` in the
existing toolbar. A primary action that skips onboarding is not a sheet
Back. Previous-question and previous-card controls are sequential paging,
not a return to a parent view.

For every design-system change, first inventory both the shared component and
older one-off versions throughout Path, Reel, Chart, Lab, Study and
assessment. Migrate matching interactions in the same pass. Check a parent →
child → Back round trip and Close from the child on a narrow viewport; leave
questions, scoring, and unrelated actions unchanged.

The dark study canvas stays near black. Plum and wine are low-opacity light
behind cards, not the base color of every surface. Keep the dark home edge
in the same color family so sheets and lessons do not expose a bright strip.
Use a 24 px regular display title, a 19 px medium title, and 16 px medium
section and sheet headings. Scan-first rows use 15 px medium with 13 px
regular supporting text. Long reading stays 17 px regular; question stems
keep their separate 17 px semibold role. Keep the scale in rem and touch
sizes independent of text.

## Reading order and visual hierarchy

- A page starts with one screen headline; it need not repeat the dock label.
  Lesson titles, sheet titles, assessed questions and small labels are distinct
  type roles. Ordinary copy and directory labels stay regular weight; value
  roles carry modest emphasis. Input sizes and 44px targets remain independent.
- Use the related, block, and section spacing tokens. Place the next action with
  its explanation, then separate the next section with space. Path pairs the
  trail heading with Study tools. Diagrams and Stories remain in that sheet.
- The plum canvas and glass navigation stay in their own roles. Quiet icons
  support scanning; the icon-blue action identifies the primary step. Upcoming
  trail stops stay neutral, with color reserved for the current step, completed
  work and review. Keep data and safety colors intact, with a solid contrast
  fallback. App-wide sheets share the same heading and gutter rhythm.
- Verify the whole journey: Path → lesson → deep view → quiz or next step,
  Reels, Chart, Lab, Search, Study and Settings, and both assessment shells.
  Proctor content, supplied reference data, score behavior and progress storage
  must not change in a presentation pass.

In reading views, keep contextual labels 4 px from their heading, headings
and explanations 6 px apart, and teaching blocks (a diagram, example, or
exercise) 14 px apart at default text size. Give separate sections 24 px
when a view contains multiple topics. Use the shared rhythm classes instead
of adding individual margins. These gaps scale with text; paragraph line
height, input sizes, footer space and safe-area padding are unchanged.

## Section identity and action feedback

Use a leading subject orb on the heading of a meaningful information block.
The text beside it keeps one left edge; separate the call to action beneath
instead of putting another icon in each line. Appearance has distinct Theme
and Accessibility groups with the shared section gap. Keep icon blue in the
study identity and reserve deep plum (Light) or pale lilac (Dark) for the
primary action. These action colors do not change classification or data colors.

Selection indicators slide where choices are in a predictable row, settled
picker icons turn on a changed selection, and pressed buttons change tone.
Use the existing easing, never change the hit target, and leave static
selected and pressed states with Reduce Motion. Sound actions use the same
event to request a brief hardware pulse where supported; the feedback setting
mutes both. Safari does not expose the web vibration API, so the PWA has no
custom iPhone hardware haptics. Never emulate them with hidden controls.

### Control-level review

A shape or glyph describes what the user will do. Tile selectors (Appearance)
use a medium corner radius; a compact segmented switch (Learn / Exam, course
switch, dock) keeps its capsule track. Both may use the same sliding indicator.
Closing a sheet uses X, going back a level uses a leading chevron, and opening
a detail row uses a trailing chevron. A value picker uses a down chevron. A
sequence uses a matched previous/next pair and a check where the action
actually completes the sequence. Selecting an answer does not imply
navigation: show its selected or answered state instead of a trailing arrow.
Keep swap, rotate, external-link and other operation icons where they are
literally the action.

The equipment sorter uses the same navigation controls in Lab and the study
sheet, including stopped endpoints, a separate counter, and an uncramped
reading line. A guide already inside a sheet does not add another framing
card. Preserve 44px targets, focus, Reduced Motion and directional labels.

### Feature cards and grouped rows

Appearance is the reference for a focused screen: a clear title, one leading orb per meaningful block, a soft translucent surface, and space between unrelated controls. Use `StudySection` for focused blocks on pages and inside sheets. It shares `kelvin-feature-card` and the canvas-card material (rounded, translucent, with solid fallbacks for High Contrast and reduced transparency). Reuse the feature-card class on an existing outer layout when its padding or scroll behavior is already tuned.

Use a quiet grouped directory for destinations and pickers rather than a glass panel for every row. Give each row one target; keep details on the destination rather than repeating them on the trigger. Keep graph wells, chart colors, reading text, and assessments distinct and readable. This is a hierarchy rule, not a request to replace every surface with glass.

### Place actions by task, not by template

- Short Core lesson introductions pair the teaching visual with the next action in the reading flow. Longer, gated exercises keep their action in a safe-area footer so feedback can scroll without disappearing behind it.
- In a lesson, progress reads “Step n of m.” It is status, not a tab strip. Topics remains the separate destination to change chapters.
- Side-by-side equipment illustrations earn their width by making comparison easier; keep their prompt explicit and place the next action immediately after the two choices. Center this short exercise only when the available height allows it. Reels can center a short example or quick check because their scroll container already handles overflow. Do not center long reference material or turn chart tables into cards.

### Entry hierarchy across destinations

- **Path:** Show one primary action inside the Basics card. Keep the Guide in
  the quiet header row and the direct Core entry beside the trail. Tracks share
  the existing picker sheet; counts reflect finished lessons. Keep checkpoint
  labels visible at rest. Depth can emphasize a checkpoint, but it never
  determines whether the label can be read.
- **Reel:** Present the teaching point with its illustration before the
  optional check. Keep the next-reel control separate from lesson actions.
- **Chart:** Put lookup first. Compare and P/T remain direct shortcuts; the
  reading key and normal boiling-point table are steps in the same guide sheet.
- **Lab:** One selected activity fills the work area. A diagram selector is
  local to Study diagrams so it doesn't compete with the lab selector.
- **Dock:** Use a passive canvas-colored edge wash to separate navigation from
  moving content. Keep it beneath the dock, outside the content flow, and
  unable to receive gestures. Don't change chart colors or exam behavior in
  a shell pass.

### Full-height mobile Path
Path uses a full-height opening card and one illustrated checkpoint per scroll
stop. Reuse the Reel peek spacing: the next card should be visible above the
dock when it fits. Keep the native document scroll and proximity snap, with
no competing scripted Path settle on phone. Let cards grow for larger text;
Reduce Motion keeps the same order and content with no snapping or depth
animation. Keep desktop's compact connected trail and leave dense reference
and assessment views alone.

The mobile chapter index is the compact counterpart to the illustrated trail:
use the same titles and completion data, jump directly to the chosen chapter,
and focus its action without an animated tour through intervening pages. The
ribbon is decorative, keeps its direction across cards, and doesn't receive
gestures. Animate artwork position rather than the card, text, hit targets,
or blur. On phones the story cards use translucent tonal fills without
live backdrop blur; navigation retains the glass material.

A short vertical touch swipe on an aligned Path card can advance to the
adjacent card after native movement settles. Disable CSS snapping for touch
so the browser cannot pull the outgoing card backward before the assist. The assist never intercepts
the gesture or moves back over a completed fling. Oversized cards, zoomed
views, modal sheets, desktop, and Reduce Motion keep their native behavior.

Mobile Path shares the dock’s scroll-direction state. At the top both rows
are visible. On downward travel, the track picker and Guide take the sticky
slot; scrolling up reveals Profile, Learn/Exam, and Drills at the same depth.
Only visibility changes, not the trail’s layout or swipe destinations.
Switching tracks starts at the new introduction; closing Guide keeps the
current scroll position. Other tabs and desktop keep their own chrome.

Mobile Path uses a tapered, shaded SVG ribbon with paired edges that meet
across the gaps. Wider, brighter bends pass in front; the slim stretches
recede behind the artwork. The illustration alone glides into its focal
position on scroll-timeline browsers. Reduce Motion keeps a static ribbon;
high contrast hides decoration. No canvas, extra scroll listener, or changed
touch target is needed for the phone effect.

Illustrations reserve negative space between independent strokes. Use one
outline per part, inset fills from the outline, end stems at their joins,
and keep dials, grid lines, and open arrows from crossing adjacent symbols.
On Path, the drawing sits on a softly feathered surface so the ribbon can
pass behind it without showing through the linework.

The first Basics screen gives the learner one action on the model (“Follow
the loop”). Step progress and optional narration share a slim utility row;
the check stays separate. Label the expanded practice table as practice,
not the full exam reference. Reel gives its next-card control a visible
label, Chart makes the P/T entry easy to spot, and Lab previews what each
tool does inside the picker, not on the active stage.

The first cooling walkthrough uses the actual model, not a separate tour.
One local cue highlights the current action; optional voice starts only on a
learner’s tap and stops before the outdoor-coil prediction. Offline audio
uses four short segments of the existing narrator. Captions remain available;
skip and replay do not change scores or completion. Core and Type lesson
actions share their visual treatment; Type sheets show the current phase.

Mobile Reel, Chart, and Lab reuse the dock’s direction signal. Downward
scrolling hides global chrome and keeps the relevant controls at hand:
Next and filters on Reel, search and filter on Chart, the activity picker
in Lab. Scrolling back restores the global controls. Reel gains viewport
height without changing card heights or snap offsets. Focused Chart input
and open sheets are protected from direction-triggered changes. Desktop
and lesson sheet controls keep their own behavior.

The compact Reel toolbar uses one row: filter left, Next right. The feed
extends beneath the existing dock wash to the home edge. Keep card snap
heights stable when the toolbar compacts, and leave a matching tail so the
last card’s controls clear the dock.

Compact Reel also paints underneath its top controls with a short fade.
The reading line below that fade stays the CSS snap and Next destination.
Horizontal gestures on Path and Reel do not open a card or change tabs;
keep taps, vertical browsing, and in-illustration gestures distinct.

Phone Reel and Path use the same directional settle after native momentum.
A light vertical swipe on an aligned card can move to its neighbor without
the outgoing card dragging it back. Long swipes, tall cards, and Reduce
Motion keep native scrolling; don't layer on a second release animation.
Desktop Reel keeps browser snapping, and Next uses the same reading line.
The Path top controls keep a shallow frosted fade in both scroll states so
the ribbon is visible without exposing passing lesson-button text.

Path and Reel story cards share centered teaching copy, balanced headings,
and a centered next action. Left-align reading-heavy answer choices and
keep chapter controls distinct. Shortcuts get short visible names with full
accessible names; only the pressed control moves, never its glass wrapper.

Reel typography is intentionally quieter than the app title: reading titles 20/500, explanations 17/400, primary actions 15/500, and chapter metadata 13/400 at default text size. Keep the title and its explanation close; let the illustration and the action have their own space. Keep answer choices, Charts, and Proctor typography independent.

Dark disclosure sheets use neutral smoked glass and a softly dimmed blur; the wine glow belongs to the canvas, not the sheet tint. Content wells and the higher-contrast fallback remain solid. On short phones Reel preserves its diagram and details actions as labeled 44px icon targets, making room for the drawing without shrinking reading text.

Phone practice drills extend the question scrollport under both pinned control rows, with a short translucent blur and fade rather than an abrupt clipping line. Padding at both ends keeps complete answers and feedback reachable. Keep the high-contrast and reduced-transparency fallback and do not propagate the effect to closed-book Proctor by accident.

The cooling-loop illustration responds to a tap with one brief pulse along the selected outlet. The pulse follows the exact drawn pipe and can be replayed by selecting the same part. Static direction arrows, the selection ring, and the written explanation remain available with Reduce Motion. This is illustration feedback, not a new scroll or sheet animation.

The same manifold is used in Cycle, chart & gauges and Lab. Selecting a dial confirms the indicated reading without moving the needle; only changing the example (pressure versus vacuum) moves it. Selecting pipe clamps briefly traces the separate pipes into the clamps. The learned distinction is pressure in the circuit versus temperature at the pipe; no controls move, and reduced motion retains the selected readout/targets.

### Path-led alignment, December 13

Path is the visual reference, not a page template. Reel now keeps its copy and
single main action on the canvas and gives only illustrations a small matte
plane. Reel, Chart and Lab join Path's near-black browsing canvas in dark mode.
Chart separates browsing controls from results without tinting the data tables.
Lab Back and Search Close use the shared glass navigation controls. Keep light,
high contrast, normal and reduced-motion behavior, and the approved dock
intact. For the next deep-view pass, compare lessons, Stories, Study menu,
reference sheets, and assessed/review states against these same roles. Don't
change assessment behavior to make a lesson and an exam look identical.

The next deep-view pass applies Path's drag and scroll-edge behavior to Reel
actions and Chart guide. Stories keep their chapter art and deck color, but use
the same small art surface, section spacing, and close control. Search keeps
keyboard-first behavior. The Study menu and Settings already use a single
clear sheet; technical tables, lesson figures, and Proctor preserve their
reading and contrast roles rather than adopting the browsing look wholesale.
