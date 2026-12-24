/* Helpers, generated scenic art, shared constants */
/* ===== Helpers ===== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
/* offer: original price struck through + the offer price; priceTag(x, p) for a listing x (p = the price to show, default x.price) */
const priceTag=(x,p)=>{p=p==null?x.price:p;return x&&x.off&&x.price0>p?`<s class="was">${money(x.price0)}</s> ${money(p)}`:money(p)};
const offBadge=x=>x&&x.off?`<span class="offb">${x.off}% OFF</span>`:'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Neutral placeholder shown only while a listing has no photo yet (no illustrations, no stock images) */
function scene(){const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><rect width='400' height='300' fill='#ece8dc'/><circle cx='168' cy='128' r='13' fill='#d6d0ba'/><path d='M112 206l62-72 44 50 28-30 42 52z' fill='#d6d0ba'/></svg>`;return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g,'%27')}")`}
/* Only plain http(s) links may become href/src values (blocks javascript:, data:, vbscript:) */
/* CSS url("...") that can never break out of a style attribute or a CSS string, whatever the stored photo URL contains */
const cssUrl=u=>'url("'+String(u||'').replace(/["'<>\\()\s`{}|^]/g,c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0'))+'")';
function safeUrl(u){try{const x=new URL(String(u||'').trim());return x.protocol==='https:'||x.protocol==='http:'?x.href:''}catch(e){return ''}}
const KIND={r1:'water',r2:'tea',r3:'forest',r4:'pool',r5:'beach',r6:'fort',r7:'cabin',r8:'beach'},ACATK={Water:'water',Nature:'tea',Culture:'fort',Wellness:'beach',Adventure:'forest'};
let AMEN=['Pool','Wi-Fi','Restaurant','Spa','Parking','Beach access'];
let TYPES=['Resort','Hotel','Villa','Homestay'];
/* built-in defaults, used for any option kind the admin has not customised */
const OPT_DEF={resort_type:[...TYPES],amenity:[...AMEN],activity_category:['Water','Nature','Culture','Wellness','Adventure'],destination_type:['Beach','Hill station','Backwaters','Waterfall','Forest & wildlife','Heritage & culture','Temple & pilgrimage','Adventure','Park & garden']};
/* Shared icons for the Home / Resorts / Activities search bars */
const SRCH='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
const FLTR='<svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 12h3M13 12h7M4 17h9M19 17h1"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="12" r="2.2"/><circle cx="16" cy="17" r="2.2"/></svg>';

/* Shared by the site and the admin dashboard */
const MAPS_OK = /^https:\/\/(((www\.)?google\.[a-z.]+\/maps)|(maps\.google\.[a-z.]+\/)|(maps\.app\.goo\.gl\/)|(goo\.gl\/maps))/i;
const VIDEO_OK = /^https:\/\/((www\.|m\.)?(youtube\.com|facebook\.com|instagram\.com)|youtu\.be|fb\.watch|instagr\.am)\//i;
/* Cover-crop an image file to W x H and return a JPEG data URL */
function cropImg(file,W,H){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;x.drawImage(im,(W-w)/2,(H-h)/2,w,h);res(c.toDataURL('image/jpeg',.8))};im.onerror=rej;im.src=fr.result};fr.onerror=rej;fr.readAsDataURL(file)})}
const crop34=f=>cropImg(f,600,800),crop169=f=>cropImg(f,960,540);   /* 3:4 stays/activities, 16:9 popular-destination cards */

/* random id kept in this browser; the database allows 1 like + 1 comment per id per destination */
function deviceId(){try{let d=localStorage.getItem('vd_device');if(!d||d.length<16){d=((crypto.randomUUID&&crypto.randomUUID())||(Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2))).replace(/-/g,'');if(d.length<16)d+='0123456789abcdef';localStorage.setItem('vd_device',d)}return d}catch(e){return window.__vdd||(window.__vdd=(Date.now().toString(36)+Math.random().toString(36).slice(2)+'0123456789abcdef').slice(0,32))}}

