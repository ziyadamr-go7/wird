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
  tr:store.get('tr','en.sahih'), tf:store.get('tf','none'), reciter:store.get('reciter','Alafasy_128kbps'),fx:store.get('fx','off'), qsize:store.get('qsize',30),
  goal:store.get('goal',10), notif:store.get('notif',false), adhan:store.get('adhan',true), bm:store.get('bm',{}), read:store.get('read',{}), daily:store.get('daily',{}),
  pos:store.get('pos',null), dl:store.get('dl',false), tab:'home', qtab:'surah'
};
const T=()=>I18N[S.lang];
const ar=()=>S.lang==='ar';
const nf=n=>ar()?String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):String(n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const strip=s=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\ufeff]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const TRS={'en.sahih':'Saheeh International','en.asad':'Muhammad Asad','en.pickthall':'Marmaduke Pickthall','en.itani':'Clear Quran (Talal Itani)','en.hilali':'Hilali & Khan','fr.hamidullah':'Muhammad Hamidullah (FR)','ur.jalandhry':'Fateh Muhammad Jalandhry (UR)'};
const TFS={'ar.muyassar':'التفسير الميسر (مجمع الملك فهد)','ar.jalalayn':'تفسير الجلالين','ar.qurtubi':'تفسير القرطبي','ar.baghawi':'تفسير البغوي','ar.waseet':'التفسير الوسيط'};
const RECS={'Alafasy_128kbps':['مشاري العفاسي','Mishary Alafasy'],'Husary_128kbps':['محمود خليل الحصري','Mahmoud Khalil Al-Husary'],'Abdul_Basit_Murattal_192kbps':['عبد الباسط عبد الصمد (مرتل)','Abdul Basit (Murattal)'],'Abdul_Basit_Mujawwad_128kbps':['عبد الباسط عبد الصمد (مجود)','Abdul Basit (Mujawwad)'],'Minshawy_Murattal_128kbps':['محمد صديق المنشاوي (مرتل)','Al-Minshawi (Murattal)'],'Minshawy_Mujawwad_192kbps':['محمد صديق المنشاوي (مجود)','Al-Minshawi (Mujawwad)'],'Mohammad_al_Tablaway_128kbps':['محمد الطبلاوي','Mohammad al-Tablawi'],'Mustafa_Ismail_48kbps':['مصطفى إسماعيل','Mustafa Ismail'],'MaherAlMuaiqly128kbps':['ماهر المعيقلي','Maher Al-Muaiqly'],'Abdurrahmaan_As-Sudais_192kbps':['عبد الرحمن السديس','Abdurrahman As-Sudais'],'Saood_ash-Shuraym_128kbps':['سعود الشريم','Saud Ash-Shuraym'],'Hudhaify_128kbps':['علي الحذيفي','Ali Al-Hudhaify'],'Abu_Bakr_Ash-Shaatree_128kbps':['أبو بكر الشاطري','Abu Bakr Ash-Shaatree'],'Hani_Rifai_192kbps':['هاني الرفاعي','Hani Ar-Rifai'],'Ghamadi_40kbps':['سعد الغامدي','Saad Al-Ghamdi'],'Salah_Al_Budair_128kbps':['صلاح البدير','Salah Al-Budair'],'Abdullah_Basfar_192kbps':['عبد الله بصفر','Abdullah Basfar'],'Muhammad_Ayyoub_128kbps':['محمد أيوب','Muhammad Ayyoub'],'Muhammad_Jibreel_128kbps':['محمد جبريل','Muhammad Jibreel'],'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net':['أحمد العجمي','Ahmed Al-Ajamy']};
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
  athkar:'<path d="M12 21s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 11c0 5.500-7 10-7 10z"/>',prayer:'<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6"/>',more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
