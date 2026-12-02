(function(){
'use strict';
const API='https://api.alquran.cloud/v1', ALA='https://api.aladhan.com/v1';
const $=s=>document.querySelector(s);
const store={
  get(k,d){try{const v=localStorage.getItem('wird.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('wird.'+k,JSON.stringify(v))}catch(e){}}
};
const S={
  lang:store.get('lang','ar'), theme:store.get('theme','dark'), method:store.get('method',5), school:store.get('school',0),
  loc:store.get('loc',{lat:30.0444,lon:31.2357,mine:false}), adj:store.get('adj',{Fajr:0,Dhuhr:0,Asr:0,Maghrib:0,Isha:0}),
  tr:store.get('tr','en.sahih'), tf:store.get('tf','none'), reciter:store.get('reciter','Alafasy_128kbps'),fx:store.get('fx','off'), qsize:store.get('qsize',30), amode:store.get('amode','full'),
  goal:store.get('goal',10), notif:store.get('notif',false), adhan:store.get('adhan',true), bm:store.get('bm',{}), read:store.get('read',{}), daily:store.get('daily',{}),
  pos:store.get('pos',null), dl:store.get('dl',false), tab:'home', qtab:'surah', calr:store.get('calr',false), calNext:store.get('calNext',null), mgeo:store.get('mgeo',0),
  vol:store.get('vol',1), avol:store.get('avol',.55), amb:store.get('amb',[]), kh:store.get('kh',{plan:0,read:{},done:0}), pray:store.get('pray',{}), fav:store.get('fav',{}), notes:store.get('notes',{}), hfz:store.get('hfz',{map:{},srs:{},scores:[]}), speed:store.get('speed',1), repn:store.get('repn',0), khRem:store.get('khRem',false), chal:store.get('chal',{days:{}})
};
const T=()=>I18N[S.lang];
const ar=()=>S.lang==='ar';
const nf=n=>ar()?String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):String(n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const strip=s=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\ufeff]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const TRS={'en.sahih':'Saheeh International','en.asad':'Muhammad Asad','en.pickthall':'Marmaduke Pickthall','en.itani':'Clear Quran (Talal Itani)','en.hilali':'Hilali & Khan','fr.hamidullah':'Muhammad Hamidullah (FR)','ur.jalandhry':'Fateh Muhammad Jalandhry (UR)'};
const TFS={'ar.muyassar':'التفسير الميسر (مجمع الملك فهد)','ar.jalalayn':'تفسير الجلالين','ar.qurtubi':'تفسير القرطبي','ar.baghawi':'تفسير البغوي','ar.waseet':'التفسير الوسيط'};
const RECS={'Alafasy_128kbps':['مشاري العفاسي','Mishary Alafasy'],'Husary_128kbps':['محمود خليل الحصري','Mahmoud Khalil Al-Husary'],'Abdul_Basit_Murattal_192kbps':['عبد الباسط عبد الصمد (مرتل)','Abdul Basit (Murattal)'],'Abdul_Basit_Mujawwad_128kbps':['عبد الباسط عبد الصمد (مجود)','Abdul Basit (Mujawwad)'],'Minshawy_Murattal_128kbps':['محمد صديق المنشاوي (مرتل)','Al-Minshawi (Murattal)'],'Minshawy_Mujawwad_192kbps':['محمد صديق المنشاوي (مجود)','Al-Minshawi (Mujawwad)'],'Mohammad_al_Tablaway_128kbps':['محمد الطبلاوي','Mohammad al-Tablawi'],'Mustafa_Ismail_48kbps':['مصطفى إسماعيل','Mustafa Ismail'],'MaherAlMuaiqly128kbps':['ماهر المعيقلي','Maher Al-Muaiqly'],'Abdurrahmaan_As-Sudais_192kbps':['عبد الرحمن السديس','Abdurrahman As-Sudais'],'Saood_ash-Shuraym_128kbps':['سعود الشريم','Saud Ash-Shuraym'],'Hudhaify_128kbps':['علي الحذيفي','Ali Al-Hudhaify'],'Abu_Bakr_Ash-Shaatree_128kbps':['أبو بكر الشاطري','Abu Bakr Ash-Shaatree'],'Hani_Rifai_192kbps':['هاني الرفاعي','Hani Ar-Rifai'],'Ghamadi_40kbps':['سعد الغامدي','Saad Al-Ghamdi'],'Salah_Al_Budair_128kbps':['صلاح البدير','Salah Al-Budair'],'Abdullah_Basfar_192kbps':['عبد الله بصفر','Abdullah Basfar'],'Muhammad_Ayyoub_128kbps':['محمد أيوب','Muhammad Ayyoub'],'Muhammad_Jibreel_128kbps':['محمد جبريل','Muhammad Jibreel'],'Yasser_Ad-Dussary_128kbps':['ياسر الدوسري','Yasser Al-Dosari'],'Ahmed_Neana_128kbps':['أحمد نعينع','Ahmad Nuaina'],'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net':['أحمد العجمي','Ahmed Al-Ajamy']};
const METHODS={5:['الهيئة المصرية العامة للمساحة','Egyptian General Authority of Survey'],4:['أم القرى، مكة','Umm Al-Qura, Makkah'],3:['رابطة العالم الإسلامي','Muslim World League'],2:['أمريكا الشمالية (ISNA)','ISNA, North America'],1:['كراتشي','Karachi'],8:['الخليج','Gulf Region'],9:['الكويت','Kuwait'],10:['قطر','Qatar'],13:['تركيا (ديانت)','Diyanet, Turkey'],23:['الأردن','Jordan']};
const PR=['Fajr','Dhuhr','Asr','Maghrib','Isha'];

// data layer: network first, falls back to the saved copy
async function api(url){
  const c=await caches.open('wird-data');
  try{const r=await fetch(url);if(!r.ok)throw new Error(r.status);const j=await r.json();c.put(url,new Response(JSON.stringify(j)));return j}
  catch(e){const m=await c.match(url);if(m)return m.json();throw e}
}
async function apiFast(url){ // immutable content: saved copy first
  const c=await caches.open('wird-data');const m=await c.match(url);if(m)return m.json();
  const r=await fetch(url);if(!r.ok)throw new Error(r.status);const j=await r.json();c.put(url,new Response(JSON.stringify(j)));return j;
}
let SURAHS=null;
async function surahs(){if(!SURAHS)SURAHS=(await apiFast(API+'/surah')).data;return SURAHS}

function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,1800)}
function applyTheme(){
  let th=S.theme;if(th==='system')th=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';
  document.documentElement.dataset.theme=th;
  document.documentElement.lang=S.lang;document.documentElement.dir=ar()?'rtl':'ltr';
  document.documentElement.style.setProperty('--qsize',S.qsize+'px');
  document.querySelector('meta[name=theme-color]').content=th==='light'?'#F4F0E9':'#101C35';
}
const ICON={
  home:'<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',quran:'<path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z"/>',
  athkar:'<path d="M12 21s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 11c0 5.500-7 10-7 10z"/>',prayer:'<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6"/>',more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  shaarawy:'<path d="M12 3a5 5 0 015 5c0 2-1 3.5-2 4.5V19H9v-6.5C8 11.5 7 10 7 8a5 5 0 015-5z"/><path d="M9 21h6"/>'
};
function tabs(){
  $('#tabs').innerHTML=['home','quran','athkar','prayer','shaarawy','more'].map(k=>`<button data-t="${k}" class="${S.tab===k?'on':''}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${T()[k]}</button>`).join('');
  $('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;render()});
}
function render(){applyTheme();tabs();const v=$('#view');v.scrollTop=0;({home:viewHome,quran:viewQuran,athkar:viewAthkar,prayer:viewPrayer,more:viewMore,qibla:viewQibla,calendar:viewCalendar,tracker:viewTracker,quiz:viewQuiz,stories:viewStories,heart:viewHeart,mosques:viewMosques,hifz:v=>{S.qtab='hifz';viewQuran(v)},votd:viewVotd,themes:viewThemes,shaarawy:v=>window.SH&&SH.view(v),notif:v=>window.NT&&NT.view(v)})[S.tab](v)}

// ---------- prayer ----------
const dstr=d=>String(d.getDate()).padStart(2,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+d.getFullYear();
async function timingsFor(d){
  const u=`${ALA}/timings/${dstr(d)}?latitude=${S.loc.lat}&longitude=${S.loc.lon}&method=${S.method}&school=${S.school}`;
  const j=await api(u);return j.data;
}
function applyAdj(t){const o={};['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].forEach(k=>{let [h,m]=t.timings[k].slice(0,5).split(':').map(Number);m+=(S.adj[k]||0);let x=h*60+m;x=(x+1440)%1440;o[k]=[Math.floor(x/60),x%60]});return o}
const hm=a=>String(a[0]).padStart(2,'0')+':'+String(a[1]).padStart(2,'0');
const fmt=a=>{const h=a[0],m=a[1];const mm=String(m).padStart(2,'0');if(ar()){return nf(String(h%12||12)+':'+mm)+' '+(h<12?'ص':'م')}return (h%12||12)+':'+mm+' '+(h<12?'AM':'PM')};
function nowIn(tz){const p=new Date(new Date().toLocaleString('en-US',{timeZone:tz||undefined}));return p}
let PT=null;
async function loadPT(){
  const d=new Date(),n=new Date(d.getTime()+864e5);
  const [a,b]=await Promise.all([timingsFor(d),timingsFor(n)]);
  PT={a,b,tz:a.meta.timezone,t:applyAdj(a),tn:applyAdj(b),hijri:a.date.hijri};
  return PT;
}
function nextPrayer(){
  const now=nowIn(PT.tz),cur=now.getHours()*60+now.getMinutes()+now.getSeconds()/60;
  for(const k of PR){const t=PT.t[k][0]*60+PT.t[k][1];if(t>cur)return{k,mins:t-cur,tm:PT.t[k]}}
  const t=PT.tn.Fajr[0]*60+PT.tn.Fajr[1]+1440;return{k:'Fajr',mins:t-cur,tm:PT.tn.Fajr}
}
function cd(mins){const s=Math.max(0,Math.round(mins*60));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return nf([h,m,x].map(v=>String(v).padStart(2,'0')).join(':'))}
let tick=null;
const ADHAN_URL='https://cdn.aladhan.com/audio/adhans/a1.mp3';
function playAdhan(){try{const a=new Audio(ADHAN_URL);a.volume=1;a.play().catch(()=>toast(T().adhanBlocked))}catch(e){}}
let lastAdhan='';
function fireAdhan(k){const key=k+new Date().toDateString();if(lastAdhan===key)return;lastAdhan=key;playAdhan()}
function startTick(){clearInterval(tick);tick=setInterval(()=>{if(!PT)return;const e=$('#cd');const np=nextPrayer();if(e)e.textContent=cd(np.mins);if(np.mins<1/60){if(S.notif)alertPrayer(np.k);if(S.adhan)fireAdhan(np.k)}},1000)}
let lastAlert='';
function alertPrayer(k){const key=k+new Date().toDateString();if(lastAlert===key||!('Notification'in window)||Notification.permission!=='granted')return;lastAlert=key;
  navigator.serviceWorker.ready.then(r=>r.showNotification(T().prayers[k],{body:ar()?'حان الآن وقت الصلاة':'It is time for prayer',icon:'icon-192.png'})).catch(()=>{})}
const hijriText=()=>{if(!PT)return'';const h=PT.hijri;return nf(h.day)+' '+(ar()?h.month.ar:h.month.en)+' '+nf(h.year)+' '+T().hijri};

if(!RECS[S.reciter])S.reciter='Alafasy_128kbps';

// ---------- worship tracker ----------
async function worshipCard(){
  const el=$('#wtr');if(!el)return;const k=dayK();
  const pr=S.pray[k]||{};const p=PR.filter(x=>pr[x]).length/5;
  let ad=0;try{const D=await adkData();const c=D.find(x=>x.id===1);const st=(S.adk[k]||{})[1]||{};ad=c.a.filter((x,i)=>(st[i]||0)>=x.n).length/c.a.length}catch(e){}
  const rd=Math.min(1,(S.daily[k]||[]).length/S.goal);
  const pct=Math.round((p+ad+rd)/3*100);
  el.innerHTML=`<div class="row"><div class="aring" style="width:64px;height:84px;margin:0"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="36" class="bg"/><circle cx="42" cy="42" r="36" class="fg" style="stroke-dasharray:${pct/100*226.2} 226.2"/></svg><div class="art"><b>${nf(pct)}٪</b></div></div><div style="flex:1"><b>${T().worship}</b><div class="muted">${ar()?'تتبّع صلواتك وأذكارك ونوافلك':'Track your prayers, athkar and reading'}</div><div class="wmini"><span>${T().wPrayers} ${nf(Math.round(p*100))}٪</span><span>${T().wAthkar} ${nf(Math.round(ad*100))}٪</span><span>${T().wRead} ${nf(Math.round(rd*100))}٪</span></div></div></div>`;
  el.onclick=()=>worshipSheet();
}
function worshipSheet(){
  const k=dayK(),pr=S.pray[k]||(S.pray[k]={});
  sheet(`<h3 style="margin:2px 0 10px">${T().worship}</h3>${PR.map(x=>`<div class="setrow"><label>${T().prayers[x]}</label><div class="sw ${pr[x]?'on':''}" data-p="${x}"></div></div>`).join('')}<button class="btn" id="wd" style="width:100%;margin-top:10px">OK</button>`);
  document.querySelectorAll('#sheet .sw').forEach(w=>w.onclick=()=>{const p=w.dataset.p;pr[p]=!pr[p];store.set('pray',S.pray);w.classList.toggle('on',pr[p])});
  $('#wd').onclick=()=>{closeSheet();worshipCard()};
}

// ---------- home ----------
async function viewHome(v){
  const pos=S.pos;
  const total=Object.keys(S.read).length, dkey=new Date().toDateString(), today=(S.daily[dkey]||[]).length;
  v.innerHTML=`<div class="row"><div><h1 style="margin:0">${T().app} <span class="gold">☪︎</span></h1><div class="muted" id="hj">${new Date().toLocaleDateString(ar()?'ar-EG':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div></div>
  <div class="hero" style="margin-top:14px"><div class="lbl">${T().next}</div><div class="nm" id="np">…</div><div class="big" id="cd">--:--:--</div><div class="ptimes" id="pt"></div></div>
  <div class="card" id="cont"></div>
  <div class="card"><div class="row"><b>${T().goal}</b><span class="sp"></span><span class="gold">${nf(Math.min(today,S.goal))} / ${nf(S.goal)} ${T().verses}</span></div><div class="bar" style="margin-top:10px"><i style="width:${Math.min(100,today/S.goal*100)}%"></i></div>
  <div class="muted" style="margin-top:8px">${T().progress}: ${nf(total)} ${T().of} ${nf(6236)}</div></div>
  <div class="card" id="wtr" style="cursor:pointer"></div>
  <h2>${T().verseOfDay}</h2><div class="card verse-card" id="vod"><div class="spin">${T().loading}</div></div>
  <div class="grid4">${[['athkar','☼'],['tasbeeh','◎'],['qibla','🕋'],['calendar','❖']].map(([k,i])=>`<div class="tile live" data-k="${k}"><div class="ic">${i}</div>${T()[k]}</div>`).join('')}</div>
  <div class="grid3">${[['heart','💌'],['quiz','🧠'],['stories','📖'],['tracker','📊'],['mosques','📍'],['hifz','🎓'],['themes','🕊'],['calendar','❖']].map(([k,i])=>`<div class="tile live" data-k="${k}"><div class="ic">${i}</div>${T()[k]}</div>`).join('')}</div>`;
  v.querySelectorAll('.tile.live').forEach(e=>e.onclick=()=>{const k=e.dataset.k;if(k==='tasbeeh'){S.tab='athkar';S.atab='tas'}else if(k==='athkar'){S.tab='athkar';S.atab='adk'}else{S.tab=k}render()});
  const cont=$('#cont');
  if(pos){const sl=await surahs().catch(()=>null);const s=sl&&sl.find(x=>x.number===pos.s);
    cont.innerHTML=`<div class="row"><div><div class="muted">${T().continue}</div><b>${s?(ar()?s.name:s.englishName):''}</b> <span class="gold">${nf(pos.s)}:${nf(pos.n)}</span></div><span class="sp"></span><button class="btn sm" id="goc">${T().continue}</button></div>`;
    $('#goc').onclick=()=>openReader({type:'surah',id:pos.s,focus:pos.n});
  }else{cont.innerHTML=`<div class="row"><div><div class="muted">${T().continue}</div><b>${T().noPos}</b></div><span class="sp"></span><button class="btn sm" id="goc">${T().quran}</button></div>`;$('#goc').onclick=()=>{S.tab='quran';render()}}
  worshipCard();
  loadPT().then(()=>{if(S.tab!=='home')return;const np=nextPrayer();$('#np').textContent=T().prayers[np.k]+' · '+fmt(np.tm);$('#cd').textContent=cd(np.mins);
    $('#hj').textContent+=' · '+hijriText();
    $('#pt').innerHTML=PR.map(k=>`<div class="${k===np.k?'next':''}">${T().prayers[k]}<b>${fmt(PT.t[k])}</b></div>`).join('');startTick()}).catch(()=>{$('#np').textContent=T().loadErr});
  // verse of the day: deterministic pick by date over the 6236 numbered verses
  const dn=Math.floor(Date.now()/864e5), n=(dn*2477)%6236+1;
  try{const [q,t]=await Promise.all([apiFast(`${API}/ayah/${n}/quran-uthmani`),apiFast(`${API}/ayah/${n}/${S.tr==='none'?'en.sahih':S.tr}`)]);
    if(S.tab!=='home')return;const a=q.data,sn=ar()?a.surah.name:a.surah.englishName;
    $('#vod').innerHTML=`<div class="ar">${esc(a.text.replace(/^\ufeff/,''))}</div><div class="tr">${esc(t.data.text)}</div><div class="ref">${sn} ${nf(a.surah.number)}:${nf(a.numberInSurah)} · ${TRS[S.tr==='none'?'en.sahih':S.tr]}</div>`;
    $('#vod').onclick=()=>{S.tab='votd';render()}}
  catch(e){$('#vod').innerHTML=`<div class="err">${T().loadErr}</div>`}
}


// ---------- khatma planner ----------
const JUZS=[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
const KDAYS=[3,6,7,10,15,20,29,30,40,60,80,120,240];
function wirdTxt(D){
  const x=30/D,q=Math.round(x*4)/4,w=Math.floor(q),f=q-w;
  const ap=Math.abs(x-q)>1e-9?' '+T().approx:'';
  const fw=f===.25?'ربع':f===.5?'نصف':f===.75?'ثلاثة أرباع':'';
  if(ar()){
    let t='';
    if(w===1)t='جزء';else if(w===2)t='جزءان';else if(w>=3&&w<=10)t=nf(w)+' أجزاء';else if(w>10)t=nf(w)+' جزءًا';
    if(fw)t=t?t+' و'+fw:fw+' جزء';
    return t+ap;
  }
  const fwe=f===.25?'1/4':f===.5?'1/2':f===.75?'3/4':'';
  let t=w?nf(w):'';
  if(fwe)t=t?t+' '+fwe:fwe;
  return (t||'0')+' '+(q===1?T().juzOne:T().ajza)+ap;
}
function khPct(){return Math.round(Object.keys(S.kh.read).length/30*100)}
function khDayN(){if(!S.kh.start)return 1;return Math.floor((Date.now()-S.kh.start)/864e5)+1}
function khCard(el){
  if(!el)return;const k=S.kh;
  if(!k.plan){
    el.innerHTML=`<div class="row"><div><b>${ar()?'ابدأ رحلتك مع القرآن':'Start your Quran journey'}</b><div class="muted">${ar()?'اختر وردك اليومي أو موعد إتمام الختمة':'Pick your daily wird or completion date'}</div></div><span class="sp"></span><button class="btn sm" id="khs">${T().choosePlan}</button></div>`;
    $('#khs').onclick=()=>khPicker();return;
  }
  const pct=khPct();const next=[...Array(30)].map((_,i)=>i+1).find(j=>!k.read[j])||30;
  el.innerHTML=`<div class="row"><div><b>${T().myKhatma} · ${nf(k.plan)} ${k.plan===3||k.plan===6||k.plan===7?T().daysP:T().days}</b><div class="muted">${T().dayOf} ${nf(Math.min(khDayN(),k.plan))} · ${T().khToday}: ${ar()?'الجزء':'Juz'} ${nf(next)}</div></div><span class="sp"></span><div class="aring" style="width:64px;height:84px;margin:0"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="36" class="bg"/><circle cx="42" cy="42" r="36" class="fg" style="stroke-dasharray:${pct/100*226.2} 226.2"/></svg><div class="art"><b>${nf(pct)}٪</b></div></div></div>
  <div class="row" style="margin-top:10px"><button class="btn sm" id="khr">${T().readNow} (${T().juz||'الجزء'} ${nf(next)})</button><button class="btn ghost sm" id="khb">${T().khBoard}</button></div>
  <div class="setrow" style="margin-top:4px"><label>${T().khRem}</label><div class="sw ${S.khRem?'on':''}" id="khrm"></div></div>`;
  $('#khr').onclick=()=>openReader({type:'juz',id:next});
  $('#khb').onclick=()=>khBoard();
  const rm=el.querySelector('#khrm');if(rm)rm.onclick=async()=>{if(!S.khRem){if(!('Notification'in window))return toast(T().notifNote);const p=await Notification.requestPermission();if(p!=='granted')return toast(T().notifNote);S.khRem=true}else S.khRem=false;store.set('khRem',S.khRem);rm.classList.toggle('on',S.khRem)};
}
function khPicker(){
  rv.hidden=false;document.body.style.overflow='hidden';
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:19px">${T().khatma}</b><span class="muted">${T().khDone}: ${nf(S.kh.done||0)}</span></div><span style="width:64px"></span></div>
  <div class="rbody" style="padding-bottom:40px"><div class="card" style="text-align:center"><b style="font-size:18px">${ar()?'ابدأ رحلتك مع القرآن':'Start your Quran journey'}</b><div class="muted" style="margin-top:6px">${ar()?'اختر وردك اليومي أو موعد إتمام الختمة، وسنرتّب لك القراءة.':'Pick your daily wird or completion date and we will schedule your reading.'}</div></div>
  ${KDAYS.map(d=>`<div class="krow" data-d="${d}"><div class="kd"><b>${nf(d)}</b><span>${[3,6,7].includes(d)?T().daysP:T().days}</span></div><div class="kw">${T().dailyWird}: ${wirdTxt(d)}</div><span class="gold">‹</span></div>`).join('')}
  <div class="krow" id="kcust"><div class="kd"><b>✎</b><span>${ar()?'مخصص':'Custom'}</span></div><div class="kw"><input type="number" id="kcd" min="1" max="240" placeholder="${ar()?'عدد الأيام':'Days'}" style="width:100px;padding:6px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ivory)"></div><span class="gold">‹</span></div>
  <div class="src" style="margin-top:12px">${ar()?'حدود الأجزاء من واجهة AlQuran.cloud (meta).':'Juz boundaries from the AlQuran.cloud API (meta).'}</div></div>`;
  $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
  rv.querySelectorAll('.krow[data-d]').forEach(e=>e.onclick=()=>{S.kh.plan=+e.dataset.d;S.kh.start=Date.now();S.kh.read={};store.set('kh',S.kh);rv.hidden=true;document.body.style.overflow='';render();toast(ar()?'بدأت الختمة، بالتوفيق':'Khatma started, good luck')});
  $('#kcust').onclick=e=>{if(e.target.id==='kcd')return;const d=+($('#kcd').value||0);if(!(d>=1&&d<=240)){toast(ar()?'اكتب عدد الأيام أولًا':'Enter the number of days first');return}S.kh.plan=d;S.kh.start=Date.now();S.kh.read={};store.set('kh',S.kh);rv.hidden=true;document.body.style.overflow='';render();toast(ar()?'بدأت الختمة، بالتوفيق':'Khatma started, good luck')};
}
async function khBoard(){
  const sl=await surahs().catch(()=>[]);
  rv.hidden=false;document.body.style.overflow='hidden';
  const pct=khPct();
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:19px">${T().khBoard}</b><span class="muted">${nf(pct)}٪ · ${T().khDone}: ${nf(S.kh.done||0)}</span></div><span style="width:64px"></span></div>
  <div class="rbody" style="padding-bottom:40px">
  <div class="muted" style="margin-bottom:8px">${T().startedOn} ${new Date(S.kh.start).toLocaleDateString(ar()?'ar-EG':'en-GB')} · ${T().dailyWird}: ${wirdTxt(S.kh.plan)}</div>
  <div class="jgrid">${JUZS.map((j,i)=>{const n=i+1,done=!!S.kh.read[n];const s=sl[j[0]-1];return`<button class="jcell ${done?'done':''}" data-j="${n}"><b>${nf(n)}</b><span>${s?(ar()?s.name:s.englishName):j[0]+':'+j[1]}</span></button>`}).join('')}</div>
  <button class="btn ghost" id="khnew" style="width:100%;margin-top:14px">${T().khNew}</button></div>`;
  const finish=()=>{if(Object.keys(S.kh.read).length>=30){S.kh.done=(S.kh.done||0)+1;S.kh.plan=0;S.kh.read={};store.set('kh',S.kh);rv.hidden=true;document.body.style.overflow='';render();toast(T().khComplete)}};
  $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
  $('#khnew').onclick=()=>{if(confirm(T().khNewQ)){S.kh.plan=0;S.kh.read={};store.set('kh',S.kh);rv.hidden=true;document.body.style.overflow='';khPicker()}};
  rv.querySelectorAll('.jcell').forEach(e=>e.onclick=()=>{const j=+e.dataset.j;if(S.kh.read[j])delete S.kh.read[j];else{S.kh.read[j]=1;if(navigator.vibrate)navigator.vibrate(12)}store.set('kh',S.kh);e.classList.toggle('done',!!S.kh.read[j]);finish();if(S.kh.plan)khBoard()});
}

// ---------- quran list ----------
async function viewQuran(v){
  v.innerHTML=`<h1>${T().quran}</h1><div class="mushaf"><div class="mframe"><div class="morn">﴿ ✦ ﴾</div><div class="mt">${ar()?'القرآن الكريم':'The Holy Quran'}</div><div class="ms">${T().mushafSub}</div><div class="morn">✦</div></div></div><div class="seg" id="qs">${['surah','juz','reciters','saved','hifz'].map(k=>`<button data-k="${k}" class="${S.qtab===k?'on':''}">${k==='surah'?T().surahs:k==='juz'?T().juz:k==='reciters'?T().reciters:k==='saved'?T().saved:T().hifz}</button>`).join('')}</div><div class="card" id="khc" ${S.qtab==='surah'?'':'hidden'}></div>
  <input class="search" id="q" placeholder="${T().searchPh}" ${S.qtab==='surah'?'':'hidden'}><div id="ql" class="list"><div class="spin">${T().loading}</div></div>`;
  $('#qs').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.qtab=b.dataset.k;viewQuran(v)});
  const L=$('#ql');
  if(S.qtab==='surah')khCard($('#khc'));
  if(S.qtab==='reciters'){viewRecitersList(L);return}
  if(S.qtab==='hifz'){viewHifz(L);return}
  if(S.qtab==='juz'){L.innerHTML=Array.from({length:30},(_,i)=>`<div class="item" data-j="${i+1}"><div class="num">${nf(i+1)}</div><div class="t"><div class="a">${T().juzN} ${nf(i+1)}</div></div></div>`).join('');
    L.querySelectorAll('.item').forEach(e=>e.onclick=()=>openReader({type:'juz',id:+e.dataset.j}));return}
  if(S.qtab==='saved'){const ks=Object.keys(S.bm),nk=Object.keys(S.notes);
    if(!ks.length&&!nk.length){L.innerHTML=`<div class="spin">${ar()?'لا توجد آيات محفوظة. اضغط على أي آية واختر حفظ.':'No saved verses yet. Tap any verse and choose Save.'}</div>`;return}
    const sl=await surahs().catch(()=>[]);
    L.innerHTML=ks.sort((a,b)=>a-b).map(k=>{const b=S.bm[k],s=sl.find(x=>x.number===b.s);return`<div class="item" data-s="${b.s}" data-n="${b.n}"><div class="num">${nf(b.s)}:${nf(b.n)}</div><div class="t"><div class="e">${s?(ar()?s.name:s.englishName):''}</div><div class="a" style="font-size:18px">${esc(b.t)}…</div></div></div>`}).join('')
      +(nk.length?`<h2 style="margin-top:16px">${T().notes}</h2>`+nk.sort((a,b)=>a-b).map(k=>{const n=S.notes[k],s=sl.find(x=>x.number===n.s);return`<div class="item" data-s="${n.s}" data-n="${n.i}"><div class="num">📝</div><div class="t"><div class="e">${s?(ar()?s.name:s.englishName):''} ${nf(n.s)}:${nf(n.i)}</div><div class="a" style="font-size:15px">${esc(n.txt.slice(0,80))}</div></div></div>`}).join(''):'');
    L.querySelectorAll('.item').forEach(e=>e.onclick=()=>openReader({type:'surah',id:+e.dataset.s,focus:+e.dataset.n}));return}
  let sl;try{sl=await surahs()}catch(e){L.innerHTML=`<div class="err">${T().loadErr}</div>`;return}
  const draw=q=>{
    const m=q.trim().match(/^(\d{1,3})\s*[: ]\s*(\d{1,3})$/);
    if(m&&+m[1]>=1&&+m[1]<=114){const s=sl[+m[1]-1];if(+m[2]>=1&&+m[2]<=s.numberOfAyahs){L.innerHTML=`<div class="item" id="jump"><div class="num">${nf(m[1])}:${nf(m[2])}</div><div class="t"><div class="a">${s.name}</div><div class="e">${s.englishName} · ${T().ayah} ${nf(m[2])}</div></div></div>`;$('#jump').onclick=()=>openReader({type:'surah',id:s.number,focus:+m[2]});return}}
    const k=strip(q);
    const f=sl.filter(s=>!k||strip(s.name).includes(k)||s.englishName.toLowerCase().includes(k)||s.englishNameTranslation.toLowerCase().includes(k)||String(s.number)===k);
    L.innerHTML=f.map(s=>`<div class="item" data-s="${s.number}"><div class="num">${nf(s.number)}</div><div class="t"><div class="a">${s.name}</div><div class="e">${s.englishName} · ${s.englishNameTranslation} · ${nf(s.numberOfAyahs)} ${T().ayah} · ${s.revelationType==='Meccan'?T().meccan:T().medinan}</div></div></div>`).join('')+
      (q.trim().length>1&&!m?`<div class="item" id="txt"><div class="t gold">🔎 ${T().searchText}: «${esc(q)}»</div></div>`:'');
    L.querySelectorAll('.item[data-s]').forEach(e=>e.onclick=()=>openReader({type:'surah',id:+e.dataset.s}));
    const tx=$('#txt');if(tx)tx.onclick=()=>textSearch(q.trim(),L,sl);
  };
  draw('');$('#q').oninput=e=>draw(e.target.value);
}
async function textSearch(q,L,sl){
  L.innerHTML=`<div class="spin">${T().loading}</div>`;
  try{const j=await fetch(`${API}/search/${encodeURIComponent(q)}/all/${/[\u0600-\u06FF]/.test(q)?'quran-uthmani':'en.sahih'}`).then(r=>r.json());
    if(!j.data||!j.data.matches){L.innerHTML=`<div class="spin">0</div>`;return}
    L.innerHTML=j.data.matches.slice(0,60).map(m=>`<div class="item" data-s="${m.surah.number}" data-n="${m.numberInSurah}"><div class="num">${nf(m.surah.number)}:${nf(m.numberInSurah)}</div><div class="t"><div class="e">${ar()?m.surah.name:m.surah.englishName}</div><div class="${/[\u0600-\u06FF]/.test(q)?'a':'e'}" style="font-size:17px">${esc(m.text)}</div></div></div>`).join('');
    L.querySelectorAll('.item').forEach(e=>e.onclick=()=>openReader({type:'surah',id:+e.dataset.s,focus:+e.dataset.n}))}
  catch(e){L.innerHTML=`<div class="err">${T().loadErr}</div>`}
}


// ---------- audio effects (Web Audio) ----------
const FX={off:[ 'بدون تأثير','No effect'],mosque:['مسجد كبير','Grand mosque'],hall:['قاعة','Hall'],cave:['كهف','Cave'],echo:['صدى','Echo'],room:['غرفة هادئة','Soft room']};
const FXP={off:{wet:0,echo:0},mosque:{ir:3.4,wet:.38,echo:0},hall:{ir:2.2,wet:.3,echo:0},cave:{ir:5.2,wet:.5,echo:.18,delay:.42},echo:{ir:0,wet:0,echo:.5,delay:.34,fb:.42},room:{ir:.9,wet:.2,echo:0}};
const FXN={};
function irBuf(ctx,sec){const n=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}return b}
function fxInit(){
  try{
    if(S.fx==='off'&&!FXN.ctx)return; // no effect chosen: keep playback on the plain element path
    if(!FXN.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=FXN.ctx=new C();
      FXN.dry=ctx.createGain();FXN.wet=ctx.createGain();FXN.conv=ctx.createConvolver();FXN.del=ctx.createDelay(1);FXN.fb=ctx.createGain();FXN.eg=ctx.createGain();FXN.out=ctx.createGain();
      [R.audio,R.audio2,FR.audio,SP.audio].forEach(el=>{const src=ctx.createMediaElementSource(el);
        src.connect(FXN.dry);src.connect(FXN.conv);src.connect(FXN.del)});
      FXN.dry.connect(FXN.out);
      FXN.conv.connect(FXN.wet).connect(FXN.out);
      FXN.del.connect(FXN.fb).connect(FXN.del);FXN.del.connect(FXN.eg).connect(FXN.out);
      FXN.out.connect(ctx.destination);FXN.irs={};}
    if(FXN.ctx.state==='suspended')FXN.ctx.resume();
    fxApply();
  }catch(e){}
}
function fxApply(){
  if(!FXN.ctx)return;const p=FXP[S.fx]||FXP.off,c=FXN.ctx;
  if(p.ir){if(!FXN.irs[p.ir])FXN.irs[p.ir]=irBuf(c,p.ir);FXN.conv.buffer=FXN.irs[p.ir]}
  FXN.wet.gain.value=p.wet||0;FXN.dry.gain.value=1-(p.wet||0)*.4;FXN.eg.gain.value=p.echo||0;FXN.del.delayTime.value=p.delay||.3;FXN.fb.gain.value=p.fb||.25;
}


// ---------- ambient sounds (synthesized on-device, Web Audio) ----------
const AMB={rain:['مطر','Rain','🌧'],waves:['أمواج','Waves','🌊'],wind:['رياح','Wind','🍃'],river:['نهر','River','〰️'],fire:['نار','Fire','🔥'],thunder:['رعد بعيد','Distant thunder','⛈️'],crickets:['ليل','Crickets','🌙'],birds:['عصافير','Birds','🐦'],train:['قطار','Train','🚂']};
const AN={ctx:null,master:null,nodes:{},timers:{}};
function actx(){if(FXN.ctx)return FXN.ctx;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!AN.ctx)AN.ctx=new C();return AN.ctx}
function noiseBuf(ctx,sec){const n=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}return b}
function ambMaster(ctx){if(!AN.master||AN.master.context!==ctx){AN.master=ctx.createGain();AN.master.gain.value=S.avol;AN.master.connect(ctx.destination)}return AN.master}
function lfo(ctx,f,g,t){const o=ctx.createOscillator(),x=ctx.createGain();o.frequency.value=f;x.gain.value=g;o.connect(x);x.connect(t);o.start();return o}
function ambStart(k){
  if(AN.nodes[k])return;const ctx=actx();if(!ctx)return;ctx.resume();
  const g=ctx.createGain();g.connect(ambMaster(ctx));const parts=[g];
  const F=(t,f,q)=>{const x=ctx.createBiquadFilter();x.type=t;x.frequency.value=f;if(q)x.Q.value=q;return x};
  if(k==='birds'){g.gain.value=.5;
    AN.timers[k]=setInterval(()=>{const t0=ctx.currentTime,o=ctx.createOscillator(),og=ctx.createGain();o.frequency.value=1900+Math.random()*1700;o.connect(og);og.connect(g);og.gain.setValueAtTime(0,t0);og.gain.linearRampToValueAtTime(.45,t0+.03);o.frequency.exponentialRampToValueAtTime(Math.max(700,o.frequency.value*(0.65+Math.random()*.6)),t0+.13);og.gain.linearRampToValueAtTime(0,t0+.2);o.start(t0);o.stop(t0+.22)},650+Math.random()*800);
    AN.nodes[k]=parts;return}
  const src=ctx.createBufferSource();src.buffer=noiseBuf(ctx,3);src.loop=true;parts.push(src);
  if(k==='rain'){g.gain.value=.8;src.connect(F('bandpass',1900,.5)).connect(g);parts.push(lfo(ctx,.5,.08,g.gain))}
  else if(k==='waves'){g.gain.value=.4;src.connect(F('lowpass',430)).connect(g);parts.push(lfo(ctx,.09,.32,g.gain))}
  else if(k==='wind'){g.gain.value=.55;const f=F('bandpass',420,.8);src.connect(f).connect(g);parts.push(lfo(ctx,.06,190,f.frequency),lfo(ctx,.11,.22,g.gain))}
  else if(k==='river'){g.gain.value=.6;src.connect(F('bandpass',880,1.1)).connect(g);parts.push(lfo(ctx,.45,.09,g.gain))}
  else if(k==='fire'){g.gain.value=.5;src.connect(F('lowpass',540)).connect(g);parts.push(lfo(ctx,6.7,.05,g.gain),lfo(ctx,.8,.14,g.gain))}
  else if(k==='thunder'){g.gain.value=.3;src.connect(F('lowpass',110)).connect(g);parts.push(lfo(ctx,.05,.24,g.gain))}
  else if(k==='crickets'){g.gain.value=.4;src.connect(F('bandpass',4300,9)).connect(g);parts.push(lfo(ctx,21,.38,g.gain))}
  else if(k==='train'){g.gain.value=.5;src.connect(F('lowpass',190)).connect(g);parts.push(lfo(ctx,2.3,.4,g.gain))}
  src.start();AN.nodes[k]=parts;
}
function ambStop(k){const p=AN.nodes[k];if(!p)return;p.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}});clearInterval(AN.timers[k]);delete AN.nodes[k];delete AN.timers[k]}
function ambResume(){S.amb.forEach(k=>{if(!AN.nodes[k])ambStart(k)})}
function setVolQ(v){S.vol=v;store.set('vol',v);R.audio.volume=v;R.audio2.volume=v;SP.audio.volume=v;FR.audio.volume=v}
function setVolA(v){S.avol=v;store.set('avol',v);if(AN.master)AN.master.gain.value=v}
function mixerSheet(){
  sheet(`<h3 style="margin:2px 0 10px">${T().mixer}</h3><div class="mgrid">${Object.keys(AMB).map(k=>`<button class="mtile ${S.amb.includes(k)?'on':''}" data-k="${k}"><span>${AMB[k][2]}</span>${AMB[k][ar()?0:1]}</button>`).join('')}</div>
  <div class="mvol"><div class="mrow"><span class="mic">🔊</span><input type="range" id="mvq" min="0" max="100" value="${Math.round(S.vol*100)}"><span class="mic dim">🔇</span></div><label>${T().volQuran}</label></div>
  <div class="mvol"><div class="mrow"><span class="mic">🎧</span><input type="range" id="mva" min="0" max="100" value="${Math.round(S.avol*100)}"><span class="mic dim">🔇</span></div><label>${T().volAmb}</label></div>
  <div class="muted" style="margin-top:8px">${T().ambNote}</div>`);
  document.querySelectorAll('.mtile').forEach(b=>b.onclick=()=>{const k=b.dataset.k;const i=S.amb.indexOf(k);if(i>=0){S.amb.splice(i,1);ambStop(k)}else{S.amb.push(k);ambStart(k)}store.set('amb',S.amb);b.classList.toggle('on',S.amb.includes(k))});
  $('#mvq').oninput=e=>setVolQ(+e.target.value/100);
  $('#mva').oninput=e=>setVolA(+e.target.value/100);
}