/* YouTube / Instagram (post, reel) / Facebook video link -> inline player. Returns null for anything else. */
function videoEmbed(u){u=(u||'').trim();let m;
if(m=u.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i))return{kind:'yt',url:u,label:'YouTube',src:'https://www.youtube-nocookie.com/embed/'+m[1]+'?rel=0&playsinline=1'};
if(m=u.match(/^https:\/\/(?:www\.|m\.)?instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i))return{kind:'ig',url:u,label:'Instagram',src:'https://www.instagram.com/'+(m[1].toLowerCase()==='reels'?'reel':m[1].toLowerCase())+'/'+m[2]+'/embed/'};
if(/^https:\/\/(?:www\.|m\.|web\.)?facebook\.com\/\S+/i.test(u)||/^https:\/\/fb\.watch\/\S+/i.test(u))return{kind:'fb',url:u,label:'Facebook',src:'https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(u)+'&show_text=false&width=560'};
return null}
const vFrame=(v,t)=>(v.kind==='yt'?'':`<a class="vop" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">Open on ${v.label} \u2197</a>`)+`<iframe src="${v.src}" title="${t||v.label+' video'}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; clipboard-write; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"></iframe>`;

/* "Add more link" rows (max 5): w = rows container, addBtn, err = error element, init = existing links. get() returns the non-empty links. */
function vlRows(w,addBtn,err,init){let VL=[...(init||[])];if(!VL.length)VL=[''];
const draw=focus=>{w.innerHTML=VL.map((u,k)=>`<div class="vlr"><input type="url" data-k="${k}" inputmode="url" autocomplete="off" placeholder="Paste YouTube, Instagram or Facebook video link" value="${esc(u)}"><span class="vlt" id="vlt${k}"></span><button type="button" class="vlx" data-k="${k}" aria-label="Remove link">\u00d7</button></div>`).join('');
const tag=k=>{const e=videoEmbed(VL[k]),t=w.querySelector('#vlt'+k);if(t){const s=VL[k].trim();t.textContent=s?(e?e.label+' \u2713':'Invalid'):'';t.className='vlt'+(s?(e?' ok':' bad'):'')}};
w.querySelectorAll('input').forEach(i=>{tag(+i.dataset.k);i.oninput=()=>{VL[+i.dataset.k]=i.value;tag(+i.dataset.k);err.textContent=''}});
w.querySelectorAll('.vlx').forEach(b=>b.onclick=()=>{VL.splice(+b.dataset.k,1);if(!VL.length)VL=[''];draw()});
if(focus){const l=w.querySelectorAll('input');l[l.length-1].focus()}};
addBtn.onclick=()=>{if(VL.length>=5){err.textContent='You can add up to 5 video links';return}VL.push('');draw(true)};draw();
return{get:()=>VL.map(x=>x.trim()).filter(Boolean)}}

/* ===== Shared UI pieces (used by the site AND the admin dashboard) ===== */
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;$('#toasts').append(t);setTimeout(()=>t.remove(),3200)}
const modalHtml=(title,html)=>`<div class="dh"><h3>${title}</h3><button aria-label="Close" onclick="dlg.close()">×</button></div><div class="db">${html}</div>`;
/* labelled text input + error line. v = value, pl = placeholder, x = extra raw attributes */
const fld=(id,l,v='',t='text',pl='',x='')=>`<div><label>${l}<input id="${id}" type="${t}" value="${esc(v)}" placeholder="${pl}" autocomplete="off" ${x}></label><div class="err" id="e_${id}"></div></div>`;
/* three photo boxes with ids pre0..pre2 (multi = tap once and pick all 3 photos) */
const slotsHtml=(pre,multi,names=['Main photo','Photo 2','Photo 3'])=>names.map((t,i)=>`<div class="${i>2?'xs':''}"><label class="slot${i==0?' main':''}" id="${pre}${i}"><input type="file" accept="image/*"${multi?' multiple':''} data-i="${i}" style="display:none"><span>${t}</span></label></div>`).join('');
/* wires the boxes made by slotsHtml: paints existing photos, crops new ones into ph[], reports problems in errEl */
function photoSlots(root,pre,ph,errEl,crop,multi,max=3){const M=()=>typeof max==='function'?max():max;
const paint=i=>{const l=$('#'+pre+i);if(l&&ph[i]){l.style.backgroundImage=`url("${ph[i]}")`;l.classList.add('set')}};
const put=async(i,fl)=>{if(!fl.type.startsWith('image/')||fl.size>8e6){errEl.textContent='Choose images under 8 MB each';return}try{ph[i]=await crop(fl);paint(i)}catch(e){errEl.textContent='Could not read that image'}};
[0,1,2,3,4,5].forEach(paint);
$$(root+' .slot input').forEach(inp=>inp.onchange=async()=>{const fs=[...inp.files];inp.value='';if(!fs.length)return;errEl.textContent='';if(fs.length===1||!multi)return put(+inp.dataset.i,fs[0]);if(fs.length>M())errEl.textContent='Only the first '+M()+' photos were used';await Promise.all(fs.slice(0,M()).map((fl,k)=>put(k,fl)))})}

