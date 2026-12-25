/* ===== Detail page (separate page, same file) ===== */
let D={kind:'resort',id:'',from:'resorts'},DG=[],DPI=0;
function dpSet(i){const m=$('#pm'),it=DG[i];if(!m||!it)return;DPI=i;$$('.pt').forEach((b,k)=>b.classList.toggle('on',k===i));
if(typeof it==='string'){m.classList.remove('vid');m.removeAttribute('data-k');m.innerHTML='';m.style.backgroundImage=it}
else{m.classList.add('vid');m.dataset.k=it.kind;m.style.backgroundImage='none';m.innerHTML=vFrame(it)}
const t=$$('.pt')[i];if(t&&t.scrollIntoView)try{t.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}}
function detail(id){recAdd('r',id);const c=$('.page.on').id;D={kind:'resort',id,from:c==='detail'?D.from:c};go('detail')}
function aDetail(id){recAdd('a',id);const c=$('.page.on').id;D={kind:'act',id,from:c==='detail'?D.from:c==='place'?'place':'activities'};go('detail')}
function rDetail(){const act=D.kind==='act',r=act?actOf(D.id):find(D.id);if(!r)return go('home');
const up=IMGS[r.id]||[];
const g=up.length?up.slice(0,6).map(u=>cssUrl(u)):[r.img];
const inc={Water:['Life jackets','Trained crew','Refreshments'],Nature:['Local guide','Water bottle','Light snacks'],Culture:['Expert guide','Entry fees','Seating'],Wellness:['Certified therapist','Herbal oils','Welcome drink'],Adventure:['Safety gear','Instructor','First-aid support']};
DG=[...g,...(r.videos||[]).map(videoEmbed).filter(Boolean)];DPI=0;const f=S.favs.includes(r.id);
const body=act?`<p class="sub">${esc(r.city)} · ★ ${r.rating.toFixed(1)} · ${r.dur} · ${r.cat}</p>${socBar(r.id)}${dpNav(act)}<div id="dpan1">${tagH(r.tag)}<h3 style="margin:22px 0 6px">About this experience</h3><p class="dtx">${esc(r.desc)}</p>${locBlock(r)}<h3 style="margin:22px 0 6px">Ticket options</h3>${optsHtml(r,'act')}<h3 style="margin:22px 0 6px">What\u2019s included</h3><p>${inc[r.cat].map(x=>`<span class="tag">${x}</span>`).join('')}</p><h3 style="margin:22px 0 6px">Good to know</h3><p class="sub">Slots at 9:00 AM, 1:00 PM and 4:30 PM. Arrive 15 minutes early. Children are charged at 50%. Free cancellation up to 24 hours before.</p></div><div id="dpan2" hidden></div>`
:`<p class="sub">${esc(r.city)}, ${esc(r.state)} · ${stars(r)} · ${esc(r.type)}${r.address?' · '+esc(r.address):''}</p>${socBar(r.id)}${dpNav(act)}<div id="dpan1">${tagH(r.tag)}<h3 style="margin:22px 0 6px">About this stay</h3><p class="dtx">${esc(r.desc)}</p>${locBlock(r)}<h3 style="margin:22px 0 6px">Rooms</h3><div class="sum"><div><span>Rooms you can use</span><span>${r.rooms}</span></div><div><span>Max guests</span><span>${r.cap}</span></div></div><h3 style="margin:22px 0 6px">Amenities</h3><p>${r.am.map(a=>`<span class="tag">${esc(a)}</span>`).join('')}</p><h3 style="margin:22px 0 6px">Room options</h3>${optsHtml(r,'stay')}<h3 style="margin:22px 0 6px">Check-in & policies</h3><p class="sub">Check-in ${esc(r.cin||'2:00 PM')} · Check-out ${esc(r.cout||'11:00 AM')}<br>${esc(r.rules||'Free cancellation up to 48 hours before check-in. Government ID required at arrival. No smoking indoors.')}</p></div><div id="dpan2" hidden></div>`;
$('#detail').innerHTML=`<section style="padding-top:100px"><div class="wrap"><div class="pg"><button class="pgx" aria-label="Close" onclick="goBack('${D.from}')"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="pm" id="pm" style='background-image:${g[0]}'></div><div class="pts">${DG.map((x,i)=>typeof x==='string'?`<button class="pt${i?'':' on'}" aria-label="Photo ${i+1}" onclick="dpSet(${i})" style='background-image:${x}'></button>`:`<button class="pt pv" aria-label="Play ${x.label} video" onclick="dpSet(${i})"><i>\u25b6</i><small>${x.label}</small></button>`).join('')}</div><p class="crumb"><a onclick="go('home')">Home</a> / <a onclick="go('${act?'activities':'resorts'}')">${act?'Activities':'Resorts'}</a> / ${esc(r.name)}</p></div><div class="dp"><div><h1 style="font-size:clamp(2.3rem,6vw,3.6rem)">${esc(r.name)}</h1>${body}</div><aside class="side card"><div class="b" style="padding:22px"><span class="sub" id="sidelb">${optLabel(act?'act':'stay')}</span><div class="price" id="sidep" style="font-size:2rem;margin:2px 0 14px">${optPrice(OPTS[0],r)}</div><button class="btn" style="width:100%" onclick="${act?`tForm('${r.id}')`:`bookForm('${r.id}')`}">${act?'Book tickets':'Book this stay'}</button>${act?'':`<button class="btn o" style="width:100%;margin-top:10px" onclick="fav('${r.id}')">${f?'\u2665 Saved':'\u2661 Save'}</button>`}</div></aside></div></div></section>`;
const pm=$('#pm');let x0=null;pm.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});pm.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)dpSet((DPI+(dx<0?1:DG.length-1))%DG.length)},{passive:true})}
function showSaved(){const L=S.favs.map(find).filter(Boolean);modal('Saved resorts',L.length?L.map(r=>`<div class="bk" style="align-items:center;margin-bottom:10px"><div class="im" style='background-image:${cover(r)};width:90px;height:70px;min-height:70px'></div><div class="in"><b>${esc(r.name)}</b><div class="sub">${esc(r.city)} \u00b7 ${priceTag(r)}/night</div></div><button class="btn g sm" onclick="dlg.close();detail('${r.id}')">View</button></div>`).join(''):'<div class="empty"><p>Nothing saved yet. Tap the heart on any resort to save it here.</p></div>')}
/* keep header text readable: white only while the hero is behind it */
addEventListener('scroll',()=>{const h=$('#home .hero');document.body.classList.toggle('onhero',$('#home').classList.contains('on')&&scrollY<(h?h.offsetHeight-80:0))},{passive:true});

