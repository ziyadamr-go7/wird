/* الإمام الشعراوي — library module (tafsir, lessons, duas, quotes, bio) */
(function(){
'use strict';
const W=window.__wird, S=W.S, store=W.store;
const T=()=>I18N[S.lang], ar=()=>S.lang==='ar';
const $=s=>document.querySelector(s);
const nf=n=>ar()?String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):String(n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ARC='https://archive.org';
const dl=(id,file)=>ARC+'/download/'+id+'/'+file.split('/').map(encodeURIComponent).join('/');
let D=null;
async function data(){if(!D){D=await (await fetch('shaarawy.json')).json()}return D}
const MC={};
async function meta(id){if(!MC[id]){MC[id]=await (await fetch(ARC+'/metadata/'+id)).json()}return MC[id]}
function fmtDur(sec){sec=Math.round(sec||0);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return (h?nf(h)+':':'')+nf(String(m).padStart(2,'0'))+':'+nf(String(s).padStart(2,'0'))}
function epsOf(md,kind){const f=kind==='video'?'MPEG4':'VBR MP3';return (md.files||[]).filter(x=>x.format===f).map(x=>({file:x.name,dur:parseFloat(x.length)||0})).sort((a,b)=>a.file.localeCompare(b.file,undefined,{numeric:true}))}
function epTitle(series,ep,ix){
  if(series&&series.titles){const full=ep.file.replace(/\.(mp3|mp4)$/i,'');for(const k of Object.keys(series.titles)){if(full.includes(k))return series.titles[k]}}
  return (ar()?'الحلقة ':'Episode ')+nf(ix+1);
}
// ---------- state ----------
function st(){if(!S.sh)S.sh={fav:{},hist:[],pos:{},pls:[]};return S.sh}
const save=()=>store.set('sh',S.sh);
const ek=(item,file)=>item+'::'+file;
// ---------- player ----------
const P={el:null,cur:null,kind:'audio',aOnly:false};
function pEnsure(){
  if(P.el)return;
  P.el=document.createElement('video');P.el.playsInline=true;P.el.preload='auto';P.el.id='shmedia';P.el.style.width='100%';
  P.el.addEventListener('timeupdate',()=>{const c=P.cur;if(!c)return;st().pos[c.k]=P.el.currentTime;if(Math.floor(P.el.currentTime)%5===0)save();const r=$('#shprog');if(r)r.value=P.el.currentTime;const cu=$('#shcur');if(cu)cu.textContent=fmtDur(P.el.currentTime)});
  P.el.addEventListener('ended',()=>{const c=P.cur;if(c){st().pos[c.k]=0;save()}miniDraw()});
  P.el.addEventListener('play',()=>{const p=$('#shpp');if(p)p.textContent='⏸';miniDraw()});
  P.el.addEventListener('pause',()=>{const p=$('#shpp');if(p)p.textContent='▶';miniDraw()});
}
function msSet(t){try{if('mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:t,artist:ar()?'الإمام الشعراوي':'Imam Al-Shaarawy',album:'ورد | WIRD'});navigator.mediaSession.setActionHandler('play',()=>P.el.play());navigator.mediaSession.setActionHandler('pause',()=>P.el.pause());navigator.mediaSession.setActionHandler('seekbackward',()=>{P.el.currentTime-=10});navigator.mediaSession.setActionHandler('seekforward',()=>{P.el.currentTime+=10})}}catch(e){}}
async function play(ep){
  pEnsure();P.cur=ep;P.kind=ep.kind;
  if(P.el.dataset.src!==ep.k){P.el.src=dl(ep.item,ep.file);P.el.dataset.src=ep.k;P.el.playbackRate=S.shSpeed||1}
  const pos=st().pos[ep.k]||0;
  P.el.onloadedmetadata=()=>{if(pos>10&&(!P.el.duration||pos<P.el.duration-10))P.el.currentTime=pos};
  try{await P.el.play()}catch(e){}
  msSet(ep.title);
  const h=st().hist.filter(x=>x.k!==ep.k);h.unshift({...ep});st().hist=h.slice(0,50);save();
  openPlayerUI();miniDraw();
}
function stop(){if(P.el)P.el.pause();P.cur=null;const b=$('#shbar');if(b)b.remove()}
function openPlayerUI(){
  const rv=document.getElementById('reader'),ep=P.cur;if(!ep)return;
  rv.hidden=false;document.body.style.overflow='hidden';
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="shbk">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:16px">${esc(ep.title)}</b><span class="muted">${esc(ep.sub||'')}</span></div><span style="width:64px"></span></div>
  <div class="rbody" style="padding-bottom:60px">
    <div id="shvwrap" class="shvwrap ${P.kind==='video'&&!P.aOnly?'':'aonly'}"></div>
    <div class="card" style="margin-top:12px">
      <div class="row"><span id="shcur" class="muted">0:00</span><input type="range" id="shprog" min="0" max="${Math.round(ep.dur||0)}" value="${Math.floor(st().pos[ep.k]||0)}" style="flex:1"><span class="muted">${fmtDur(ep.dur)}</span></div>
      <div class="row" style="justify-content:center;gap:10px;margin-top:10px">
        <button class="btn ghost sm" id="shb10">⏪ ١٠-</button>
        <button class="btn" id="shpp" style="min-width:64px">${P.el.paused?'▶':'⏸'}</button>
        <button class="btn ghost sm" id="shf10">+١٠ ⏩</button>
        <button class="btn ghost sm" id="shsp">×${S.shSpeed||1}</button>
      </div>
      <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
        ${P.kind==='video'?`<button class="btn ghost sm" id="shaonly">${P.aOnly?(ar()?'🎬 عرض الفيديو':'🎬 Show video'):(ar()?'🎧 صوت فقط':'🎧 Audio only')}</button>`:''}
        <button class="btn ghost sm" id="shfav">${st().fav[ep.k]?'★':'☆'} ${T().shFav}</button>
        <button class="btn ghost sm" id="shpl">＋ ${T().shPl}</button>
        <a class="btn ghost sm" href="${ARC}/details/${ep.item}" target="_blank" rel="noopener">${T().shSrc2}</a>
      </div>
    </div>
    <div class="src" style="margin-top:10px">${T().shSrcNote}</div>
  </div>`;
  const vw=$('#shvwrap');vw.appendChild(P.el);
  $('#shbk').onclick=()=>{rv.hidden=true;document.body.style.overflow='';miniDraw()};
  $('#shpp').onclick=()=>{P.el.paused?P.el.play():P.el.pause()};
  $('#shb10').onclick=()=>{P.el.currentTime=Math.max(0,P.el.currentTime-10)};
  $('#shf10').onclick=()=>{P.el.currentTime=Math.min(P.el.duration||1e9,P.el.currentTime+10)};
  $('#shsp').onclick=()=>{const sp=[1,1.25,1.5,1.75,2,0.75];S.shSpeed=sp[(sp.indexOf(S.shSpeed||1)+1)%sp.length];store.set('shSpeed',S.shSpeed);P.el.playbackRate=S.shSpeed;$('#shsp').textContent='×'+S.shSpeed};
  $('#shprog').oninput=e=>{P.el.currentTime=+e.target.value};
  if(P.kind==='video')$('#shaonly').onclick=()=>{P.aOnly=!P.aOnly;openPlayerUI()};
  $('#shfav').onclick=()=>{const f=st().fav;if(f[ep.k])delete f[ep.k];else f[ep.k]={...ep};save();$('#shfav').innerHTML=(f[ep.k]?'★':'☆')+' '+T().shFav};
  $('#shpl').onclick=()=>plSheet(ep);
}
function miniDraw(){
  let b=$('#shbar');
  if(!P.cur){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='shbar';document.body.appendChild(b)}
  const rv=document.getElementById('reader');
  b.style.display=rv.hidden?'flex':'none';
  b.innerHTML=`<button id="shbpp" class="shbpp">${P.el&&!P.el.paused?'⏸':'▶'}</button><div class="shbt" id="shbt">${esc(P.cur.title)}</div><button id="shbx" class="shbpp">✕</button>`;
  $('#shbpp').onclick=()=>{P.el.paused?P.el.play():P.el.pause()};
  $('#shbt').onclick=()=>openPlayerUI();
  $('#shbx').onclick=stop;
}
function plSheet(ep){
  const pls=st().pls;
  sheet(`<h3>${T().shPl}</h3>
  ${pls.map((p,i)=>`<div class="setrow" data-i="${i}"><label>${esc(p.name)}</label><span class="gold">${nf(p.items.length)}</span></div>`).join('')}
  <div class="row" style="margin-top:8px"><input id="npl" class="inp" style="flex:1" placeholder="${T().shNewPl}"><button class="btn sm" id="cpl">${T().add||'+'}</button></div>`);
  $('#sheet').querySelectorAll('.setrow').forEach(r=>r.onclick=()=>{pls[+r.dataset.i].items.push({...ep});save();closeSheet()});
  $('#cpl').onclick=()=>{const n=$('#npl').value.trim();if(!n)return;pls.push({name:n,items:[{...ep}]});save();closeSheet()};
}
function sheet(html){const s=$('#sheet');s.innerHTML=`<div class="in">${html}</div>`;s.hidden=false;s.onclick=e=>{if(e.target===s)closeSheet()}}
function closeSheet(){$('#sheet').hidden=true}
// ---------- views ----------
const LCATS=['all','tafsir','aq','prophets','qstories','manners','tawba','pat','rizq','dh','jannah','wor','fam','life'];
const QCATS=['all','life','ft','pat','gr','tawba','rel','dh','love'];
function chips(cats,cur,q){return `<div class="chips">${cats.map(c=>`<button class="chip ${cur===c?'on':''}" data-c="${c}">${T()[(q?'qc_':'lc_')+c]||c}</button>`).join('')}</div>`}
async function viewShaarawy(v){
  try{await data()}catch(e){v.innerHTML=`<div class="err">${T().loadErr}</div>`;return}
  S.shTab=S.shTab||'tafsir';
  v.innerHTML=`
  <div class="shhero"><div class="shh-in">
    <img class="shava" src="${D.photo.url}" alt="" loading="lazy" onerror="this.style.display='none'">
    <div><h1 class="shname">${ar()?'الإمام الشعراوي':'Imam Al-Shaarawy'}</h1>
    <div class="muted" style="font-size:12.5px">${ar()?'محمد متولي الشعراوي (1911–1998) · إمام الدعاة':'Muhammad Metwally Al-Shaarawy (1911–1998)'}</div></div>
  </div>
  <div class="row" style="margin-top:8px"><input id="shq" class="inp" style="flex:1" placeholder="${T().shSearch}"><button class="btn sm" id="shgo">🔍</button></div></div>
  <div class="ptabs" id="shtabs">${['tafsir','lessons','duas','quotes','bio','lib'].map(k=>`<button class="${S.shTab===k?'on':''}" data-k="${k}">${T()['sh_'+k]}</button>`).join('')}</div>
  <div id="shbody"><div class="spin">${T().loading}</div></div>`;
  $('#shtabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.shTab=b.dataset.k;$('#shtabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));drawTab()});
  $('#shgo').onclick=()=>doSearch($('#shq').value.trim());
  $('#shq').onkeydown=e=>{if(e.key==='Enter')doSearch($('#shq').value.trim())};
  drawTab();
}
async function drawTab(){
  const b=$('#shbody');if(!b)return;
  if(S.shTab==='tafsir')return drawTafsir(b);
  if(S.shTab==='lessons')return drawLessons(b);
  if(S.shTab==='duas')return drawDuas(b);
  if(S.shTab==='quotes')return drawQuotes(b);
  if(S.shTab==='bio')return drawBio(b);
  if(S.shTab==='lib')return drawLib(b);
}
// --- tafsir ---
async function drawTafsir(b){
  const sl=await W.surahs().catch(()=>[]);
  const jz=D.tafsir.juzAmma;
  b.innerHTML=`<div class="card" id="shdaily"><div class="spin">${T().loading}</div></div>
  <div class="src" style="margin:8px 0">${T().shTafsirNote}</div>
  <div class="card" style="padding:0">${sl.map((s,i)=>{
    const n=i+1,has=D.tafsir[String(n)];
    return `<div class="setrow mrow2 ${has?'':'dim'}" data-s="${n}"><span>${nf(n)} · ${ar()?s.name:s.englishName}</span><span class="${has?'gold':'muted'}" style="font-size:12px">${has?(ar()?'مرئي + صوتي':'Video + audio'):(n>=78&&jz?(ar()?'صوتي (جزء عمّ)':'Audio (Juz Amma)'):T().shUnavail)}</span></div>`}).join('')}</div>`;
  dailyLesson($('#shdaily'));
  b.querySelectorAll('.mrow2').forEach(e=>e.onclick=()=>openSurahTafsir(+e.dataset.s));
}
async function openSurahTafsir(s){
  const sl=await W.surahs().catch(()=>[]);
  const nm=sl[s-1]?(ar()?sl[s-1].name:sl[s-1].englishName):'';
  const ent=D.tafsir[String(s)];
  const rv=document.getElementById('reader');rv.hidden=false;document.body.style.overflow='hidden';
  if(!ent){
    const jz=D.tafsir.juzAmma;
    rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:17px">${nm}</b><span class="muted">${T().sh_tafsir}</span></div><span style="width:64px"></span></div>
    <div class="rbody" style="padding-bottom:40px">
    <div class="card"><div class="muted" style="font-size:13.5px;line-height:1.9">${s>=78?T().shOnlyJuz:T().shNoTafsir}</div></div>
    ${s>=78?`<button class="btn" id="jzgo" style="width:100%;margin-top:10px">${T().shJuzAmma}</button>`:''}
    </div>`;
    $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
    if(s>=78)$('#jzgo').onclick=()=>openItem(jz.a,{ar:ar()?'تفسير جزء عمّ':'Juz Amma Tafsir',en:'Juz Amma Tafsir'},'audio',nm);
    return;
  }
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:17px">${nm}</b><span class="muted">${T().sh_tafsir}</span></div><span style="width:64px"></span></div>
  <div class="rbody" style="padding-bottom:60px"><div class="ptabs" id="avt"><button data-k="video" class="on">${T().shVideo}</button><button data-k="audio">${T().shAudio}</button></div><div id="epl"><div class="spin">${T().loading}</div></div></div>`;
  $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
  const load=async kind=>{
    $('#avt').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.k===kind));
    $('#epl').innerHTML=`<div class="spin">${T().loading}</div>`;
    try{
      const id=ent[kind==='video'?'v':'a'];
      const md=await meta(id);
      const list=epsOf(md,kind);
      $('#epl').innerHTML=list.map((ep,i)=>{
        const k=ek(id,ep.file),rs=(st().pos[k]||0)>10;
        return `<div class="eprow" data-i="${i}"><span class="epn">${nf(i+1)}</span><div class="ept"><b>${nm}</b><span class="muted">${T().shEp} ${nf(i+1)}${rs?' · '+T().shResume:''}</span></div><span class="epd">${fmtDur(ep.dur)}</span></div>`}).join('')||`<div class="err">${T().shUnavail}</div>`;
      $('#epl').querySelectorAll('.eprow').forEach(r=>r.onclick=()=>{const ep=list[+r.dataset.i];play({k:ek(id,ep.file),item:id,file:ep.file,kind,dur:ep.dur,title:nm+' · '+T().shEp+' '+nf(+r.dataset.i+1),sub:ar()?'تفسير الإمام الشعراوي':'Tafsir Al-Shaarawy'})});
    }catch(e){$('#epl').innerHTML=`<div class="err">${T().loadErr}</div>`}
  };
  $('#avt').querySelectorAll('button').forEach(x=>x.onclick=()=>load(x.dataset.k));
  load('video');
}
async function openItem(id,series,kind,subOverride){
  const rv=document.getElementById('reader');rv.hidden=false;document.body.style.overflow='hidden';
  rv.innerHTML=`<div class="rhead"><button class="btn ghost sm" id="rb">${ar()?'‹ رجوع':'‹ Back'}</button><div class="tt"><b style="font-size:17px">${ar()?series.ar:series.en}</b><span class="muted">${kind==='video'?T().shVideo:T().shAudio}</span></div><span style="width:64px"></span></div>
  <div class="rbody" style="padding-bottom:60px"><div id="epl"><div class="spin">${T().loading}</div></div></div>`;
  $('#rb').onclick=()=>{rv.hidden=true;document.body.style.overflow=''};
  try{
    const md=await meta(id);const list=epsOf(md,kind);
    $('#epl').innerHTML=list.map((ep,i)=>{
      const t=epTitle(series,ep,i),k=ek(id,ep.file),rs=(st().pos[k]||0)>10;
      return `<div class="eprow" data-i="${i}"><span class="epn">${nf(i+1)}</span><div class="ept"><b>${esc(t)}</b><span class="muted">${T().shEp} ${nf(i+1)}${rs?' · '+T().shResume:''}</span></div><span class="epd">${fmtDur(ep.dur)}</span></div>`}).join('')||`<div class="err">${T().shUnavail}</div>`;
    $('#epl').querySelectorAll('.eprow').forEach(r=>r.onclick=()=>{const ep=list[+r.dataset.i];play({k:ek(id,ep.file),item:id,file:ep.file,kind,dur:ep.dur,title:epTitle(series,ep,+r.dataset.i),sub:subOverride||(ar()?series.ar:series.en)})});
  }catch(e){$('#epl').innerHTML=`<div class="err">${T().loadErr}</div>`}
}
async function dailyLesson(el){
  if(!el)return;
  try{
    const sr=D.series[0],md=await meta(sr.id),list=epsOf(md,'audio');
    if(!list.length)throw 0;
    const dayN=Math.floor(Date.now()/864e5),ix=dayN%list.length,ep=list[ix],t=epTitle(sr,ep,ix);
    el.innerHTML=`<div class="row"><b>${T().shDaily}</b><span class="sp"></span><span class="gold" style="font-size:12.5px">${esc(t)}</span></div>
    <div class="muted" style="font-size:12.5px;margin-top:2px">${ar()?sr.ar:sr.en} · ${fmtDur(ep.dur)} · ${T().shDailyNote}</div>
    <div class="row" style="margin-top:8px;gap:8px"><button class="btn sm" id="dlp">▶ ${T().shListen}</button><button class="btn ghost sm" id="dlsh">${T().share}</button></div>`;
    $('#dlp').onclick=()=>play({k:ek(sr.id,ep.file),item:sr.id,file:ep.file,kind:'audio',dur:ep.dur,title:t,sub:ar()?sr.ar:sr.en});
    $('#dlsh').onclick=()=>{const txt=t+' — '+(ar()?sr.ar:sr.en)+'\n'+ARC+'/details/'+sr.id;if(navigator.share)navigator.share({title:t,text:txt}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(txt)};
  }catch(e){el.innerHTML=`<div class="muted" style="font-size:12.5px">${T().shDailyOff}</div>`}
}
// --- lessons ---
let lsnEps=null;
async function lsnLoad(){
  if(lsnEps)return lsnEps;lsnEps=[];
  for(const s of D.series){if(!s.tcat)continue;
    try{const md=await meta(s.id);epsOf(md,s.kind).forEach((ep,i)=>{const stem=ep.file.replace(/\.(mp3|mp4)$/i,'');const k=Object.keys(s.tcat).find(k=>stem.includes(k));if(k)lsnEps.push({ep,i,s,cat:s.tcat[k]})})}catch(e){}
  }
  return lsnEps;
}
async function drawLessons(b,cat){
  cat=cat||'all';
  b.innerHTML=chips(LCATS,cat)+`<div class="spin">${T().loading}</div>`;
  const eps=await lsnLoad();
  let h=chips(LCATS,cat),n=0;
  if(cat==='tafsir'){h+=`<div class="card serow" id="gotaf"><div class="row"><div style="flex:1"><b>${T().sh_tafsir}</b><div class="muted" style="font-size:12.5px">${T().lc_goTafsir}</div></div><span class="gold">‹</span></div></div>`;n++}
  D.series.forEach((s,i)=>{
    if(s.tcat)return;
    if(cat!=='all'&&s.cat!==cat)return;n++;
    h+=`<div class="card serow" data-i="${i}"><div class="row"><div style="flex:1"><b>${ar()?s.ar:s.en}</b><div class="muted" style="font-size:12.5px">${T()['lc_'+s.cat]} · ${s.kind==='video'?T().shVideo:T().shAudio}</div></div><span class="gold">‹</span></div></div>`;
  });
  eps.forEach((x,j)=>{
    if(cat!=='all'&&x.cat!==cat)return;n++;
    const k=ek(x.s.id,x.ep.file),rs=(st().pos[k]||0)>10;
    h+=`<div class="eprow" data-j="${j}"><span class="epn">${nf(j+1)}</span><div class="ept"><b>${esc(epTitle(x.s,x.ep,x.i))}</b><span class="muted">${ar()?x.s.ar:x.s.en} · ${T()['lc_'+x.cat]}${rs?' · '+T().shResume:''}</span></div><span class="epd">${fmtDur(x.ep.dur)}</span></div>`;
  });
  if(!n)h+=`<div class="card"><div class="muted" style="font-size:13.5px;line-height:1.9">${T().lc_empty}</div></div>`;
  h+=`<div class="src" style="margin-top:10px">${T().shSrcNote}</div>`;
  b.innerHTML=h;
  b.querySelectorAll('.chip').forEach(c=>c.onclick=()=>drawLessons(b,c.dataset.c));
  b.querySelectorAll('.serow[data-i]').forEach(r=>r.onclick=()=>openItem(D.series[+r.dataset.i].id,D.series[+r.dataset.i],D.series[+r.dataset.i].kind));
  b.querySelectorAll('.eprow').forEach(r=>r.onclick=()=>{const x=eps[+r.dataset.j];play({k:ek(x.s.id,x.ep.file),item:x.s.id,file:x.ep.file,kind:x.s.kind,dur:x.ep.dur,title:epTitle(x.s,x.ep,x.i),sub:ar()?x.s.ar:x.s.en})});
  const gt=$('#gotaf');if(gt)gt.onclick=()=>{S.shTab='tafsir';W.render()};
}
// --- duas ---
async function drawDuas(b){
  b.innerHTML=`<div class="spin">${T().loading}</div>`;
  let qs=[];
  try{
    const sns=[...new Set(D.quranDuas.map(r=>r[0]))],tx={};
    for(let i=0;i<sns.length;i+=4)await Promise.all(sns.slice(i,i+4).map(async s=>{try{tx[s]=(await W.fetchEd('surah',s,'quran-uthmani')).ayahs}catch(e){}}));
    qs=D.quranDuas.map(([s,a])=>({s,a,t:(tx[s]&&tx[s][a-1]?tx[s][a-1].text:'').replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/,'')}));
  }catch(e){}
  const adk=W.adkData?await W.adkData().catch(()=>null):null;
  b.innerHTML=`
  <div class="src" style="margin-bottom:8px">${T().shDuaNote}</div>
  <h2 class="sh2">${T().shDuaHim}</h2>
  <div class="src" style="margin:4px 0 8px">${T().shDuaHimNote}</div>
  ${D.adDuas.map(d=>`<div class="card qcard"><div class="ar" style="font-size:19px;line-height:2">${esc(d.t)}</div><div class="ref">${T()['qsrc_'+d.s]}</div></div>`).join('')}
  <div class="card"><b>${T().shDuaRec}</b><div class="muted" style="font-size:12.5px;margin:4px 0 8px">${T().shDuaRecNote}</div><div id="drec"><div class="spin">${T().loading}</div></div></div>
  <h2 class="sh2">${T().shDuaQuran}</h2>
  ${qs.map((q,i)=>`<div class="card qcard" data-i="${i}"><div class="ar" style="font-family:var(--quran);font-size:20px;line-height:2">${esc(q.t)}</div><div class="ref">${nf(q.s)}:${nf(q.a)}</div></div>`).join('')}
  <h2 class="sh2">${T().shDuaNabawi}</h2>
  <div class="src" style="margin:4px 0 8px">${T().shDuaNabNote}</div>
  <div id="nab">${adk?adk.slice(0,8).map((c,i)=>`<div class="setrow mrow2" data-i="${i}"><span>${esc(c.c)}</span><span class="gold">‹</span></div>`).join(''):''}</div>
  <div class="src" style="margin-top:8px">${T().shDuaNabMore}</div>`;
  b.querySelectorAll('.qcard').forEach(c=>c.onclick=()=>{const q=qs[+c.dataset.i];if(q&&q.t)W.openReader({type:'surah',id:q.s,focus:q.a})});
  if(adk)b.querySelectorAll('#nab .mrow2').forEach(r=>r.onclick=()=>W.openAdk(adk[+r.dataset.i]));
  try{
    const md=await meta(D.doaaRec.id),list=epsOf(md,'audio');
    const dr=$('#drec');if(!dr)return;
    dr.innerHTML=list.map((ep,i)=>`<div class="eprow" data-i="${i}"><span class="epn">${nf(i+1)}</span><div class="ept"><b>${T().shDuaRecEp} ${nf(i+1)}</b><span class="muted">${T().shDuaRecEp2}</span></div><span class="epd">${fmtDur(ep.dur)}</span></div>`).join('');
    dr.querySelectorAll('.eprow').forEach(r=>r.onclick=()=>{const ep=list[+r.dataset.i];play({k:ek(D.doaaRec.id,ep.file),item:D.doaaRec.id,file:ep.file,kind:'audio',dur:ep.dur,title:T().shDuaRecEp+' '+nf(+r.dataset.i+1),sub:T().shDuaHim})});
  }catch(e){const dr=$('#drec');if(dr)dr.innerHTML=`<div class="muted" style="font-size:12.5px">${T().loadErr}</div>`}
}
// --- quotes ---
function drawQuotes(b,cat){
  cat=cat||'all';
  const cats=QCATS.filter(c=>c==='all'||D.quotes.some(q=>q.c===c));
  const list=D.quotes.filter(q=>cat==='all'||q.c===cat);
  b.innerHTML=chips(cats,cat,true)+
  list.map((q,i)=>`<div class="card qcard"><div class="ar" style="font-size:19px;line-height:2">❝ ${esc(q.t)} ❞</div><div class="row" style="margin-top:6px"><span class="ref">${T()['qc_'+q.c]} · ${T()['qsrc_'+q.s]}</span><span class="sp"></span><button class="btn ghost sm qsh" data-i="${i}">↗</button></div></div>`).join('')+
  `<div class="src" style="margin-top:10px">${T().shQuoteNote}</div>`;
  b.querySelectorAll('.chip').forEach(c=>c.onclick=()=>drawQuotes(b,c.dataset.c));
  b.querySelectorAll('.qsh').forEach(btn=>btn.onclick=ev=>{ev.stopPropagation();const q=list[+btn.dataset.i];const txt='❝'+q.t+'❞ — '+(ar()?'الإمام الشعراوي':'Al-Shaarawy');if(navigator.share)navigator.share({text:txt}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(txt)});
}
// --- bio ---
function drawBio(b){
  b.innerHTML=`<div class="card" style="text-align:center"><img src="${D.photo.url}" style="width:150px;border-radius:12px;border:1px solid var(--line)" loading="lazy" onerror="this.parentElement.style.display='none'"><div class="muted" style="font-size:11.5px;margin-top:6px">${T().shPhotoCr}</div></div>
  ${D.bio.map(x=>`<div class="card"><b>${esc(x.h)}</b><p class="muted" style="font-size:13.5px;line-height:1.9;margin:6px 0 0">${esc(x.p)}</p></div>`).join('')}
  <div class="src" style="margin-top:8px">${T().shBioSrc}</div>
  <a class="src" style="display:block;margin-top:4px;color:var(--gold)" href="https://ar.wikipedia.org/wiki/%D9%85%D8%AD%D9%85%D8%AF_%D9%85%D8%AA%D9%88%D9%84%D9%8A_%D8%A7%D9%84%D8%B4%D8%B9%D8%B1%D8%A7%D9%88%D9%8A" target="_blank" rel="noopener">${T().shBioMore}</a>`;
}
// --- library (fav/history/playlists) ---
function drawLib(b){
  const s=st();
  const epRow=ep=>`<div class="eprow" data-k="${esc(ep.k)}"><span class="epn">▶</span><div class="ept"><b>${esc(ep.title)}</b><span class="muted">${esc(ep.sub||'')}</span></div><span class="epd">${fmtDur(ep.dur)}</span></div>`;
  b.innerHTML=`
  <h2 class="sh2">${T().shFav}</h2>
  ${Object.values(s.fav).length?Object.values(s.fav).map(epRow).join(''):`<div class="muted" style="font-size:13px">${T().shNone}</div>`}
  <h2 class="sh2">${T().shHist}</h2>
  ${s.hist.length?s.hist.slice(0,20).map(epRow).join(''):`<div class="muted" style="font-size:13px">${T().shNone}</div>`}
  <h2 class="sh2">${T().shPl}</h2>
  ${s.pls.map((p,i)=>`<div class="card"><div class="row"><b>${esc(p.name)}</b><span class="sp"></span><button class="btn ghost sm" data-del="${i}">🗑</button></div>${p.items.map(epRow).join('')}</div>`).join('')||`<div class="muted" style="font-size:13px">${T().shNone}</div>`}`;
  b.querySelectorAll('.eprow').forEach(r=>r.onclick=()=>{
    const k=r.dataset.k;const ep=s.fav[k]||s.hist.find(x=>x.k===k)||s.pls.flatMap(p=>p.items).find(x=>x.k===k);
    if(ep)play({...ep});
  });
  b.querySelectorAll('[data-del]').forEach(x=>x.onclick=ev=>{ev.stopPropagation();s.pls.splice(+x.dataset.del,1);save();drawLib(b)});
}
// --- search ---
async function doSearch(q){
  if(!q)return;
  const b=$('#shbody');if(!b)return;
  const ql=q.toLowerCase(),out=[];
  const sl=await W.surahs().catch(()=>[]);
  sl.forEach((s,i)=>{if(s.name.includes(q)||s.englishName.toLowerCase().includes(ql))out.push({t:`${T().sh_tafsir}: ${ar()?s.name:s.englishName}`,fn:()=>openSurahTafsir(i+1)})});
  D.series.forEach(s=>{if(s.ar.includes(q)||s.en.toLowerCase().includes(ql))out.push({t:(ar()?s.ar:s.en)+' · '+T()['lc_'+s.cat],fn:()=>openItem(s.id,s,s.kind)})});
  D.series.forEach(s=>{if(s.titles)Object.values(s.titles).forEach(t=>{if(t.includes(q))out.push({t:t+' · '+(ar()?s.ar:s.en),fn:()=>openItem(s.id,s,s.kind)})})});
  D.quotes.forEach(qt=>{if(qt.t.includes(q))out.push({t:'❝'+qt.t+'❞',fn:()=>{S.shTab='quotes';W.render()}})});
  D.adDuas.forEach(dt=>{if(dt.t.includes(q))out.push({t:dt.t.slice(0,60)+'… · '+T().shDuaHim,fn:()=>{S.shTab='duas';W.render()}})});
  b.innerHTML=`<h2 class="sh2">${T().shResults} (${nf(out.length)})</h2>`+
  (out.length?out.map((o,i)=>`<div class="setrow mrow2" data-i="${i}"><span style="font-size:14px">${esc(o.t)}</span><span class="gold">‹</span></div>`).join(''):`<div class="muted">${T().shNoRes}</div>`);
  b.querySelectorAll('.mrow2').forEach(r=>r.onclick=()=>out[+r.dataset.i].fn());
}
window.SH={view:viewShaarawy,stop,miniDraw};
})();