// ---------- reciter profiles + per-surah audio ----------
const W2='https://media.way2quran.com/';
const SREC={
minshawi:{n:['محمد صديق المنشاوي','Muhammad Siddiq Al-Minshawi'],f:'🇪🇬',c:['مصر','Egypt'],ph:'rec-minshawi.jpg',b:['قارئ مصري (١٩٢٠–١٩٦٩)، من أشهر قرّاء العصر الحديث، سجّل المصحف المرتّل برواية حفص عن عاصم.','Egyptian reciter (1920-1969), among the most famous of the modern era; recorded the full murattal Quran (Hafs).'],u:W2+'muhammad-siddiq-al-minshawi/hafs-an-asim/'},
yasser:{n:['ياسر الدوسري','Yasser Al-Dosari'],f:'🇸🇦',c:['السعودية','Saudi Arabia'],ph:'rec-yasser.jpg',b:['قارئ سعودي من مواليد الخرج (١٩٨٠)، إمام المسجد الحرام منذ ٢٠١٩.','Saudi reciter born in Al-Kharj (1980), imam of the Grand Mosque in Makkah since 2019.'],u:W2+'yasser-al-dosary/hafs-an-asim/'},
badr:{n:['بدر التركي','Bader Al-Turki'],f:'🇸🇦',c:['السعودية','Saudi Arabia'],ph:null,b:['قارئ سعودي من مواليد بريدة (١٩٨٤)، إمام المسجد الحرام منذ ٢٠٢٤، مجاز في القراءات العشر.','Saudi reciter born in Buraidah (1984), imam of the Grand Mosque in Makkah since 2024.'],u:W2+'badr-al-turki/hafs-an-asim/'},
nuaina:{n:['أحمد نعينع','Ahmad Nuaina'],f:'🇪🇬',c:['مصر','Egypt'],ph:'rec-nuaina.jpg',b:['قارئ مصري من مواليد كفر الشيخ (١٩٥٤)، شيخ عموم المقارئ المصرية.','Egyptian reciter born in Kafr El-Sheikh (1954), head of the Egyptian reciters syndicate.'],u:'https://cdn.mp3quran.net/audio/ahmad-naina/r1/'},
omar:{n:['عمر بن ضياء الدين','Omar Bin DiaaAldeen'],f:'🇪🇬',c:['مصر','Egypt'],ph:null,b:['قارئ مصري يُعرف بتلاوته الهادئة. سجّل ٥١ سورة حتى الآن ويُضاف الباقي تباعًا.','Egyptian reciter known for his calm recitation. 51 surahs recorded so far, more being added.'],u:W2+'omar-diaa-al-din/hafs-an-asim/',s:[2,3,4,5,6,8,9,10,12,15,17,18,19,20,23,24,25,29,31,32,33,34,35,40,44,47,49,50,53,55,56,57,58,59,60,62,63,64,66,67,68,69,70,71,72,73,74,75,76,77,78]}
};
// full-surah recordings (one continuous mp3 per surah) — mp3quran.net CDN, CORS *
const FULL={'Alafasy_128kbps':'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/','Husary_128kbps':'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/','Abdul_Basit_Murattal_192kbps':'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/','Abdul_Basit_Mujawwad_128kbps':'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/','Minshawy_Murattal_128kbps':'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/','Minshawy_Mujawwad_192kbps':'https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/','Mohammad_al_Tablaway_128kbps':'https://cdn.mp3quran.net/audio/muhammad-tablawi/r1/','Mustafa_Ismail_48kbps':'https://cdn.mp3quran.net/audio/mustafa-ismail/r1/','MaherAlMuaiqly128kbps':'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/','Abdurrahmaan_As-Sudais_192kbps':'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/','Saood_ash-Shuraym_128kbps':'https://cdn.mp3quran.net/audio/saud-shuraim/r1/','Hudhaify_128kbps':'https://cdn.mp3quran.net/audio/ali-hudhaifi/r1/','Abu_Bakr_Ash-Shaatree_128kbps':'https://cdn.mp3quran.net/audio/abubakr-shatri/r1/','Hani_Rifai_192kbps':'https://cdn.mp3quran.net/audio/hani-rifai/r1/','Ghamadi_40kbps':'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/','Salah_Al_Budair_128kbps':'https://cdn.mp3quran.net/audio/salah-budair/r1/','Abdullah_Basfar_192kbps':'https://cdn.mp3quran.net/audio/abdullah-basfar/r1/','Muhammad_Ayyoub_128kbps':'https://cdn.mp3quran.net/audio/muhammad-ayyub/r1/','Muhammad_Jibreel_128kbps':'https://cdn.mp3quran.net/audio/muhammad-jibreel/r1/','Yasser_Ad-Dussary_128kbps':'https://cdn.mp3quran.net/audio/yasser-dosari/r1/','Ahmed_Neana_128kbps':'https://cdn.mp3quran.net/audio/ahmad-naina/r1/','Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net':'https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/'};
function fullURL(rk,n){const p=String(n).padStart(3,'0')+'.mp3';if(SREC[rk])return SREC[rk].u+p;const b=FULL[rk];return b?b+p:null}
const VBL={};
function vGet(u){return VBL[u]||(VBL[u]=fetch(u).then(r=>{if(!r.ok)throw new Error('x');return r.blob()}).then(b=>URL.createObjectURL(b)).catch(()=>u))}
function vTrim(cur){
  const ks=Object.keys(VBL);if(ks.length<14)return;
  const keep=new Set();for(let i=cur-2;i<=cur+4;i++){const it=R.items[i];if(it)keep.add(vURL(it))}
  ks.forEach(k=>{if(!keep.has(k)){VBL[k].then(u=>{if(u!==k)try{URL.revokeObjectURL(u)}catch(e){}});delete VBL[k]}});
}
function vClear(){Object.keys(VBL).forEach(k=>{VBL[k].then(u=>{if(u!==k)try{URL.revokeObjectURL(u)}catch(e){}});delete VBL[k]})}
const SP={audio:(()=>{const a=new Audio();a.crossOrigin='anonymous';a.preload='auto';return a})(),rec:null,list:[],cur:-1,playing:false};
function spShow(){let b=$('#spbar');if(!b){b=document.createElement('div');b.id='spbar';document.body.appendChild(b)}
  const r=SREC[SP.rec],n=SP.list[SP.cur],s=SURAHS&&SURAHS[n-1];
  b.innerHTML=`<button id="spp">${SP.playing?'⏸':'▶'}</button><div class="spt" id="spgo"><b>${s?(ar()?s.name:s.englishName):nf(n)}</b><span>${r?r.n[ar()?0:1]:''}</span></div><button id="spn">${ar()?'‹':'›'}</button><button id="spx">✕</button>`;
  b.hidden=false;
  $('#spp').onclick=()=>{SP.playing?SP.audio.pause():SP.audio.play()};
  $('#spn').onclick=()=>{if(SP.cur<SP.list.length-1){SP.cur++;spLoad()}};
  $('#spx').onclick=spStop;
  $('#spgo').onclick=()=>{if(SP.rec){S.tab='quran';S.qtab='reciters';render();openProfile(SP.rec)}};
}
SP.audio.onplay=()=>{SP.playing=true;spShow()};
SP.audio.onpause=()=>{SP.playing=false;const b=$('#spbar');if(b&&!b.hidden)spShow()};
SP.audio.onended=()=>{if(SP.cur<SP.list.length-1){SP.cur++;spLoad()}};
function spLoad(){const r=SREC[SP.rec];SP.audio.src=r.u+String(SP.list[SP.cur]).padStart(3,'0')+'.mp3';SP.audio.volume=S.vol;SP.audio.play().catch(()=>toast(T().loadErr));spShow()}
function spPlay(rk,n){R.audio.pause();R.playing=false;fullStop();if(SP.rec!==rk||!SP.list.length){SP.rec=rk;SP.list=SREC[rk].s||Array.from({length:114},(_,i)=>i+1)}SP.cur=SP.list.indexOf(n);spLoad()}
function spStop(){SP.audio.pause();SP.audio.removeAttribute('src');SP.audio.load();SP.rec=null;const b=$('#spbar');if(b)b.hidden=true}
async function dlSurah(k,n,btn){
  try{btn.disabled=true;btn.textContent='…';toast(T().dlStart);
    const r=SREC[k];const res=await fetch(r.u+String(n).padStart(3,'0')+'.mp3');if(!res.ok)throw new Error('x');
    const bl=await res.blob();const a=document.createElement('a');a.href=URL.createObjectURL(bl);
    const s=SURAHS&&SURAHS[n-1];a.download=r.n[1]+' - '+(s?s.englishName:n)+'.mp3';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast(T().dlOk)}
  catch(e){toast(T().loadErr)}finally{btn.disabled=false;btn.textContent='⬇'}
}
function rAvatar(r,big){return r.ph?`<img src="${r.ph}" alt="" class="${big?'pbig':''}">`:`<div class="rmono ${big?'pbig':''}">${r.n[0].charAt(0)}</div>`}
function viewRecitersList(L){
  L.innerHTML=Object.keys(SREC).map(k=>{const r=SREC[k];const cnt=r.s?r.s.length:114;
    return`<div class="rcard" data-k="${k}">${rAvatar(r)}<div class="rt"><b>${r.n[ar()?0:1]}</b><span>${r.f} ${r.c[ar()?0:1]} · ${nf(cnt)} ${T().surahCount}</span></div><span class="gold">‹</span></div>`}).join('')+
    `<div class="src" style="margin-top:12px">${T().srcW2q}<br>${T().photoNote}</div>`;
  L.querySelectorAll('.rcard').forEach(e=>e.onclick=()=>openProfile(e.dataset.k));
}
async function openProfile(k){
  const r=SREC[k];const sl=await surahs().catch(()=>[]);const list=r.s||Array.from({length:114},(_,i)=>i+1);
  rv.hidden=false;document.body.style.overflow='hidden';
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:19px">${r.n[ar()?0:1]}</b><span class="muted">${r.f} ${r.c[ar()?0:1]}</span></div><span style="width:64px"></span></div>
  <div class="rbody" style="padding-bottom:120px">
  <div class="phead">${rAvatar(r,true)}<div class="pb"><b style="font-size:19px">${r.n[ar()?0:1]}</b><div class="chip" style="margin-top:6px">${r.f} ${r.c[ar()?0:1]}</div><p class="muted" style="margin:10px 0 0">${r.b[ar()?0:1]}</p>${k==='omar'?`<div class="chip" style="margin-top:8px">${T().omarNote}</div>`:''}</div></div>
  <h2>${T().recorded} (${nf(list.length)})</h2>
  <div class="list">${list.map(n=>{const s=sl[n-1];return`<div class="item" data-n="${n}"><div class="num">${nf(n)}</div><div class="t"><div class="a" style="font-size:19px">${s?s.name:''}</div><div class="e">${s?s.englishName:''}</div></div><button class="btn ghost sm dl" data-n="${n}" title="${T().dl}">⬇</button><button class="btn sm pp2" data-n="${n}">▶</button></div>`}).join('')}</div>
  <div class="src" style="margin-top:12px">${T().srcW2q}<br>${T().photoNote}</div></div>`;
  $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
  rv.querySelectorAll('.pp2').forEach(b=>b.onclick=e=>{e.stopPropagation();spPlay(k,+b.dataset.n)});
  rv.querySelectorAll('.dl').forEach(b=>b.onclick=e=>{e.stopPropagation();dlSurah(k,+b.dataset.n,b)});
  rv.querySelectorAll('.item').forEach(it=>it.onclick=()=>spPlay(k,+it.dataset.n));
}

// ---------- reader ----------
const mkA=()=>{const a=new Audio();a.crossOrigin='anonymous';a.preload='auto';return a};
const R={items:[],cur:-1,audio:mkA(),audio2:mkA(),repeat:0,playing:false,obs:null,full:false};
const FR={audio:mkA(),playing:false,su:0};
const rv=document.getElementById('reader');
function endMark(n){return `<span class="vn">﴿${nf(n)}﴾</span>`}
async function fetchEd(kind,id,ed){return (await apiFast(`${API}/${kind}/${id}/${ed}`)).data}
async function openReader(o){
  rv.hidden=false;document.body.style.overflow='hidden';
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b id="rt">…</b><span class="muted" id="rs"></span></div><button class="btn ghost sm" id="ri">ⓘ</button><button class="btn ghost sm" id="ro">Aa</button></div><div class="rbody" id="rbody"><div class="spin">${T().loading}</div></div>
  <div class="player"><div class="pl2" id="pl2row"><span id="pmode" class="mchip"></span><input type="range" id="pseek" min="0" max="1000" value="0" aria-label="seek"><span id="ptime" class="muted"></span></div><button id="pv" aria-label="prev"><svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg></button><button class="pp" id="pp" aria-label="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button><button id="nx" aria-label="next"><svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg></button><button id="rp" aria-label="repeat"><svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z"/></svg></button><div class="prow"><select id="rc">${Object.keys(RECS).map(k=>`<option value="${k}" ${k===S.reciter?'selected':''}>${RECS[k][ar()?0:1]}</option>`).join('')}</select><select id="rfx">${Object.keys(FX).map(k=>`<option value="${k}" ${k===S.fx?'selected':''}>🎚 ${FX[k][ar()?0:1]}</option>`).join('')}</select><select id="rspd" title="speed">${[0.75,1,1.25,1.5,2].map(x=>`<option value="${x}" ${S.speed===x?'selected':''}>×${x}</option>`).join('')}</select><select id="rrep" title="${T().repn}">${[[0,'—'],[3,'×3'],[5,'×5'],[10,'×10']].map(p=>`<option value="${p[0]}" ${S.repn===p[0]?'selected':''}>${p[1]}</option>`).join('')}</select><button id="mix" aria-label="sounds" style="width:auto;padding:0 12px;border-radius:10px;border:1px solid var(--line);height:34px">🎧</button></div></div>`;
  $('#rb').onclick=closeReader;
  $('#ro').onclick=()=>optSheet();
  $('#ri').onclick=()=>{if(R.o&&R.o.type==='surah')surahInfo(R.o.id)};
  $('#rfx').onchange=e=>{S.fx=e.target.value;store.set('fx',S.fx);fxInit()};
  $('#rc').onchange=e=>{S.reciter=e.target.value;store.set('reciter',S.reciter);
    const wasFull=FR.playing,wasVerse=R.playing;fullStop();R.audio.pause();R.playing=false;FR.su=0;FR.audio.dataset.u='';FR.audio.removeAttribute('src');
    R.full=!!(R.o&&R.o.type==='surah'&&S.amode!=='verse'&&fullURL(S.reciter,R.o.id));syncMode();
    if(wasFull&&R.full)fullPlay(R.o.id);else if(wasVerse&&R.cur>=0)playIdx(R.cur)};
  $('#pmode').onclick=()=>setMode(!R.full);
  $('#pseek').oninput=e=>{const d=FR.audio.duration;if(d&&isFinite(d))FR.audio.currentTime=(+e.target.value/1000)*d};
  $('#pseek').onchange=e=>{const d=FR.audio.duration;if(d&&isFinite(d))FR.audio.currentTime=(+e.target.value/1000)*d};
  $('#mix').onclick=()=>{ambResume();mixerSheet()};R.audio.volume=S.vol;
  $('#rspd').onchange=e=>{S.speed=+e.target.value;store.set('speed',S.speed);setSpd()};
  $('#rrep').onchange=e=>{S.repn=+e.target.value;store.set('repn',S.repn);R.repDone=0;toast(S.repn?nf(S.repn)+' '+T().repTimes:T().repOff)};
  setSpd();
  $('#pp').onclick=togglePlay;
  $('#pv').onclick=()=>{if(R.full&&R.o&&R.o.type==='surah'){if(R.o.id>1)openReader({type:'surah',id:R.o.id-1,play:true});return}playIdx(Math.max(0,R.cur-1))};
  $('#nx').onclick=()=>{if(R.full&&R.o&&R.o.type==='surah'){if(R.o.id<114)openReader({type:'surah',id:R.o.id+1,play:true});return}playIdx(Math.min(R.items.length-1,R.cur+1))};
  $('#rp').onclick=()=>{R.repeat=(R.repeat+1)%3;$('#rp').classList.toggle('on',R.repeat>0);toast([T().repeatOff,T().repeatVerse,T().repeatAll][R.repeat])};
  R.items=[];R.cur=-1;R.audio.pause();R.playing=false;R.o=o;
  fullStop();FR.su=0;FR.audio.dataset.u='';FR.audio.removeAttribute('src');FR.audio.load();vClear();
  R.full=!!(o.type==='surah'&&S.amode!=='verse'&&fullURL(S.reciter,o.id));syncMode();
  try{
    const kind=o.type==='surah'?'surah':'juz';
    const trE=o.tr!==undefined?o.tr:S.tr,tfE=o.tf!==undefined?o.tf:S.tf;
    const [q,t,f]=await Promise.all([fetchEd(kind,o.id,'quran-uthmani'),trE!=='none'?fetchEd(kind,o.id,trE).catch(()=>null):null,tfE!=='none'?fetchEd(kind,o.id,tfE).catch(()=>null):null]);
    const sl=await surahs();
    const bis=await apiFast(API+'/ayah/1/quran-uthmani').then(j=>j.data.text.replace(/^\ufeff/,'').trim());
    let html='',lastS=-1;
    q.ayahs.forEach((a,i)=>{
      const sn=o.type==='surah'?q.number:a.surah.number,s=sl[sn-1];
      let txt=a.text.replace(/^\ufeff/,'').trim();
      if(sn!==lastS){lastS=sn;
        html+=`<div class="sura-h"><div class="n">${s.name}</div><div class="muted">${s.englishName} · ${s.englishNameTranslation} · ${s.revelationType==='Meccan'?T().meccan:T().medinan} · ${nf(s.numberOfAyahs)} ${T().ayah}</div></div>`;
        if(a.numberInSurah===1&&sn!==1&&sn!==9){ // bismillah shown as a header; same API text, only moved
          if(txt.startsWith(bis))txt=txt.slice(bis.length).trim();else{const w=txt.split(' ');txt=w.slice(4).join(' ')}
          html+=`<div class="bism">${esc(bis)}</div>`}}
      R.items.push({n:a.number,s:sn,i:a.numberInSurah,text:txt});
      html+=`<div class="v ${S.bm[a.number]?'bm':''}" id="v${i}" data-i="${i}"><div class="ar">${esc(txt)} ${endMark(a.numberInSurah)}</div>${t?`<div class="tr">${esc(t.ayahs[i].text)}</div>`:''}${f?`<div class="tf">${esc(f.ayahs[i].text)}</div>`:''}</div>`});
    const cred=[t?TRS[trE]:'',f?TFS[tfE]:''].filter(Boolean).join(' · ');
    html+=`<div class="src" style="margin-top:16px">${T().srcQuran}<br>${cred}</div>`;
    $('#rbody').innerHTML=html;
    $('#rt').textContent=o.type==='surah'?sl[o.id-1].name:`${T().juzN} ${nf(o.id)}`;
    $('#rs').textContent=o.type==='surah'?sl[o.id-1].englishName:'';
    document.querySelectorAll('#rbody .v').forEach(e=>e.onclick=()=>verseSheet(+e.dataset.i));
    watchRead();
    if(o.focus){const idx=R.items.findIndex(x=>x.i===o.focus&&(o.type==='surah'||true));const e=$('#v'+idx);if(e)setTimeout(()=>e.scrollIntoView({block:'start'}),50)}
    syncMode();if(o.play&&R.full)setTimeout(()=>fullPlay(o.id,true),200);
  }catch(e){$('#rbody').innerHTML=`<div class="err">${T().loadErr}</div>`}
}
function closeReader(){R.audio.pause();R.audio2.pause();R.playing=false;fullStop();FR.su=0;FR.audio.removeAttribute('src');FR.audio.dataset.u='';rv.hidden=true;document.body.style.overflow='';if(R.obs)R.obs.disconnect();if(S.tab==='home')viewHome($('#view'))}
function watchRead(){
  if(R.obs)R.obs.disconnect();const timers=new Map();
  R.obs=new IntersectionObserver(es=>es.forEach(e=>{const i=+e.target.dataset.i;
    if(e.isIntersecting){timers.set(i,setTimeout(()=>markRead(i),1800))}else{clearTimeout(timers.get(i))}}),{root:$('#rbody'),threshold:.6});
  document.querySelectorAll('#rbody .v').forEach(e=>R.obs.observe(e));
}
function markRead(i){const it=R.items[i];if(!it)return;
  S.pos={s:it.s,n:it.i};store.set('pos',S.pos);
  if(!S.read[it.n]){S.read[it.n]=1;store.set('read',S.read)}
  const k=new Date().toDateString();const d=S.daily[k]||(S.daily[k]=[]);if(!d.includes(it.n)){d.push(it.n);store.set('daily',S.daily)}}