/* exact address + Google Maps button (shown when the owner gave them) */
const locBlock=r=>(r.street||r.town)?`<h3 style="margin:22px 0 6px">Location</h3><div class="sum"><div><span>Town</span><span style="text-align:right">${esc(r.town)}</span></div><div><span>Street</span><span style="text-align:right">${esc(r.street)}</span></div>${r.landmark?`<div><span>Landmark</span><span style="text-align:right">${esc(r.landmark)}</span></div>`:''}<div><span>District</span><span style="text-align:right">${esc(r.city)}, ${esc(r.state)}</span></div></div>${r.link&&MAPS_OK.test(r.link)?`<p style="margin-top:10px"><a class="btn g sm" style="text-decoration:none;display:inline-block" href="${esc(safeUrl(r.link))}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a></p>`:''}`:'';


/* ===== Ticket / room options: one smooth row, cheapest first; the booking card shows the price of the chosen one ===== */
let OPTS = [], DOPT = { id: '', name: '' };
const optLabel = k => (k === 'act' ? 'Per ticket' : 'Per night');
const optPrice = (t, r) => { const pc = t.was && t.was > t.price ? Math.round((1 - t.price / t.was) * 100) : 0; return (t.was && t.was > t.price ? `<s class="was">${money(t.was)}</s> ` : '') + money(t.price) + (pc ? `<span class="offb">${pc}% OFF</span>` : ''); };
function optsHtml(r, k) {
  OPTS = typesOf(r, k).map((t, i) => ({ ...t, _i: i })).sort((a, b) => a.price - b.price || a._i - b._i);
  DOPT = { id: r.id, name: OPTS[0].name };
  return `<div class="tabs optnav" role="tablist" id="optrow" aria-label="${k === 'act' ? 'Ticket' : 'Room'} options">${OPTS.map((t, i) => `<button type="button" role="tab" class="${i ? '' : 'on'}" aria-selected="${i ? 'false' : 'true'}" title="${esc(t.name)}" onclick="optPick(${i},'${k}')">${esc(t.name)}</button>`).join('')}</div>`;
}
function optPick(i, k) {
  const t = OPTS[i], r = k === 'act' ? actOf(D.id) : find(D.id); if (!t || !r) return;
  DOPT = { id: r.id, name: t.name };
  $$('#optrow button').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
  const rw = $('#optrow'), b = $$('#optrow button')[i]; if (rw && b) try { rw.scrollTo({ left: b.offsetLeft - (rw.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } catch (e) {}   // moves only the row, never the page
  const sp = $('#sidep'); if (sp) { sp.classList.remove('flip'); void sp.offsetWidth; sp.innerHTML = optPrice(t, r); sp.classList.add('flip'); }
  enhanceTabs();
}


/* ===== Under the like / comment icons: two glass-navbar buttons. 1 = About this stay / experience (as before), 2 = the other cards of the same owner. Only what is below the navbar changes ===== */
const dpNav = act => `<div class="tabs dpnav" id="dpnav" role="tablist" aria-label="Details"><button type="button" role="tab" class="on" aria-selected="true" onclick="dpTab(0)">${act ? 'About this experience' : 'About this stay'}</button><button type="button" role="tab" aria-selected="false" onclick="dpTab(1)">From this owner</button><button type="button" role="tab" aria-selected="false" onclick="dpTab(2)">Near destination</button></div>`;
function dpTab(i) {
  const act = D.kind === 'act', r = act ? actOf(D.id) : find(D.id), p1 = $('#dpan1'), p2 = $('#dpan2'); if (!r || !p1 || !p2) return;
  $$('#dpnav button').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
  p1.hidden = i !== 0; p2.hidden = i === 0;
  if (i === 2) {
    const N = (r.near || []).map(id => S.dests.find(d => d.id === id)).filter(Boolean);
    p2.innerHTML = N.length ? `<h3 style="margin:22px 0 10px">Near destination</h3><div class="vagrid">${N.map(deCardV).join('')}</div>` : `<div class="empty" style="margin-top:18px"><h3>No near destination added</h3><p>The owner has not added a near destination yet.</p></div>`;
  }
  if (i === 1) {
    const mine = x => r.owner && x.owner === r.owner && x.id !== r.id, L = [...S.props.filter(mine).map(card), ...S.prods.filter(mine).map(actCard)];
    p2.innerHTML = L.length ? `<h3 style="margin:22px 0 10px">More from this owner</h3><div class="grid hg">${L.join('')}</div>` : `<div class="empty" style="margin-top:18px"><h3>Nothing else uploaded yet</h3><p>This owner has not uploaded any other stay or experience yet.</p></div>`;
  }
  enhanceTabs();
}