/* ===== Shared search-bar / filter-panel pieces (Home, Resorts, Activities) ===== */
const toggleFp=(btn,panel)=>()=>{panel.hidden=!panel.hidden;btn.setAttribute('aria-expanded',!panel.hidden)};
/* price slider: fine steps for the usual prices, bigger steps up to 2 lakh (the slider position is an index into PSTEPS) */
const PSTEPS=[...Array(9).keys()].map(i=>2000+i*1000).concat([...Array(10).keys()].map(i=>12000+i*2000),[...Array(14).keys()].map(i=>35000+i*5000),[120000,140000,160000,180000,200000]),PMAX=200000;
const pIdx=v=>{const i=PSTEPS.findIndex(x=>x>=v);return i<0?PSTEPS.length-1:i};
const rangeFill=(el,v)=>el.style.setProperty('--p',(pIdx(v)/(PSTEPS.length-1)*100)+'%');
const priceRange=(rid,lid,v)=>`<p class="hlb">Max price: <b id="${lid}">${money(v)}</b></p><input type="range" id="${rid}" min="0" max="${PSTEPS.length-1}" step="1" value="${pIdx(v)}" aria-label="Maximum price">`;
const sortSel=id=>`<p class="hlb">Sort by</p><select id="${id}"><option value="near">Nearest to me</option><option value="pop">Most popular</option><option value="pl">Price: low to high</option><option value="ph">Price: high to low</option><option value="rt">Top rated</option></select>`;
/* chip row: list = [[value,label],...], on(value) says which are selected; attrs = data-k="..." or id="..." */
const chipRow=(attrs,list,on)=>`<div class="hch" ${attrs}>${list.map(([v,l])=>`<button type="button" data-v="${v}" class="${on(v)?'on':''}">${l}</button>`).join('')}</div>`;
const typeChips=(attrs,cur)=>`<p class="hlb">Resort type</p>${chipRow(attrs,['',...TYPES].map(v=>[v,v||'Any']),v=>cur===v)}`;
const amenChips=(attrs,cur)=>`<p class="hlb">Amenities</p>${chipRow(attrs,AMEN.map(a=>[a,a]),a=>cur.includes(a))}`;
const catChips=(attrs,cur)=>`<p class="hlb">Activity category</p>${chipRow(attrs,['',...ACAT].map(v=>[v,v||'Any']),v=>cur===v)}`;
const locChips=(attrs,all)=>`<p class="hlb">Location</p>${chipRow(attrs,[['','My location'],['all','All districts']],v=>(v==='all')===!!all)}`;

/* Skeleton for photos: any element with an inline background-image URL shimmers until the file has loaded. */
(()=>{const RE=/url\(["']?(https?:[^"')]+)/,seen=new WeakMap();
const prep=el=>{const m=RE.exec(el.getAttribute('style')||'');if(!m||seen.get(el)===m[1])return;seen.set(el,m[1]);el.classList.add('imld');const i=new Image(),done=()=>{if(seen.get(el)===m[1])el.classList.remove('imld')};i.onload=i.onerror=done;i.src=m[1];if(i.complete)done()};
const scan=n=>{if(n.nodeType!==1)return;if(n.hasAttribute('style'))prep(n);n.querySelectorAll('[style*="url("]').forEach(prep)};
const go=()=>{new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='attributes')scan(m.target);else m.addedNodes.forEach(scan)})).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});scan(document.body)};
document.body?go():addEventListener('DOMContentLoaded',go)})();