function optSheet(){
  sheet(`<div class="setrow"><label>${T().trans}</label><select id="o1">${['none',...Object.keys(TRS)].map(k=>`<option value="${k}" ${S.tr===k?'selected':''}>${k==='none'?T().none:TRS[k]}</option>`).join('')}</select></div>
  <div class="setrow"><label>${T().tafsirSel}</label><select id="o2">${['none',...Object.keys(TFS)].map(k=>`<option value="${k}" ${S.tf===k?'selected':''}>${k==='none'?T().none:TFS[k]}</option>`).join('')}</select></div>
  <div class="setrow"><label>${T().qsize}</label><input type="range" id="o3" min="22" max="46" value="${S.qsize}"></div><button class="btn" id="od" style="width:100%;margin-top:8px">OK</button>`);
  $('#o3').oninput=e=>{S.qsize=+e.target.value;store.set('qsize',S.qsize);applyTheme()};
  $('#od').onclick=()=>{S.tr=$('#o1').value;S.tf=$('#o2').value;store.set('tr',S.tr);store.set('tf',S.tf);closeSheet();openReader(R.o)};
}
function sheet(html){const s=$('#sheet');s.innerHTML=`<div class="in">${html}</div>`;s.hidden=false;s.onclick=e=>{if(e.target===s)closeSheet()}}
function closeSheet(){$('#sheet').hidden=true}
function verseSheet(i){
  const it=R.items[i],bm=!!S.bm[it.n],nt=!!S.notes[it.n];
  sheet(`<div class="muted" style="margin-bottom:6px">${nf(it.s)}:${nf(it.i)}</div>
  <button class="opt" id="a1">▶ ${T().play}</button><button class="opt" id="a2">${bm?'★ '+T().unbookmark:'☆ '+T().bookmark}</button><button class="opt" id="a6">📖 ${T().tafsir}</button><button class="opt" id="a7">🔤 ${T().wordsBtn}</button><button class="opt" id="a8">${nt?'📝':'✎'} ${T().note}</button><button class="opt" id="a3">⎘ ${T().copy}</button><button class="opt" id="a4">🖼 ${T().share}</button><button class="opt" id="a5">${T().close}</button>`);
  $('#a6').onclick=()=>verseTafsir(it);
  $('#a7').onclick=()=>verseWords(it);
  $('#a8').onclick=()=>noteSheet(it);
  $('#a1').onclick=()=>{closeSheet();if(R.full)setMode(false);playIdx(i)};
  $('#a2').onclick=()=>{if(bm)delete S.bm[it.n];else S.bm[it.n]={s:it.s,n:it.i,t:it.text.split(' ').slice(0,8).join(' ')};store.set('bm',S.bm);$('#v'+i).classList.toggle('bm',!bm);closeSheet();toast(bm?T().removed:T().saved1)};
  $('#a3').onclick=async()=>{const sl=await surahs();const tx=`${it.text} ﴿${it.i}﴾\n— ${sl[it.s-1].name} ${it.s}:${it.i}`;try{await navigator.clipboard.writeText(tx);toast(T().copied)}catch(e){}closeSheet()};
  $('#a4').onclick=()=>{closeSheet();shareImage(i)};
  $('#a5').onclick=closeSheet;
}
// audio
function fmtT(t){t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function fullURLOf(su){return fullURL(S.reciter,su)}
function fullPlay(su,silent){
  const u=fullURLOf(su);if(!u){if(!silent)toast(T().noFull);return false}
  SP.audio.pause();R.audio.pause();R.audio2.pause();R.playing=false;
  document.querySelectorAll('#rbody .v.play').forEach(e=>e.classList.remove('play'));
  FR.su=su;FR.audio.volume=S.vol;fxInit();
  if(FR.audio.dataset.u!==u){FR.audio.dataset.u=u;FR.audio.src=u}
  FR.audio.play().then(()=>{FR.playing=true;ppIcon();syncMode()}).catch(()=>{if(!silent)toast(T().loadErr)});
  return true;
}
function fullStop(){try{FR.audio.pause()}catch(e){}FR.playing=false}
function syncMode(){
  const chip=$('#pmode'),s=$('#pseek'),t=$('#ptime'),row=$('#pl2row');
  if(row)row.hidden=!(R.o&&R.o.type==='surah');
  if(chip){chip.textContent=R.full?T().cont:T().verses;chip.classList.toggle('on',!!R.full)}
  if(s)s.hidden=!R.full;
  if(t){t.hidden=!R.full;t.textContent=R.full?fmtT(FR.audio.currentTime)+' / '+fmtT(FR.audio.duration):''}
}
function setMode(full){
  const canFull=!!(R.o&&R.o.type==='surah'&&fullURLOf(R.o.id));
  if(full&&!canFull)toast(T().noFull);
  R.full=!!(full&&canFull);S.amode=R.full?'full':'verse';store.set('amode',S.amode);
  if(R.full){R.audio.pause();R.audio2.pause();R.playing=false;FR.su=R.o.id;FR.audio.dataset.u='';FR.audio.removeAttribute('src')}
  else{fullStop();FR.su=0;FR.audio.dataset.u='';FR.audio.removeAttribute('src');FR.audio.load()}
  ppIcon();syncMode();
}
function playIdx(i){
  const it=R.items[i];if(!it)return;if(i!==R.cur)R.repDone=0;R.cur=i;SP.audio.pause();fullStop();
  document.querySelectorAll('#rbody .v.play').forEach(e=>e.classList.remove('play'));
  const e=$('#v'+i);if(e){e.classList.add('play');e.scrollIntoView({block:'center',behavior:'smooth'})}
  fxInit();const p3=n=>String(n).padStart(3,'0');R.audio.volume=S.vol;
  R.audio.src=`https://everyayah.com/data/${S.reciter}/${p3(it.s)}${p3(it.i)}.mp3`;
  R.audio.play().then(()=>{R.playing=true;ppIcon()}).catch(()=>{toast(T().loadErr)});markRead(i);vTrim(i);
  preloadNext(i);
}
function vURL(it){const p3=n=>String(n).padStart(3,'0');return `https://everyayah.com/data/${S.reciter}/${p3(it.s)}${p3(it.i)}.mp3`}
function preloadNext(i){
  const a2=R.audio2,nx=R.items[i+1];
  if(!nx){a2.dataset.u='';a2.removeAttribute('src');a2.load();return}
  const u=vURL(nx);a2.dataset.u=u;a2.volume=S.vol;a2.preload='auto';
  vGet(u).then(src=>{if(R.audio2===a2&&a2.dataset.u===u){a2.src=src;a2.load()}});
}
function swapNext(){
  const t=R.audio;R.audio=R.audio2;R.audio2=t;
  R.cur++;const it=R.items[R.cur];
  document.querySelectorAll('#rbody .v.play').forEach(e=>e.classList.remove('play'));
  const e=$('#v'+R.cur);if(e){e.classList.add('play');e.scrollIntoView({block:'center',behavior:'smooth'})}
  markRead(R.cur);vTrim(R.cur);
  R.audio.volume=S.vol;
  R.audio.play().then(()=>{R.playing=true;ppIcon()}).catch(()=>{toast(T().loadErr)});
  preloadNext(R.cur);
}
function onEnd(){if(R.repeat===1)return playIdx(R.cur);if(S.repn>0&&R.cur>=0){if(typeof R.repDone!=='number')R.repDone=0;if(R.repDone<S.repn-1){R.repDone++;return playIdx(R.cur)}R.repDone=0}if(R.cur<R.items.length-1)return swapNext();if(R.repeat===2)return playIdx(0);R.playing=false;ppIcon()}
R.audio.onended=onEnd;R.audio2.onended=onEnd;
FR.audio.onplay=()=>{FR.playing=true;ppIcon();syncMode()};
FR.audio.onpause=()=>{FR.playing=false;ppIcon()};
FR.audio.onended=()=>{FR.playing=false;ppIcon();if(R.repeat===2)fullPlay(FR.su);else syncMode()};
FR.audio.ontimeupdate=()=>{const s=$('#pseek'),t=$('#ptime'),d=FR.audio.duration;
  if(d&&isFinite(d)){if(s&&document.activeElement!==s)s.value=Math.round(FR.audio.currentTime/d*1000)}
  if(t)t.textContent=fmtT(FR.audio.currentTime)+' / '+fmtT(d)};
FR.audio.onloadedmetadata=()=>syncMode();
function ppIcon(){const b=$('#pp');if(!b)return;const on=R.full?FR.playing:R.playing;b.innerHTML=on?'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'}
function togglePlay(){
  if(R.full){if(!FR.su||!FR.audio.src)return fullPlay(R.o.id);if(FR.playing)FR.audio.pause();else FR.audio.play().catch(()=>toast(T().loadErr));return}
  if(R.cur<0)return playIdx(0);if(R.playing){R.audio.pause();R.playing=false}else{R.audio.play();R.playing=true}ppIcon()}

// share as image
async function shareImage(i){
  const it=R.items[i],sl=await surahs();
  let tr='';if(S.tr!=='none'){try{tr=(await apiFast(`${API}/ayah/${it.n}/${S.tr}`)).data.text}catch(e){}}
  shareCard({text:it.text,tr,ref:`${sl[it.s-1].englishName} ${it.s}:${it.i}`});
}
async function shareCard({text,tr,ref}){
  try{await document.fonts.load('40px "Amiri Quran"')}catch(e){}
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#101C35');g.addColorStop(.6,'#1B2B49');g.addColorStop(1,'#511A30');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle='#C8A66A';x.lineWidth=3;x.strokeRect(40,40,W-80,H-80);x.lineWidth=1;x.strokeRect(56,56,W-112,H-112);
  x.textAlign='center';x.fillStyle='#C8A66A';x.font='56px "Amiri Quran",serif';x.direction='rtl';x.fillText('ورد',W/2,150);
  x.fillStyle='#F4F0E9';x.font='54px "Amiri Quran",serif';
  const words=text.split(' '),lines=[];let l='';
  words.forEach(w=>{const t=l?l+' '+w:w;if(x.measureText(t).width>W-240&&l){lines.push(l);l=w}else l=t});lines.push(l);
  let y=300;const lh=110;lines.slice(0,8).forEach(s=>{x.fillText(s,W/2,y);y+=lh});
  if(tr){x.direction='ltr';x.fillStyle='#A6A9B0';x.font='32px Cairo,sans-serif';const tw=tr.split(' '),tl=[];let q='';tw.forEach(w=>{const t=q?q+' '+w:w;if(x.measureText(t).width>W-240&&q){tl.push(q);q=w}else q=t});tl.push(q);y+=30;tl.slice(0,7).forEach(s=>{x.fillText(s,W/2,y);y+=46})}
  x.direction='ltr';x.fillStyle='#C8A66A';x.font='34px Cairo,sans-serif';x.fillText(ref,W/2,H-150);
  x.fillStyle='#A6A9B0';x.font='22px Cairo,sans-serif';x.fillText('Quran text: quran-uthmani via AlQuran.cloud'+(tr?' · '+TRS[S.tr]:''),W/2,H-100);
  c.toBlob(async b=>{const f=new File([b],'wird-card.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){}}
    const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=f.name;a.click();toast(T().saved1)},'image/png');
}


// ---------- athkar + tasbeeh ----------
let ADK=null;
async function adkData(){if(!ADK)ADK=await fetch('adhkar.json').then(r=>r.json());return ADK}
S.atab=S.atab||'adk';S.adk=store.get('adk',{});S.tas=store.get('tas',{h:{},cur:{},target:33,phrase:0,min:false});
const FEAT=[[1,'☀','أذكار الصباح والمساء','Morning & evening'],[27,'🕌','أذكار بعد الصلاة','After prayer'],[2,'☾','أذكار النوم','Sleep'],[3,'✧','أذكار الاستيقاظ','Waking up']];
const dayK=()=>new Date().toDateString();
const ACATS=[
 {k:'fav',i:'♥',t:['أذكاري','My adhkar']},
 {k:1,i:'☀',t:['أذكار الصباح والمساء','Morning & evening']},
 {k:27,i:'🕌',t:['أذكار بعد الصلاة','After prayer']},
 {k:'salat',i:'🤲',t:['أذكار الصلاة','During prayer'],g:[18,19,20,21,22,23,24,25,26,32,33]},
 {k:2,i:'☾',t:['أذكار النوم','Sleep']},
 {k:3,i:'✧',t:['أذكار الاستيقاظ','Waking up']},
 {k:'tas',i:'📿',t:['تسابيح','Glorifications'],g:[130,131]},
 {k:129,i:'🕊',t:['الاستغفار','Seeking forgiveness']},
 {k:'jam',i:'✦',t:['أدعية جامعة','Comprehensive duas'],g:[132]},
 {k:'marid',i:'🌿',t:['أدعية المريض','For the sick'],g:[49,50,51]},
 {k:'tay',i:'🍃',t:['أدعية التيسير','For ease'],g:[43]},
 {k:'mayt',i:'🤍',t:['أدعية الميت','For the deceased'],g:[54,55,56,57,58,59,60]},
 {k:'asma',i:'٩٩',t:['أسماء الله الحسنى','The 99 Names']},
 {k:'votd',i:'📖',t:['آية وتفسير','Verse & tafsir']},
 {k:'s1',soon:1,i:'📜',t:['أدعية من القرآن','Duas from the Quran']},
 {k:'s2',soon:1,i:'❋',t:['من دعاء الرسول ﷺ',"From the Prophet's duas"]},
 {k:'s3',soon:1,i:'🛡',t:['الرقية بالقرآن','Ruqyah (Quran)']},
 {k:'s4',soon:1,i:'☂',t:['الرقية بالسنة','Ruqyah (Sunnah)']},
 {k:'s5',soon:1,i:'❁',t:['الحمد والثناء','Praise & glorification']}
];
async function viewAthkar(v){
  v.innerHTML=`<h1>${T().athkar}</h1><div class="seg"><button data-k="adk" class="${S.atab==='adk'?'on':''}">${T().athkar}</button><button data-k="tas" class="${S.atab==='tas'?'on':''}">${T().tasbeeh}</button></div><div id="ab"></div>`;
  v.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{S.atab=b.dataset.k;viewAthkar(v)});
  if(S.atab==='tas')return viewTas($('#ab'));
  const B=$('#ab');B.innerHTML=`<div class="spin">${T().loading}</div>`;
  let D;try{D=await adkData()}catch(e){B.innerHTML=`<div class="err">${T().loadErr}</div>`;return}
  B.innerHTML=`<div class="agrid">${ACATS.map(c=>`<div class="acat ${c.soon?'soon':''}" data-k="${c.k}"><div class="ic">${c.i}</div><div class="at">${c.t[ar()?0:1]}</div>${c.soon?`<span class="soonb">${T().soonT}</span>`:''}</div>`).join('')}</div>
  <h2>${T().allAdhkar}</h2><input class="search" id="aq" placeholder="${ar()?'ابحث في الأذكار والأدعية':'Search remembrances and duas'}"><div class="list" id="al"></div>
  <div class="src" style="margin-top:14px">${ar()?'المصدر: حصن المسلم لسعيد القحطاني (rn0x/Adhkar-json) · أسماء الله الحسنى: واجهة Aladhan. النص بالعربية فقط في هذه المرحلة.':'Sources: Hisn al-Muslim by al-Qahtani (rn0x/Adhkar-json) · the 99 Names via the Aladhan API. Arabic only in this phase.'}</div>`;
  B.querySelectorAll('.acat:not(.soon)').forEach(e=>e.onclick=()=>{const c=ACATS.find(x=>String(x.k)===e.dataset.k);
    if(c.k==='fav')return openFav();
    if(c.k==='asma')return openAsma();
    if(c.k==='votd')return openVotd();
    if(c.g)return openAdkGroup(D,c);
    openAdk(D.find(x=>x.id===c.k))});
  const draw=q=>{const k=strip(q);$('#al').innerHTML=D.filter(c=>!k||strip(c.c).includes(k)||c.a.some(x=>strip(x.t).includes(k))).map(c=>`<div class="item" data-c="${c.id}"><div class="num">${nf(c.id)}</div><div class="t"><div class="a" style="font-size:19px">${esc(c.c)}</div><div class="e">${nf(c.a.length)} ${ar()?'ذكر':'items'}</div></div></div>`).join('');
    $('#al').querySelectorAll('.item').forEach(e=>e.onclick=()=>openAdk(D.find(c=>c.id===+e.dataset.c)))};
  draw('');$('#aq').oninput=e=>draw(e.target.value);
}
function openAdkGroup(D,c){
  rv.hidden=false;document.body.style.overflow='hidden';
  const subs=D.filter(x=>c.g.includes(x.id));
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:19px">${c.t[ar()?0:1]}</b></div><span style="width:64px"></span></div>
  <div class="rbody" style="padding-bottom:40px"><div class="list">${subs.map(x=>`<div class="item" data-c="${x.id}"><div class="t"><div class="a" style="font-size:20px">${esc(x.c)}</div><div class="e">${nf(x.a.length)} ${ar()?'ذكر':'items'}</div></div></div>`).join('')}</div></div>`;
  $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
  rv.querySelectorAll('.item').forEach(e=>e.onclick=()=>openAdk(subs.find(x=>x.id===+e.dataset.c)));
}
function openFav(){
  const items=Object.keys(S.fav).map(k=>S.fav[k]);
  if(!items.length)return toast(T().noFav);
  openAdk({id:'fav',c:T().fav,a:items});
}
async function openAsma(){
  let A;try{A=await fetch('asma.json').then(r=>r.json())}catch(e){return toast(T().loadErr)}
  rv.hidden=false;document.body.style.overflow='hidden';
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:19px">${T().asma}</b><span class="muted">${nf(A.length)}</span></div><span style="width:64px"></span></div>
  <div class="rbody" style="padding-bottom:40px"><div class="ngrid">${A.map(x=>`<div class="ncell"><b>${x.ar}</b><span>${x.tr}</span><i>${x.en}</i></div>`).join('')}</div>
  <div class="src" style="margin-top:12px">${ar()?'المصدر: واجهة Aladhan (api.aladhan.com/asmaAlHusna).':'Source: Aladhan API (api.aladhan.com/asmaAlHusna).'}</div></div>`;
  $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
}
function openVotd(){S.tab='votd';render()}
function openAdk(c){
  rv.hidden=false;document.body.style.overflow='hidden';
  const st=()=>(S.adk[dayK()]||(S.adk[dayK()]={}))[c.id]||(S.adk[dayK()][c.id]={});
  const draw=()=>{
    const s=st();const done=c.a.filter((x,i)=>(s[i]||0)>=x.n).length;
    rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:19px">${esc(c.c)}</b><span class="muted">${nf(done)} / ${nf(c.a.length)}</span></div><button class="btn ghost sm" id="rr">↺</button></div>
    <div class="rbody" style="padding-bottom:40px"><div class="aring"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="36" class="bg"/><circle cx="42" cy="42" r="36" class="fg" style="stroke-dasharray:${done/c.a.length*226.2} 226.2"/></svg><div class="art"><b>${nf(done)}</b><span>/ ${nf(c.a.length)}</span></div></div>${c.a.map((x,i)=>{const n=s[i]||0,ok=n>=x.n;return`<div class="dh ${ok?'ok':''}" data-i="${i}"><div class="dt">${esc(x.t)}</div><div class="row"><span class="chip">${ar()?'التكرار':'Repeat'}: ${nf(x.n)}</span><span class="sp"></span><button class="fbtn" data-f="${i}">${S.fav[c.id+':'+i]?'♥':'♡'}</button><button class="cbtn">${ok?'✓':nf(n)+' / '+nf(x.n)}</button></div></div>`}).join('')}
    <div class="src">${ar()?'حصن المسلم، القحطاني':'Hisn al-Muslim, al-Qahtani'}</div></div>`;
    $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
    $('#rr').onclick=()=>{if(confirm(ar()?'إعادة عدّ هذا القسم؟':'Reset this section?')){S.adk[dayK()][c.id]={};store.set('adk',S.adk);draw()}};
    rv.querySelectorAll('.dh').forEach(e=>e.onclick=()=>{const i=+e.dataset.i,s=st();if((s[i]||0)<c.a[i].n){s[i]=(s[i]||0)+1;store.set('adk',S.adk);if(navigator.vibrate)navigator.vibrate(12);const y=rv.querySelector('.rbody').scrollTop;draw();rv.querySelector('.rbody').scrollTop=y}});
    rv.querySelectorAll('.fbtn').forEach(b=>b.onclick=e=>{e.stopPropagation();const i=+b.dataset.f,k=c.id+':'+i;if(S.fav[k])delete S.fav[k];else S.fav[k]={t:c.a[i].t,n:c.a[i].n};store.set('fav',S.fav);b.textContent=S.fav[k]?'♥':'♡'});
  };draw();
}
const PHR=[['سبحان الله','SubhanAllah'],['الحمد لله','Alhamdulillah'],['الله أكبر','Allahu Akbar'],['لا إله إلا الله','La ilaha illa Allah']];
function viewTas(B){
  const t=S.tas,k=dayK(),cur=t.cur[t.phrase]||0,today=t.h[k]||0,life=Object.values(t.h).reduce((a,b)=>a+b,0);
  const days=Array.from({length:7},(_,i)=>{const d=new Date(Date.now()-i*864e5).toDateString();return [d,t.h[d]||0]}).reverse(),mx=Math.max(1,...days.map(x=>x[1]));
  B.innerHTML=`<div class="${t.min?'tmin':''}" id="tw"><div class="row tctl"><select id="tp" style="flex:1" class="search">${PHR.map((p,i)=>`<option value="${i}" ${t.phrase==i?'selected':''}>${p[ar()?0:1]}</option>`).join('')}</select><select id="tg" class="search" style="width:34%">${[33,99,100,'c'].map(x=>`<option value="${x}" ${t.target==x||(x==='c'&&![33,99,100].includes(t.target))?'selected':''}>${x==='c'?(ar()?'مخصص':'Custom'):nf(x)}</option>`).join('')}</select></div>
  <div class="tring"><button id="tb"><div class="tn">${cur}</div><div class="muted">/ ${nf(t.target)}</div><div class="tph" style="font-family:var(--quran)">${PHR[t.phrase][0]}</div></button></div>
  <div class="beads">${Array.from({length:Math.min(t.target,99)},(_,i)=>`<i class="${i<cur?'on':''}"></i>`).join('')}</div>
  <div class="row tctl" style="justify-content:center;gap:12px"><button class="btn ghost" id="tz">↺ ${ar()?'تصفير':'Reset'}</button><button class="btn ghost" id="tm">${ar()?'وضع التركيز':'Focus mode'}</button></div>
  <div class="card tctl" style="margin-top:14px"><div class="row"><b>${ar()?'إحصائيات':'Statistics'}</b><span class="sp"></span><span class="gold">${ar()?'اليوم':'Today'}: ${nf(today)} · ${ar()?'الإجمالي':'All time'}: ${nf(life)}</span></div>
  <div class="hist">${days.map(([d,n])=>`<div><i style="height:${n/mx*60+2}px"></i><span>${nf(new Date(d).getDate())}</span></div>`).join('')}</div></div></div>`;
  const save=()=>store.set('tas',t);
  $('#tb').onclick=()=>{t.cur[t.phrase]=(t.cur[t.phrase]||0)+1;t.h[k]=(t.h[k]||0)+1;save();if(navigator.vibrate)navigator.vibrate(t.cur[t.phrase]%t.target===0?[40,40,40]:10);if(t.cur[t.phrase]>=t.target){t.cur[t.phrase]=0;save();toast(ar()?'اكتمل الهدف':'Target reached')}viewTas(B)};
  $('#tp').onchange=e=>{t.phrase=+e.target.value;save();viewTas(B)};
  $('#tg').onchange=e=>{let x=e.target.value;if(x==='c'){x=parseInt(prompt(ar()?'العدد المطلوب':'Target count','50'),10);if(!(x>0))return viewTas(B)}t.target=+x;save();viewTas(B)};
  $('#tz').onclick=()=>{if(confirm(ar()?'تصفير العدّاد؟':'Reset the counter?')){t.cur[t.phrase]=0;save();viewTas(B)}};
  $('#tm').onclick=()=>{t.min=!t.min;save();viewTas(B)};
}

// ---------- prayer view ----------
async function viewPrayer(v){
  v.innerHTML=`<h1>${T().prayer}</h1><div class="hero"><div class="lbl">${T().next}</div><div class="nm" id="np">…</div><div class="big" id="cd">--:--:--</div><div class="muted" id="hj" style="color:#C8A66A"></div></div>
  <div class="card" id="plist"><div class="spin">${T().loading}</div></div>
  <div class="card"><div class="row"><div><b>${T().location}</b><div class="muted">${S.loc.mine?T().locMine+' · '+S.loc.lat.toFixed(3)+', '+S.loc.lon.toFixed(3):T().locDefault}</div></div><span class="sp"></span><button class="btn sm" id="gl">${T().useLoc}</button></div>
  <div class="muted" style="margin-top:8px">${T().method}: ${METHODS[S.method][ar()?0:1]}</div><div class="muted">${T().delay}</div></div>`;
  $('#gl').onclick=()=>{if(!navigator.geolocation)return toast(T().setLoc);navigator.geolocation.getCurrentPosition(p=>{S.loc={lat:p.coords.latitude,lon:p.coords.longitude,mine:true};store.set('loc',S.loc);PT=null;if(window.NT&&NT.sync)NT.sync();viewPrayer(v)},()=>toast(T().setLoc),{timeout:10000})};
  try{if(!PT)await loadPT();if(S.tab!=='prayer')return;const np=nextPrayer();$('#np').textContent=T().prayers[np.k]+' · '+fmt(np.tm);$('#cd').textContent=cd(np.mins);$('#hj').textContent=hijriText();
    $('#plist').innerHTML=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].map(k=>`<div class="setrow ${k===np.k?'nextp':''}"><label ${k===np.k?'class="gold"':''}>${T().prayers[k]}</label><b style="font-variant-numeric:tabular-nums">${fmt(PT.t[k])}</b></div>`).join('');startTick()}
  catch(e){$('#plist').innerHTML=`<div class="err">${T().loadErr}</div>`}
}


// ---------- qibla ----------
function qiblaBearing(lat,lon){const k1=21.422487*Math.PI/180,k2=39.826206*Math.PI/180,p1=lat*Math.PI/180,dl=(39.826206-lon)*Math.PI/180;const b=Math.atan2(Math.sin(dl),Math.cos(p1)*Math.tan(k1)-Math.sin(p1)*Math.cos(dl));return (b*180/Math.PI+360)%360}
function dialSVG(b){let t='';for(let i=0;i<72;i++){const a=i*5*Math.PI/180,r1=i%18===0?120:130,r2=138,x1=150+r1*Math.sin(a),y1=150-r1*Math.cos(a),x2=150+r2*Math.sin(a),y2=150-r2*Math.cos(a);t+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i%18===0?'#C8A66A':'#3A4C74'}" stroke-width="${i%18===0?2:1}"/>`}
  t+=`<text x="150" y="34" fill="#C8A66A" font-size="15" text-anchor="middle" font-weight="700">N</text>`;
  const a=b*Math.PI/180,nx=150+104*Math.sin(a),ny=150-104*Math.cos(a);
  t+=`<line x1="150" y1="150" x2="${nx}" y2="${ny}" stroke="#C8A66A" stroke-width="3.5"/><circle cx="150" cy="150" r="146" fill="none" stroke="#C8A66A" stroke-width="2"/><circle cx="150" cy="150" r="104" fill="none" stroke="#2A3A5C" stroke-width="1"/><circle cx="${nx}" cy="${ny}" r="6" fill="#C8A66A"/>`;return t}
let qH=null;
async function viewQibla(v){
  const b=qiblaBearing(S.loc.lat,S.loc.lon);
  v.innerHTML=`<h1>${T().qibla}</h1><div class="card" style="text-align:center">
  <div class="dialwrap" id="dw"><svg viewBox="0 0 300 300" id="dial">${dialSVG(b)}</svg><div class="kaaba"><span></span></div></div>
  <div class="qdeg" id="qd">${nf(Math.round(b))}°</div>
  <div class="muted">${T().qiblaDir} · ${S.loc.mine?T().locMine:T().locDefault}</div>
  <div class="row" style="margin-top:14px;justify-content:center;gap:10px"><button class="btn sm" id="ql">${T().useLoc}</button><button class="btn ghost sm" id="qc">${T().liveCompass}</button></div>
  <div class="muted" id="qnote" style="margin-top:10px">${T().staticNote}</div></div>`;
  $('#ql').onclick=()=>{if(!navigator.geolocation)return toast(T().setLoc);navigator.geolocation.getCurrentPosition(p=>{S.loc={lat:p.coords.latitude,lon:p.coords.longitude,mine:true};store.set('loc',S.loc);PT=null;if(window.NT&&NT.sync)NT.sync();viewQibla(v)},()=>toast(T().setLoc),{timeout:10000})};
  const stopC=()=>{if(qH){window.removeEventListener('deviceorientationabsolute',qH,true);window.removeEventListener('deviceorientation',qH,true);qH=null;$('#qc').textContent=T().liveCompass;$('#dial').style.transform='';$('#qnote').textContent=T().staticNote}};
  $('#qc').onclick=async()=>{
    if(qH)return stopC();
    try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted')return toast(T().compassNo)}}catch(e){}
    let seen=false;
    qH=e=>{let h=null;if(typeof e.webkitCompassHeading==='number')h=e.webkitCompassHeading;else if(e.absolute&&typeof e.alpha==='number')h=360-e.alpha;
      if(h==null)return;seen=true;$('#dial').style.transform=`rotate(${-h}deg)`;$('#qd').textContent=nf(Math.round(h))+'° ↑N'};
    window.addEventListener('deviceorientationabsolute',qH,true);window.addEventListener('deviceorientation',qH,true);
    $('#qc').textContent=T().stopCompass;$('#qnote').textContent=ar()?'أدر هاتفك حتى يصبح الهلال الذهبي أمامك':'Turn your phone until the gold marker points ahead';
    setTimeout(()=>{if(!seen&&qH){stopC();toast(T().compassNo)}},4000);
  };
}

// ---------- hijri calendar ----------
S.cal=S.cal||null;
async function viewCalendar(v){
  v.innerHTML=`<h1>${T().hijriCal}</h1><div class="card" id="cal"><div class="spin">${T().loading}</div></div><div id="occ"></div><div class="mosqfoot"></div>`;
  if(!PT){try{await loadPT()}catch(e){}}
  const hj=PT&&PT.hijri;
  if(!S.cal)S.cal={m:hj?+hj.month.number:6,y:hj?+hj.year:1448};
  const draw=async()=>{
    const C=$('#cal');C.innerHTML=`<div class="spin">${T().loading}</div>`;
    let g;try{g=(await api(`${ALA}/hToGCalendar/${S.cal.m}/${S.cal.y}`)).data}catch(e){C.innerHTML=`<div class="err">${T().loadErr}</div>`;return}
    const WD=ar()?['سبت','أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة']:['Sat','Sun','Mon','Tue','Wed','Thu','Fri'];
    const wmap={Saturday:0,Sunday:1,Monday:2,Tuesday:3,Wednesday:4,Thursday:5,Friday:6};
    const off=wmap[g[0].gregorian.weekday.en]||0;
    const tHj=(hj&&+hj.month.number===S.cal.m&&+hj.year===S.cal.y)?+hj.day:-1;
    let cells='';for(let i=0;i<off;i++)cells+='<span></span>';
    cells+=g.map(d=>`<span class="cd ${+d.hijri.day===tHj?'today':''}"><b>${nf(+d.hijri.day)}</b><i>${nf(+d.gregorian.day)}</i></span>`).join('');
    C.innerHTML=`<div class="row"><button class="btn ghost sm" id="cp">‹</button><b>${ar()?g[0].hijri.month.ar:g[0].hijri.month.en} ${nf(S.cal.y)} ${T().hijri}</b><button class="btn ghost sm" id="cn">›</button></div>
    <div class="cgrid">${WD.map(w=>`<span class="cwh">${w}</span>`).join('')}${cells}</div>
    <div class="src" style="margin-top:10px">${T().calSrc}</div>`;
    $('#cp').onclick=()=>{S.cal.m--;if(S.cal.m<1){S.cal.m=12;S.cal.y--}draw()};
    $('#cn').onclick=()=>{S.cal.m++;if(S.cal.m>12){S.cal.m=1;S.cal.y++}draw()};
  };draw();occList();
}

// ---------- worship tracker ----------
const TRD=()=>{const a=[];for(let i=29;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);a.push(d)}return a};
function pcount(k){const p=S.pray[k]||{};return PR.filter(x=>p[x]).length}
function trStreak(){let n=0;for(let i=0;i<90;i++){const d=new Date();d.setDate(d.getDate()-i);if(pcount(d.toDateString())===5)n++;else if(i>0)break}return n}
function viewTracker(v){
  const days=TRD(),week=days.slice(-7),tk=dayK(),tp=S.pray[tk]||(S.pray[tk]={});
  const mTot=days.reduce((a,d)=>a+pcount(d.toDateString()),0),wTot=week.reduce((a,d)=>a+pcount(d.toDateString()),0);
  const perfect=days.filter(d=>pcount(d.toDateString())===5).length;
  const readTot=days.reduce((a,d)=>a+(S.daily[d.toDateString()]||[]).length,0);
  const pp=PR.map(k=>({k,n:days.filter(d=>(S.pray[d.toDateString()]||{})[k]).length}));
  const adT=(()=>{const s=S.adk[tk]||{};let n=0;Object.keys(s).forEach(c=>{n+=Object.values(s[c]).filter(x=>x>0).length});return n})();
  const WD=ar()?['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت']:['Su','Mo','Tu','We','Th','Fr','Sa'];
  v.innerHTML=`<div class="row"><button class="btn ghost sm" id="tbk">${ar()?'‹ رجوع':'‹ Back'}</button><h1 style="margin:0;flex:1;text-align:center;font-size:20px">${T().tracker}</h1><span style="width:64px"></span></div>
  <div class="card" style="margin-top:12px"><div class="row"><b>${T().today2}</b><span class="sp"></span><span class="gold">${nf(pcount(tk))} ${T().of} ${nf(5)}</span></div>
  ${PR.map(k=>`<div class="setrow"><label>${T().prayers[k]}</label><div class="sw ${tp[k]?'on':''}" data-p="${k}"></div></div>`).join('')}
  <div class="muted" style="margin-top:8px;font-size:12.5px">${T().adkToday}: ${nf(adT)} · ${T().readToday}: ${nf((S.daily[tk]||[]).length)} ${T().verses}</div></div>
  <h2>${T().chal}</h2><div class="card" id="chc"><div class="spin">${T().loading}</div></div>
  <h2>${T().last7}</h2><div class="card"><div class="hist2">${week.map(d=>`<div><i style="height:${Math.max(6,pcount(d.toDateString())/5*100)}%"></i><span>${WD[d.getDay()]}</span></div>`).join('')}</div>
  <div class="row muted" style="margin-top:10px;font-size:12.5px"><span>${T().weekTotal}: ${nf(wTot)} ${T().of} ${nf(35)}</span><span class="sp"></span><span>${T().streak}: ${nf(trStreak())}</span></div></div>
  <h2>${T().last30}</h2><div class="card"><div class="tgrid">${days.map(d=>`<span class="tcell c${pcount(d.toDateString())}"></span>`).join('')}</div>
  <div class="row muted" style="margin-top:10px;font-size:12.5px"><span>${T().monthTotal}: ${nf(mTot)} ${T().of} ${nf(150)}</span><span class="sp"></span><span>${T().perfectDays}: ${nf(perfect)}</span></div></div>
  <h2>${T().perPrayer}</h2><div class="card">${pp.map(x=>`<div style="margin:10px 0"><div class="row"><span>${T().prayers[x.k]}</span><span class="gold">${nf(x.n)} ${T().of} ${nf(30)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${x.n/30*100}%"></i></div></div>`).join('')}</div>
  <div class="card"><div class="row"><span>${T().readMonth}</span><span class="gold">${nf(readTot)} ${T().verses}</span></div></div>
  <div class="src">${T().privNote}</div>`;
  $('#tbk').onclick=()=>{S.tab='home';render()};
  v.querySelectorAll('.sw').forEach(w=>w.onclick=()=>{const p=w.dataset.p;tp[p]=!tp[p];store.set('pray',S.pray);w.classList.toggle('on',tp[p])});
  chCard($('#chc'));
}

// ---------- quiz ----------
let QUIZ=null,QZ=null;
async function quizData(){if(!QUIZ){const j=await fetch('quiz.json').then(r=>r.json());QUIZ=j.q}return QUIZ}
S.qh=store.get('qh',{ans:{},days:{}});S.qcat=S.qcat||'quran';S.qdiff=S.qdiff||'all';
const QCAT=[['quran','القرآن','Quran'],['worship','العبادات','Worship'],['prophets','الأنبياء','Prophets'],['seerah','السيرة','Seerah'],['general','معلومات عامة','General']];
function qStat(){const a=S.qh.ans,n=Object.keys(a).length,c=Object.values(a).filter(x=>x).length;return{n,c,pct:n?Math.round(c/n*100):0}}
function viewQuiz(v){
  const dn=Math.floor(Date.now()/864e5);
  v.innerHTML=`<div class="row"><button class="btn ghost sm" id="qbk">${ar()?'‹ رجوع':'‹ Back'}</button><h1 style="margin:0;flex:1;text-align:center;font-size:20px">${T().quiz}</h1><span style="width:64px"></span></div>
  <div class="card" id="qd" style="margin-top:12px"><div class="spin">${T().loading}</div></div>
  <div class="seg" id="qseg">${QCAT.map(([k,a,e])=>`<button data-c="${k}" class="${S.qcat===k?'on':''}">${ar()?a:e}</button>`).join('')}</div>
  <div class="seg" id="qseg2">${[['easy',T().easy],['medium',T().medium],['hard',T().hard],['all',T().allL]].map(([k,l])=>`<button data-d="${k}" class="${S.qdiff===k?'on':''}">${l}</button>`).join('')}</div>
  <button class="btn" id="qstart" style="width:100%;margin-top:12px">${T().startQ}</button>
  <div class="card" style="margin-top:12px"><div class="row"><b>${T().progressQ}</b><span class="sp"></span><span class="gold">${nf(qStat().n)} ${T().answered}</span></div>
  <div class="bar" style="margin-top:10px"><i style="width:${qStat().pct}%"></i></div><div class="muted" style="margin-top:8px">${T().accuracy}: ${nf(qStat().pct)}٪ · ${T().correctN}: ${nf(qStat().c)}</div></div>
  <h2>${T().prevQ}</h2><div class="list" id="qhist"></div>
  <div class="src">${T().quizSrc}</div>`;
  $('#qbk').onclick=()=>{S.tab='home';render()};
  v.querySelectorAll('#qseg button').forEach(b=>b.onclick=()=>{S.qcat=b.dataset.c;store.set('qcat',S.qcat);viewQuiz(v)});
  v.querySelectorAll('#qseg2 button').forEach(b=>b.onclick=()=>{S.qdiff=b.dataset.d;store.set('qdiff',S.qdiff);viewQuiz(v)});
  quizData().then(Q=>{
    const dq=Q[dn%Q.length];
    $('#qd').innerHTML=`<div class="row"><b>${T().dailyQ}</b><span class="sp"></span><span class="chip">${T().diff[dq.d]}</span></div><div class="qtext" style="margin-top:10px">${esc(dq.q).replace(/\n/g,'<br>')}</div><button class="btn sm" id="qdq" style="margin-top:10px">${T().answer}</button>`;
    $('#qdq').onclick=()=>quizSession([{q:dq,gi:dn%Q.length}]);
    const hist=Object.keys(S.qh.ans).map(k=>+k).sort((a,b)=>b-a).slice(0,12);
    $('#qhist').innerHTML=hist.length?hist.map(i=>{const q=Q[i];if(!q)return'';return`<div class="item" data-q="${i}"><div class="num">${S.qh.ans[i]?'✓':'✕'}</div><div class="t"><div class="a" style="font-size:15px">${esc(q.q.split('\n')[0].slice(0,70))}</div><div class="e">${T().diff[q.d]}</div></div></div>`}).join(''):`<div class="muted">${T().noHist}</div>`;
    v.querySelectorAll('#qhist .item').forEach(e=>e.onclick=()=>{const i=+e.dataset.q;quizSession([{q:Q[i],gi:i}],true)});
  }).catch(()=>{$('#qd').innerHTML=`<div class="err">${T().loadErr}</div>`});
  $('#qstart').onclick=async()=>{
    const Q=await quizData().catch(()=>[]);
    let pool=Q.map((q,i)=>({q,gi:i})).filter(x=>x.q.c===S.qcat);
    if(S.qdiff!=='all')pool=pool.filter(x=>x.q.d===S.qdiff);
    if(!pool.length){toast(T().noQ);return}
    pool=pool.sort(()=>Math.random()-.5).slice(0,5);
    quizSession(pool);
  };
}
function quizSession(list,view){
  QZ={list,i:0,score:0,view:!!view};
  rv.hidden=false;document.body.style.overflow='hidden';drawQ();
}
function drawQ(){
  const it=QZ.list[QZ.i],q=it.q,n=QZ.list.length;
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="qb">${ar()?'‹ خروج':'‹ Exit'}</button><div class="tt"><b style="font-size:17px">${T().quiz}</b><span class="muted">${nf(QZ.i+1)} ${T().of} ${nf(n)} · ${T().score}: ${nf(QZ.score)}</span></div><span style="width:64px"></span></div>
  <div class="rbody" style="padding-bottom:40px"><div class="card"><div class="row"><span class="chip">${T().diff[q.d]}</span><span class="sp"></span><span class="muted" style="font-size:12px">${T().srcLabel}: api.alquran.cloud</span></div>
  <div class="qtext" style="margin-top:12px">${esc(q.q).replace(/\n/g,'<br>')}</div>
  <div class="qopts" id="qo">${q.o.map((o,i)=>`<button class="qopt" data-i="${i}">${esc(o)}</button>`).join('')}</div>
  <div id="qres"></div></div></div>`;
  $('#qb').onclick=()=>{rv.hidden=true;document.body.style.overflow='';render()};
  rv.querySelectorAll('.qopt').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i,ok=i===q.a;
    rv.querySelectorAll('.qopt').forEach((x,j)=>{x.disabled=true;if(j===q.a){x.classList.add('ok');x.innerHTML='✓ '+x.innerHTML}else if(j===i){x.classList.add('bad');x.innerHTML='✕ '+x.innerHTML}});
    if(!S.qh.ans[it.gi]){S.qh.ans[it.gi]=ok?1:0;
      const d=S.qh.days[dayK()]||(S.qh.days[dayK()]={n:0,c:0});d.n++;if(ok)d.c++;
      store.set('qh',S.qh)}
    if(ok)QZ.score++;
    $('#qres').innerHTML=`<div class="qexp ${ok?'ok':'bad'}"><b>${ok?'✓ '+T().correct:'✕ '+T().wrong}</b><div style="margin-top:6px">${esc(q.e)}</div></div><button class="btn" id="qnext" style="width:100%;margin-top:10px">${QZ.i<n-1?T().nextQ:T().finishQ}</button>`;
    $('#qnext').onclick=()=>{if(QZ.i<n-1){QZ.i++;drawQ()}else{QZ={...QZ,done:true};rv.hidden=true;document.body.style.overflow='';toast(`${T().score}: ${QZ.score} / ${n}`);render()}};
  });
}

