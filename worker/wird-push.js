// WIRD push server — Cloudflare Worker (free tier: 100k req/day, Cron Triggers, KV)
// Bindings: KV namespace SUBS; secrets: VAPID_PRIVATE, VAPID_CONTACT; vars: VAPID_PUBLIC
// Cron: every 5 minutes. Sends due reminders to stored Web Push subscriptions.
import { buildPushHTTPRequest } from '@pushforge/builder';

const CORS = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,DELETE,OPTIONS'};
const json = (o,s=200) => new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json',...CORS}});

async function sendPush(env, sub, payload){
  try{
    const req = await buildPushHTTPRequest({
      privateJWK: JSON.parse(env.VAPID_PRIVATE),
      contact: env.VAPID_CONTACT,
      subscription: sub.sub,
      payload: JSON.stringify(payload),
      ttl: 3600,
    });
    const r = await fetch(req.endpoint, {method:req.method, headers:req.headers, body:req.body});
    if (r.status === 404 || r.status === 410) await env.SUBS.delete(sub.id); // gone: drop
    return r.status;
  }catch(e){ return 0 }
}

export default {
  async fetch(req, env){
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null,{headers:CORS});
    if (u.pathname === '/vapid') return json({key: env.VAPID_PUBLIC});
    if (u.pathname === '/subscribe' && req.method === 'POST'){
      const b = await req.json();
      if (!b || !b.sub || !b.sub.endpoint) return json({ok:false},400);
      const id = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(b.sub.endpoint))
        .then(h => [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,32));
      await env.SUBS.put(id, JSON.stringify({id, sub:b.sub, lat:b.lat, lon:b.lon, method:b.method||5, school:b.school||0, tz:b.tz||'Africa/Cairo', prefs:b.prefs||{}, updated:Date.now()}));
      return json({ok:true,id});
    }
    if (u.pathname === '/subscribe' && req.method === 'DELETE'){
      const b = await req.json(); if (b && b.id) await env.SUBS.delete(b.id);
      return json({ok:true});
    }
    return json({ok:true, service:'wird-push'});
  },

  async scheduled(event, env){
    const now = new Date();
    const list = await env.SUBS.list();
    await Promise.all(list.keys.map(async k => {
      const s = await env.SUBS.get(k.name, 'json'); if (!s) return;
      const local = new Date(now.toLocaleString('en-US',{timeZone:s.tz}));
      const mins = local.getHours()*60 + local.getMinutes();
      const p = s.prefs || {};
      const items = [];
      // fixed-time categories (prefs carry {key:{on,t}}); fire within a 5-min window
      const due = t => { if(!t) return false; const [h,m]=t.split(':').map(Number); const mm=h*60+m; return mins>=mm && mins<mm+5; };
      if (p.verse?.on && due(p.verse.t)) items.push({tag:'verse', title:'آية اليوم', url:'#/votd', kind:'verse'});
      if (p.hadith?.on && due(p.hadith.t)) items.push({tag:'hadith', title:'حديث اليوم', url:'#/', kind:'hadith'});
      if (p.adhkarAm?.on && due(p.adhkarAm.t)) items.push({tag:'am', title:'أذكار الصباح', body:'حان وقت أذكار الصباح، ابدأ يومك بذكر الله', url:'#/athkar'});
      if (p.adhkarPm?.on && due(p.adhkarPm.t)) items.push({tag:'pm', title:'أذكار المساء', body:'حان وقت أذكار المساء، اختم نهارك بذكر الله', url:'#/athkar'});
      if (p.kahf?.on && local.getDay()===5 && due(p.kahf.t)) items.push({tag:'kahf', title:'يوم الجمعة', body:'لا تنسَ قراءة سورة الكهف اليوم', url:'#/quran'});
      // prayer times from Aladhan (per-subscription location/method, cached 6h in KV)
      if (p.prayer?.on){
        const ck = 'pt:'+s.id+':'+local.toISOString().slice(0,10);
        let pt = await env.SUBS.get(ck, 'json');
        if (!pt){
          try{
            const dstr = `${String(local.getDate()).padStart(2,'0')}-${String(local.getMonth()+1).padStart(2,'0')}-${local.getFullYear()}`;
            const j = await (await fetch(`https://api.aladhan.com/v1/timings/${dstr}?latitude=${s.lat}&longitude=${s.lon}&method=${s.method}&school=${s.school}`)).json();
            pt = j.data.timings; await env.SUBS.put(ck, JSON.stringify(pt), {expirationTtl:21600});
          }catch(e){}
        }
        if (pt) for (const k of ['Fajr','Dhuhr','Asr','Maghrib','Isha']){
          const [h,m] = pt[k].slice(0,5).split(':').map(Number); const tm = h*60+m;
          const NM = {Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'}[k];
          if (mins>=tm && mins<tm+5) items.push({tag:'p_'+k, title:'صلاة '+NM, body:'حان الآن وقت صلاة '+NM, url:'#/prayer'});
          const pre = p.prayer.pre|0;
          if (pre>0 && mins>=tm-pre && mins<tm-pre+5) items.push({tag:'pre_'+k, title:'صلاة '+NM, body:`تقترب صلاة ${NM} — باقي ${pre} دقيقة`, url:'#/prayer'});
        }
      }
      for (const it of items){
        if (it.kind === 'verse' || it.kind === 'hadith'){
          try{
            if (it.kind === 'verse'){
              const dayN = Math.floor((now - new Date(now.getFullYear(),0,0))/864e5);
              const n = (dayN*2477)%6236+1;
              const j = await (await fetch(`https://api.alquran.cloud/v1/ayah/${n}/quran-uthmani`)).json();
              it.body = j.data.text + '\n' + j.data.surah.name + ' ' + j.data.surah.number + ':' + j.data.numberInSurah;
            }
          }catch(e){ continue }
        }
        await sendPush(env, s, {title:it.title, body:it.body||'', url:it.url, tag:it.tag+'-'+local.toDateString()});
      }
    }));
  }
};
