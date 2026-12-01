/* Pouki's World — one script for every page. Content comes from the Google Sheet (live),
   then the copy saved in this browser, then the files in /data (so the site never looks empty). */
const API='https://script.google.com/macros/s/AKfycbzOJll7AnychIsmdbDGspuZKWi6ImjkV54yWcc7DUualfvXG9ZvWry9KFO-6HwMZ2SY/exec';
const GA_ID='G-HLLBL7TF9V';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WORLDS={village:{n:"Pouki's Village",e:'🌿'},forest:{n:'The Forest',e:'🌲'},underwater:{n:'Sunlake Bottom',e:'🌊'},mountain:{n:'The Mountain',e:'⛰️'}};
const SOCIAL=[['tiktok','TikTok','https://www.tiktok.com/@poukisworld'],['instagram','Instagram','https://www.instagram.com/poukisworld/'],['youtube','YouTube','https://www.youtube.com/@poukisworld26'],['soundcloud','SoundCloud','https://soundcloud.com/poukis-world'],['pinterest','Pinterest','https://gr.pinterest.com/poukisworld/'],['tumblr','Tumblr','https://www.tumblr.com/blog/poukisworld'],['kofi','Ko-fi','https://ko-fi.com/poukisworld'],['newsletter','Newsletter','https://poukis-world-newsletter.beehiiv.com/'],['cozy','Cozy Corner','https://poukarini.neocities.org']];
const NAV=[['index.html','Pouki’s World','home'],['index.html#diary','Diary'],['index.html#music','Music'],['index.html#videos','Videos'],['journal.html','Journal'],['index.html#thoughts','Thoughts'],['index.html#routine','Daily life'],['index.html#animals','Animals'],['index.html#map','Village'],['books.html','Books']];

/* ---------- data: show what we already have instantly, refresh from the Google Sheet in the background ---------- */
const local=tab=>{ try{const c=JSON.parse(localStorage.getItem('pw:'+tab)); if(c&&c.length) return c}catch{} return tab==='places'?[]:((window.PW_DATA&&PW_DATA[tab])||[]) };
async function live(tab){ try{const j=await (await fetch(API+'?tab='+encodeURIComponent(tab))).json(); if(Array.isArray(j)&&j.length){try{localStorage.setItem('pw:'+tab,JSON.stringify(j))}catch{} return j}}catch{} return null }
function watch(tabs,render){ const D={}; tabs.forEach(t=>D[t]=local(t)); const go=()=>{try{render(D)}catch(e){console.warn(e)}}; go(); let q=0;
  tabs.forEach(t=>live(t).then(r=>{ if(r&&JSON.stringify(r)!==JSON.stringify(D[t])){D[t]=r; cancelAnimationFrame(q); q=requestAnimationFrame(go)} })) }
function mergePlaces(rows){
  const base=JSON.parse(JSON.stringify(PW_DATA.places));
  rows.forEach(r=>{ if(!r.id) return;
    const tiles=[1,2,3,4,5].map(i=>r['tile'+i]).filter(Boolean), spot=['left','top','w','h'].map(k=>parseFloat(r[k]));
    const p=base.find(b=>b.id===r.id)||(base.push({id:r.id,world:'village',tiles:[],spot:[]}),base[base.length-1]);
    for(const k of['world','emoji','title','poem','tag','image']) if(r[k]) p[k]=r[k];
    if(tiles.length) p.tiles=tiles; if(spot.every(n=>!isNaN(n))) p.spot=spot; });
  return base;
}
const season=()=>['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()];
const jimg=v=>{ if(!v) return ''; const d=v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/); if(d) return `https://drive.google.com/thumbnail?id=${d[1]}&sz=w900`; return (/^(https?:|data:)/.test(v)||v.includes('/'))?v:'img/journal/'+v };