// ---------- stories ----------
let SIDX=null;const SONE={};
async function storiesIndex(){if(!SIDX){SIDX=(await fetch('stories-index.json').then(r=>r.json())).stories}return SIDX}
async function storyData(id){if(!SONE[id])SONE[id]=await fetch('stories/'+id+'.json').then(r=>r.json());return SONE[id]}
S.st=store.get('st',{read:{},bm:{}});
function viewStories(v){
  v.innerHTML=`<div class="row"><button class="btn ghost sm" id="sbk">${ar()?'‹ رجوع':'‹ Back'}</button><h1 style="margin:0;flex:1;text-align:center;font-size:20px">${T().stories}</h1><span style="width:64px"></span></div>
  <div class="seg" id="sseg"><button data-c="prophets" class="on">${T().prophets}</button><button data-c="sahaba">${T().sahaba}</button></div>
  <div id="slist"><div class="spin">${T().loading}</div></div>
  <div class="src">${T().storySrc}</div>`;
  $('#sbk').onclick=()=>{S.tab='home';render()};
  let cat='prophets';
  const draw=()=>storiesIndex().then(L=>{
    $('#slist').innerHTML=`<div class="list">${L.filter(s=>s.c===cat).map(s=>{const r=(S.st.read[s.id]||0),p=Math.round(r/s.n*100);
      return`<div class="item" data-s="${s.id}"><div class="num">${r>=s.n?'✓':nf(p)+'٪'}</div><div class="t"><div class="a" style="font-size:18px">${esc(s.t)}</div><div class="e">${esc(s.s)} · ${nf(s.n)} ${T().episodes}</div></div><span class="gold">‹</span></div>`}).join('')}</div>`;
    v.querySelectorAll('#slist .item').forEach(e=>e.onclick=()=>openStory(e.dataset.s,Math.min(S.st.read[e.dataset.s]||0,1e9)));
  }).catch(()=>{$('#slist').innerHTML=`<div class="err">${T().loadErr}</div>`});
  draw();
  v.querySelectorAll('#sseg button').forEach(b=>b.onclick=()=>{cat=b.dataset.c;v.querySelectorAll('#sseg button').forEach(x=>x.classList.toggle('on',x===b));draw()});
}
async function openStory(id,ep){
  let s;try{s=await storyData(id)}catch(e){toast(T().loadErr);return}
  const start=Math.min(ep||0,s.parts.length-1);
  let cur=start<0?0:start;
  rv.hidden=false;document.body.style.overflow='hidden';
  const draw=()=>{
    const pt=s.parts[cur];
    rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:17px">${esc(s.t)}</b><span class="muted">${T().episode} ${nf(cur+1)} / ${nf(s.parts.length)}</span></div><button class="btn ghost sm" id="sbm">${S.st.bm[id]?'★':'☆'}</button></div>
    <div class="rbody" style="padding-bottom:110px">${s.cut&&cur===s.parts.length-1?`<div class="chip" style="margin-bottom:8px">${T().excerptNote}</div>`:''}
    ${pt.p.join('\n').split('\n').filter(x=>x.trim()).map(p=>`<p style="line-height:2.05;font-size:16px;margin:0 0 12px">${esc(p)}</p>`).join('')}
    ${cur===s.parts.length-1&&s.vs.length?`<h2>${T().versesInText}</h2><div class="card">${s.vs.map(x=>`<div class="ar" style="font-family:var(--quran);font-size:20px;line-height:2">﴿${esc(x)}﴾</div>`).join('')}</div>`:''}
    <div class="src" style="margin-top:14px">${esc(s.src)}${s.cut?` · <a href="https://ar.wikisource.org/wiki/${encodeURIComponent(s.src.split(' (')[0])}" target="_blank" rel="noopener">${T().fullText}</a>`:''}</div></div>
    <div class="player"><button id="spp" ${cur===0?'disabled':''}>‹</button><button class="pp" id="snn">${cur===s.parts.length-1?'✓':'›'}</button></div>`;
    $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow='';render()};
    $('#sbm').onclick=()=>{if(S.st.bm[id])delete S.st.bm[id];else S.st.bm[id]=1;store.set('st',S.st);$('#sbm').textContent=S.st.bm[id]?'★':'☆'};
    const rd=S.st.read[id]||0;if(cur+1>rd){S.st.read[id]=cur+1;store.set('st',S.st)}
    $('#spp').onclick=()=>{if(cur>0){cur--;draw()}};
    $('#snn').onclick=()=>{if(cur<s.parts.length-1){cur++;draw()}else{rv.hidden=true;document.body.style.overflow='';toast(T().storyDone);render()}};
  };draw();
}

// ---------- heart messages ----------
S.hf=store.get('hf',{});
async function heartDaily(){
  const dn=Math.floor(Date.now()/864e5),n=(dn*3571)%6236+1;
  const [q,t]=await Promise.all([apiFast(`${API}/ayah/${n}/quran-uthmani`),apiFast(`${API}/ayah/${n}/${S.tr==='none'?'en.sahih':S.tr}`)]);
  const D=await adkData();
  const items=[];D.forEach(c=>c.a.forEach((x,i)=>{if(x.t.length>40&&x.t.length<420)items.push({c:c.c,t:x.t,n:x.n,id:c.id+':'+i})}));
  const dk=items[(dn*13)%items.length];
  return{v:q.data,tr:t.data.text,dh:dk,key:'v'+n,dkey:'d'+dk.id};
}
async function viewHeart(v){
  v.innerHTML=`<div class="row"><button class="btn ghost sm" id="hbk">${ar()?'‹ رجوع':'‹ Back'}</button><h1 style="margin:0;flex:1;text-align:center;font-size:20px">${T().heart}</h1><span style="width:64px"></span></div><div id="hc"><div class="spin">${T().loading}</div></div>`;
  $('#hbk').onclick=()=>{S.tab='home';render()};
  let d;try{d=await heartDaily()}catch(e){$('#hc').innerHTML=`<div class="err">${T().loadErr}</div>`;return}
  const sl=await surahs().catch(()=>null),s=sl&&sl[d.v.surah.number-1];
  const fv=!!S.hf[d.key],fd=!!S.hf[d.dkey];
  $('#hc').innerHTML=`<div class="card verse-card" style="margin-top:12px"><div class="muted" style="font-size:12px">${T().heartToday}</div>
  <div class="ar" style="font-family:var(--quran);font-size:26px;line-height:2.1;margin-top:8px">${esc(d.v.text.replace(/^\ufeff/,''))}</div>
  <div class="tr" style="color:var(--muted);font-size:14px;margin-top:8px">${esc(d.tr)}</div>
  <div class="ref" style="font-size:12px;color:var(--muted);margin-top:8px">${s?(ar()?s.name:s.englishName):''} ${nf(d.v.surah.number)}:${nf(d.v.numberInSurah)} · ${TRS[S.tr==='none'?'en.sahih':S.tr]}</div>
  <div class="row" style="margin-top:12px;gap:8px"><button class="btn ghost sm" id="hf1">${fv?'♥':'♡'}</button><button class="btn ghost sm" id="hs1">🖼 ${T().shareImg}</button><button class="btn ghost sm" id="hr1">${T().openMushaf}</button></div></div>
  <div class="card" style="margin-top:12px"><div class="muted" style="font-size:12px">${T().dhikrToday} · ${esc(d.dh.c)}</div>
  <div class="dh" style="margin-top:8px"><div class="dt">${esc(d.dh.t)}</div><div class="row"><span class="chip">${T().repeat}: ${nf(d.dh.n)}</span><span class="sp"></span><button class="fbtn" id="hf2">${fd?'♥':'♡'}</button></div></div>
  <div class="src">${T().dhikrSrc}</div></div>
  <h2>${T().heartFav}</h2><div id="hfav" class="list"></div>`;
  const drawFav=()=>{const ks=Object.keys(S.hf);$('#hfav').innerHTML=ks.length?ks.map(k=>`<div class="item"><div class="t"><div class="a" style="font-size:15px">${esc(String(S.hf[k]).slice(0,90))}</div></div></div>`).join(''):`<div class="muted">${T().noFav}</div>`};
  drawFav();
  $('#hf1').onclick=()=>{if(S.hf[d.key])delete S.hf[d.key];else S.hf[d.key]=d.v.text.slice(0,200);store.set('hf',S.hf);$('#hf1').textContent=S.hf[d.key]?'♥':'♡';drawFav()};
  $('#hf2').onclick=()=>{if(S.hf[d.dkey])delete S.hf[d.dkey];else S.hf[d.dkey]=d.dh.t.slice(0,200);store.set('hf',S.hf);$('#hf2').textContent=S.hf[d.dkey]?'♥':'♡';drawFav()};
  $('#hs1').onclick=()=>shareCard({text:d.v.text.replace(/^\ufeff/,''),tr:d.tr,ref:`${s?s.englishName:''} ${d.v.surah.number}:${d.v.numberInSurah}`});
  $('#hr1').onclick=()=>openReader({type:'surah',id:d.v.surah.number,focus:d.v.numberInSurah});
}

// ---------- islamic occasions ----------
const OCC=[
 {k:'ramadan',h:[9,1],t:['بداية رمضان','Ramadan begins'],d:['أول يوم من شهر رمضان، شهر الصيام.','First day of Ramadan, the month of fasting.'],v:[2,185]},
 {k:'eidf',h:[10,1],t:['عيد الفطر','Eid al-Fitr'],d:['أول أيام عيد الفطر، ولا يصام.','First day of Eid al-Fitr; fasting is not allowed on it.'],v:[2,185]},
 {k:'arafah',h:[12,9],t:['يوم عرفة','Day of Arafah'],d:['التاسع من ذي الحجة، يوم وقوف الحجاج بعرفة.','The 9th of Dhul-Hijjah, when pilgrims stand at Arafah.'],v:[2,198]},
 {k:'eida',h:[12,10],t:['عيد الأضحى','Eid al-Adha'],d:['العاشر من ذي الحجة، أول أيام العيد ولا يصام.','The 10th of Dhul-Hijjah, first day of Eid al-Adha.'],v:[22,37]},
 {k:'ashura',h:[1,10],t:['عاشوراء','Ashura'],d:['العاشر من شهر محرم.','The 10th of Muharram.'],v:null}
];
const OCCAL={};
async function hcal(m,y){const k=m+'/'+y;if(!OCCAL[k]){try{OCCAL[k]=(await api(`${ALA}/hToGCalendar/${m}/${y}`)).data}catch(e){OCCAL[k]=[]}}return OCCAL[k]}
function isoToDate(s){const[p1,p2,p3]=s.split('-');return new Date(+p3,+p2-1,+p1,12,0,0)}
function dleft(d){const t=new Date();t.setHours(0,0,0,0);const x=new Date(d);x.setHours(0,0,0,0);return Math.round((x-t)/864e5)}
async function upcomingEvents(){
  const h=PT&&PT.hijri;if(!h)return[];
  const y=+h.year,hy=+h.month.number;const out=[];
  for(const ev of OCC){
    for(const yy of [y,y+1]){
      const rows=await hcal(ev.h[0],yy);const row=rows.find(r=>+r.hijri.day===ev.h[1]);
      if(!row)continue;const d=isoToDate(row.gregorian.date);const dl=dleft(d);
      if(dl>=0){out.push({t:ev.t,d:ev.d,v:ev.v,date:d,dl});break}
    }
  }
  const cur=await hcal(hy,y);let wd=cur.filter(r=>[13,14,15].includes(+r.hijri.day)).map(r=>isoToDate(r.gregorian.date)).filter(d=>dleft(d)>=0);
  if(!wd.length){const ny=hy===12?y+1:y,nm=hy===12?1:hy+1;const nx=await hcal(nm,ny);wd=nx.filter(r=>[13,14,15].includes(+r.hijri.day)).map(r=>isoToDate(r.gregorian.date))}
  if(wd.length)out.push({t:['الأيام البيض','White Days'],d:['الثالث عشر والرابع عشر والخامس عشر من الشهر الهجري.','The 13th, 14th and 15th of the Hijri month.'],v:null,date:wd[0],dl:dleft(wd[0])});
  const mon=[];for(let i=1;i<=8;i++){const d=new Date();d.setDate(d.getDate()+i);if(d.getDay()===1||d.getDay()===4)mon.push(d);if(mon.length>=2)break}
  mon.forEach((d,i)=>out.push({t:[i?'الخميس':'الاثنين',i?'Thursday':'Monday'],d:['من الأيام التي يُستحب صيامها.','A day recommended for fasting.'],v:null,date:d,dl:dleft(d),small:1}));
  return out.sort((a,b)=>a.dl-b.dl);
}
async function occList(){
  const el=$('#occ');if(!el)return;
  el.innerHTML=`<h2>${T().occasions}</h2><div class="spin">${T().loading}</div>`;
  let list=[];try{list=await upcomingEvents()}catch(e){}
  if(!list.length){el.innerHTML=`<h2>${T().occasions}</h2><div class="muted">${T().loadErr}</div>`;return}
  S.calNext={t:list[0].t[ar()?0:1],date:list[0].date.toISOString().slice(0,10)};store.set('calNext',S.calNext);
  el.innerHTML=`<h2>${T().occasions}</h2><div class="card">${list.map((e,i)=>`<div class="orow" data-i="${i}"><div class="od"><b>${e.dl===0?T().today2:e.dl===1?T().tomorrow:nf(e.dl)+' '+T().daysLeft}</b><span>${e.date.toLocaleDateString(ar()?'ar-EG':'en-GB',{day:'numeric',month:'short'})}</span></div><div class="ot"><b>${e.t[ar()?0:1]}</b><div class="muted" style="font-size:12.5px">${e.d[ar()?0:1]}</div></div></div>`).join('')}</div>
  <div class="card" style="margin-top:10px"><div class="setrow"><label>${T().calRemind}</label><div class="sw ${S.calr?'on':''}" id="calr"></div></div><div class="muted" style="font-size:12px">${T().calRemindNote}</div></div>
  <div class="src">${T().moonNote}</div>`;
  el.querySelectorAll('.orow').forEach(r=>r.onclick=()=>occSheet(list[+r.dataset.i]));
  const sw=$('#calr');if(sw)sw.onclick=()=>{S.calr=!S.calr;store.set('calr',S.calr);sw.classList.toggle('on',S.calr)};
}
async function occSheet(e){
  let vt='';
  if(e.v){try{const a=(await apiFast(`${API}/ayah/${e.v[0]}:${e.v[1]}/quran-uthmani`)).data;vt=`<div class="ar" style="font-family:var(--quran);font-size:21px;line-height:2;margin-top:10px">${esc(a.text.replace(/^\ufeff/,''))}</div><div class="ref" style="font-size:12px;color:var(--muted)">${nf(a.surah.number)}:${nf(a.numberInSurah)} — api.alquran.cloud</div>`}catch(err){}}
  sheet(`<h3 style="margin:2px 0 8px">${e.t[ar()?0:1]}</h3><div class="muted">${e.d[ar()?0:1]}</div>
  <div class="muted" style="margin-top:6px">${e.date.toLocaleDateString(ar()?'ar-EG':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${e.dl===0?T().today2:nf(e.dl)+' '+T().daysLeft}</div>${vt}
  <div class="src" style="margin-top:10px">${T().moonNote}</div><button class="btn" id="okk" style="width:100%;margin-top:10px">${T().close}</button>`);
  $('#okk').onclick=closeSheet;
}

// ---------- nearby mosques ----------
S.mrad=store.get('mrad',2500);
const MW=[[1000,'١ كم'],[2500,'٢٫٥ كم'],[5000,'٥ كم'],[10000,'١٠ كم']];
function hav(a,b,c,d){const R=6371e3,r=x=>x*Math.PI/180,dl=r(c-a),dn=r(d-b);const x=Math.sin(dl/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
function brg(a,b,c,d){const r=x=>x*Math.PI/180;const y=Math.sin(r(d-b))*Math.cos(r(c)),x=Math.cos(r(a))*Math.sin(r(c))-Math.sin(r(a))*Math.cos(r(c))*Math.cos(r(d-b));return (Math.atan2(y,x)*180/Math.PI+360)%360}
function compass(b){const p=ar()?['ش','ش.ش','ش.غ','غ','ج.غ','ج','ج.ش','ش.ج']:['N','NE','E','SE','S','SW','W','NW'];return p[Math.round(b/45)%8]}
function geoPos(){return new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('no geo'));navigator.geolocation.getCurrentPosition(p=>res(p.coords),e=>rej(e),{enableHighAccuracy:true,timeout:15000,maximumAge:120000})})}
const OVP_HOSTS=['https://overpass-api.de/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'];
function ovpOne(host,q){
  return new Promise((res,rej)=>{
    const ac=new AbortController();const t=setTimeout(()=>{try{ac.abort()}catch(e){};rej(new Error('timeout'))},12000);
    fetch(host+'?data='+encodeURIComponent(q),{signal:ac.signal})
      .then(r=>{clearTimeout(t);if(!r.ok)throw new Error('http '+r.status);return r.json()})
      .then(j=>res(j.elements||[]))
      .catch(e=>{clearTimeout(t);rej(e)});
  });
}
async function ovpQuery(q){
  for(let i=0;i<OVP_HOSTS.length;i+=2){
    const pair=[OVP_HOSTS[i],OVP_HOSTS[i+1]].filter(Boolean);
    try{ if(pair.length===2&&typeof Promise.any==='function'){ return await Promise.any(pair.map(h=>ovpOne(h,q))) } }
    catch(e){}
    if(pair.length<2||typeof Promise.any!=='function'){
      for(const h of pair){try{return await ovpOne(h,q)}catch(e){}}
    }
  }
  throw new Error('overpass unavailable');
}
function mosqueQuery(lat,lon,rad){
  return `[out:json][timeout:20];(node["amenity"="place_of_worship"]["religion"="muslim"](around:${rad},${lat},${lon});way["amenity"="place_of_worship"]["religion"="muslim"](around:${rad},${lat},${lon});node["building"="mosque"](around:${rad},${lat},${lon}););out center 60;`;
}
async function findMosques(lat,lon,rad){
  const ck='wird.mcache2',now=Date.now();
  let cache={};try{cache=JSON.parse(localStorage.getItem(ck)||'{}')}catch(e){}
  const key=lat.toFixed(3)+','+lon.toFixed(3)+','+rad;
  if(cache[key]&&now-cache[key].t<21600e3)return cache[key].d;
  let els;try{els=await ovpQuery(mosqueQuery(lat,lon,rad))}catch(e){if(cache[key])return cache[key].d;throw e}
  const seen=new Set();
  const out=els.map(e=>{const la=e.lat||(e.center&&e.center.lat),lo=e.lon||(e.center&&e.center.lon);if(!la||!lo)return null;
      const t=e.tags||{},nm=(t['name:ar']||t.name||t['name:en']||'').trim()||T().mosque;
      return{nm,la,lo,dist:hav(lat,lon,la,lo),brg:brg(lat,lon,la,lo)}})
    .filter(Boolean).filter(m=>m.dist<=rad*1.2)
    .filter(m=>{const k=m.nm+'|'+m.la.toFixed(4);if(seen.has(k))return false;seen.add(k);return true})
    .sort((a,b)=>a.dist-b.dist);
  cache[key]={t:now,d:out};try{localStorage.setItem(ck,JSON.stringify(cache))}catch(e){}
  return out;
}
async function geoState(){try{const p=await navigator.permissions.query({name:'geolocation'});return p.state}catch(e){return 'prompt'}}
function distTxt(m){return m<1000?nf(Math.round(m))+' '+T().mUnit:nf((m/1000).toFixed(1))+' '+T().km}
function radarSVG(list,rad){
  const R=128,cx=150,cy=150;
  const rings=[.33,.66,1].map(f=>`<circle cx="${cx}" cy="${cy}" r="${(R*f).toFixed(0)}" fill="none" stroke="rgba(200,166,106,.22)"/>`).join('');
  const dots=list.slice(0,40).map((m,i)=>{const rr=Math.min(1,m.dist/rad)*R,a=(m.brg-90)*Math.PI/180,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${m.dist<600?6:4.4}" fill="${i===0?'#C8A66A':'#70243D'}" stroke="#F4F0E9" stroke-width="1.2" data-i="${i}"/>`}).join('');
  return `<svg viewBox="0 0 300 300" style="width:100%;max-width:300px;display:block;margin:0 auto">
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="rgba(16,28,53,.35)" stroke="rgba(200,166,106,.3)"/>${rings}
  <path d="M150 8 l7 14 h-14z" fill="#C8A66A"/>
  <text x="150" y="40" text-anchor="middle" fill="#A6A9B0" font-size="11">${compass(0)}</text>
  <circle cx="${cx}" cy="${cy}" r="5" fill="#F4F0E9"/>${dots}</svg>`;
}
function mapsLink(pos){
  return pos?`https://www.google.com/maps/search/mosque/@${pos.latitude},${pos.longitude},15z`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('مسجد قريب')}`;
}
function viewMosques(v){
  v.innerHTML=`<div class="row"><button class="btn ghost sm" id="mbk">${ar()?'‹ رجوع':'‹ Back'}</button><h1 style="margin:0;flex:1;text-align:center;font-size:20px">${T().mosques}</h1><span style="width:64px"></span></div>
  <div class="seg" id="mseg">${MW.map(([r,l])=>`<button data-r="${r}" class="${S.mrad===r?'on':''}">${l}</button>`).join('')}</div>
  <div id="mbody"><div class="spin">${T().locating}</div></div>
  <div class="src" style="margin-top:12px">${T().locNote}<br>${T().mosqueSrc}</div>`;
  $('#mbk').onclick=()=>{S.tab='home';render()};
  v.querySelectorAll('#mseg button').forEach(b=>b.onclick=()=>{S.mrad=+b.dataset.r;store.set('mrad',S.mrad);v.querySelectorAll('#mseg button').forEach(x=>x.classList.toggle('on',x===b));load()});
  const failBox=(pos,msg)=>`<div class="card"><div class="err" style="margin:0">${msg}</div><div class="muted" style="margin-top:8px;font-size:13px">${T().lookupAlt}</div>
    <div class="row" style="gap:8px;margin-top:12px"><a class="btn sm" style="flex:1;text-align:center;text-decoration:none;display:block" href="${mapsLink(pos)}" target="_blank" rel="noopener">${T().searchMaps}</a><button class="btn ghost sm" id="mrt" style="flex:1">${T().refresh}</button></div></div>`;
  const load=async()=>{
    const B=$('#mbody');
    const st=await geoState();
    if(st!=='granted'&&!S.mgeo){
      B.innerHTML=`<div class="card"><b>${T().whyLoc}</b><div class="muted" style="margin-top:8px;font-size:13px;line-height:1.8">${T().whyLocBody}</div>
      <button class="btn" id="mgo" style="width:100%;margin-top:12px">${T().allowLoc}</button></div>`;
      $('#mgo').onclick=()=>{S.mgeo=1;store.set('mgeo',1);load()};return;
    }
    B.innerHTML=`<div class="spin">${T().locating}</div>`;
    let pos;try{pos=await geoPos()}catch(e){B.innerHTML=failBox(null,T().locDenied);$('#mrt').onclick=load;return}
    B.innerHTML=`<div class="spin">${T().searching}<div class="muted" style="margin-top:8px;font-size:12px">${T().mayTake}</div></div>`;
    let list;try{list=await findMosques(pos.latitude,pos.longitude,S.mrad)}catch(e){B.innerHTML=failBox(pos,T().lookupFail);$('#mrt').onclick=load;return}
    if(!list.length){B.innerHTML=failBox(pos,T().noMosques);$('#mrt').onclick=load;return}
    B.innerHTML=`<div class="card">${radarSVG(list,S.mrad)}<div class="row muted" style="justify-content:center;font-size:12px;margin-top:6px">${T().mRadius}: ${distTxt(S.mrad)}</div></div>
    <div class="card" style="margin-top:10px">${list.slice(0,25).map((m,i)=>`<div class="orow" data-i="${i}"><div class="od"><b>${distTxt(m.dist)}</b><span>${compass(m.brg)}</span></div><div class="ot"><b>${esc(m.nm)}</b><div class="muted" style="font-size:12px">${m.dist<1000?T().nearby:''}</div></div><span class="gold">‹</span></div>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost sm" id="mref" style="flex:1">${T().refresh}</button><button class="btn sm" id="mopen" style="flex:1">${T().openMap}</button></div>`;
    $('#mref').onclick=load;
    $('#mopen').onclick=()=>window.open(`https://www.openstreetmap.org/?mlat=${pos.latitude}&mlon=${pos.longitude}#map=16/${pos.latitude}/${pos.longitude}`,'_blank');
    B.querySelectorAll('.orow').forEach(r=>r.onclick=()=>mosqueSheet(list[+r.dataset.i]));
    B.querySelectorAll('svg circle[data-i]').forEach(c=>c.onclick=()=>mosqueSheet(list[+c.dataset.i]));
  };
  load();
}
function mosqueSheet(m){
  const g=`https://www.google.com/maps/dir/?api=1&destination=${m.la},${m.lo}`;
  const o=`https://www.openstreetmap.org/?mlat=${m.la}&mlon=${m.lo}#map=17/${m.la}/${m.lo}`;
  sheet(`<h3 style="margin:2px 0 8px">${esc(m.nm)}</h3><div class="muted">${distTxt(m.dist)} · ${compass(m.brg)}</div>
  <a class="opt" href="${g}" target="_blank" rel="noopener" style="display:block;text-decoration:none;color:var(--text)">🧭 ${T().dirs}</a>
  <a class="opt" href="${o}" target="_blank" rel="noopener" style="display:block;text-decoration:none;color:var(--text)">🗺 ${T().openMap}</a>
  <button class="opt" id="mcl">${T().close}</button>`);
  $('#mcl').onclick=closeSheet;
}

// ---------- more ----------
function viewMore(v){
  const opt=(m,sel)=>Object.keys(m).map(k=>`<option value="${k}" ${String(sel)===k?'selected':''}>${Array.isArray(m[k])?m[k][ar()?0:1]:m[k]}</option>`).join('');
  v.innerHTML=`<h1>${T().settings}</h1>
  <div class="card">
   <div class="setrow"><label>${T().lang}</label><select id="s_lang"><option value="ar" ${ar()?'selected':''}>العربية</option><option value="en" ${!ar()?'selected':''}>English</option></select></div>
   <div class="setrow"><label>${T().theme}</label><select id="s_theme"><option value="dark" ${S.theme==='dark'?'selected':''}>${T().dark}</option><option value="light" ${S.theme==='light'?'selected':''}>${T().light}</option><option value="system" ${S.theme==='system'?'selected':''}>${T().system}</option></select></div>
  </div>
  <h2>${T().sections}</h2><div class="card">${[['tracker','📊',T().tracker],['heart','💌',T().heart],['quiz','🧠',T().quiz],['stories','📖',T().stories],['hifz','🎓',T().hifz],['votd','✨',T().verseOfDay],['themes','🕊',T().themesT],['shaarawy','📜',T().shaarawyNav],['notif','🔔',T().ntTitle],['mosques','📍',T().mosques],['calendar','❖',T().hijriCal]].map(([k,i,l])=>`<div class="setrow mrow" data-k="${k}"><span>${i} ${l}</span><span class="gold">‹</span></div>`).join('')}</div>
  <h2>${T().prayer}</h2><div class="card">
   <div class="setrow"><label>${T().method}</label><select id="s_m">${opt(METHODS,S.method)}</select></div>
   <div class="setrow"><label>${T().school}</label><select id="s_sc"><option value="0" ${S.school==0?'selected':''}>${T().shafi}</option><option value="1" ${S.school==1?'selected':''}>${T().hanafi}</option></select></div>
   ${PR.map(k=>`<div class="setrow"><label>${T().adjust} · ${T().prayers[k]}</label><input type="number" id="adj_${k}" value="${S.adj[k]||0}" min="-30" max="30" style="width:80px"></div>`).join('')}
   <div class="setrow"><label>${T().notif}</label><div class="sw ${S.notif?'on':''}" id="s_n"></div></div>
   <div class="setrow"><label>${T().adhanS}</label><div class="sw ${S.adhan?'on':''}" id="s_a"></div></div>
   <div class="row"><span class="sp"></span><button class="btn ghost sm" id="s_at">${T().adhanTest}</button></div><div class="muted">${T().notifNote}</div>
  </div>
  <h2>${T().quran}</h2><div class="card">
   <div class="setrow"><label>${T().trans}</label><select id="s_tr">${['none',...Object.keys(TRS)].map(k=>`<option value="${k}" ${S.tr===k?'selected':''}>${k==='none'?T().none:TRS[k]}</option>`).join('')}</select></div>
   <div class="setrow"><label>${T().tafsirSel}</label><select id="s_tf">${['none',...Object.keys(TFS)].map(k=>`<option value="${k}" ${S.tf===k?'selected':''}>${k==='none'?T().none:TFS[k]}</option>`).join('')}</select></div>
   <div class="setrow"><label>${T().reciter}</label><select id="s_rc">${Object.keys(RECS).map(k=>`<option value="${k}" ${S.reciter===k?'selected':''}>${RECS[k][ar()?0:1]}</option>`).join('')}</select></div>
   <div class="setrow"><label>${T().mixer}</label><button class="btn ghost sm" id="s_mx">${T().openIt}</button></div>
   <div class="setrow"><label>${T().dgoal}</label><input type="number" id="s_g" value="${S.goal}" min="1" max="500" style="width:80px"></div>
   <div class="setrow"><label>${T().qsize}</label><input type="range" id="s_q" min="22" max="46" value="${S.qsize}"></div>
  </div>
  <h2>${T().downloads}</h2><div class="card"><button class="btn" id="dl" style="width:100%">${S.dl?'✓ '+T().dlDone:T().dlBtn}</button><div class="bar" style="margin-top:10px"><i id="dlb" style="width:${S.dl?100:0}%"></i></div></div>
  <h2>${T().about}</h2>
  <div class="about-card">
   <img src="icon-192.png" alt="WIRD" class="about-mark">
   <div class="about-name">${T().app} · WIRD</div>
   <div class="about-tag">${T().aboutTag}</div>
   <div class="about-row"><span class="k">${T().version}</span><span class="v">${T().verVal}</span></div>
   <div class="about-row"><span class="k">${T().relDate}</span><span class="v">${T().relVal}</span></div>
   <div class="about-row"><span class="k">${T().developer}</span><span class="v">Mr / Ziyad Amr</span></div>
   <div class="about-row"><span class="k">PWA</span><span class="v">${T().aboutPwa}</span></div>
   <div class="about-note">${T().aboutText}</div>
  </div>
  <h2>${T().sources}</h2><div class="card"><div class="src">${T().srcQuran}<br>${T().srcTr}<br>${T().srcAudio}<br>${T().srcPrayer}<br>${T().srcW2q}<br>${T().photoNote}</div></div>
  <button class="btn ghost" id="rs" style="width:100%">${T().reset}</button>`;
  v.querySelectorAll('.mrow').forEach(e=>e.onclick=()=>{S.tab=e.dataset.k;render()});
  const on=(id,f)=>{$('#'+id).onchange=f};
  on('s_lang',e=>{S.lang=e.target.value;store.set('lang',S.lang);render()});
  on('s_theme',e=>{S.theme=e.target.value;store.set('theme',S.theme);render()});
  on('s_m',e=>{S.method=+e.target.value;store.set('method',S.method);PT=null;if(window.NT&&NT.sync)NT.sync()});
  on('s_sc',e=>{S.school=+e.target.value;store.set('school',S.school);PT=null;if(window.NT&&NT.sync)NT.sync()});
  PR.forEach(k=>on('adj_'+k,e=>{S.adj[k]=Math.max(-30,Math.min(30,+e.target.value||0));store.set('adj',S.adj);PT=null}));
  on('s_tr',e=>{S.tr=e.target.value;store.set('tr',S.tr);S.dl=false;store.set('dl',false)});
  on('s_tf',e=>{S.tf=e.target.value;store.set('tf',S.tf)});
  on('s_rc',e=>{S.reciter=e.target.value;store.set('reciter',S.reciter)});
  $('#s_mx').onclick=()=>{ambResume();mixerSheet()};
  on('s_g',e=>{S.goal=Math.max(1,+e.target.value||10);store.set('goal',S.goal)});
  $('#s_q').oninput=e=>{S.qsize=+e.target.value;store.set('qsize',S.qsize);applyTheme()};
  $('#s_n').onclick=async()=>{if(!S.notif){if(!('Notification'in window))return toast(T().notifNote);const p=await Notification.requestPermission();if(p!=='granted')return toast(T().notifNote);S.notif=true}else S.notif=false;store.set('notif',S.notif);$('#s_n').classList.toggle('on',S.notif)};
  $('#s_a').onclick=()=>{S.adhan=!S.adhan;store.set('adhan',S.adhan);$('#s_a').classList.toggle('on',S.adhan)};
  $('#s_at').onclick=()=>playAdhan();
  $('#dl').onclick=async()=>{
    const b=$('#dlb');let done=0;const eds=['quran-uthmani',...(S.tr!=='none'?[S.tr]:[]),...(S.tf!=='none'?[S.tf]:[])];
    try{await surahs();await apiFast(API+'/ayah/1/quran-uthmani');
      for(let i=1;i<=114;i+=6){await Promise.all(Array.from({length:6},(_,j)=>i+j).filter(n=>n<=114).flatMap(n=>eds.map(e=>fetchEd('surah',n,e))));done=Math.min(114,i+5);b.style.width=(done/114*100)+'%'}
      S.dl=true;store.set('dl',true);$('#dl').textContent='✓ '+T().dlDone}catch(e){toast(T().loadErr)}};
  $('#rs').onclick=()=>{if(confirm(T().resetQ)){Object.keys(localStorage).filter(k=>k.startsWith('wird.')).forEach(k=>localStorage.removeItem(k));caches.delete('wird-data').then(()=>location.reload())}};
}

// ---------- memorization: test, map, spaced review (hifz) ----------
const QCOM='https://api.quran.com/api/v4', QCDN='https://audio.qurancdn.com/';
const HDIFF=['easy','medium','hard'], SRSD=[1,3,7,14,30];
const dn0=()=>Math.floor(Date.now()/864e5);
function setSpd(){[R.audio,R.audio2,FR.audio,SP.audio].forEach(a=>{try{a.playbackRate=S.speed}catch(e){}})}
function srsBad(s,i){const k=s+':'+i;S.hfz.srs[k]={due:dn0()+1,lvl:0};store.set('hfz',S.hfz)}
function srsGood(s,i){const k=s+':'+i;const e=S.hfz.srs[k]||{lvl:0};e.lvl=Math.min((e.lvl||0)+1,5);e.due=dn0()+(SRSD[e.lvl-1]||30);S.hfz.srs[k]=e;store.set('hfz',S.hfz)}

async function viewHifz(L){
  S.hsub=S.hsub||'test';S.hdiff=S.hdiff||'easy';S.hlen=S.hlen||5;
  L.innerHTML=`<div class="seg" id="hseg">${['test','map','rev'].map(k=>`<button data-k="${k}" class="${S.hsub===k?'on':''}">${k==='test'?T().hTest:k==='map'?T().hMap:T().hRev}</button>`).join('')}</div><div id="hb"></div>`;
  L.querySelectorAll('#hseg button').forEach(b=>b.onclick=()=>{S.hsub=b.dataset.k;viewHifz(L)});
  const B=L.querySelector('#hb');
  if(S.hsub==='map')return hMapDraw(B);
  if(S.hsub==='rev')return hRevDraw(B);
  B.innerHTML=`<div class="spin">${T().loading}</div>`;
  let sl;try{sl=await surahs()}catch(e){B.innerHTML=`<div class="err">${T().loadErr}</div>`;return}
  const last=(S.hfz.scores||[]).slice(-5).reverse();
  B.innerHTML=`<div class="card"><div class="setrow"><label>${T().surah}</label><select id="hs">${sl.map(s=>`<option value="${s.number}">${nf(s.number)} · ${ar()?s.name:s.englishName}</option>`).join('')}</select></div>
  <div class="setrow"><label>${T().hDiff}</label><select id="hd">${HDIFF.map(k=>`<option value="${k}" ${S.hdiff===k?'selected':''}>${T().diff[k]}</option>`).join('')}</select></div>
  <div class="setrow"><label>${T().hQLen}</label><select id="hl">${[5,10,20].map(x=>`<option ${S.hlen===x?'selected':''} value="${x}">${nf(x)}</option>`).join('')}</select></div>
  <button class="btn" id="hgo" style="width:100%;margin-top:8px">${T().hStart}</button>
  <button class="btn ghost" id="hdy" style="width:100%;margin-top:8px">${T().hDaily}</button></div>
  ${last.length?`<h2>${T().hLast}</h2><div class="card">${last.map(x=>`<div class="setrow"><label>${sl[x.s-1]?(ar()?sl[x.s-1].name:sl[x.s-1].englishName):x.s||'—'} · ${T().diff[x.diff]||x.diff}</label><span class="gold">${nf(x.ok)} / ${nf(x.total)}</span></div>`).join('')}</div>`:''}
  <div class="src">${T().hSrc}</div>`;
  $('#hdy').onclick=()=>hifzSession({s:dn0()%114+1,diff:S.hdiff,len:S.hlen,daily:true});
  $('#hgo').onclick=()=>{S.hdiff=$('#hd').value;S.hlen=+$('#hl').value;hifzSession({s:+$('#hs').value,diff:S.hdiff,len:S.hlen})};
}

async function hifzSession(cfg){
  rv.hidden=false;document.body.style.overflow='hidden';
  rv.innerHTML=`<div class="rbody" style="padding-top:30px"><div class="spin">${T().loading}</div></div>`;
  let pool=[];
  try{
    const bis=await apiFast(API+'/ayah/1/quran-uthmani').then(j=>j.data.text.replace(/^\ufeff/,'').trim()).catch(()=>null);
    const clean=(sn,txt)=>{txt=txt.replace(/^\ufeff/,'').trim();if(bis&&txt.startsWith(bis)&&sn!==1&&sn!==9)txt=txt.slice(bis.length).trim();return txt};
    if(cfg.review){
      const byS={};cfg.items.forEach(x=>{(byS[x.s]=byS[x.s]||[]).push(x.i)});
      for(const s of Object.keys(byS)){const q=await fetchEd('surah',+s,'quran-uthmani');q.ayahs.forEach(a=>{if(byS[s].includes(a.numberInSurah))pool.push({s:+s,i:a.numberInSurah,text:clean(+s,a.text)})})}
    }else{
      const q=await fetchEd('surah',cfg.s,'quran-uthmani');
      let ay=q.ayahs.map(a=>({s:cfg.s,i:a.numberInSurah,text:clean(cfg.s,a.text)})).filter(x=>x.text.split(' ').length>=4);
      if(cfg.daily){const step=Math.max(1,Math.ceil(ay.length/Math.min(cfg.len,ay.length)));ay=ay.filter((_,ix)=>ix%step===0)}
      else ay=ay.sort(()=>Math.random()-.5);
      pool=ay.slice(0,Math.min(cfg.len,ay.length));
    }
  }catch(e){rv.innerHTML=`<div class="rbody" style="padding-top:30px"><div class="err">${T().loadErr}</div></div>`;return}
  if(!pool.length){rv.innerHTML=`<div class="rbody" style="padding-top:30px"><div class="err">${T().hNoFit}</div></div>`;return}
  const st={ix:0,ok:0,wrong:0,missed:[]};
  const sl=await surahs().catch(()=>[]);
  const close=()=>{rv.hidden=true;document.body.style.overflow=''};
  const setupQ=()=>{
    const a=pool[st.ix],words=a.text.split(' ');
    const hideN=cfg.diff==='hard'?Math.max(1,words.length-2):Math.max(1,Math.round(words.length*(cfg.diff==='medium'?.5:.25)));
    const pos=new Set();let guard=0;
    while(pos.size<hideN&&guard++<300){const p=cfg.diff==='hard'?2+Math.floor(Math.random()*Math.max(1,words.length-2)):Math.floor(Math.random()*words.length);pos.add(p)}
    st.cur={a,words,hidden:[...pos],got:{},allOk:true};
  };
  const draw=()=>{
    if(st.ix>=pool.length)return finish();
    const a=st.cur.a;
    rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ خروج':'‹ Exit'}</button><div class="tt"><b style="font-size:16px">${sl[a.s-1]?(ar()?sl[a.s-1].name:sl[a.s-1].englishName):''} ${nf(a.s)}:${nf(a.i)}</b><span class="muted">${T().hQ} ${nf(st.ix+1)} / ${nf(pool.length)}</span></div><span style="width:64px"></span></div>
    <div class="rbody" style="padding-bottom:40px"><div class="card"><div class="ar hline">${st.cur.words.map((w,ix)=>st.cur.hidden.includes(ix)?`<button class="blk ${st.cur.got[ix]===true?'ok':st.cur.got[ix]===false?'no':''}" data-p="${ix}">${st.cur.got[ix]!==undefined?esc(st.cur.words[ix]):'؟'}</button>`:`<span>${esc(w)}</span>`).join(' ')}</div>
    <div class="muted" style="margin-top:10px;font-size:13px">${T().hTapBlank}</div></div><div id="hop"></div></div>`;
    $('#rb').onclick=close;
    rv.querySelectorAll('.blk').forEach(b=>{const p=+b.dataset.p;if(st.cur.got[p]===undefined)b.onclick=()=>pickWord(p)});
    if(st.cur.hidden.every(p=>st.cur.got[p]!==undefined)){
      $('#hop').innerHTML=`<button class="btn" id="hnx" style="width:100%">${st.ix<pool.length-1?T().hNext:T().hDone}</button>`;
      $('#hnx').onclick=()=>{if(st.cur.allOk){st.ok++;if(cfg.review)srsGood(st.cur.a.s,st.cur.a.i)}else{st.wrong++;st.missed.push({s:st.cur.a.s,i:st.cur.a.i});srsBad(st.cur.a.s,st.cur.a.i)}st.ix++;if(st.ix<pool.length)setupQ();draw()};
    }
  };
  const pickWord=p=>{
    const words=st.cur.words,correct=words[p];
    const all=[...new Set(pool.flatMap(x=>x.text.split(' ')))].filter(w=>strip(w)!==strip(correct));
    const opts=[correct];let g=0;
    while(opts.length<4&&all.length&&g++<150){const w=all[Math.floor(Math.random()*all.length)];if(!opts.some(o=>strip(o)===strip(w)))opts.push(w)}
    opts.sort(()=>Math.random()-.5);
    $('#hop').innerHTML=`<div class="card"><div class="hopts">${opts.map((w,ix)=>`<button class="hopt" data-ix="${ix}">${esc(w)}</button>`).join('')}</div></div>`;
    $('#hop').querySelectorAll('.hopt').forEach(o=>o.onclick=()=>{const good=strip(opts[+o.dataset.ix])===strip(correct);st.cur.got[p]=good;if(!good)st.cur.allOk=false;draw()});
  };
  const finish=()=>{
    const total=pool.length,pct=total?Math.round(st.ok/total*100):0;
    if(!cfg.review){S.hfz.scores.push({d:dayK(),s:cfg.s||0,diff:cfg.diff,ok:st.ok,total});if(S.hfz.scores.length>200)S.hfz.scores=S.hfz.scores.slice(-200);store.set('hfz',S.hfz)}
    if(pct>=90&&cfg.diff==='hard'&&!cfg.review&&cfg.s){S.hfz.map[cfg.s]=2;store.set('hfz',S.hfz)}
    rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ خروج':'‹ Exit'}</button><div class="tt"><b style="font-size:17px">${T().hResult}</b><span class="muted">${cfg.diff?T().diff[cfg.diff]:''}</span></div><span style="width:64px"></span></div>
    <div class="rbody" style="padding-bottom:40px">
    <div class="aring"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="36" class="bg"/><circle cx="42" cy="42" r="36" class="fg" style="stroke-dasharray:${pct/100*226.2} 226.2"/></svg><div class="art"><b>${nf(pct)}٪</b><span>${nf(st.ok)} / ${nf(total)}</span></div></div>
    <h2>${T().hMissed}</h2>
    <div class="card">${st.missed.length?st.missed.map(m=>`<div class="setrow"><label>${sl[m.s-1]?(ar()?sl[m.s-1].name:sl[m.s-1].englishName):''} ${nf(m.s)}:${nf(m.i)}</label><button class="btn ghost sm" data-s="${m.s}" data-i="${m.i}">${T().hOpen}</button></div>`).join(''):`<div class="muted">${T().hMissedNone}</div>`}</div>
    <div class="muted" style="margin-top:8px;font-size:12.5px">${T().hSrsNote}</div>
    <button class="btn" id="hag" style="width:100%;margin-top:12px">${T().hAgain}</button></div>`;
    $('#rb').onclick=close;
    $('#hag').onclick=()=>{close();if(S.tab==='quran')render()};
    rv.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>openReader({type:'surah',id:+b.dataset.s,focus:+b.dataset.i}));
  };
  setupQ();draw();
}

