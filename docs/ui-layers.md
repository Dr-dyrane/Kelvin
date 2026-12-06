# Kelvin interaction and glass layers

The order is canvas → sticky header and dock → lesson → legacy overlay → browser top-layer dialog. The named indices live in `src/layers.css`. The browser's top layer is not a large z-index; don't try to beat it with a higher number.

- Paint-only illustrations, chapter trails, selection highlights, and card stack edges don't take pointer input. Keep any interactive SVG target explicit and labeled.
- Dock and lesson-footer containers pass through touches outside their actual controls. Scrollers stop at their own bounds. Keep lock acquisition and release reference-counted so closing a nested sheet doesn't release its parent.
- Focus and Escape belong to the front layer. The main canvas and dock are inert beneath an app overlay. A native dialog owns its backdrop, focus, and contained scrolling. Do not fix the document body for a native-only sheet: changing the viewport can leave iOS standalone chrome inset after close. Legacy overlays retain the shared fixed-body fallback.
- Glass applies to the outer surface. Let the actual canvas show through gently; don't stack blur on every card. Keep reading cards, question text, and table surfaces solid. Respect Increased Contrast and Reduce Transparency.
- Use local stacking contexts for chart headers and visual decks. Use named roles in new code, not arbitrary z-index values. Production CSS order is checked during the build.

- On phones, every choice/disclosure sheet opens at the bottom. Side/center placement is desktop-only. A tap, Escape, or handle swipe closes the front sheet; Reduce Motion skips the transition.

- Phone sheet backgrounds are flush with the left, right, and bottom edges; only inner controls use safe-area padding. The shared 75dvh cap applies before keyboard constraints. Compact tools fit without a scrolling body at standard text sizes, while lengthy reference/exam content remains keyboard- and zoom-accessible inside the sheet.

- Compare Gases uses one named sheet: overview → gas picker → the same overview. Escape or Back returns from the picker, with focus at the triggering row. The Lab reuses the picker as a single sheet over its page.

- Path-to-lesson depth is a foreground transition only. The lesson surface lifts from the launch control, using the same surface for guided missions and chapter reading. Path and its fixed dock do not transform. Save/close preserves the scroll lock through the return motion and restores focus to the launch control without scrolling. Reduced Motion keeps the same return behavior without animation; finishing a lesson still takes the learner to the next Path action.

- Path's scroll-depth effect uses the static waypoint slot as its view timeline. Only the decorative face and contact shadow change near the center of the viewport. The SVG trail, labels, hit targets, and dock stay still. Pages without scroll timelines, or with Reduced Motion, use flat waypoints and the same navigation.

- Motion follows interaction, not the canvas. The desktop sidebar and phone dock share the glass selection marker; destination content fades in without moving the scrollport. Reel progress traces the Next orb using the actual scroll timeline without a new listener or any snap changes. Chart filters and Search scopes fade on explicit selections, never on keystrokes. The Lab's P/T graph eases the active curve weight and uses a small contact halo while scrubbing. Reduce Motion leaves the same choices, readings, and navigation available instantly.

- Taps press the grouped row's orb in place and nudge its chevron in the direction of travel. A deeper phase enters softly from the trailing edge and rises into place; Back returns from the leading edge, without changing the existing focus and scroll behavior. Only the incoming pane moves. Lessons use the same depth rule between steps. Peer switches and search/filter results stay flat. Phone sheets glide without scaling their full-width edges; desktop side sheets leave toward their opening edge. Reduce Motion skips the spatial effects and leaves static button feedback.

- Scroll discovery uses an opt-in stationary anchor, with a short lift on the orb, illustration, or cue icon as it enters the viewport. Text, row boundaries, hit areas, graph axes, and scroll snapping stay still. The small lift responds to real scroll position with no new listeners; unsupported engines and Reduce Motion use the same static layout.

- Stories are an immersive native dialog, not a legacy fixed-body overlay. The canvas paints through the home edge; upper and lower controls stay within the safe area. The active card moves in the direction of navigation while the counter and controls stay still. Browsing is manual by default, with optional playback that pauses in the background and holds the last card. Vertical scrolling remains available for long text and large type; buttons and keyboard arrows mirror horizontal swipes. The quick check reveals only on request, and exiting restores the launching ring.

- The Stories rail and All stories picker share named icon identities. Selecting a deck replaces the picker with the player, never stacks the two, and returns focus to the launch control on close. New decks can give a card a matching retrieval prompt without touching the chapter drills or Proctor.

- Search and both assessment flows share the native sheet frame. A custom header and stable footer leave questions/results in the contained scroller. Search uses the actual visual viewport at normal zoom so the keyboard doesn't cover the panel. The body is not fixed for these dialogs. The same close motion and opener restoration apply; restart confirmation and Universal reference panels keep their existing Escape behavior. Exam banks, answer ordering, scoring, and persistence are independent of the sheet.
