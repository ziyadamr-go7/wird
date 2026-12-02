// WIRD push server — Cloudflare Worker (free tier)
// Minimal-data "dumb queue": the phone computes the next 3 days of reminders itself
// (prayer times, hijri dates, occasions, all content) and uploads only:
//   { id: random 128-bit hex (also the delete credential),
//     sub: Web Push subscription (endpoint + keys, required by the protocol),
//     items: [{at: absolute UTC epoch ms, title, body, url, tag}] }
// No location, no timezone, no preferences ever leave the phone. The worker makes
// no external calls except the browser vendors' push services.
// Cron sends what is due and deletes each reminder after sending. Every KV record
// carries a 10-day TTL, so nothing persists even if every deletion path fails.
// Dead subscriptions (404/410) are dropped entirely.
//
// Bindings: KV namespace SUBS
// Secrets:   VAPID_PRIVATE (JWK JSON), VAPID_CONTACT (mailto:...)
// Vars:      VAPID_PUBLIC
// Cron:      */2 * * * *  (KV free tier = 1,000 list ops/day; every 2 min = 720)
import { buildPushHTTPRequest } from '@pushforge/builder';

const CORS = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'PUT,DELETE,OPTIONS'};
const TTL = 864000;      // 10 days, seconds (KV minimum is 60)
const MAX_ITEMS = 200;   // sanity cap per device schedule
const MAX_BODY = 100000; // request size cap, bytes
const json = (o,s=200) => new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json',...CORS}});

function cleanItems(items){
  const now = Date.now();
  return (Array.isArray(items) ? items : []).slice(0, MAX_ITEMS)
    .filter(it => it && typeof it.at === 'number' && it.at > now - 5*60e3 && it.at < now + 10*864e5 && typeof it.title === 'string')
    .map(it => ({
      at: Math.round(it.at),
      title: String(it.title).slice(0,200),
      body: String(it.body || '').slice(0,600),
      url: String(it.url || '#/').slice(0,100),
      tag: String(it.tag || ('wird-' + Math.round(it.at))).slice(0,60),
    }));
}

async function sendPush(env, sub, payload){
  try{
    const req = await buildPushHTTPRequest({
      privateJWK: JSON.parse(env.VAPID_PRIVATE),
      contact: env.VAPID_CONTACT,
      subscription: sub,
      payload: JSON.stringify(payload),
      ttl: 86400,
    });
    const r = await fetch(req.endpoint, {method:req.method, headers:req.headers, body:req.body});
    return r.status;
  }catch(e){ return 0 }
}

export default {
  async fetch(req, env){
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null,{headers:CORS});
    if (u.pathname === '/vapid') return json({key: env.VAPID_PUBLIC});
    if (u.pathname === '/schedule' && req.method === 'PUT'){
      if (+(req.headers.get('content-length') || 0) > MAX_BODY) return json({ok:false},413);
      const b = await req.json().catch(() => null);
      if (!b || typeof b.id !== 'string' || !/^[0-9a-f]{32,64}$/.test(b.id) || !b.sub || !b.sub.endpoint) return json({ok:false},400);
      const rec = {sub: b.sub, items: cleanItems(b.items), updated: Date.now()};
      await env.SUBS.put('sub:' + b.id, JSON.stringify(rec), {expirationTtl: TTL});
      return json({ok:true, stored: rec.items.length});
    }
    if (u.pathname === '/schedule' && req.method === 'DELETE'){
      const b = await req.json().catch(() => null);
      if (b && typeof b.id === 'string') await env.SUBS.delete('sub:' + b.id);
      return json({ok:true});
    }
    return json({ok:true, service:'wird-push', design:'minimal: subscription + on-device computed schedule only'});
  },

  async scheduled(event, env){
    const now = Date.now();
    const list = await env.SUBS.list({prefix:'sub:'});
    await Promise.all(list.keys.map(async k => {
      const rec = await env.SUBS.get(k.name, 'json');
      if (!rec || !rec.sub || !Array.isArray(rec.items)) return;
      const due = rec.items.filter(it => it.at <= now);
      if (!due.length) return;
      const keep = rec.items.filter(it => it.at > now);
      for (const it of due){
        const st = await sendPush(env, rec.sub, {title:it.title, body:it.body, url:it.url, tag:it.tag});
        if (st === 404 || st === 410){ await env.SUBS.delete(k.name); return; } // subscription dead: drop everything
      }
      if (keep.length) await env.SUBS.put(k.name, JSON.stringify({sub:rec.sub, items:keep, updated:Date.now()}), {expirationTtl: TTL});
      else await env.SUBS.delete(k.name); // schedule exhausted: the phone re-uploads on next app open
    }));
  }
};