/* ---------- cookies: nothing from Google/YouTube/SoundCloud loads before a choice ---------- */
function ga(){ if(window.__ga) return; window.__ga=1; const s=document.createElement('script'); s.async=1; s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID; document.head.append(s);
  window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments)}; gtag('js',new Date()); gtag('config',GA_ID,{anonymize_ip:true}); }
const consent=()=>{try{return localStorage.getItem('pw:consent')}catch{return null}};
function setConsent(v){ try{localStorage.setItem('pw:consent',v)}catch{} $('.cookie')?.remove(); if(v==='yes'){ga(); $('#scBtn')?.click()} }
function cookieBanner(){
  if(consent()==='yes') ga();
  if(consent()) return;
  const d=document.createElement('div'); d.className='cookie'; d.setAttribute('role','dialog'); d.setAttribute('aria-label','Cookies');
  d.innerHTML='<img src="img/s/bee.png" alt=""><p>Hello! 🍪 This little world uses cookies to count visitors (Google Analytics) and to play music and videos. Is that okay?</p><button id="ck1">Yes, okay</button><button class="no" id="ck0">No thanks</button>';
  document.body.append(d); $('#ck1').onclick=()=>setConsent('yes'); $('#ck0').onclick=()=>setConsent('no');
}

/* ---------- shared bits ---------- */
function chrome(){
  document.body.insertAdjacentHTML('afterbegin','<nav class="nav" aria-label="Main">'+NAV.map(([h,t,c])=>`<a href="${h}" class="${c||''}">${t}</a>`).join('')+'</nav>');
  cookieBanner();
  const onHome=/(^|\/)(index\.html)?$/.test(location.pathname);
  watch(['projects'],D=>{ const has=specialItems(D.projects).length>0, ex=$('.nav a[data-sp]'); if(has&&!ex) $('.nav').insertAdjacentHTML('beforeend',`<a data-sp="1" href="${onHome?'':'index.html'}#projects">Special moments</a>`); if(!has&&ex) ex.remove() });
}
const social=(set={})=>SOCIAL.map(([i,n,u])=>{
  if(i==='kofi'){ const url=(set.kofi||'').trim();   /* empty = "later": the cup stays, but goes nowhere */
    if(!url) return `<button class="later" type="button" aria-label="Ko-fi: coming later" data-tip="${esc(set.later_text||'Coming later · the kettle is still warming up ♡')}"><img src="img/s/kofi.png" alt="Ko-fi, coming later"></button>`; u=url }
  return `<a href="${u}" target="_blank" rel="noopener" aria-label="${n}" title="${n}"><img src="img/s/${i}.png" alt="${n}"></a>` }).join('');
function lightbox(sel){ const lb=document.createElement('div'); lb.className='lb'; document.body.append(lb); lb.onclick=()=>lb.classList.remove('on');
  $(sel).onclick=()=>{lb.innerHTML=`<img src="${$(sel+' img').src}" alt="">`; lb.classList.add('on')}; }
const spots=(list)=>list.filter(p=>p.spot?.length===4).map(p=>`<a class="spot" href="place.html?id=${p.id}" style="left:${p.spot[0]}%;top:${p.spot[1]}%;width:${p.spot[2]}%;height:${p.spot[3]}%"><span>${esc(p.title)}</span></a>`).join('');