/* ===== Booking contact: Contact number + WhatsApp number (both required). "Same as contact number" copies it automatically. ===== */
const waDigits=n=>{const d=String(n||'').replace(/\D/g,'');return d.length===10?'91'+d:d};
const contactHtml=(p,c='',w='')=>{const same=!w||String(w).replace(/\D/g,'')===String(c).replace(/\D/g,'');
return `<div><label>Contact number<input id="${p}p" type="tel" inputmode="tel" autocomplete="tel" placeholder="Mobile number" value="${esc(c)}"></label><div class="err" id="e_${p}p"></div></div><div><label>WhatsApp number<input id="${p}w" type="tel" inputmode="tel" autocomplete="off" placeholder="WhatsApp number" value="${esc(same?c:w)}"${same?' readonly':''}></label><label style="display:flex;gap:8px;align-items:center;margin-top:6px;font-size:.85rem;cursor:pointer"><input type="checkbox" id="${p}s"${same?' checked':''} style="width:auto;min-height:0;margin:0"> Same as contact number</label><div class="err" id="e_${p}w"></div></div>`};
const contactBind=p=>{const c=$('#'+p+'p'),w=$('#'+p+'w'),s=$('#'+p+'s'),sync=()=>{if(s.checked){w.value=c.value;w.readOnly=true}else w.readOnly=false};
c.addEventListener('input',sync);s.addEventListener('change',()=>{sync();if(!s.checked)w.focus()});sync()};
const contactErr=(p,E)=>{const ok=x=>{const d=String(x).replace(/\D/g,'');return d.length>=10&&d.length<=15};
if(!ok($('#'+p+'p').value))E[p+'p']='Enter your contact number';if(!ok($('#'+p+'w').value))E[p+'w']='Enter your WhatsApp number'};

/* ===== Submit / upload button animation: press -> spinner + moving bar -> green tick (or shake on error) ===== */
/* Progress: while a button is busy it shows a gold fill + a 0-100% counter. Real file bytes (upReport, called by CLOUD.request) drive it;
   with no file it creeps to ~90% and jumps to 100% when the work is done. The number eases quickly so it always feels fast. */
const UPG={b:null,f:new Map(),shown:0,t0:0,raf:0,hold:0};
function upReport(id,loaded,total){UPG.f.set(id,[loaded,total||1])}
function upTarget(){let l=0,t=0;UPG.f.forEach(v=>{l+=v[0];t+=v[1]});const el=(performance.now()-UPG.t0)/1000;
 if(t>0){const real=l/t*93;return Math.max(real,Math.min(real+4,96)*(l>=t?1:0))}   /* all bytes sent: wait ~96% for the server to save */
 return 90*(1-Math.exp(-el/1.6))}
function upLoop(){const b=UPG.b;if(!b||!b.isConnected){UPG.raf=0;return}
 const tg=upTarget();UPG.shown+=Math.max((tg-UPG.shown)*.22,tg>UPG.shown?.15:0);if(UPG.shown>tg)UPG.shown=tg;
 const n=Math.min(100,Math.round(UPG.shown));b.style.setProperty('--p',UPG.shown.toFixed(1));const e=b.querySelector('.pct');if(e)e.textContent=n+'%';
 UPG.raf=requestAnimationFrame(upLoop)}
function upStop(){UPG.b=null;UPG.f.clear();if(UPG.raf)cancelAnimationFrame(UPG.raf);UPG.raf=0}
const btnBusy=(b,txt)=>{if(b.dataset.idle===undefined)b.dataset.idle=b.innerHTML;upStop();UPG.b=b;UPG.shown=0;UPG.t0=performance.now();b.disabled=true;b.classList.remove('bf','bd');b.classList.add('ld','bp');b.style.setProperty('--p','0');b.innerHTML=`<i class="aus"></i><span>${txt}</span><b class="pct">0%</b>`;UPG.raf=requestAnimationFrame(upLoop)};
const btnReset=(b,idle)=>{if(UPG.b===b)upStop();b.style.removeProperty('--p');b.disabled=false;b.classList.remove('ld','bp','bd');b.innerHTML=idle!==undefined&&idle!==''?idle:(b.dataset.idle||'')};
const btnFail=(b,idle)=>{btnReset(b,idle);b.classList.add('bf');setTimeout(()=>b.classList.remove('bf'),500)};
/* validation failed: show each message, shake the button, scroll the first problem into view (so a top-of-form error is never missed) */
const formFail=(E,btn)=>{let first=null;for(const k in E){const e=document.getElementById('e_'+k);if(e){e.textContent=E[k];if(!first)first=e}}if(btn){btn.classList.remove('bf');void btn.offsetWidth;btn.classList.add('bf');setTimeout(()=>btn.classList.remove('bf'),500)}if(first){try{first.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}}const m=first&&first.textContent;if(m&&typeof toast==='function')toast(m)};
const btnDone=(b,txt)=>{if(UPG.b===b)upStop();b.style.setProperty('--p','100');b.classList.remove('ld','bp');b.classList.add('bd');b.innerHTML=`<svg class="bck" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>${txt||'Done'}</span>`;return new Promise(r=>setTimeout(r,800))};