async function hMapDraw(B){
  const sl=await surahs().catch(()=>[]);
  const srsCount={};Object.keys(S.hfz.srs).forEach(k=>{const s=+k.split(':')[0];srsCount[s]=(srsCount[s]||0)+1});
  const mem=Object.values(S.hfz.map).filter(x=>x===2).length;
  const revN=new Set([...Object.keys(S.hfz.map).filter(k=>S.hfz.map[k]===1).map(Number),...Object.keys(srsCount).map(Number)]).size;
  B.innerHTML=`<div class="card"><div class="row"><b>${T().hMap}</b><span class="sp"></span><span class="gold">${nf(mem)} / ${nf(114)}</span></div>
  <div class="bar" style="margin-top:10px"><i style="width:${mem/114*100}%"></i></div>
  <div class="muted" style="margin-top:8px;font-size:12.5px">${T().hTapCell}</div>
  <div class="row" style="margin-top:8px;font-size:12px;gap:6px"><span class="chip" style="border-color:var(--gold);color:var(--gold)">${T().hSt2}: ${nf(mem)}</span><span class="chip" style="border-color:var(--burg)">${T().hSt1}: ${nf(revN)}</span></div></div>
  <div class="hmap">${sl.map(s=>{const stt=S.hfz.map[s.number]||(srsCount[s.number]?1:0);return`<button class="hcell st${stt}" data-n="${s.number}"><b>${nf(s.number)}</b></button>`}).join('')}</div>
  <div class="muted" style="margin-top:10px;font-size:12.5px">${T().hMapNote}</div>`;
  B.querySelectorAll('.hcell').forEach(c=>{
    c.oncontextmenu=e=>{e.preventDefault();openReader({type:'surah',id:+c.dataset.n})};
    c.onclick=()=>{const n=+c.dataset.n;const cur=S.hfz.map[n]||0;const nx=(cur+1)%3;
      if(nx)S.hfz.map[n]=nx;else delete S.hfz.map[n];
      store.set('hfz',S.hfz);c.className='hcell st'+nx;if(navigator.vibrate)navigator.vibrate(10)};
  });
}