/* ---------- special moments: who is visible right now (shared by the shelf and the menu) ---------- */
function specialItems(rows){
  const now=new Date(), DAY=864e5, d=x=>{ if(!x) return null; x=String(x).replace(/\s*\(.*\)\s*$/,'').trim(); const t=/^\d{4}-\d{2}-\d{2}$/.test(x)?new Date(x+'T00:00:00'):new Date(x); return isNaN(t)?null:t };
  const DEMO=(new URLSearchParams(location.search).get('demo')==='1'&&document.getElementById('projects'))?[{title:'Christmas Corner',desc:'A cozy winter story is on its way.',link:'#',image:'🎄',from:new Date(Date.now()+DAY).toISOString().slice(0,10),until:'2099-01-01'},{title:'Summer Picnic',desc:'Open right now (example).',link:'#',image:'🧺',from:'2020-01-01',until:'2099-01-01'},{title:'Halloween Night',desc:'This one is over, but remembered.',link:'#',image:'🎃',from:'2026-10-25',until:'2026-11-01'},{title:'Spring Surprise',desc:'Not yet. You will not even see it.',link:'#',image:'🌸',from:'2027-03-01',until:'2027-03-20'}]:[];
  return (DEMO.length?DEMO:rows).map(p=>{const f=d(p.from),u=d(p.until),td=p.teaser_days===undefined||p.teaser_days===''||isNaN(+p.teaser_days)?2:+p.teaser_days,end=u?new Date(u.getTime()+DAY):null;
        const st=f&&now<f?((f-now)<=td*DAY?'soon':'hidden'):(end&&now>=end?'past':'live'); return {...p,st,f,u}}).filter(p=>p.st!=='hidden').sort((x,y)=>['live','soon','past'].indexOf(x.st)-['live','soon','past'].indexOf(y.st));
}

