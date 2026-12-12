# Kelvin: one real-iPhone check

Test the [class PWA](https://escoepa.vercel.app/) on an iPhone. These are the behaviors a simulated viewport cannot clear. If a step fails, note the step and whether it was Safari or the Home Screen app. A short screen recording is plenty.

1. **Safari gestures and edges.** Open Path, then Reel. Try one short swipe and one fast swipe each way. The cards should settle without jumping backward. Open and close a lesson diagram and a Chart sheet: scroll stays inside the sheet when it’s open, and the dock and home-indicator area return when it closes.
2. **Keyboard and accessibility.** Open Search, type “R-32,” select it, and close the gas detail. Results and Close should stay reachable above the keyboard; dismissing it shouldn’t leave the page zoomed or clipped. With Larger Text or VoiceOver, check one lesson and keypad: the previous-step chevron, Delete last digit, and Check number should be identifiable. With Reduce Motion, the same actions should work without the spatial effects.
3. **Home Screen and offline.** Open the Home Screen version online once. In Settings → Offline audio, wait for the downloaded confirmation. Turn on Airplane Mode, fully close and reopen Kelvin, and use Settings → Study progress → Replay first visit. The app and narration should open offline. Replay should leave existing progress in place.

**Don’t erase progress for this test.** Scheduled student reminders and the separate native haptics build are not part of the class-PWA sign-off.

### Version changes and the drill detour

After completing an active attempt, compare the installed Study menu footer with the deployed release. The first Home Screen open can still show the previous installed shell while an update loads; don't reset study progress to refresh it. Once reopened on the new release, check progress and a downloaded clip in Airplane Mode.

On the same session, use Lab → Drills & Proctor → Cycle & Gauges. Choose an answer and confidence, open its chapter, and close the chapter. Confirm the same filter, question, answer, confidence, and position return before closing the drill. Exact drill position after a force quit is not part of this check.

Browser-only upgrade regression: build two different releases, then run `node scripts/check-offline-upgrade.mjs /absolute/build-a/dist /absolute/build-b/dist A B` with Playwright installed. This checks one origin switching from A to B with an open drill, verifies no forced reload, and verifies the new footer, mastery, and narration remain available on offline reopen. It does not replace the physical iPhone check.
