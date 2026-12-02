# WIRD push worker (deploy-ready, pending Cloudflare account)

Free path chosen: Cloudflare Workers free tier — 100,000 requests/day, Cron Triggers
(every 5 min) and KV free, no card required, zero maintenance once deployed.

Deploy steps (need Ziyad's Cloudflare account — see report):
1. Sign up free at dash.cloudflare.com (email + password only).
2. `npx wrangler login` (opens browser) in this folder.
3. `npx wrangler kv namespace create SUBS` → paste id into wrangler.toml.
4. `npx wrangler secret put VAPID_PRIVATE` (JSON JWK; generate with @pushforge/builder or web-push) and `npx wrangler secret put VAPID_CONTACT` (mailto: address).
5. Set VAPID_PUBLIC + cron `*/5 * * * *` in wrangler.toml, then `npx wrangler deploy`.
6. Put the worker URL in the app (NT_PUSH_URL constant in notif.js) to enable closed-app subscribe.

What it does: stores one Web Push subscription per device with location/method/timezone/prefs
in KV; every 5 minutes computes due reminders (prayer times from Aladhan per subscription,
fixed-time adhkar/verse/hadith/kahf) and sends Web Push (VAPID). Dead subscriptions are dropped.
