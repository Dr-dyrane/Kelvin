# Kelvin for iPhone: native haptic test build

This is a native iOS target alongside the existing Vite web app. The iPhone target bundles `dist/` via Capacitor and starts offline without loading the Vercel site. The existing Home Screen web app doesn't become native after an update.

## Install a development build on your iPhone

Use a Mac with Xcode 26 or later and Node 22 or later. On the native branch, run `npm ci` and `npm run ios:open`. In Xcode, choose the **App** target, set your Apple team in **Signing & Capabilities**, connect and select your iPhone, and press Run. The bundle identifier is `tech.dyrane.kelvin`; if signing says it is unavailable, choose an identifier owned by your Apple account and keep the Capacitor config in sync. Follow any on-device Developer Mode prompt.

The existing web app is unchanged. No App Store record, TestFlight build, developer-team enrollment, or production deployment is included in this branch.

## Check the result on a physical iPhone

1. Turn on **Settings → Sound and vibration** in the native app. Try **Test tap feedback**. It should make one short physical tap alongside the usual click. Turning the setting off mutes both and removes the test row.
2. Try a correct and an incorrect practice answer, then finish a Quick Round. Check the tap, confirmation, retry, and finish feel distinct. Check that backgrounding the app stops feedback.
3. Launch Kelvin again in Airplane Mode. Open a lesson, change topics, and verify your draft resumes.
4. If you're bringing progress over, use **Settings → Study backup → Download backup** in the old web app, then **Settings → Study backup → Choose a backup** and confirm restore in the native app. They use separate storage; installing the native app does not erase or automatically copy the web app's progress. An active Proctor attempt isn't portable.
5. Check VoiceOver, Large Text, and the safe area on the device. The Xcode simulator cannot verify the physical tap.
6. Review reminders still appear inside My Study; the native test build does not register the browser push service worker or request native notification permission.

The bridge calls Capacitor Haptics' UIKit-backed impact and notification methods from the same action as Kelvin's audio cue. The browser path keeps its existing vibration feature detection. There is no hidden-switch fallback.
