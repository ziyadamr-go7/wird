/* نظام الإشعارات الذكي — Smart notifications module */
(function(){
'use strict';
const W=window.__wird, S=W.S, store=W.store;
const T=()=>I18N[S.lang], ar=()=>S.lang==='ar';
const $=s=>document.querySelector(s);
const nf=n=>ar()?String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):String(n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const API='https://api.alquran.cloud/v1', ALA='https://api.aladhan.com/v1';
// Closed-app push worker URL. null hides the push UI entirely and keeps every
// code path inert. Set it after the worker (worker/ in this repo) is deployed.
const NT_PUSH_URL=null;
// ---------- settings ----------
const DEF={
  on:false,
  verse:{on:false,t:'08:00'}, hadith:{on:false,t:'09:00'},
  adhkarAm:{on:false,t:'06:30'}, adhkarPm:{on:false,t:'17:30'},
  dua:{on:false,t:'21:30'}, tasbeeh:{on:false,every:3},
  kahf:{on:false,t:'10:00'}, occasions:{on:false,t:'09:00',before:true},
  fasting:{on:false,t:'08:00'},
  prayer:{on:false,pre:0,jumaa:false,jumaaT:'11:30',qiyam:false,qiyamT:'03:30'},
  sound:true, vibrate:true,
  quiet:{on:false,from:'23:00',to:'05:00'},
  cap:10, importantOnly:false,
  push:{on:false,id:null}
};
function nt(){if(!S.nt)S.nt=store.get('nt',null)||JSON.parse(JSON.stringify(DEF));for(const k of Object.keys(DEF)){if(S.nt[k]===undefined)S.nt[k]=JSON.parse(JSON.stringify(DEF[k]));else if(typeof DEF[k]==='object'&&DEF[k]!==null){for(const j of Object.keys(DEF[k]))if(S.nt[k][j]===undefined)S.nt[k][j]=DEF[k][j]}}return S.nt}
const save=()=>{store.set('nt',S.nt);queueSync()};
// ---------- helpers ----------
const hm2m=s=>{const[a,b]=s.split(':').map(Number);return a*60+b};
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function fired(){let f=store.get('ntfired',{d:'',ids:[],n:0});if(f.d!==dayKey())f={d:dayKey(),ids:[],n:0};return f}
const markFired=f=>store.set('ntfired',f);
function quietAt(cur){
  const q=nt().quiet;if(!q.on)return false;
  const a=hm2m(q.from),b=hm2m(q.to);
  return a<=b?(cur>=a&&cur<b):(cur>=a||cur<b);
}
function inQuiet(){
  const now=new Date();
  return quietAt(now.getHours()*60+now.getMinutes());
}
// ---------- closed-app push ----------
// The phone computes the next 3 days of reminders itself and uploads only the
// computed schedule: absolute UTC epochs + title/body. No location, timezone or
// preferences ever leave the device. The worker is a dumb delayed-message queue.
function tzOffMs(tz,ms){const p=new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(new Date(ms));const g=k=>+p.find(x=>x.type===k).value;return Date.UTC(g('year'),g('month')-1,g('day'),g('hour')%24,g('minute'),g('second'))-ms}
function epochLocal(tz,y,mo,d,h,m){const g=Date.UTC(y,mo-1,d,h,m);const t=g-tzOffMs(tz,g);return g-tzOffMs(tz,t)}
function dateInTz(tz,add){const p=new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short'}).formatToParts(new Date(Date.now()+add*864e5));const g=k=>p.find(x=>x.type===k).value;return{y:+g('year'),mo:+g('month'),d:+g('day'),wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday'))}}
const dmy=(y,mo,d)=>String(d).padStart(2,'0')+'-'+String(mo).padStart(2,'0')+'-'+y;
async function timingsForDate(ds){const j=await fetch(`${ALA}/timings/${ds}?latitude=${S.loc.lat}&longitude=${S.loc.lon}&method=${S.method}&school=${S.school}`).then(r=>r.json());return j.data}
function adjTim(tim){const o={};for(const k of ['Fajr','Dhuhr','Asr','Maghrib','Isha']){const p=tim[k].slice(0,5).split(':').map(Number);o[k]=(p[0]*60+p[1]+(S.adj[k]||0)+1440)%1440}return o}
async function buildSchedule(){
  const c=nt();if(!c.on)return[];
  const now=Date.now();
  const n0=new Date(),ds0=dmy(n0.getFullYear(),n0.getMonth()+1,n0.getDate());
  const first=await timingsForDate(ds0);
  const tz=(first.meta&&first.meta.timezone)||Intl.DateTimeFormat().resolvedOptions().timeZone;
  const days=[0,1,2,3].map(i=>dateInTz(tz,i));
  const rest=await Promise.all(days.slice(1).map(dd=>timingsForDate(dmy(dd.y,dd.mo,dd.d))));
  const data=[dmy(days[0].y,days[0].mo,days[0].d)===ds0?first:await timingsForDate(dmy(days[0].y,days[0].mo,days[0].d)),...rest];
  const hs=await hadiths();
  const verses=await Promise.all([0,1,2].map(async i=>{
    if(!c.verse.on)return null;
    try{
      const n=((dayN()+i)*2477)%6236+1;
      const j=await fetch(`${API}/ayah/${n}/quran-uthmani`).then(r=>r.json());
      const a=j.data,sn=ar()?a.surah.name:a.surah.englishName;
      return a.text.replace(/^﻿/,'')+'\n'+sn+' '+nf(a.surah.number)+':'+nf(a.numberInSurah);
    }catch(e){return null}
  }));
  let duas=null;
  if(c.dua.on){try{const D=await W.adkData();duas=[0,1,2].map(()=>{const cat=D[Math.floor(Math.random()*D.length)];return cat.a[Math.floor(Math.random()*cat.a.length)].t})}catch(e){}}
  const items=[],tags=new Set(),dsfx=dd=>'-'+dd.y+'-'+dd.mo+'-'+dd.d;
  const put=(dd,mins,title,body,url,tag,important)=>{
    if(mins==null||!title)return;
    if(!important&&c.importantOnly)return;
    if(!important&&quietAt(mins))return;
    const at=epochLocal(tz,dd.y,dd.mo,dd.d,Math.floor(mins/60),mins%60);
    if(at<=now+30e3)return;
    if(tags.has(tag))return;tags.add(tag);
    items.push({at,title,body:String(body||'').slice(0,500),url:url||'#/',tag});
  };
  for(let i=0;i<3;i++){
    const dd=days[i],hij=data[i].date.hijri,hd=+hij.day,hmno=+hij.month.number,t=adjTim(data[i].timings);
    if(c.verse.on&&verses[i])put(dd,hm2m(c.verse.t),T().ntVerse,verses[i],'#/votd','verse'+dsfx(dd));
    if(c.hadith.on&&hs.length){const h=hs[(dayN()+i)%hs.length];const ref=ar()?'الأربعون النووية · حديث رقم '+nf(h.n):'Forty Hadith of An-Nawawi · #'+h.n;put(dd,hm2m(c.hadith.t),T().ntHadith,h.t+'\n'+ref,'#/','hadith'+dsfx(dd))}
    if(c.adhkarAm.on)put(dd,hm2m(c.adhkarAm.t),T().ntAdhkarAm,T().ntAdhkarAmB,'#/athkar','am'+dsfx(dd));
    if(c.adhkarPm.on)put(dd,hm2m(c.adhkarPm.t),T().ntAdhkarPm,T().ntAdhkarPmB,'#/athkar','pm'+dsfx(dd));
    if(c.dua.on&&duas&&duas[i])put(dd,hm2m(c.dua.t),T().ntDua,duas[i],'#/athkar','dua'+dsfx(dd));
    if(c.tasbeeh.on)for(let h=7;h<=22;h+=c.tasbeeh.every){const ph=TASB[(dayN()+i+h)%TASB.length];put(dd,h*60,T().ntTasbeeh,ph[ar()?0:1],'#/tas','tas'+h+dsfx(dd))}
    if(c.kahf.on&&dd.wd===5)put(dd,hm2m(c.kahf.t),T().ntKahf,T().ntKahfB,'#/quran','kahf'+dsfx(dd));
    if(c.prayer.on){
      for(const k of W.PR){const pn=T().prayers[k];
        put(dd,t[k],pn,ar()?'حان الآن وقت '+pn:'It is time for '+pn,'#/prayer','p_'+k+dsfx(dd),true);
        if(c.prayer.pre>0)put(dd,t[k]-c.prayer.pre,pn,(ar()?'تقترب صلاة ':'')+pn+(ar()?' — باقي ':' — in ')+nf(c.prayer.pre)+(ar()?' دقيقة':' min'),'#/prayer','pre_'+k+dsfx(dd),true);
      }
      if(c.prayer.jumaa&&dd.wd===5)put(dd,hm2m(c.prayer.jumaaT),T().ntJumaa,T().ntJumaaB,'#/prayer','jumaa'+dsfx(dd));
      if(c.prayer.qiyam)put(dd,hm2m(c.prayer.qiyamT),T().ntQiyam,T().ntQiyamB,'#/prayer','qiyam'+dsfx(dd));
    }
    if(c.occasions.on){
      for(const[mo,dy,k]of OCC_NT){
        if(hmno===mo&&hd===dy)put(dd,hm2m(c.occasions.t),T()['ntOcc_'+k],T()['ntOcc_'+k+'B'],'#/calendar','occ_'+k+dsfx(dd));
        if(c.occasions.before){const h2=data[i+1].date.hijri;if(+h2.month.number===mo&&+h2.day===dy)put(dd,hm2m(c.occasions.t),T()['ntOcc_'+k],(ar()?'غدًا: ':'Tomorrow: ')+T()['ntOcc_'+k+'B'],'#/calendar','occB_'+k+dsfx(dd))}
      }
    }
    if(c.fasting.on){
      if(hmno===9)put(dd,hm2m(c.fasting.t),T().ntFastR,(ar()?'اليوم ':'Day ')+nf(hd)+(ar()?' من رمضان':' of Ramadan'),'#/calendar','fastR'+dsfx(dd));
      else if([13,14,15].includes(hd))put(dd,hm2m(c.fasting.t),T().ntFastW,T().ntFastWB,'#/calendar','fastW'+dsfx(dd));
      else if([1,4].includes(dd.wd))put(dd,hm2m(c.fasting.t),T().ntFastMT,T().ntFastMTB,'#/calendar','fastMT'+dsfx(dd));
    }
  }
  return items.sort((a,b)=>a.at-b.at);
}
let syncing=false;
async function syncSchedule(){
  if(!NT_PUSH_URL)return;
  const p=nt().push;if(!p||!p.on||!p.id)return;
  if(syncing)return;syncing=true;
  try{
    const reg=await navigator.serviceWorker.ready;
    const sub=await reg.pushManager.getSubscription();
    if(!sub){nt().push={on:false,id:null};store.set('nt',S.nt);return}
    const items=await buildSchedule();
    await fetch(NT_PUSH_URL+'/schedule',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({id:p.id,sub:sub.toJSON(),items})});
    store.set('ntpushday',dayKey());
  }catch(e){}finally{syncing=false}
}
let syncT=null;
function queueSync(){if(!(NT_PUSH_URL&&nt().push&&nt().push.on))return;clearTimeout(syncT);syncT=setTimeout(()=>{syncSchedule()},4000)}
const u8key=s=>{const p='='.repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const newId=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
async function enablePush(){
  if(!NT_PUSH_URL)return false;
  if(!await ensurePerm())return false;
  try{
    const reg=await navigator.serviceWorker.ready;
    const key=await fetch(NT_PUSH_URL+'/vapid').then(r=>r.json()).then(j=>j.key);
    let sub=await reg.pushManager.getSubscription();
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8key(key)});
    nt().push={on:true,id:newId()};store.set('nt',S.nt);
    await syncSchedule();
    return true;
  }catch(e){return false}
}
async function disablePush(){
  const id=nt().push&&nt().push.id;
  nt().push={on:false,id:null};store.set('nt',S.nt);
  try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe()}catch(e){}
  if(id&&NT_PUSH_URL)try{await fetch(NT_PUSH_URL+'/schedule',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({id})})}catch(e){}
}
function permState(){return !('Notification'in window)?'none':Notification.permission}
async function ensurePerm(){
  if(!('Notification'in window))return false;
  if(Notification.permission==='granted')return true;
  if(Notification.permission==='denied')return false;
  return (await Notification.requestPermission())==='granted';
}
async function fire(id,title,body,opts){
  opts=opts||{};const f=fired();if(f.ids.includes(id))return;
  const important=!!opts.important;
  if(nt().importantOnly&&!important){f.ids.push(id);markFired(f);return}
  if(inQuiet()&&!important){f.ids.push(id);markFired(f);return}
  if(!important&&f.n>=nt().cap)return;
  if(permState()!=='granted')return;
  try{
    const r=await navigator.serviceWorker.ready;
    await r.showNotification(title,{body:body.slice(0,240),icon:'icon-192.png',badge:'icon-192.png',tag:'wird-'+id,renotify:false,silent:!nt().sound,vibrate:nt().vibrate?[200,100,200]:undefined,data:{url:opts.url||'#/'},dir:'auto',lang:ar()?'ar':'en'});
    const f2=fired();if(!f2.ids.includes(id)){f2.ids.push(id);if(!important)f2.n++;markFired(f2)}
  }catch(e){}
}
// ---------- content ----------
let HAD=null;
async function hadiths(){if(!HAD)HAD=await fetch('hadiths.json').then(r=>r.json()).catch(()=>[]);return HAD}
const dayN=()=>Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5);
const TASB=[['سبحان الله وبحمده، سبحان الله العظيم','SubhanAllah wa bihamdihi, SubhanAllah al-Adheem'],['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير','La ilaha illa Allah wahdahu la sharika lah'],['سبحان الله والحمد لله ولا إله إلا الله والله أكبر','SubhanAllah, walhamdulillah, wa la ilaha illa Allah, wallahu akbar'],['لا حول ولا قوة إلا بالله','La hawla wa la quwwata illa billah']];
const OCC_NT=[[9,1,'ramadan'],[10,1,'eidf'],[12,9,'arafah'],[12,10,'eida'],[1,10,'ashura'],[1,1,'muharram'],[7,27,'isra'],[8,15,'shaban'],[9,27,'qadr']];
// ---------- scheduler ----------
let tickT=null,ptTried=0;
async function getPT(){const P=W.getPT&&W.getPT();if(P)return P;const n=Date.now();if(n-ptTried<3e5)return null;ptTried=n;try{return await W.loadPT()}catch(e){return null}}
let ticking=false;
async function tick(){
  if(ticking)return;ticking=true;
  try{await tickInner()}finally{ticking=false}
}
async function tickInner(){
  if(NT_PUSH_URL&&nt().push&&nt().push.on&&store.get('ntpushday','')!==dayKey())syncSchedule();
  const c=nt();if(!c.on||permState()!=='granted')return;
  const now=new Date(),mins=now.getHours()*60+now.getMinutes(),dk=dayKey();
  const due=t=>{const m=hm2m(t);return mins>=m&&mins<m+5};
  // fixed-time categories
  if(c.verse.on&&c.verse.t&&due(c.verse.t))await sendVerse();
  if(c.hadith.on&&due(c.hadith.t))await sendHadith();
  if(c.adhkarAm.on&&due(c.adhkarAm.t))fire('am',T().ntAdhkarAm,T().ntAdhkarAmB,{url:'#/athkar'});
  if(c.adhkarPm.on&&due(c.adhkarPm.t))fire('pm',T().ntAdhkarPm,T().ntAdhkarPmB,{url:'#/athkar'});
  if(c.dua.on&&due(c.dua.t))await sendDua();
  if(c.kahf.on&&now.getDay()===5&&due(c.kahf.t))fire('kahf',T().ntKahf,T().ntKahfB,{url:'#/quran'});
  // tasbeeh interval
  if(c.tasbeeh.on){const last=store.get('nttas',0);if(Date.now()-last>=c.tasbeeh.every*3600e3){const ph=TASB[dayN()%TASB.length];if(permState()==='granted'&&!fired().ids.includes('tas'+Math.floor(Date.now()/3600e3))){store.set('nttas',Date.now());fire('tas'+Math.floor(Date.now()/3600e3),T().ntTasbeeh,ph[ar()?0:1],{url:'#/tas'})}}}
  // prayer-based
  if(c.prayer.on||c.occasions.on||c.fasting.on){
    const PT=await getPT();if(PT){
      const tz=PT.tz,pnow=new Date(new Date().toLocaleString('en-US',{timeZone:tz})),pm=pnow.getHours()*60+pnow.getMinutes();
      const duep=t=>{const m=hm2m(t);return pm>=m&&pm<m+5};
      if(c.prayer.on){
        for(const k of W.PR){
          const tm=PT.t[k][0]*60+PT.t[k][1],pn=T().prayers[k];
          if(pm>=tm&&pm<tm+5)fire('p_'+k,pn,ar()?'حان الآن وقت '+pn:'It is time for '+pn,{url:'#/prayer',important:true});
          if(c.prayer.pre>0){const m2=tm-c.prayer.pre;if(pm>=m2&&pm<m2+5)fire('pre_'+k,pn,(ar()?'تقترب صلاة ':'')+(ar()?pn:pn)+(ar()?' — باقي ':' — in ')+nf(c.prayer.pre)+(ar()?' دقيقة':' min'),{url:'#/prayer',important:true})}
        }
        if(c.prayer.jumaa&&pnow.getDay()===5&&duep(c.prayer.jumaaT))fire('jumaa',T().ntJumaa,T().ntJumaaB,{url:'#/prayer'});
        if(c.prayer.qiyam&&duep(c.prayer.qiyamT))fire('qiyam',T().ntQiyam,T().ntQiyamB,{url:'#/prayer'});
      }
      if(c.occasions.on){
        const h=PT.hijri,hd=+h.day,hmno=+h.month.number;
        for(const[mo,dy,k]of OCC_NT){
          if(hmno===mo&&hd===dy&&duep(c.occasions.t))fire('occ_'+k,T()['ntOcc_'+k],T()['ntOcc_'+k+'B'],{url:'#/calendar'});
          if(c.occasions.before){const h2=PT.b&&PT.b.date&&PT.b.date.hijri;if(h2&&+h2.month.number===mo&&+h2.day===dy&&duep(c.occasions.t))fire('occB_'+k,T()['ntOcc_'+k],(ar()?'غدًا: ':'Tomorrow: ')+T()['ntOcc_'+k+'B'],{url:'#/calendar'})}
        }
      }
      if(c.fasting.on){
        const h=PT.hijri,hd=+h.day,hmno=+h.month.number;
        if(hmno===9&&duep(c.fasting.t))fire('fastR',T().ntFastR,(ar()?'اليوم ':'Day ')+nf(hd)+(ar()?' من رمضان':' of Ramadan'),{url:'#/calendar'});
        else if([13,14,15].includes(hd)&&duep(c.fasting.t))fire('fastW',T().ntFastW,T().ntFastWB,{url:'#/calendar'});
        else if([1,4].includes(pnow.getDay())&&duep(c.fasting.t))fire('fastMT',T().ntFastMT,T().ntFastMTB,{url:'#/calendar'});
      }
    }
  }
}
async function sendVerse(){
  try{
    const n=((dayN())*2477)%6236+1;
    const j=await fetch(`${API}/ayah/${n}/quran-uthmani`).then(r=>r.json());
    const a=j.data,sn=ar()?a.surah.name:a.surah.englishName;
    fire('verse',T().ntVerse,a.text.replace(/^﻿/,'')+'\n'+sn+' '+nf(a.surah.number)+':'+nf(a.numberInSurah),{url:'#/votd'});
  }catch(e){}
}
async function sendHadith(){
  const hs=await hadiths();if(!hs.length)return;
  const h=hs[dayN()%hs.length];
  const ref=ar()?'الأربعون النووية · حديث رقم '+nf(h.n):'Forty Hadith of An-Nawawi · #'+h.n;
  fire('hadith',T().ntHadith,h.t+'\n'+ref,{url:'#/'});
}
async function sendDua(){
  try{
    const D=await W.adkData();const cat=D[Math.floor(Math.random()*D.length)];const it=cat.a[Math.floor(Math.random()*cat.a.length)];
    fire('dua',T().ntDua,it.t,{url:'#/athkar'});
  }catch(e){}
}
function start(){clearInterval(tickT);tickT=setInterval(tick,30000);setTimeout(tick,4000);if(NT_PUSH_URL&&nt().push&&nt().push.on)setTimeout(()=>syncSchedule(),8000)}
// ---------- settings view ----------
function row(id,label,extra){return `<div class="setrow"><label>${label}</label>${extra||''}<div class="sw" id="${id}"></div></div>`}
function trow(id,tid,label,tval){return `<div class="setrow"><label>${label}</label><input type="time" class="inp ntime" id="${tid}" value="${tval}" style="width:96px;padding:6px 8px"><div class="sw" id="${id}" style="margin-inline-start:8px"></div></div>`}
function view(v){
  const c=nt();
  const ps=permState();
  v.innerHTML=`<div class="row"><button class="btn ghost sm" id="nbk">${ar()?'‹ رجوع':'‹ Back'}</button><h1 style="margin:0;flex:1;text-align:center;font-size:20px">${T().ntTitle}</h1><span style="width:64px"></span></div>
  <div id="nbody"></div>`;
  $('#nbk').onclick=()=>{S.tab='more';W.render()};
  draw($('#nbody'),ps);
}
function draw(b,ps){
  const c=nt();
  const permNote=ps==='granted'?`<span style="color:var(--gold)">${T().ntPermOk}</span>`:ps==='denied'?`<span class="err">${T().ntPermDen}</span>`:`<span class="muted">${T().ntPermAsk}</span>`;
  b.innerHTML=`
  <div class="card"><div class="setrow"><label>${T().ntMaster}</label><div class="sw ${c.on?'on':''}" id="n_on"></div></div>
  <div class="muted" style="font-size:12px;margin-top:6px">${T().ntPerm}: ${permNote}</div></div>

  <h2>${T().ntCatIslamic}</h2><div class="card">
  ${trow('n_verse','t_verse',T().ntVerseC,c.verse.t)}
  ${trow('n_hadith','t_hadith',T().ntHadithC,c.hadith.t)}
  ${trow('n_am','t_am',T().ntAmC,c.adhkarAm.t)}
  ${trow('n_pm','t_pm',T().ntPmC,c.adhkarPm.t)}
  ${trow('n_dua','t_dua',T().ntDuaC,c.dua.t)}
  <div class="setrow"><label>${T().ntTasC}</label><select class="inp" id="t_tas" style="width:96px;padding:6px 8px">${[1,2,3,4,6].map(h=>`<option value="${h}" ${c.tasbeeh.every===h?'selected':''}>${ar()?'كل ':'Every '}${nf(h)}${ar()?' س':'h'}</option>`).join('')}</select><div class="sw ${c.tasbeeh.on?'on':''}" id="n_tas" style="margin-inline-start:8px"></div></div>
  ${trow('n_kahf','t_kahf',T().ntKahfC,c.kahf.t)}
  ${trow('n_occ','t_occ',T().ntOccC,c.occasions.t)}
  <div class="setrow" style="padding-inline-start:18px"><label class="muted" style="font-size:12.5px">${T().ntOccBef}</label><div class="sw ${c.occasions.before?'on':''}" id="n_occB"></div></div>
  ${trow('n_fast','t_fast',T().ntFastC,c.fasting.t)}
  </div>

  <h2>${T().ntCatPrayer}</h2><div class="card">
  <div class="setrow"><label>${T().ntPrayerC}</label><div class="sw ${c.prayer.on?'on':''}" id="n_pray"></div></div>
  <div class="setrow"><label>${T().ntPreC}</label><select class="inp" id="t_pre" style="width:110px;padding:6px 8px">${[[0,'—'],[10,nf(10)],[15,nf(15)],[30,nf(30)]].map(([v,l])=>`<option value="${v}" ${c.prayer.pre===v?'selected':''}>${l==='—'?'—':(ar()?'قبل ':'')+l+(ar()?' د':' min')}</option>`).join('')}</select></div>
  ${trow('n_jumaa','t_jumaa',T().ntJumaaC,c.prayer.jumaaT)}
  ${trow('n_qiyam','t_qiyam',T().ntQiyamC,c.prayer.qiyamT)}
  </div>

  ${NT_PUSH_URL?`<h2>${T().ntPushCat}</h2><div class="card">
  <div class="setrow"><label>${T().ntPushC}</label><div class="sw ${c.push.on?'on':''}" id="n_push"></div></div>
  <div class="muted" style="font-size:12px;margin-top:4px">${T().ntPushDisc}</div>
  ${c.push.on?`<button class="btn ghost sm" id="n_pushdel" style="width:100%;margin-top:8px">${T().ntPushDel}</button>`:''}
  </div>`:''}

  <h2>${T().ntCatNews}</h2><div class="card">
  <div class="setrow dim"><label>${T().ntNewsC}</label><div class="sw" id="n_news"></div></div>
  <div class="muted" style="font-size:12px">${T().ntNewsNote}</div></div>

  <h2>${T().ntCatGen}</h2><div class="card">
  <div class="setrow"><label>${T().ntSound}</label><div class="sw ${c.sound?'on':''}" id="n_snd"></div></div>
  <div class="setrow"><label>${T().ntVib}</label><div class="sw ${c.vibrate?'on':''}" id="n_vib"></div></div>
  <div class="setrow"><label>${T().ntImp}</label><div class="sw ${c.importantOnly?'on':''}" id="n_imp"></div></div>
  <div class="setrow"><label>${T().ntCap}</label><select class="inp" id="t_cap" style="width:96px;padding:6px 8px">${[3,5,10,15,20].map(n=>`<option value="${n}" ${c.cap===n?'selected':''}>${nf(n)}</option>`).join('')}</select></div>
  <div class="setrow"><label>${T().ntQuiet}</label><div class="sw ${c.quiet.on?'on':''}" id="n_q"></div></div>
  <div class="setrow"><label class="muted" style="font-size:12.5px">${T().ntQuietFrom}</label><input type="time" class="inp ntime" id="t_qf" value="${c.quiet.from}" style="width:96px;padding:6px 8px"><label class="muted" style="font-size:12.5px;margin-inline-start:6px">${T().ntQuietTo}</label><input type="time" class="inp ntime" id="t_qt" value="${c.quiet.to}" style="width:96px;padding:6px 8px"></div>
  </div>

  <div class="card" style="margin-top:12px"><button class="btn" id="n_test" style="width:100%">${T().ntTest}</button></div>
  <div class="src" style="margin-top:12px">${T().ntNote1}</div>
  <div class="src">${T().ntNote2}</div>
  <div class="src">${T().ntNote3}</div>`;
  const on=(id,fn)=>{const e=$('#'+id);if(e)e.onclick=async()=>{await fn(e);save()}};
  const tog=(id,get,set)=>on(id,async e=>{const want=!get();if(want&&!await guardPerm())return;set(want);e.classList.toggle('on',want)});
  const guardPerm=async()=>{
    if(!('Notification'in window)){W.toast(T().ntNoSup);return false}
    if(!await ensurePerm()){W.toast(T().ntPermDen);return false}
    return true;
  };
  tog('n_on',()=>nt().on,v=>{nt().on=v});
  tog('n_verse',()=>nt().verse.on,v=>{nt().verse.on=v});
  tog('n_hadith',()=>nt().hadith.on,v=>{nt().hadith.on=v});
  tog('n_am',()=>nt().adhkarAm.on,v=>{nt().adhkarAm.on=v});
  tog('n_pm',()=>nt().adhkarPm.on,v=>{nt().adhkarPm.on=v});
  tog('n_dua',()=>nt().dua.on,v=>{nt().dua.on=v});
  tog('n_tas',()=>nt().tasbeeh.on,v=>{nt().tasbeeh.on=v});
  tog('n_kahf',()=>nt().kahf.on,v=>{nt().kahf.on=v});
  tog('n_occ',()=>nt().occasions.on,v=>{nt().occasions.on=v});
  on('n_occB',async e=>{nt().occasions.before=!nt().occasions.before;e.classList.toggle('on',nt().occasions.before)});
  tog('n_fast',()=>nt().fasting.on,v=>{nt().fasting.on=v});
  tog('n_pray',()=>nt().prayer.on,v=>{nt().prayer.on=v});
  tog('n_jumaa',()=>nt().prayer.jumaa,v=>{nt().prayer.jumaa=v});
  tog('n_qiyam',()=>nt().prayer.qiyam,v=>{nt().prayer.qiyam=v});
  if(NT_PUSH_URL){
    on('n_push',async e=>{
      if(!nt().push.on){const ok=await enablePush();if(!ok){W.toast(T().ntPushFail);return}W.toast(T().ntPushOn2);draw($('#nbody'),permState())}
      else{await disablePush();W.toast(T().ntPushDelOk);draw($('#nbody'),permState())}
    });
    on('n_pushdel',async()=>{await disablePush();W.toast(T().ntPushDelOk);draw($('#nbody'),permState())});
  }
  on('n_news',async()=>{W.toast(T().ntNewsNote)});
  on('n_snd',async e=>{nt().sound=!nt().sound;e.classList.toggle('on',nt().sound)});
  on('n_vib',async e=>{nt().vibrate=!nt().vibrate;e.classList.toggle('on',nt().vibrate)});
  on('n_imp',async e=>{nt().importantOnly=!nt().importantOnly;e.classList.toggle('on',nt().importantOnly)});
  on('n_q',async e=>{nt().quiet.on=!nt().quiet.on;e.classList.toggle('on',nt().quiet.on)});
  const tm=(id,fn)=>{const e=$('#'+id);if(e)e.onchange=()=>{fn(e.value);save()}};
  tm('t_verse',v=>nt().verse.t=v);tm('t_hadith',v=>nt().hadith.t=v);tm('t_am',v=>nt().adhkarAm.t=v);tm('t_pm',v=>nt().adhkarPm.t=v);tm('t_dua',v=>nt().dua.t=v);tm('t_kahf',v=>nt().kahf.t=v);tm('t_occ',v=>nt().occasions.t=v);tm('t_fast',v=>nt().fasting.t=v);tm('t_jumaa',v=>nt().prayer.jumaaT=v);tm('t_qiyam',v=>nt().prayer.qiyamT=v);tm('t_qf',v=>nt().quiet.from=v);tm('t_qt',v=>nt().quiet.to=v);
  const sel=(id,fn)=>{const e=$('#'+id);if(e)e.onchange=()=>{fn(+e.value);save()}};
  sel('t_tas',v=>nt().tasbeeh.every=v);sel('t_pre',v=>nt().prayer.pre=v);sel('t_cap',v=>nt().cap=v);
  $('#n_test').onclick=async()=>{
    if(!await guardPerm())return;
    try{const r=await navigator.serviceWorker.ready;await r.showNotification(T().ntTestT,{body:T().ntTestB,icon:'icon-192.png',data:{url:'#/'},vibrate:nt().vibrate?[200,100,200]:undefined,silent:!nt().sound});W.toast(T().ntTestSent)}catch(e){W.toast(T().loadErr)}
  };
}
window.NT={view,start,fire,nt,tick,sync:syncSchedule,_build:buildSchedule};
})();