/* ---------- home ---------- */
function home(){
  chrome(); sunflowers();
  const h=new Date().getHours(), tod=h>=5&&h<9?'morning':h<17&&h>=9?'day':h>=17&&h<20?'sunset':'night';
  $('.hero').style.backgroundImage=`url(img/sky-${tod}.webp)`; if(tod==='night') document.body.classList.add('night');
  $('.fly-box').innerHTML=[1,2,3,1,2,3].map((n,i)=>`<img class="fly" src="img/s/firefly${n}.png" alt="" style="left:${8+i*16}%;top:${18+(i*37)%40}%;animation-delay:${i*.8}s">`).join('');
  $('#foot-social').innerHTML=social();
  $('#cookieReset').onclick=e=>{e.preventDefault(); try{localStorage.removeItem('pw:consent')}catch{} location.reload()};
  $('#vidD').onclose=()=>$('#vidD .inner').innerHTML='';
  watch(['diary','thoughts','videos','routine','animals','Pouki 365 Journal','settings','places','projects'],D=>{
    const T=f=>{try{f()}catch(e){console.warn(e)}}, set={}; D.settings.forEach(r=>set[r.key]=r.value);
    T(()=>$('.tagline').textContent=set.tagline||''); T(()=>$('#foot-social').innerHTML=social(set));
    T(()=>$('#diaryG').innerHTML=D.diary.slice(-6).reverse().map(d=>`<article class="pola"><div class="emo">${esc(d.emoji)}</div><div class="meta">${esc(d.date)}</div><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p>${d.tag?`<span class="tag">${esc(d.tag)}</span>`:''}</article>`).join('')||'<p class="empty">The first page is still blank. 🌱</p>');
    T(()=>{const mp=$('#scBox'); if(mp.dataset.done) return; mp.dataset.done=1; const frame=u=>`<iframe title="Pouki on SoundCloud" width="100%" height="450" style="border:0" allow="autoplay" loading="lazy" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(u||'https://soundcloud.com/poukis-world')}&color=%237ddfc3&visual=true&show_comments=false"></iframe>`;
      mp.innerHTML=consent()==='yes'?frame(set.soundcloud):`<button class="btn" id="scBtn">▶ Load the music player</button><p class="note" style="margin-top:.8rem">The player is from SoundCloud, so it loads only when you press the button.</p>`;
      if($('#scBtn')) $('#scBtn').onclick=()=>{mp.innerHTML=frame(set.soundcloud)};});
    T(()=>{const yid=u=>((u||'').match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)||[])[1];
      $('#vidG').innerHTML=D.videos.map((v,i)=>{const sh=/shorts/.test(v.url), tag=sh?`a href="${esc(v.url)}" target="_blank" rel="noopener"`:`button data-i="${i}"`;
        return `<${tag} class="pola" style="display:block;text-decoration:none"><div class="thumb" style="background-image:url(https://i.ytimg.com/vi/${yid(v.url)}/mqdefault.jpg)"></div><h3>${esc(v.emoji)} ${esc(v.title)}</h3><p>${esc(v.desc)}</p><span class="meta">${esc(v.views)} views</span></${sh?'a':'button'}>`}).join('')||'<p class="empty">Videos are coming soon. 🎬</p>';
      $$('#vidG button').forEach(b=>b.onclick=()=>{const v=D.videos[b.dataset.i]; $('#vidD .inner').innerHTML=`<iframe width="100%" style="aspect-ratio:16/9;border:0" allowfullscreen title="${esc(v.title)}" src="https://www.youtube-nocookie.com/embed/${yid(v.url)}?autoplay=1"></iframe>`; $('#vidD').showModal()});});
    T(()=>{const done=D['Pouki 365 Journal'].filter(r=>r.img||r.caption).slice(-3).reverse();
      $('#jTease').innerHTML=done.map(r=>`<a class="pola" href="journal.html" style="text-decoration:none">${r.img?`<div class="thumb noplay" style="background-image:url(${esc(encodeURI(jimg(r.img)))})"></div>`:''}<span class="meta">Day ${esc(r.day)}</span><p>${esc(r.caption)}</p></a>`).join('')||'<p class="empty">365 days, one little page each. The first page is coming soon. 🌱</p>';});
    T(()=>{const pi=t=>`<div class="pi">${esc(t.text)}<small>${esc(t.meta)}</small></div>`;
      $('#notes').innerHTML=D.thoughts.slice(-6).reverse().map(pi).join('')||'<p class="empty">No thoughts yet. 💭</p>';
      $('#archBtn').onclick=()=>{$('#archG').innerHTML=D.thoughts.slice().reverse().map(pi).join(''); $('#archD').showModal()};});
    T(()=>$('#routineL').innerHTML=D.routine.map(r=>`<div class="ri">${r.image?`<img class="ric" src="img/r/${esc(r.image)}" alt="">`:`<div class="e">${esc(r.emoji)}</div>`}<h3>${esc(r.title)}</h3><time>${esc(r.time)}</time><p>${esc(r.text)}</p></div>`).join(''));
    T(()=>{$('#animalG').innerHTML=D.animals.filter(a=>String(a.show||'').toLowerCase()!=='no').map(a=>`<button class="an">${a.image?`<img class="pic" src="img/a/${esc(a.image)}" alt="">`:`<span class="e">${esc(a.emoji)}</span>`}<b>${esc(a.name)}</b><small>${esc(a.tag)}</small><span class="fact">${esc(a.fact)}</span></button>`).join('');
      $$('.an').forEach(b=>b.onclick=()=>{const o=b.classList.contains('on'); $$('.an').forEach(x=>x.classList.remove('on')); if(!o) b.classList.add('on')});});
    T(()=>{const pl=mergePlaces(D.places); $('#mapImg').src=`img/maps/${season()}.webp`; $('#spots').innerHTML=spots(pl.filter(p=>p.world==='village'));
      $('#portals').innerHTML=['forest','underwater','mountain'].map(w=>`<a class="pola" href="world.html?w=${w}" style="text-decoration:none"><img src="img/maps/${w}.webp" alt=""><h3 style="margin-top:.7rem">${WORLDS[w].e} ${WORLDS[w].n}</h3></a>`).join('');});
    T(()=>{ /* special moments shelf: hidden until a couple of days before, open while it runs, dim again afterwards (kept as a memory) */
      const now=new Date(), DAY=864e5, fmt=t=>t.toLocaleDateString('en-GB',{day:'numeric',month:'short'}), items=specialItems(D.projects);
      $('#projects').hidden=!items.length;
      $('#projG').innerHTML=items.map(p=>{const art=p.image&&/\.(webp|png|jpg)$/i.test(p.image)?`<img class="pic" src="img/p/${esc(p.image)}" alt="">`:`<div class="emo big">${esc(p.image||'✨')}</div>`, body=`${art}<h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>`;
        if(p.st==='live'&&!p.link) return `<div class="pola proj"><span class="new">NEW</span>${body}<span class="tag">✨ happening now</span></div>`;
        if(p.st==='live') return `<a class="pola proj" href="${esc(p.link)}"${/^https?:/.test(p.link)?' target="_blank" rel="noopener"':''} style="text-decoration:none"><span class="new">NEW</span>${body}</a>`;
        if(p.st==='soon') return `<div class="pola proj locked" aria-label="Coming soon">${body}<span class="tag">🔒 opens in ${Math.max(1,Math.ceil((p.f-now)/DAY))} day${Math.ceil((p.f-now)/DAY)>1?'s':''}</span></div>`;
        return `<div class="pola proj locked past" aria-label="Finished">${body}<span class="tag">🌙 was open until ${fmt(p.u)}</span></div>`}).join('');});
  });
}