async function hRevDraw(B){
  const due=Object.keys(S.hfz.srs).filter(k=>(S.hfz.srs[k].due||0)<=dn0());
  if(!due.length){B.innerHTML=`<div class="card"><div class="muted">${T().hNoRev}</div></div>`;return}
  const sl=await surahs().catch(()=>[]);
  B.innerHTML=`<div class="card"><b>${T().hDue}: ${nf(due.length)}</b><div class="muted" style="margin-top:6px;font-size:12.5px">${T().hRevNote}</div></div>
  <div class="list">${due.map(k=>{const[s,i]=k.split(':');return`<div class="item" data-k="${k}"><div class="num">${nf(s)}:${nf(i)}</div><div class="t"><div class="a">${sl[s-1]?esc(sl[s-1].name):''}</div><div class="e">${T().hLvl} ${nf(S.hfz.srs[k].lvl||0)}</div></div></div>`}).join('')}</div>
  <button class="btn" id="hrv" style="width:100%;margin-top:12px">${T().hStartRev}</button>`;
  B.querySelectorAll('.item').forEach(e=>e.onclick=()=>{const[s,i]=e.dataset.k.split(':');openReader({type:'surah',id:+s,focus:+i})});
  $('#hrv').onclick=()=>hifzSession({review:true,items:due.map(k=>{const[s,i]=k.split(':');return{s:+s,i:+i}}),diff:S.hdiff||'easy',len:due.length});
}