function tabs(){
  $('#tabs').innerHTML=['home','quran','athkar','prayer','more'].map(k=>`<button data-t="${k}" class="${S.tab===k?'on':''}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${T()[k]}</button>`).join('');
  $('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;render()});
}
function render(){applyTheme();tabs();const v=$('#view');v.scrollTop=0;({home:viewHome,quran:viewQuran,athkar:viewAthkar,prayer:viewPrayer,more:viewMore,qibla:viewQibla,calendar:viewCalendar})[S.tab](v)}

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
// ---------- home ----------
async function viewHome(v){
  const pos=S.pos;
  const total=Object.keys(S.read).length, dkey=new Date().toDateString(), today=(S.daily[dkey]||[]).length;
  v.innerHTML=`<div class="row"><div><h1 style="margin:0">${T().app} <span class="gold">☪︎</span></h1><div class="muted" id="hj">${new Date().toLocaleDateString(ar()?'ar-EG':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div></div>
  <div class="hero" style="margin-top:14px"><div class="lbl">${T().next}</div><div class="nm" id="np">…</div><div class="big" id="cd">--:--:--</div><div class="ptimes" id="pt"></div></div>
  <div class="card" id="cont"></div>
  <div class="card"><div class="row"><b>${T().goal}</b><span class="sp"></span><span class="gold">${nf(Math.min(today,S.goal))} / ${nf(S.goal)} ${T().verses}</span></div><div class="bar" style="margin-top:10px"><i style="width:${Math.min(100,today/S.goal*100)}%"></i></div>
  <div class="muted" style="margin-top:8px">${T().progress}: ${nf(total)} ${T().of} ${nf(6236)}</div></div>
  <h2>${T().verseOfDay}</h2><div class="card verse-card" id="vod"><div class="spin">${T().loading}</div></div>
  <div class="grid4">${[['athkar','☼'],['tasbeeh','◎'],['qibla','🕋'],['calendar','❖']].map(([k,i])=>`<div class="tile live" data-k="${k}"><div class="ic">${i}</div>${T()[k]}</div>`).join('')}</div>`;
  v.querySelectorAll('.tile.live').forEach(e=>e.onclick=()=>{const k=e.dataset.k;if(k==='tasbeeh'){S.tab='athkar';S.atab='tas'}else if(k==='athkar'){S.tab='athkar';S.atab='adk'}else{S.tab=k}render()});
  const cont=$('#cont');
  if(pos){const sl=await surahs().catch(()=>null);const s=sl&&sl.find(x=>x.number===pos.s);
    cont.innerHTML=`<div class="row"><div><div class="muted">${T().continue}</div><b>${s?(ar()?s.name:s.englishName):''}</b> <span class="gold">${nf(pos.s)}:${nf(pos.n)}</span></div><span class="sp"></span><button class="btn sm" id="goc">${T().continue}</button></div>`;
    $('#goc').onclick=()=>openReader({type:'surah',id:pos.s,focus:pos.n});
  }else{cont.innerHTML=`<div class="row"><div><div class="muted">${T().continue}</div><b>${T().noPos}</b></div><span class="sp"></span><button class="btn sm" id="goc">${T().quran}</button></div>`;$('#goc').onclick=()=>{S.tab='quran';render()}}
  loadPT().then(()=>{if(S.tab!=='home')return;const np=nextPrayer();$('#np').textContent=T().prayers[np.k]+' · '+fmt(np.tm);$('#cd').textContent=cd(np.mins);
    $('#hj').textContent+=' · '+hijriText();
    $('#pt').innerHTML=PR.map(k=>`<div class="${k===np.k?'next':''}">${T().prayers[k]}<b>${fmt(PT.t[k])}</b></div>`).join('');startTick()}).catch(()=>{$('#np').textContent=T().loadErr});
  // verse of the day: deterministic pick by date over the 6236 numbered verses
  const dn=Math.floor(Date.now()/864e5), n=(dn*2477)%6236+1;
  try{const [q,t]=await Promise.all([apiFast(`${API}/ayah/${n}/quran-uthmani`),apiFast(`${API}/ayah/${n}/${S.tr==='none'?'en.sahih':S.tr}`)]);
    if(S.tab!=='home')return;const a=q.data,sn=ar()?a.surah.name:a.surah.englishName;
    $('#vod').innerHTML=`<div class="ar">${esc(a.text.replace(/^\ufeff/,''))}</div><div class="tr">${esc(t.data.text)}</div><div class="ref">${sn} ${nf(a.surah.number)}:${nf(a.numberInSurah)} · ${TRS[S.tr==='none'?'en.sahih':S.tr]}</div>`;
    $('#vod').onclick=()=>openReader({type:'surah',id:a.surah.number,focus:a.numberInSurah})}
  catch(e){$('#vod').innerHTML=`<div class="err">${T().loadErr}</div>`}
}

// ---------- quran list ----------
async function viewQuran(v){
  v.innerHTML=`<h1>${T().quran}</h1><div class="mushaf"><div class="mframe"><div class="morn">﴿ ✦ ﴾</div><div class="mt">${ar()?'القرآن الكريم':'The Holy Quran'}</div><div class="ms">${T().mushafSub}</div><div class="morn">✦</div></div></div><div class="seg" id="qs">${['surah','juz','saved'].map(k=>`<button data-k="${k}" class="${S.qtab===k?'on':''}">${k==='surah'?T().surahs:k==='juz'?T().juz:T().saved}</button>`).join('')}</div>
  <input class="search" id="q" placeholder="${T().searchPh}" ${S.qtab==='surah'?'':'hidden'}><div id="ql" class="list"><div class="spin">${T().loading}</div></div>`;
  $('#qs').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.qtab=b.dataset.k;viewQuran(v)});
  const L=$('#ql');
  if(S.qtab==='juz'){L.innerHTML=Array.from({length:30},(_,i)=>`<div class="item" data-j="${i+1}"><div class="num">${nf(i+1)}</div><div class="t"><div class="a">${T().juzN} ${nf(i+1)}</div></div></div>`).join('');
    L.querySelectorAll('.item').forEach(e=>e.onclick=()=>openReader({type:'juz',id:+e.dataset.j}));return}
  if(S.qtab==='saved'){const ks=Object.keys(S.bm);if(!ks.length){L.innerHTML=`<div class="spin">${ar()?'لا توجد آيات محفوظة. اضغط على أي آية واختر حفظ.':'No saved verses yet. Tap any verse and choose Save.'}</div>`;return}
    const sl=await surahs().catch(()=>[]);
    L.innerHTML=ks.sort((a,b)=>a-b).map(k=>{const b=S.bm[k],s=sl.find(x=>x.number===b.s);return`<div class="item" data-s="${b.s}" data-n="${b.n}"><div class="num">${nf(b.s)}:${nf(b.n)}</div><div class="t"><div class="e">${s?(ar()?s.name:s.englishName):''}</div><div class="a" style="font-size:18px">${esc(b.t)}…</div></div></div>`}).join('');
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
    if(!FXN.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=FXN.ctx=new C();
      const src=ctx.createMediaElementSource(R.audio);
      FXN.dry=ctx.createGain();FXN.wet=ctx.createGain();FXN.conv=ctx.createConvolver();FXN.del=ctx.createDelay(1);FXN.fb=ctx.createGain();FXN.eg=ctx.createGain();FXN.out=ctx.createGain();
      src.connect(FXN.dry).connect(FXN.out);
      src.connect(FXN.conv);FXN.conv.connect(FXN.wet).connect(FXN.out);
      src.connect(FXN.del);FXN.del.connect(FXN.fb).connect(FXN.del);FXN.del.connect(FXN.eg).connect(FXN.out);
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

// ---------- reader ----------
const R={items:[],cur:-1,audio:(()=>{const a=new Audio();a.crossOrigin='anonymous';a.preload='auto';return a})(),repeat:0,playing:false,obs:null};
const rv=document.getElementById('reader');
function endMark(n){return `<span class="vn">﴿${nf(n)}﴾</span>`}
async function fetchEd(kind,id,ed){return (await apiFast(`${API}/${kind}/${id}/${ed}`)).data}
async function openReader(o){
  rv.hidden=false;document.body.style.overflow='hidden';
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b id="rt">…</b><span class="muted" id="rs"></span></div><button class="btn ghost sm" id="ro">Aa</button></div><div class="rbody" id="rbody"><div class="spin">${T().loading}</div></div>
  <div class="player"><button id="pv" aria-label="prev"><svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg></button><button class="pp" id="pp" aria-label="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button><button id="nx" aria-label="next"><svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg></button><button id="rp" aria-label="repeat"><svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z"/></svg></button><div class="prow"><select id="rc">${Object.keys(RECS).map(k=>`<option value="${k}" ${k===S.reciter?'selected':''}>${RECS[k][ar()?0:1]}</option>`).join('')}</select><select id="rfx">${Object.keys(FX).map(k=>`<option value="${k}" ${k===S.fx?'selected':''}>🎚 ${FX[k][ar()?0:1]}</option>`).join('')}</select></div></div>`;
  $('#rb').onclick=closeReader;
  $('#ro').onclick=()=>optSheet();
  $('#rfx').onchange=e=>{S.fx=e.target.value;store.set('fx',S.fx);fxInit()};
  $('#rc').onchange=e=>{S.reciter=e.target.value;store.set('reciter',S.reciter);if(R.playing)playIdx(R.cur)};
  $('#pp').onclick=togglePlay;$('#pv').onclick=()=>playIdx(Math.max(0,R.cur-1));$('#nx').onclick=()=>playIdx(Math.min(R.items.length-1,R.cur+1));
  $('#rp').onclick=()=>{R.repeat=(R.repeat+1)%3;$('#rp').classList.toggle('on',R.repeat>0);toast([T().repeatOff,T().repeatVerse,T().repeatAll][R.repeat])};
  R.items=[];R.cur=-1;R.audio.pause();R.playing=false;R.o=o;
  try{
    const kind=o.type==='surah'?'surah':'juz';
    const [q,t,f]=await Promise.all([fetchEd(kind,o.id,'quran-uthmani'),S.tr!=='none'?fetchEd(kind,o.id,S.tr).catch(()=>null):null,S.tf!=='none'?fetchEd(kind,o.id,S.tf).catch(()=>null):null]);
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
    const cred=[t?TRS[S.tr]:'',f?TFS[S.tf]:''].filter(Boolean).join(' · ');
    html+=`<div class="src" style="margin-top:16px">${T().srcQuran}<br>${cred}</div>`;
    $('#rbody').innerHTML=html;
    $('#rt').textContent=o.type==='surah'?sl[o.id-1].name:`${T().juzN} ${nf(o.id)}`;
    $('#rs').textContent=o.type==='surah'?sl[o.id-1].englishName:'';
    document.querySelectorAll('#rbody .v').forEach(e=>e.onclick=()=>verseSheet(+e.dataset.i));
    watchRead();
    if(o.focus){const idx=R.items.findIndex(x=>x.i===o.focus&&(o.type==='surah'||true));const e=$('#v'+idx);if(e)setTimeout(()=>e.scrollIntoView({block:'start'}),50)}
  }catch(e){$('#rbody').innerHTML=`<div class="err">${T().loadErr}</div>`}
}
function closeReader(){R.audio.pause();R.playing=false;rv.hidden=true;document.body.style.overflow='';if(R.obs)R.obs.disconnect();if(S.tab==='home')viewHome($('#view'))}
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
  const it=R.items[i],bm=!!S.bm[it.n];
  sheet(`<div class="muted" style="margin-bottom:6px">${nf(it.s)}:${nf(it.i)}</div>
  <button class="opt" id="a1">▶ ${T().play}</button><button class="opt" id="a2">${bm?'★ '+T().unbookmark:'☆ '+T().bookmark}</button><button class="opt" id="a3">⎘ ${T().copy}</button><button class="opt" id="a4">🖼 ${T().share}</button><button class="opt" id="a5">${T().close}</button>`);
  $('#a1').onclick=()=>{closeSheet();playIdx(i)};
  $('#a2').onclick=()=>{if(bm)delete S.bm[it.n];else S.bm[it.n]={s:it.s,n:it.i,t:it.text.split(' ').slice(0,8).join(' ')};store.set('bm',S.bm);$('#v'+i).classList.toggle('bm',!bm);closeSheet();toast(bm?T().removed:T().saved1)};
  $('#a3').onclick=async()=>{const sl=await surahs();const tx=`${it.text} ﴿${it.i}﴾\n— ${sl[it.s-1].name} ${it.s}:${it.i}`;try{await navigator.clipboard.writeText(tx);toast(T().copied)}catch(e){}closeSheet()};
  $('#a4').onclick=()=>{closeSheet();shareImage(i)};
  $('#a5').onclick=closeSheet;
}
// audio
function playIdx(i){
  const it=R.items[i];if(!it)return;R.cur=i;
  document.querySelectorAll('#rbody .v.play').forEach(e=>e.classList.remove('play'));
  const e=$('#v'+i);if(e){e.classList.add('play');e.scrollIntoView({block:'center',behavior:'smooth'})}
  fxInit();const p3=n=>String(n).padStart(3,'0');R.audio.src=`https://everyayah.com/data/${S.reciter}/${p3(it.s)}${p3(it.i)}.mp3`;
  R.audio.play().then(()=>{R.playing=true;ppIcon()}).catch(()=>{toast(T().loadErr)});markRead(i);
}
function ppIcon(){const b=$('#pp');if(b)b.innerHTML=R.playing?'<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'}
function togglePlay(){if(R.cur<0)return playIdx(0);if(R.playing){R.audio.pause();R.playing=false}else{R.audio.play();R.playing=true}ppIcon()}
R.audio.onended=()=>{if(R.repeat===1)return playIdx(R.cur);if(R.cur<R.items.length-1)return playIdx(R.cur+1);if(R.repeat===2)return playIdx(0);R.playing=false;ppIcon()};
// share as image
async function shareImage(i){
  const it=R.items[i],sl=await surahs();
  try{await document.fonts.load('40px "Amiri Quran"')}catch(e){}
  let tr='';if(S.tr!=='none'){try{tr=(await apiFast(`${API}/ayah/${it.n}/${S.tr}`)).data.text}catch(e){}}
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#101C35');g.addColorStop(.6,'#1B2B49');g.addColorStop(1,'#511A30');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle='#C8A66A';x.lineWidth=3;x.strokeRect(40,40,W-80,H-80);x.lineWidth=1;x.strokeRect(56,56,W-112,H-112);
  x.textAlign='center';x.fillStyle='#C8A66A';x.font='56px "Amiri Quran",serif';x.direction='rtl';x.fillText('ورد',W/2,150);
  x.fillStyle='#F4F0E9';x.font='54px "Amiri Quran",serif';
  const words=(it.text+' ﴿'+String(it.i).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])+'﴾').split(' '),lines=[];let l='';
  words.forEach(w=>{const t=l?l+' '+w:w;if(x.measureText(t).width>W-240&&l){lines.push(l);l=w}else l=t});lines.push(l);
  let y=300;const lh=110;lines.slice(0,8).forEach(s=>{x.fillText(s,W/2,y);y+=lh});
  if(tr){x.direction='ltr';x.fillStyle='#A6A9B0';x.font='32px Cairo,sans-serif';const tw=tr.split(' '),tl=[];let q='';tw.forEach(w=>{const t=q?q+' '+w:w;if(x.measureText(t).width>W-240&&q){tl.push(q);q=w}else q=t});tl.push(q);y+=30;tl.slice(0,7).forEach(s=>{x.fillText(s,W/2,y);y+=46})}
  x.direction='ltr';x.fillStyle='#C8A66A';x.font='34px Cairo,sans-serif';x.fillText(`${sl[it.s-1].englishName} ${it.s}:${it.i}`,W/2,H-150);
  x.fillStyle='#A6A9B0';x.font='22px Cairo,sans-serif';x.fillText('Quran text: quran-uthmani via AlQuran.cloud'+(tr?' · '+TRS[S.tr]:''),W/2,H-100);
  c.toBlob(async b=>{const f=new File([b],`wird-${it.s}-${it.i}.png`,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){}}
    const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=f.name;a.click();toast(T().saved1)},'image/png');
}