/* one-line heading shown big above a description (stays, activities, destinations, programs) */
const tagH=t=>t?`<h2 class="tgl">${esc(t)}</h2>`:'';

/* ---- SEO: every destination / district / stay / activity / program has its own address (/destination/<name>-<id8>) and its own title + description ---- */
const seoSlug=(name,id)=>((name||'').toString().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'item')+'-'+String(id||'').slice(0,8);
const SEO0={t:document.title,d:(document.querySelector('meta[name="description"]')||{}).content||'',u:'https://vayow.in/'};
const seoSet=(t,d,path)=>{try{const u=path?'https://vayow.in'+path:SEO0.u,mt=(s,v)=>{const e=document.querySelector(s);if(e)e.setAttribute('content',v)};
document.title=t||SEO0.t;mt('meta[name="description"]',d||SEO0.d);mt('meta[property="og:title"]',t||SEO0.t);mt('meta[property="og:description"]',d||SEO0.d);mt('meta[property="og:url"]',u);
const c=document.querySelector('link[rel="canonical"]');if(c)c.href=u}catch(e){}};
const seoClip=(t,n)=>{t=(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1).trim()+'\u2026':t};

/* Instagram / Facebook embeds report their real height (any video size: reel, post, square, landscape); fit the frame to it */
window.addEventListener('message',e=>{if(!/^https:\/\/(www\.)?(instagram|facebook)\.com$/.test(e.origin))return;let d=e.data;try{if(typeof d==='string')d=JSON.parse(d)}catch(x){return}
const h=d&&d.type==='MEASURE'&&d.details&&+d.details.height;if(!h||h<100)return;
document.querySelectorAll('iframe').forEach(f=>{if(f.contentWindow===e.source){f.style.height=Math.min(h,1100)+'px';f.parentElement.classList.add('vfit')}})});

/* "11.6854, 76.1320" (what Google Maps copies when you press and hold a spot) or a Google Maps address with coordinates -> [lat, lng] or null */
function xyParse(t) {
  let s = String(t || '').trim(); if (!s) return null; try { s = decodeURIComponent(s); } catch (e) {}
  const m = /^(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)$/.exec(s) || /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(s) || /[?&](?:q|ll|query|destination|center|daddr)=(-?\d+(?:\.\d+)?)[,+ ]\s*(-?\d+(?:\.\d+)?)/.exec(s) || /\/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(s);
  if (!m) return null; const a = +m[1], b = +m[2];
  return Math.abs(a) <= 90 && Math.abs(b) <= 180 && (a || b) ? [a, b] : null;
}

/* Latitude + Longitude fields -> { lat, lng } (both empty = null/null) or { err: {dla, dlo} }; a plain "11.82167" works, "11,82167" too; pasting "lat, lng" into the first box also fills both */
function xyRead(a, b) {
  let la = String(a || '').trim(), lo = String(b || '').trim();
  if (!la && !lo) return { lat: null, lng: null };
  if (la && !lo) { const p = xyParse(la); if (p) return { lat: p[0], lng: p[1] }; }
  const num = t => (/^-?\d+(?:[.,]\d+)?$/.test(t) ? +t.replace(',', '.') : NaN), x = num(la), y = num(lo), err = {};
  if (!la || !(Math.abs(x) <= 90)) err.dla = !la ? 'Enter the latitude too' : 'Latitude is a number between -90 and 90, like 11.82167';
  if (!lo || !(Math.abs(y) <= 180)) err.dlo = !lo ? 'Enter the longitude too' : 'Longitude is a number between -180 and 180, like 76.0805';
  return err.dla || err.dlo ? { err } : { lat: x, lng: y };
}
const xyFields = (la, lo, hint) => `<div style="margin-top:12px"><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${fld('dla', 'Latitude (optional)', la == null ? '' : la, 'text', '11.82167', 'inputmode="decimal" maxlength="20"')}${fld('dlo', 'Longitude (optional)', lo == null ? '' : lo, 'text', '76.0805', 'inputmode="decimal" maxlength="20"')}</div><p class="sub" style="margin:4px 0 0;font-size:.78rem">${hint}</p></div>`;