// ---------- verse companion: tafsir, words, notes ----------
async function verseTafsir(it){
  sheet(`<div class="spin">${T().loading}</div>`);
  const ed=S.tf!=='none'?S.tf:'ar.muyassar';
  try{
    const d=(await apiFast(`${API}/ayah/${it.s}:${it.i}/${ed}`)).data;
    const sl=await surahs();
    sheet(`<div style="max-height:70vh;overflow:auto"><div class="muted" style="margin-bottom:6px">${T().tafsir} · ${sl[it.s-1]?(ar()?sl[it.s-1].name:sl[it.s-1].englishName):''} ${nf(it.s)}:${nf(it.i)}</div>
    <div class="ar" style="font-family:var(--quran);font-size:22px;line-height:2">${esc(it.text)} ${endMark(it.i)}</div>
    <div class="tafbox">${esc(d.text)}</div>
    <div class="src" style="margin-top:10px">${TFS[ed]}</div></div>
    <button class="opt" id="tc">${T().close}</button>`);
    $('#tc').onclick=closeSheet;
  }catch(e){sheet(`<div class="err">${T().loadErr}</div><button class="opt" id="tc">${T().close}</button>`);$('#tc').onclick=closeSheet}
}
async function verseWords(it){
  sheet(`<div class="spin">${T().loading}</div>`);
  try{
    const j=await fetch(`${QCOM}/verses/by_key/${it.s}:${it.i}?words=true&word_fields=text_uthmani,translation`).then(r=>r.json());
    const ws=(j.verse.words||[]).filter(w=>w.char_type_name==='word');
    sheet(`<div style="max-height:70vh;overflow:auto"><div class="muted" style="margin-bottom:8px">${T().wordsOf} ${nf(it.s)}:${nf(it.i)} · ${T().wordsNote}</div>
    <div class="wgrid">${ws.map((w,ix)=>`<button class="wchip" data-i="${ix}"><b>${esc(w.text_uthmani)}</b><span>${esc(w.translation?w.translation.text.trim():'')}</span></button>`).join('')}</div>
    <div class="src">${T().wordsSrc}</div></div>
    <button class="opt" id="wc">${T().close}</button>`);
    $('#wc').onclick=closeSheet;
    document.querySelectorAll('#sheet .wchip').forEach(c=>c.onclick=()=>{const w=ws[+c.dataset.i];if(w.audio_url){const a=new Audio(QCDN+w.audio_url);try{a.playbackRate=S.speed}catch(e){}a.play().catch(()=>{})}});
  }catch(e){sheet(`<div class="err">${T().loadErr}</div><button class="opt" id="wc">${T().close}</button>`);$('#wc').onclick=closeSheet}
}
function noteSheet(it){
  const ex=S.notes[it.n];
  sheet(`<div class="muted" style="margin-bottom:6px">${T().note} · ${nf(it.s)}:${nf(it.i)}</div>
  <textarea id="ntx" class="search" style="width:100%;min-height:110px" placeholder="${T().notePh}">${ex?esc(ex.txt):''}</textarea>
  <button class="btn" id="nsv" style="width:100%;margin-top:8px">${T().save}</button>
  ${ex?`<button class="opt" id="ndl">${T().del}</button>`:''}
  <button class="opt" id="nc">${T().close}</button>`);
  $('#nsv').onclick=()=>{const t=$('#ntx').value.trim();if(t){S.notes[it.n]={s:it.s,i:it.i,t:it.text.split(' ').slice(0,8).join(' '),txt:t};store.set('notes',S.notes);toast(T().saved1)}closeSheet()};
  const nd=$('#ndl');if(nd)nd.onclick=()=>{delete S.notes[it.n];store.set('notes',S.notes);closeSheet();toast(T().removed)};
  $('#nc').onclick=closeSheet;
}
async function surahInfo(id){
  sheet(`<div class="spin">${T().loading}</div>`);
  let s;try{s=(await surahs())[id-1]}catch(e){sheet(`<div class="err">${T().loadErr}</div>`);return}
  let txt='',src='';
  try{const j=await fetch(`${QCOM}/chapters/${id}/info`).then(r=>r.json());const ci=j.chapter_info||{};src=ci.source||'';txt=(ci.text||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}catch(e){}
  if(txt.length>1400)txt=txt.slice(0,1400).replace(/\s\S*$/,'')+'…';
  const jz=JUZS.map((j,i)=>[j[0],i+1]).filter(x=>x[0]===id).map(x=>x[1]);
  sheet(`<div style="max-height:70vh;overflow:auto"><div class="muted" style="margin-bottom:6px">${T().surahInfo}</div>
  <h3 style="margin:2px 0">${s.name} · ${s.englishName}</h3>
  <div class="muted" style="font-size:13px">${s.englishNameTranslation} · ${s.revelationType==='Meccan'?T().meccan:T().medinan} · ${nf(s.numberOfAyahs)} ${T().ayah}${jz.length?' · '+(ar()?'تبدأ في الجزء ':'Starts in Juz ')+nf(jz[0]):''}</div>
  ${txt?`<div class="tf" style="font-size:14px;line-height:1.9;margin-top:10px;direction:ltr;text-align:left">${esc(txt)}</div><div class="src" style="margin-top:8px">${T().siEn}<br>${esc(src)} · Quran.com</div>`:`<div class="muted" style="margin-top:10px">${T().siNoInfo}</div>`}
  </div><button class="opt" id="sic">${T().close}</button>`);
  $('#sic').onclick=closeSheet;
}

// ---------- daily verse page ----------
async function viewVotd(v){
  v.innerHTML=`<div class="row"><button class="btn ghost sm" id="vbk">${ar()?'‹ رجوع':'‹ Back'}</button><h1 style="margin:0;flex:1;text-align:center;font-size:20px">${T().verseOfDay}</h1><span style="width:64px"></span></div>
  <div id="vc"><div class="spin">${T().loading}</div></div><h2>${T().votdArc}</h2><div class="list" id="var"><div class="spin">${T().loading}</div></div>`;
  $('#vbk').onclick=()=>{S.tab='home';render()};
  const pick=k=>((dn0()-k)*2477)%6236+1;
  try{
    const n=pick(0);
    const [q,t,f]=await Promise.all([apiFast(`${API}/ayah/${n}/quran-uthmani`),apiFast(`${API}/ayah/${n}/${S.tr==='none'?'en.sahih':S.tr}`),apiFast(`${API}/ayah/${n}/ar.muyassar`).catch(()=>null)]);
    const a=q.data,sl=await surahs(),sn=ar()?a.surah.name:a.surah.englishName;
    const bm=!!S.bm[n];
    $('#vc').innerHTML=`<div class="card verse-card" style="margin-top:12px"><div class="ar" style="font-family:var(--quran);font-size:26px;line-height:2.1">${esc(a.text.replace(/^\ufeff/,''))}</div>
    <div class="tr">${esc(t.data.text)}</div>
    <div class="ref">${sn} ${nf(a.surah.number)}:${nf(a.numberInSurah)} · ${TRS[S.tr==='none'?'en.sahih':S.tr]}</div></div>
    ${f?`<div class="card"><div class="muted" style="font-size:12px;margin-bottom:6px">${T().tafsir} · ${TFS['ar.muyassar']}</div><div class="tf" style="font-size:15px;line-height:1.9">${esc(f.data.text)}</div></div>`:''}
    <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" id="vsv">${bm?'★':'☆'} ${T().bookmark}</button><button class="btn ghost sm" id="vsh">🖼 ${T().share}</button><button class="btn ghost sm" id="vop">${T().openMushaf}</button></div>`;
    $('#vsv').onclick=()=>{if(S.bm[n])delete S.bm[n];else S.bm[n]={s:a.surah.number,i:a.numberInSurah,t:a.text.split(' ').slice(0,8).join(' ')};store.set('bm',S.bm);$('#vsv').textContent=(S.bm[n]?'★ ':'☆ ')+T().bookmark};
    $('#vsh').onclick=()=>shareCard({text:a.text.replace(/^\ufeff/,''),tr:t.data.text,ref:`${a.surah.englishName} ${a.surah.number}:${a.numberInSurah}`});
    $('#vop').onclick=()=>openReader({type:'surah',id:a.surah.number,focus:a.numberInSurah});
  }catch(e){$('#vc').innerHTML=`<div class="err">${T().loadErr}</div>`}
  let html='';
  for(let k=1;k<=14;k++){
    try{const j=await apiFast(`${API}/ayah/${pick(k)}/quran-uthmani`);const a=j.data;const d=new Date(Date.now()-k*864e5);
      html+=`<div class="item" data-s="${a.surah.number}" data-i="${a.numberInSurah}"><div class="num">${nf(a.surah.number)}:${nf(a.numberInSurah)}</div><div class="t"><div class="e">${ar()?a.surah.name:a.surah.englishName} · ${d.toLocaleDateString(ar()?'ar-EG':'en-GB',{day:'numeric',month:'short'})}</div><div class="a" style="font-size:16px">${esc(a.text.replace(/^\ufeff/,'').split(' ').slice(0,10).join(' '))}…</div></div></div>`;
      const varEl=$('#var');if(varEl){varEl.innerHTML=html;varEl.querySelectorAll('.item').forEach(e=>e.onclick=()=>openReader({type:'surah',id:+e.dataset.s,focus:+e.dataset.i}))}
    }catch(e){}
  }
}

// ---------- comfort themes ----------
let THM=null;
async function themesData(){if(!THM)THM=await fetch('themes.json').then(r=>r.json());return THM}
async function viewThemes(v){
  v.innerHTML=`<div class="row"><button class="btn ghost sm" id="tbk">${ar()?'‹ رجوع':'‹ Back'}</button><h1 style="margin:0;flex:1;text-align:center;font-size:19px">${T().themesT}</h1><span style="width:64px"></span></div><div id="tl"><div class="spin">${T().loading}</div></div>`;
  $('#tbk').onclick=()=>{S.tab='home';render()};
  let D;try{D=await themesData()}catch(e){$('#tl').innerHTML=`<div class="err">${T().loadErr}</div>`;return}
  $('#tl').innerHTML=`<div class="agrid" style="margin-top:12px">${D.themes.map(t=>`<div class="acat" data-t="${t.id}"><div class="ic">✦</div><div class="at">${ar()?t.ar:t.en}</div><span class="soonb" style="background:var(--line)">${nf(t.refs.length)}</span></div>`).join('')}</div>
  <div class="src" style="margin-top:12px">${T().themesSrc}</div>`;
  $('#tl').querySelectorAll('.acat').forEach(e=>e.onclick=()=>openTheme(D.themes.find(t=>t.id===e.dataset.t)));
}
async function openTheme(t){
  rv.hidden=false;document.body.style.overflow='hidden';
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:19px">${ar()?t.ar:t.en}</b><span class="muted">${nf(t.refs.length)} ${T().ayah}</span></div><span style="width:64px"></span></div><div class="rbody" style="padding-bottom:40px"><div class="spin">${T().loading}</div></div>`;
  $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
  const sns=[...new Set(t.refs.map(r=>r[0]))],texts={};
  try{await Promise.all(sns.map(async s=>{texts[s]=(await fetchEd('surah',s,'quran-uthmani')).ayahs}))}catch(e){}
  const sl=await surahs().catch(()=>[]);
  const B=rv.querySelector('.rbody');
  B.innerHTML=t.refs.map(([s,a,b])=>{
    const ay=texts[s]?texts[s].filter(x=>x.numberInSurah>=a&&x.numberInSurah<=b):[];
    const txt=ay.map(x=>x.text.replace(/^\ufeff/,'').trim()).join(' ');
    return`<div class="card verse-card" data-s="${s}" data-i="${a}"><div class="ar" style="font-family:var(--quran);font-size:22px;line-height:2">${esc(txt)} ${endMark(b===a?a:a+'-'+b)}</div><div class="ref">${sl[s-1]?(ar()?sl[s-1].name:sl[s-1].englishName):''} ${nf(s)}:${b===a?nf(a):nf(a)+'–'+nf(b)}</div></div>`}).join('')+
  `<div class="src">${T().themesSrc2}</div>`;
  B.querySelectorAll('.verse-card').forEach(c=>c.onclick=()=>openReader({type:'surah',id:+c.dataset.s,focus:+c.dataset.i,tf:'ar.muyassar'}));
}

// ---------- daily challenges ----------
async function chCard(el){
  if(!el)return;const tk=dayK();
  const c1=(S.daily[tk]||[]).length>=S.goal;
  const c2=(S.hfz.scores||[]).some(x=>x.d===tk);
  let c3=false;
  try{const D=await adkData();const st=S.adk[tk]||{};c3=D.some(c=>{const s=st[c.id]||{};return c.a.length&&c.a.every((x,i)=>(s[i]||0)>=x.n)})}catch(e){}
  if(c1&&c2&&c3&&!S.chal.days[tk]){S.chal.days[tk]=1;store.set('chal',S.chal)}
  let streak=0;for(let i=0;i<400;i++){const d=new Date();d.setDate(d.getDate()-i);if(S.chal.days[d.toDateString()])streak++;else if(i>0)break}
  const badges=[[3,'🥉'],[7,'🥈'],[30,'🥇'],[100,'🏆']];
  el.innerHTML=`<div class="row"><b>${T().chal}</b><span class="sp"></span><span class="gold">${nf([c1,c2,c3].filter(Boolean).length)} / ${nf(3)}</span></div>
  ${[[c1,T().chal1],[c2,T().chal2],[c3,T().chal3]].map(([ok,l])=>`<div class="setrow"><label>${ok?'✅':'▫️'} ${l}</label></div>`).join('')}
  <div class="row" style="margin-top:6px;font-size:13px"><span class="muted">${T().chalStreak}: ${nf(streak)}</span><span class="sp"></span><span>${badges.map(([n,i])=>streak>=n?i:'▫️').join(' ')}</span></div>
  <div class="muted" style="margin-top:8px;font-size:12px">${T().chalNote}</div>`;
}

// init
const H=location.hash.slice(1);
if(H==='reciters'){S.tab='quran';S.qtab='reciters'}
if(['home','quran','athkar','prayer','more','qibla','calendar','tas','adk1','tracker','quiz','stories','heart','mosques','hifz','votd','themes','shaarawy','notif'].includes(H)){S.tab=(H==='tas'||H==='adk1')?'athkar':H;if(H==='tas')S.atab='tas'}
applyTheme();render();
R.audio.volume=S.vol;R.audio2.volume=S.vol;SP.audio.volume=S.vol;FR.audio.volume=S.vol;
document.addEventListener('pointerdown',()=>ambResume(),{once:true});
if(H==='adk1')setTimeout(async()=>{const D=await adkData();openAdk(D[0])},400);
if(H.startsWith('read')){const m=H.match(/read(\d+)(?:-(\d+))?/);setTimeout(()=>openReader({type:'surah',id:+m[1],focus:m[2]?+m[2]:0}),300)}
if(S.khRem&&S.kh.plan&&'Notification'in window&&Notification.permission==='granted'){const nxj=[...Array(30)].map((_,i)=>i+1).find(j=>!S.kh.read[j]);const tdk=new Date().toDateString();if(nxj&&store.get('khNotified','')!==tdk){store.set('khNotified',tdk);try{new Notification('ورد',{body:T().khRemBody+' '+nf(nxj)})}catch(e){}}}
if(window.NT&&NT.start)NT.start();
if(S.calr&&S.calNext&&'Notification'in window&&Notification.permission==='granted'){const td=new Date().toISOString().slice(0,10);if(td===S.calNext.date&&store.get('calNotified','')!==td){store.set('calNotified',td);try{new Notification('ورد',{body:S.calNext.t})}catch(e){}}}
if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='nav'){const h=(e.data.url||'#/').slice(2);if(['home','quran','athkar','prayer','more','qibla','calendar','tas','tracker','quiz','stories','heart','mosques','hifz','votd','themes','shaarawy','notif'].includes(h)){S.tab=(h==='tas')?'athkar':h;if(h==='tas')S.atab='tas';render()}else location.hash=e.data.url}})}
setTimeout(()=>$('#splash').classList.add('out'),900);
setTimeout(()=>$('#splash').remove(),1600);
window.__wird={S,R,FR,openReader,render,fxInit,FXN,fullPlay,setMode,syncMode,fullURL,store,surahs,fetchEd,adkData,openAdk,loadPT,getPT:()=>PT,nextPrayer,PR,toast};
})();
