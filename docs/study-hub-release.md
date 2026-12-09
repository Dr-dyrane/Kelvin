# My Study, Settings, and reminders

Mobile uses one leading drawer. The existing Study options, Search, practice, and tool sheets are untouched layout-wise. On wider screens the same three destinations use the current sidebar. Saved opens the existing Reel filter. My Study reads real progress and records new Quick Round, Core, and Universal results from existing completion points; earlier rounds are not reconstructed. Local backup exports only the enumerated portable records, never a push subscription or active proctored exam.

## Push rollout (off until configured)

The service worker supports a visible review notification and safe return to the existing app. Foreground and cold entries reuse the same review queue as the badge; stale items land in My Study. An active sheet or assessment is never replaced. A learner's scores, name, and preferred exam date never go to the reminder API. Study and backup work when the API is unavailable.

Provide separate production secrets: `KELVIN_PUSH_PUBLIC_KEY`, `KELVIN_PUSH_PRIVATE_KEY` (VAPID), `KELVIN_PUSH_CONTACT` (valid VAPID contact), `KELVIN_PUSH_ORIGIN`, `KELVIN_KV_URL`, `KELVIN_KV_TOKEN` (private Redis REST endpoint with EVAL), and a high-entropy `KELVIN_REMINDER_DISPATCH_SECRET`. Schedule an authenticated POST to `/api/reminders?dispatch=1` regularly enough to deliver during a 15-minute window; this repository does not enable a scheduler or buy storage. Verify plan limits and costs before wiring production. Never put storage or VAPID private keys into the front-end bundle.

Each subscribed installation stores one future eligible review, not a repeating engagement campaign. Upserts use local days, time zone, and quiet hours. Successful or expired sends consume the job; a subsequent app visit can schedule the next one. A private subscription is removed on explicit opt-out or provider expiry, with a 90-day inactivity expiry. Before public opt-in, validate device delivery and opt-out on an installed iPhone; test overlap/deduplication against the selected datastore and set enrollment and scheduler usage limits. Configure preview separately and use a controlled pilot before enabling the public endpoint.