/* ---------- sunflower jar + gifts ---------- */
function sunflowers(){
  let gifts=local('gifts').map(g=>({...g,at:+g.at})), set={}; local('settings').forEach(r=>set[r.key]=r.value);
  live('gifts').then(r=>{if(r) gifts=r.map(g=>({...g,at:+g.at}))}); live('settings').then(r=>{if(r) r.forEach(x=>set[x.key]=x.value)});
  let n=+(localStorage.getItem('pw:sf')||0); const q=new URLSearchParams(location.search).get('sf'); if(q!==null&&!isNaN(q)){n=Math.max(0,Math.min(100,+q)); try{localStorage.setItem('pw:sf',n)}catch{}}
  const b=$('#sf'), jar=()=>{ $('#sfN').textContent=n; $('#jar').src=`img/j/jar${n===0?0:n<34?1:n<100?2:3}.webp` }; jar(); b.onmousedown=e=>e.preventDefault();
  b.onclick=()=>{ n=n>=100?1:n+1; try{localStorage.setItem('pw:sf',n)}catch{} jar(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    const s=document.createElement('img'); s.src='img/s/sunflower.png'; s.className='rise'; s.alt=''; s.style.right=(2+Math.random()*3)+'rem'; document.body.append(s); setTimeout(()=>s.remove(),2000);
    const g=gifts.find(x=>x.at===n); if(g) gift(g) };
  function gift(g){ const d=$('#giftD');
    d.innerHTML=(g.image?`<img class="gimg" src="img/g/${esc(g.image)}" alt="">`:`<div class="big">${esc(g.item)}</div>`)+`<h3>You collected ${g.at} sunflowers!</h3><p style="margin:.6rem 0">${esc(g.msg)}</p>`+
      (g.type==='letter'?`<div class="letter">${esc(set.letter)}</div>`:'')+(g.type==='secret'?'<a class="btn" href="maze-game.html">✨ Open it ✨</a>':'')+'<button class="btn" id="giftX">Thank you</button>';
    $('#giftX').onclick=()=>d.close(); d.showModal(); }
}

/* ---------- a single place ---------- */
function place(){
  chrome(); const id=new URLSearchParams(location.search).get('id'), box=$('#place');
  watch(['places'],D=>{ const all=mergePlaces(D.places), p=all.find(x=>x.id===id);
    if(!p){box.innerHTML='<h1>This path is not on the map yet.</h1><p class="poem"><a href="index.html">Back to the village</a></p>'; return}
    document.title=`${p.title} · Pouki's World`; const w=WORLDS[p.world]||WORLDS.village, same=all.filter(x=>x.world===p.world);
    box.innerHTML=`<div class="photo" id="ph"><img src="img/places/${esc(p.image)}" alt="${esc(p.title)}"></div><h1>${esc(p.emoji)} ${esc(p.title)}</h1><p class="poem">${esc(p.poem)}</p><p class="tagl">${esc(p.tag)}</p>
    <div class="tiles">${p.tiles.map(t=>{const[e,l,v]=t.split('|');return `<div class="tile"><div class="e">${esc(e)}</div><b>${esc(l)}</b><span>${esc(v)}</span></div>`}).join('')}</div>
    <div class="pager"><a href="world.html?w=${p.world}">🗺️ ${w.n}</a>${same.map(x=>`<a href="place.html?id=${x.id}" class="${x.id===p.id?'cur':''}">${esc(x.emoji)} ${esc(x.title)}</a>`).join('')}</div>`;
    lightbox('#ph'); });
}

/* ---------- a world map ---------- */
function world(){
  chrome(); const k=new URLSearchParams(location.search).get('w')||'village', w=WORLDS[k]||WORLDS.village;
  document.title=`${w.n} · Pouki's World`; $('#wTitle').textContent=`${w.e} ${w.n}`; $('#wImg').src=`img/maps/${k==='village'?season():k}.webp`;
  watch(['places'],D=>{ const here=mergePlaces(D.places).filter(p=>p.world===k); $('#wSpots').innerHTML=spots(here);
    $('#wList').innerHTML=here.map(p=>`<a href="place.html?id=${p.id}">${esc(p.emoji)} ${esc(p.title)}</a>`).join('')+Object.keys(WORLDS).filter(x=>x!==k).map(x=>`<a href="world.html?w=${x}">${WORLDS[x].e} ${WORLDS[x].n}</a>`).join(''); });
}

/* ---------- the 365 journal: each day shows your photo, a sticker you pick by name, or an emoji ---------- */
function dayArt(r){
  if(r.img) return {photo:jimg(r.img)};
  const v=(r.icon||'').trim(), k=v.toLowerCase();
  if(v){ if((window.DAY_ICONS||[]).includes(k)) return {sticker:`img/d/${k}.webp`}; if(/\.(webp|png|jpg)$/i.test(v)) return {sticker:`img/d/${v}`}; return {emoji:v} }
  return {sticker:'img/d/sunflower.webp'};
}
function journal(){
  chrome(); const dlg=$('#jD');
  watch(['Pouki 365 Journal'],D=>{ const by={}; const dm=new URLSearchParams(location.search).get('demo'), rows=D['Pouki 365 Journal'].slice();
    if(dm==='1') {const L='https://www.instagram.com/poukisworld/'; rows.push({day:'1',icon:'snail',caption:'A slow, lovely morning.',link_insta:L},{day:'2',icon:'coffee',caption:'Coffee first, everything else later.',link_insta:L},{day:'3',img:'img/places/lake.webp',caption:'The photo from your post becomes the tile.',link_insta:L},{day:'4',icon:'🍞',caption:'Any emoji works too (no link on this day).'},{day:'5',icon:'bee',caption:'Buzzing day.',link_insta:L},{day:'7',icon:'mushroom',caption:'Rain, and mushrooms.',link_insta:L},{day:'8',img:'img/places/market.webp',caption:'Another photo.'},{day:'10',icon:'oven',caption:'Fresh bread.',link_insta:L})}
    else if(dm) rows.unshift({day:'1',caption:'Demo day: this is how a day opens.',link_insta:dm});
    rows.forEach(r=>{const d=parseInt(r.day); if(d) by[d]=r});
    const on=d=>by[d]&&(by[d].img||by[d].icon||by[d].caption||by[d].link_insta), n=Array.from({length:365},(_,i)=>i+1).filter(on).length;
    $('#jCount').textContent=n; $('#jBar').style.width=(n/365*100)+'%';
    $('#jGrid').innerHTML=Array.from({length:365},(_,i)=>{const d=i+1; if(!on(d)) return `<div class="jd"><b>${d}</b></div>`; const A=dayArt(by[d]);
      return `<button class="jd on ${A.photo?'ph':'st'}" data-d="${d}" aria-label="Day ${d}" >${A.photo?`<img class="jp" src="${esc(A.photo)}" alt="" loading="lazy">`:''}${A.sticker?`<img class="ji" src="${esc(A.sticker)}" alt="">`:''}${A.emoji?`<span class="je">${esc(A.emoji)}</span>`:''}${by[d].link_insta?'<img class="ig" src="img/s/instagram.png" alt="Instagram">':''}<b>${d}</b></button>`}).join('');
    $$('.jd.on').forEach(b=>b.onclick=()=>{ const r=by[b.dataset.d], A=dayArt(r), m=(r.link_insta||'').match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/);
      dlg.innerHTML=`<h3>Day ${esc(r.day)}</h3>`+(A.photo?`<img src="${esc(A.photo)}" alt="" style="margin:.8rem auto;max-height:55vh;border:8px solid #fffdf8;box-shadow:var(--shadow)">`:A.sticker?`<img class="gimg" src="${esc(A.sticker)}" alt="">`:`<div class="big">${esc(A.emoji)}</div>`)+`<p>${esc(r.caption)}</p>`+(r.link_insta?`<a class="btn" href="${esc(r.link_insta)}" target="_blank" rel="noopener">📷 Open on Instagram</a>`:'')+(m?`<button class="btn alt" id="igBtn">👀 Show the post here</button>`:'')+`<div id="igBox"></div><button class="btn" id="jX">Close</button>`;
      if(m) $('#igBtn').onclick=e=>{ $('#igBox').innerHTML=`<iframe src="https://www.instagram.com/${m[1]}/${m[2]}/embed" style="width:100%;height:520px;border:0;margin-top:1rem" loading="lazy" title="Instagram post"></iframe>`; e.target.remove() };
      $('#jX').onclick=()=>dlg.close(); dlg.showModal() }); });
}