// ---------- athkar + tasbeeh ----------
let ADK=null;
async function adkData(){if(!ADK)ADK=await fetch('adhkar.json').then(r=>r.json());return ADK}
S.atab=S.atab||'adk';S.adk=store.get('adk',{});S.tas=store.get('tas',{h:{},cur:{},target:33,phrase:0,min:false});
const FEAT=[[1,'☀','أذكار الصباح والمساء','Morning & evening'],[27,'🕌','أذكار بعد الصلاة','After prayer'],[2,'☾','أذكار النوم','Sleep'],[3,'✧','أذكار الاستيقاظ','Waking up']];
const dayK=()=>new Date().toDateString();
async function viewAthkar(v){
  v.innerHTML=`<h1>${T().athkar}</h1><div class="seg"><button data-k="adk" class="${S.atab==='adk'?'on':''}">${T().athkar}</button><button data-k="tas" class="${S.atab==='tas'?'on':''}">${T().tasbeeh}</button></div><div id="ab"></div>`;
  v.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{S.atab=b.dataset.k;viewAthkar(v)});
  if(S.atab==='tas')return viewTas($('#ab'));
  const B=$('#ab');B.innerHTML=`<div class="spin">${T().loading}</div>`;
  let D;try{D=await adkData()}catch(e){B.innerHTML=`<div class="err">${T().loadErr}</div>`;return}
  B.innerHTML=`<div class="grid2">${FEAT.map(f=>`<div class="feat" data-c="${f[0]}"><div class="ic">${f[1]}</div>${ar()?f[2]:f[3]}</div>`).join('')}</div>
  <input class="search" id="aq" placeholder="${ar()?'ابحث في الأذكار والأدعية':'Search remembrances and duas'}"><div class="list" id="al"></div>
  <div class="src" style="margin-top:14px">${ar()?'المصدر: حصن المسلم لسعيد بن علي بن وهف القحطاني (نص وعدد التكرار من ملف rn0x/Adhkar-json). النص بالعربية فقط في هذه المرحلة.':'Source: Hisn al-Muslim by Sa\u2019id bin Ali bin Wahf al-Qahtani (text and repeat counts from the rn0x/Adhkar-json dataset). Arabic only in this phase.'}</div>`;
  B.querySelectorAll('.feat').forEach(e=>e.onclick=()=>openAdk(D.find(c=>c.id===+e.dataset.c)));
  const draw=q=>{const k=strip(q);$('#al').innerHTML=D.filter(c=>!k||strip(c.c).includes(k)||c.a.some(x=>strip(x.t).includes(k))).map(c=>`<div class="item" data-c="${c.id}"><div class="num">${nf(c.id)}</div><div class="t"><div class="a" style="font-size:19px">${esc(c.c)}</div><div class="e">${nf(c.a.length)} ${ar()?'ذكر':'items'}</div></div></div>`).join('');
    $('#al').querySelectorAll('.item').forEach(e=>e.onclick=()=>openAdk(D.find(c=>c.id===+e.dataset.c)))};
  draw('');$('#aq').oninput=e=>draw(e.target.value);
}
function openAdk(c){
  rv.hidden=false;document.body.style.overflow='hidden';
  const st=()=>(S.adk[dayK()]||(S.adk[dayK()]={}))[c.id]||(S.adk[dayK()][c.id]={});
  const draw=()=>{
    const s=st();const done=c.a.filter((x,i)=>(s[i]||0)>=x.n).length;
    rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:19px">${esc(c.c)}</b><span class="muted">${nf(done)} / ${nf(c.a.length)}</span></div><button class="btn ghost sm" id="rr">↺</button></div>
    <div class="rbody" style="padding-bottom:40px"><div class="aring"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="36" class="bg"/><circle cx="42" cy="42" r="36" class="fg" style="stroke-dasharray:${done/c.a.length*226.2} 226.2"/></svg><div class="art"><b>${nf(done)}</b><span>/ ${nf(c.a.length)}</span></div></div>${c.a.map((x,i)=>{const n=s[i]||0,ok=n>=x.n;return`<div class="dh ${ok?'ok':''}" data-i="${i}"><div class="dt">${esc(x.t)}</div><div class="row"><span class="chip">${ar()?'التكرار':'Repeat'}: ${nf(x.n)}</span><span class="sp"></span><button class="cbtn">${ok?'✓':nf(n)+' / '+nf(x.n)}</button></div></div>`}).join('')}
    <div class="src">${ar()?'حصن المسلم، القحطاني':'Hisn al-Muslim, al-Qahtani'}</div></div>`;
    $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
    $('#rr').onclick=()=>{if(confirm(ar()?'إعادة عدّ هذا القسم؟':'Reset this section?')){S.adk[dayK()][c.id]={};store.set('adk',S.adk);draw()}};
    rv.querySelectorAll('.dh').forEach(e=>e.onclick=()=>{const i=+e.dataset.i,s=st();if((s[i]||0)<c.a[i].n){s[i]=(s[i]||0)+1;store.set('adk',S.adk);if(navigator.vibrate)navigator.vibrate(12);const y=rv.querySelector('.rbody').scrollTop;draw();rv.querySelector('.rbody').scrollTop=y}})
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
  $('#gl').onclick=()=>{if(!navigator.geolocation)return toast(T().setLoc);navigator.geolocation.getCurrentPosition(p=>{S.loc={lat:p.coords.latitude,lon:p.coords.longitude,mine:true};store.set('loc',S.loc);PT=null;viewPrayer(v)},()=>toast(T().setLoc),{timeout:10000})};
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
  $('#ql').onclick=()=>{if(!navigator.geolocation)return toast(T().setLoc);navigator.geolocation.getCurrentPosition(p=>{S.loc={lat:p.coords.latitude,lon:p.coords.longitude,mine:true};store.set('loc',S.loc);PT=null;viewQibla(v)},()=>toast(T().setLoc),{timeout:10000})};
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
  v.innerHTML=`<h1>${T().hijriCal}</h1><div class="card" id="cal"><div class="spin">${T().loading}</div></div><div class="mosqfoot"></div>`;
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
  };draw();
}

// ---------- more ----------
function viewMore(v){
  const opt=(m,sel)=>Object.keys(m).map(k=>`<option value="${k}" ${String(sel)===k?'selected':''}>${Array.isArray(m[k])?m[k][ar()?0:1]:m[k]}</option>`).join('');
  v.innerHTML=`<h1>${T().settings}</h1>
  <div class="card">
   <div class="setrow"><label>${T().lang}</label><select id="s_lang"><option value="ar" ${ar()?'selected':''}>العربية</option><option value="en" ${!ar()?'selected':''}>English</option></select></div>
   <div class="setrow"><label>${T().theme}</label><select id="s_theme"><option value="dark" ${S.theme==='dark'?'selected':''}>${T().dark}</option><option value="light" ${S.theme==='light'?'selected':''}>${T().light}</option><option value="system" ${S.theme==='system'?'selected':''}>${T().system}</option></select></div>
  </div>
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
   <div class="setrow"><label>${T().dgoal}</label><input type="number" id="s_g" value="${S.goal}" min="1" max="500" style="width:80px"></div>
   <div class="setrow"><label>${T().qsize}</label><input type="range" id="s_q" min="22" max="46" value="${S.qsize}"></div>
  </div>
  <h2>${T().downloads}</h2><div class="card"><button class="btn" id="dl" style="width:100%">${S.dl?'✓ '+T().dlDone:T().dlBtn}</button><div class="bar" style="margin-top:10px"><i id="dlb" style="width:${S.dl?100:0}%"></i></div></div>
  <h2>${T().about}</h2><div class="card"><div><b>${T().app}</b> · v1.0 (phase 1)</div><div class="muted">${T().aboutText}</div><h2 style="margin-top:14px">${T().sources}</h2><div class="src">${T().srcQuran}<br>${T().srcTr}<br>${T().srcAudio}<br>${T().srcPrayer}</div></div>
  <button class="btn ghost" id="rs" style="width:100%">${T().reset}</button>`;
  const on=(id,f)=>{$('#'+id).onchange=f};
  on('s_lang',e=>{S.lang=e.target.value;store.set('lang',S.lang);render()});
  on('s_theme',e=>{S.theme=e.target.value;store.set('theme',S.theme);render()});
  on('s_m',e=>{S.method=+e.target.value;store.set('method',S.method);PT=null});
  on('s_sc',e=>{S.school=+e.target.value;store.set('school',S.school);PT=null});
  PR.forEach(k=>on('adj_'+k,e=>{S.adj[k]=Math.max(-30,Math.min(30,+e.target.value||0));store.set('adj',S.adj);PT=null}));
  on('s_tr',e=>{S.tr=e.target.value;store.set('tr',S.tr);S.dl=false;store.set('dl',false)});
  on('s_tf',e=>{S.tf=e.target.value;store.set('tf',S.tf)});
  on('s_rc',e=>{S.reciter=e.target.value;store.set('reciter',S.reciter)});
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

// init
const H=location.hash.slice(1);
if(['home','quran','athkar','prayer','more','qibla','calendar','tas','adk1'].includes(H)){S.tab=(H==='tas'||H==='adk1')?'athkar':H;if(H==='tas')S.atab='tas'}
applyTheme();render();
if(H==='adk1')setTimeout(async()=>{const D=await adkData();openAdk(D[0])},400);
if(H.startsWith('read')){const m=H.match(/read(\d+)(?:-(\d+))?/);setTimeout(()=>openReader({type:'surah',id:+m[1],focus:m[2]?+m[2]:0}),300)}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
setTimeout(()=>$('#splash').classList.add('out'),900);
setTimeout(()=>$('#splash').remove(),1600);
window.__wird={S,openReader,render,fxInit,FXN};
})();
