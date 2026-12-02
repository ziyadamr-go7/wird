# WIRD push worker (deploy-ready, pending Cloudflare account)

Free path chosen: Cloudflare Workers free tier — 100,000 requests/day, Cron
Triggers and KV free, no card required, zero maintenance once deployed.

## Design: minimal-data "dumb queue" (privacy-reviewed, approved)

The phone computes the next 3 days of reminders itself (prayer times, hijri
dates, occasions, all content — the same sources and logic the app already
uses) and uploads only the computed schedule:

    PUT /schedule  { id, sub, items: [{at, title, body, url, tag}] }
    DELETE /schedule { id }
    GET  /vapid    → { key }   (public VAPID key for pushManager.subscribe)

- `id` is a random 128-bit hex string generated on the device. It is the only
  credential and the only handle: whoever holds it can replace or delete that
  device's record. It is shown nowhere and stored only on the device + server.
- `sub` is the Web Push subscription (endpoint + encryption keys) — technically
  required by the Web Push protocol.
- `items` carry absolute UTC epoch timestamps, so the server never learns the
  user's timezone, and DST is handled by computing locally.
- **No location, no timezone, no preferences ever leave the phone.** The worker
  makes no external calls except the browser vendors' push services.
- The cron (every 2 min) sends what is due and deletes each reminder after
  sending. Every KV record has a 10-day TTL, so nothing persists even if every
  deletion path fails. Dead subscriptions (404/410) are dropped entirely.
- If the app is not opened for 3 days the schedule runs out and reminders stop
  until the app is opened (disclosed in the app, in the settings screen).
- Known minor race: a schedule upload landing exactly while the cron rewrites a
  record can be overwritten; the next sync (app open, settings change, or the
  daily re-sync) repairs it. Reminder-grade data, accepted.

## Deploy steps (need Ziyad's Cloudflare account — ask already relayed)

1. Sign up free at dash.cloudflare.com (email + password only).
2. `npx wrangler login` (opens browser) in this folder.
3. `npx wrangler kv namespace create SUBS` → paste id into wrangler.toml.
4. `npx wrangler secret put VAPID_PRIVATE` (JSON JWK; generate with
   @pushforge/builder or web-push — a keypair is already in the agent vault
   entry "wird push VAPID (agent)") and
   `npx wrangler secret put VAPID_CONTACT` (mailto: address).
5. Uncomment + fill [vars] VAPID_PUBLIC, [kv_namespaces] and [triggers] in
   wrangler.toml, then `npx wrangler deploy`.

## Go-live wiring (only after Ziyad approves)

1. Set `NT_PUSH_URL` in notif.js to the worker URL — this reveals the push
   section in notification settings (it ships hidden while null).
2. Update the ntNote1 string in i18n.js (it currently says closed-app push is
   "in progress").
3. Bump the sw.js cache version, deploy, verify.
