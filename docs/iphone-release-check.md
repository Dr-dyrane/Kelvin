# Kelvin: one real-iPhone check

Test the [class PWA](https://escoepa.vercel.app/) on an iPhone. These are the behaviors a simulated viewport cannot clear. If a step fails, note the step and whether it was Safari or the Home Screen app. A short screen recording is plenty.

1. **Safari gestures and edges.** Open Path, then Reel. Try one short swipe and one fast swipe each way. The cards should settle without jumping backward. Open and close a lesson diagram and a Chart sheet: scroll stays inside the sheet when it’s open, and the dock and home-indicator area return when it closes.
2. **Keyboard and accessibility.** Open Search, type “R-32,” select it, and close the gas detail. Results and Close should stay reachable above the keyboard; dismissing it shouldn’t leave the page zoomed or clipped. With Larger Text or VoiceOver, check one lesson and keypad: the previous-step chevron, Delete last digit, and Check number should be identifiable. With Reduce Motion, the same actions should work without the spatial effects.
3. **Home Screen and offline.** Open the Home Screen version online once. In Settings → Offline audio, wait for the downloaded confirmation. Turn on Airplane Mode, fully close and reopen Kelvin, and use Settings → Study progress → Replay first visit. The app and narration should open offline. Replay should leave existing progress in place.

**Don’t erase progress for this test.** Scheduled student reminders and the separate native haptics build are not part of the class-PWA sign-off.
