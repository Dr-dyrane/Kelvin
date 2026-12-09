# My Study, Settings, and reminders

Mobile uses one compact bottom Study menu with an Appearance shortcut. The existing Study options, Search, practice, and tool sheets are untouched layout-wise. On wider screens the same three destinations use the current sidebar. Saved opens the existing Reel filter. My Study reads real progress and records new Quick Round, Core, and Universal results from existing completion points; earlier rounds are not reconstructed. Local backup exports only the enumerated portable records, never a push subscription or active proctored exam.

## Push rollout (off until configured)

The service worker supports a visible review notification and safe return to the existing app. Foreground and cold entries reuse the same review queue as the badge; stale items land in My Study. An active sheet or assessment is never replaced. A learner's scores, name, and preferred exam date never go to the reminder API. Study and backup work when the API is unavailable.

Provide separate production secrets: `KELVIN_PUSH_PUBLIC_KEY`, `KELVIN_PUSH_PRIVATE_KEY` (VAPID), `KELVIN_PUSH_CONTACT` (valid VAPID contact), `KELVIN_PUSH_ORIGIN`, `KELVIN_KV_URL`, `KELVIN_KV_TOKEN` (private Redis REST endpoint with EVAL), and a high-entropy `KELVIN_REMINDER_DISPATCH_SECRET`. Schedule an authenticated POST to `/api/reminders?dispatch=1` regularly enough to deliver during a 15-minute window; this repository does not enable a scheduler or buy storage. Verify plan limits and costs before wiring production. Never put storage or VAPID private keys into the front-end bundle.

Each subscribed installation stores one future eligible review, not a repeating engagement campaign. Upserts use local days, time zone, and quiet hours. Successful or expired sends consume the job; a subsequent app visit can schedule the next one. A private subscription is removed on explicit opt-out or provider expiry, with a 90-day inactivity expiry. Before public opt-in, validate device delivery and opt-out on an installed iPhone; test overlap/deduplication against the selected datastore and set enrollment and scheduler usage limits. Configure preview separately and use a controlled pilot before enabling the public endpoint.

The phone profile trigger is one full-size orb, with initials if the learner has a name. The compact menu and Settings both open the same Appearance view. Following the iPhone Settings pattern, that view shows Light and Dark previews, with a separate Match device appearance switch. High Contrast is an accessibility override and can restore the prior appearance. The optional exam date keeps the platform picker but contains it in a bounded row, so WebKit’s intrinsic date-control width cannot stretch the card. My Study uses semantic, token-colored capsule meters instead of browser-painted progress chrome.

### Private manual delivery check (no datastore or scheduler)

The temporary test under **Settings → Reminders** works without Redis or
Upstash. Its Vercel function waits about 12 seconds after accepting a request
and sends only the fixed test message to the subscription supplied by that
device. No subscription, code, or study data is persisted server-side, and no
recurring job runs. A response of 202 means the request was accepted, not that
the phone received it. Only the actual device can verify a Lock Screen alert.

In Production, configure the four VAPID/origin variables above, plus
`KELVIN_PUSH_PILOT_CODE` (128 bits, unpadded base64url) and
`KELVIN_PUSH_PILOT_UNTIL` (UTC ISO timestamp). Give the test code to the
authorized tester privately, never put it in a URL or client bundle, and use
a short expiry. The test stops accepting requests at expiry; it does not
enable scheduled reminders. Do not expand this stateless endpoint to public
use: it has no durable rate limit, retries, or queue. Reminders remain off
until durable scheduling is configured and separately verified.

### Simple reminder controls

If scheduled reminders are unavailable, show the status and keep the schedule
out of view. Once enabled on the server, the settings surface offers one time
and an on/off action, retaining the existing weekday and quiet-hour defaults
(or a previously saved schedule). The private test still requires the
short-lived pilot code, but a successful test unlocks one-button retries until
the page reloads. Nothing changes about automatic delivery or the server expiry.