/* ---------- the list of sticker names ---------- */
async function copyText(t){ try{ await navigator.clipboard.writeText(t); return true }catch{ try{ const ta=document.createElement('textarea'); ta.value=t; ta.style.cssText='position:fixed;opacity:0'; document.body.append(ta); ta.select(); const ok=document.execCommand('copy'); ta.remove(); return ok }catch{ return false } } }
function icons(){ chrome(); $('#iconG').innerHTML=(window.DAY_ICONS||[]).map(n=>`<button class="an" data-n="${n}"><img class="pic" src="img/d/${n}.webp" alt=""><b>${n}</b></button>`).join('');
  $$('#iconG .an').forEach(b=>b.onclick=async()=>{ const n=b.dataset.n, ok=await copyText(n); $('#iconMsg').innerHTML=ok?`Copied <b>${n}</b>. Paste it in the <i>icon</i> cell.`:`Select and copy this name: <span class="stk">${n}</span>` }) }

/* ---------- books ---------- */
function book(){
  chrome(); const pages=PW_BOOK.filter(p=>p.img_side!=='cover'), last=pages.length-1; let i=0; const aud=$('#aud');
  $('#bkOpen').onclick=()=>{ $('#bkStart').hidden=true; $('#bkMain').hidden=false; aud.volume=.5; aud.play().catch(()=>{}); show() };
  function show(){ const p=pages[i], end=p.img_side==='end';
    $('#bk').innerHTML=end?`<div class="bpage solo"><img src="img/s/sunflower.png" alt=""><h2>${esc(p.title)}</h2><p>${esc(p.text)}</p></div>`:
      `<div class="bspread ${p.img_side==='right'?'rev':''}"><div class="photo"><img src="img/book/${p.key}.webp" alt=""></div><div class="bpage"><h2>${esc(p.title)}</h2><p>${esc(p.text)}</p></div></div>`;
    $('#pn').textContent=end?'The End':`${i+1} / ${last}`; $('#bp').disabled=i===0; $('#bn').disabled=i===last; window.scrollTo(0,0) }
  $('#bp').onclick=()=>{i--;show()}; $('#bn').onclick=()=>{i++;show()};
  $('#mus').onclick=()=>{ if(aud.paused){aud.play();$('#mus').textContent='♪ Music on'} else {aud.pause();$('#mus').textContent='♪ Music off'} };
}
