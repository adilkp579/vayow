/* ===== Resorts (same search bar + filter panel as Home) ===== */
/* type bar under the search bar: icon on top, one-line name below; "All" shows every stay */
const TIC={all:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
resort:'<path d="M12 21V11"/><path d="M12 11C9.5 6 5.5 6.5 4 9"/><path d="M12 11c2.5-5 6.5-4.5 8-2"/><path d="M12 11c-1.5-3.5-.5-6 0-7"/><path d="M7 21h10"/>',
hotel:'<rect x="5" y="3" width="14" height="18" rx="1.8"/><path d="M9 7.5h2M13 7.5h2M9 11.5h2M13 11.5h2M10 21v-4h4v4"/>',
villa:'<path d="M2.5 12 12 4l9.5 8"/><path d="M4.5 10.5V20h15v-9.5"/><path d="M9.5 20v-5h5v5"/>',
homestay:'<path d="M4 11.5 12 5l8 6.5V20H4z"/><path d="M12 17.200c-2.200-1.5-3.200-2.5-3.200-3.700a1.8 1.8 0 0 1 3.200-1.100 1.8 1.8 0 0 1 3.200 1.100c0 1.200-1 2.200-3.200 3.700z"/>',
bed:'<path d="M3 18V7"/><path d="M3 14h18v4"/><path d="M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>'};
const tIcon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${TIC[String(n).toLowerCase().replace(/[^a-z]/g,'')]||TIC.bed}</svg>`;
const typeTabs=cur=>`<div class="tabs ttabs" id="ttabs" role="tablist" aria-label="Stay type">${['',...TYPES].map(v=>`<button type="button" role="tab" data-v="${esc(v)}" class="${cur===v?'on':''}" aria-selected="${cur===v}"><i>${v?tIcon(v):`<svg viewBox="0 0 24 24" aria-hidden="true">${TIC.all}</svg>`}</i><span>${esc(v||'All')}</span></button>`).join('')}</div>`;
/* Destination + Date row used by the filter panels of Find your stay and Home.
   D is the DRAFT object ({dest,in,out}); the page copies it to its applied state on Submit. */
let FD=null,FP={c:'',s:''};
const fdFrom=()=>({all:Q.all,sort:Q.sort,max:Q.max,am:[...Q.am],dest:Q.dest||null,in:Q.in,out:Q.out});
const fdLabel=D=>D.dest?D.dest.label:'Destination';
const fdDate=D=>D.in?(D.in.slice(5).split('-').reverse().join('/')+(D.out?' – '+D.out.slice(5).split('-').reverse().join('/'):'')):'Date';
const fdPl=()=>(typeof RAWP!=='undefined'&&RAWP&&RAWP.length?RAWP:(S.places||[]));
function fdTop(D){const IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.500-5.600-6.500-11a6.500 6.500 0 0 1 13 0c0 5.400-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.400"/></svg>',DC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M8 3v4M16 3v4M3.500 10h17"/></svg>';
return `<div class="fdwrap"><div class="fdrow"><button type="button" class="fdb fdd${D.dest?' on':''}">${IC}<span>${esc(fdLabel(D))}</span></button><button type="button" class="fdb fdt${D.in?' on':''}">${DC}<span>${esc(fdDate(D))}</span></button></div>
<div class="fdp fddp" hidden><input class="fdq" placeholder="Search district or destination" autocomplete="off"><select class="fdc" aria-label="Country"></select><div class="fdst"></div><div class="fdl"></div></div>
<div class="fdp fdtp" hidden><div class="two"><label>Check-in<input type="date" class="fdi" min="${today()}" value="${esc(D.in||'')}"></label><label>Check-out<input type="date" class="fdo" min="${D.in||today()}" value="${esc(D.out||'')}"></label></div></div></div>`}
function fdList(R,D,init){const PL=fdPl(),cs=[...new Set(PL.map(p=>countryOf(p)))].sort(),t=($('.fdq',R).value||'').trim().toLowerCase();
if(init||!cs.includes(FP.c))FP.c=cs.includes(CTRY)?CTRY:cs[0]||'';
const inC=PL.filter(p=>countryOf(p)===FP.c),sts=[...new Set(inC.map(p=>p.state))].sort();
if(init||!sts.includes(FP.s)){const cur=curLoc();FP.s=(cur&&sts.includes(cur.state))?cur.state:sts[0]||''}
$('.fdc',R).innerHTML=cs.map(c=>`<option${c===FP.c?' selected':''}>${esc(c)}</option>`).join('');$('.fdc',R).hidden=cs.length<2;
$('.fdst',R).innerHTML=t?'':sts.map(x=>`<button type="button" data-s="${esc(x)}" class="${x===FP.s?'on':''}">${esc(x)}</button>`).join('');
const Pl=inC.filter(p=>t?`${p.city} ${p.state}`.toLowerCase().includes(t):p.state===FP.s).sort((a,b)=>a.city.localeCompare(b.city));
const ids=new Set(Pl.map(p=>p.id));
const Ds=(S.dests||[]).filter(d=>t?`${d.name} ${d.town||''} ${d.city||''}`.toLowerCase().includes(t):ids.has(d.place_id));
const tw=new Map();if(t){[...(typeof all==='function'?all():[]),...(typeof allActs==='function'?allActs():[]),...(S.dests||[])].forEach(x=>{const n=String(x.town||'').trim();if(n&&n.toLowerCase().includes(t)){const k=areaKey(x);if(!tw.has(k))tw.set(k,{n,sub:[x.city,x.state].filter(Boolean).join(', ')})}})}
const row=(k,id,l,sub)=>`<button type="button" data-k="${k}" data-id="${esc(id)}">${esc(l)}<small>${esc(sub||'')}</small></button>`;
$('.fdl',R).innerHTML=(D.dest?'<button type="button" data-k="none"><b>Any destination</b></button>':'')+(Pl.length?'<p class="hlb">Districts</p>'+Pl.map(p=>row('place',p.id,p.city,t?p.state:'')).join(''):'')+(tw.size?'<p class="hlb">Panchayats / places</p>'+[...tw].slice(0,40).map(([k,v])=>row('town',k,v.n,v.sub)).join(''):'')+(Ds.length?'<p class="hlb">Destinations</p>'+Ds.map(d=>row('dest',d.id,d.name,[d.town,d.city].filter(Boolean).join(', '))).join(''):'')||'<p class="hlb">Nothing found</p>'}
function fdBind(R,D){const op=w=>{const o=$(w==='d'?'.fddp':'.fdtp',R),c=$(w==='d'?'.fdtp':'.fddp',R);c.hidden=true;o.hidden=!o.hidden;if(!o.hidden&&w==='d'){fdList(R,D,1);$('.fdq',R).focus()}};
$('.fdd',R).onclick=()=>op('d');$('.fdt',R).onclick=()=>op('t');
$('.fdq',R).oninput=()=>fdList(R,D);
$('.fdc',R).onchange=e=>{FP.c=e.target.value;FP.s='';fdList(R,D)};
$('.fdst',R).onclick=e=>{const b=e.target.closest('button');if(!b)return;FP.s=b.dataset.s;fdList(R,D)};
$('.fdl',R).onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.k==='none')D.dest=null;else D.dest={k:b.dataset.k,id:b.dataset.id,label:b.firstChild.textContent};
 $('.fdd',R).classList.toggle('on',!!D.dest);$('.fdd span',R).textContent=fdLabel(D);$('.fddp',R).hidden=true};
$('.fdi',R).onchange=e=>{D.in=e.target.value;if(D.out&&D.out<=D.in)D.out='';$('.fdo',R).min=D.in||today();$('.fdo',R).value=D.out;$('.fdt',R).classList.toggle('on',!!D.in);$('.fdt span',R).textContent=fdDate(D)};
$('.fdo',R).onchange=e=>{D.out=e.target.value;$('.fdt span',R).textContent=fdDate(D)}}
/* stays/activities of a destination that are really free: not booked or blocked on the chosen nights (today if no date is chosen) */
const AVC={};
async function avTaken(r){const c=AVC[r.id];if(c&&Date.now()-c.t<60000)return c.v;
 const [t,u]=await Promise.all([API.unavailable(r.id),API.roomsUsed(r.id)]);const v={t:new Set(t.map(x=>x.day)),u:Object.fromEntries(u.map(x=>[x.day,x.used]))};AVC[r.id]={t:Date.now(),v};return v}
async function avFree(L,D){if(!D||(!D.dest&&!D.in))return L;
 const a=D.in||today(),days=[];let d=new Date(a+'T00:00:00Z');const e=D.out?new Date(D.out+'T00:00:00Z'):new Date(d.getTime()+864e5);
 for(;d<e&&days.length<60;d=new Date(d.getTime()+864e5))days.push(d.toISOString().slice(0,10));
 const ok=await Promise.all(L.map(async r=>{try{const v=await avTaken(r),cap=Math.max(1,r.daily||1);return days.every(x=>!v.t.has(x)&&(v.u[x]||0)<cap)}catch(_){return true}}));
 return L.filter((_,i)=>ok[i])}
function destOK(r,x){if(!x)return true;if(x.k==='place')return r.place_id===x.id;if(x.k==='town')return areaKey(r)===x.id;const d=(S.dests||[]).find(z=>z.id===x.id);if(!d)return true;return d.town?areaKey(r)===areaKey(d):r.place_id===d.place_id}
function rResorts(){
FD=fdFrom();
$('#resorts').innerHTML=`<section class="htop"><div class="wrap"><h2 class="fh">Find <em>your</em> stay</h2><span class="rule"></span></div></section>
<div class="sbx"><div class="wrap sbw"><div class="sbc"><form class="hsr" id="rsr">${SRCH}<input id="q" placeholder="Search name, city or state" value="${esc(Q.q)}" enterkeyhint="search" autocomplete="off"><span class="vr"></span><button type="button" class="hfl" id="rfl" aria-label="Filters" aria-expanded="false">${FLTR}</button></form>
${typeTabs(Q.type)}</div>
<div class="hfp" id="rfp" hidden>
${fdTop(FD)}
${locChips('data-k="loc"',FD.all)}
${sortSel('sort')}
${priceRange('mx','pv',FD.max)}
${amenChips('data-k="am"',FD.am)}
<div class="fdact"><button type="button" class="btn o sm" id="rreset">Reset filters</button><button type="button" class="btn g sm" id="rsub">Submit</button></div></div></div></div>
<section class="hsec" style="padding-top:10px"><div class="wrap"><div id="rg" class="grid"></div></div></section>`;
$('#sort').value=FD.sort;
rangeFill($('#mx'),FD.max);
$('#rsr').onsubmit=e=>{e.preventDefault();$('#q').blur()};
$('#q').oninput=e=>{Q.q=e.target.value;list()};
$('#rfl').onclick=toggleFp($('#rfl'),$('#rfp'));
fdBind($('#rfp'),FD);
$$('#rfp .hch').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;
 if(g.dataset.k==='am'){FD.am=FD.am.includes(v)?FD.am.filter(x=>x!==v):[...FD.am,v];b.classList.toggle('on')}
 else if(g.dataset.k==='loc'){FD.all=v==='all';$$('button',g).forEach(x=>x.classList.toggle('on',x===b))}});
$('#ttabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;Q.type=b.dataset.v;$$('#ttabs button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});enhanceTabs();list()};
$('#sort').onchange=e=>{FD.sort=e.target.value};
$('#mx').oninput=e=>{FD.max=PSTEPS[+e.target.value];$('#pv').textContent=money(FD.max);rangeFill($('#mx'),FD.max)};
$('#rsub').onclick=()=>{Object.assign(Q,{all:FD.all,sort:FD.sort,max:FD.max,am:[...FD.am],dest:FD.dest,in:FD.in,out:FD.out});$('#rfp').hidden=true;$('#rfl').setAttribute('aria-expanded','false');list();window.scrollTo({top:$('#rg').getBoundingClientRect().top+scrollY-120,behavior:'smooth'})};
$('#rreset').onclick=()=>{Q=QDEF();rResorts()};
list()}
let LTK=0;
async function list(){const AK=areaKeys(Q.q),tk=++LTK;let L=all().filter(r=>((`${r.name} ${r.city} ${r.state} ${r.town||''}`).toLowerCase().includes(Q.q.trim().toLowerCase())||AK.has(areaKey(r)))&&r.price<=Q.max&&r.rating>=Q.rating&&(Q.all||Q.dest||inLoc(r))&&destOK(r,Q.dest)&&(!Q.type||r.type===Q.type)&&Q.am.every(a=>r.am.includes(a)));
const k={near:(a,b)=>nearCmp(a,b)||b.pop-a.pop||b.rating-a.rating,pop:(a,b)=>b.pop-a.pop,pl:(a,b)=>a.price-b.price,ph:(a,b)=>b.price-a.price,rt:(a,b)=>b.rating-a.rating}[Q.sort];L.sort(k);
if(Q.dest||Q.in)L=await avFree(L,Q);if(tk!==LTK)return;
const g=$('#rg');if(g)g.innerHTML=L.length?L.map(card).join(''):`<div class="empty" style="grid-column:1/-1"><h3>No stays match yet</h3><p>${Q.dest||Q.in?'No free stay for this destination or date. Try another.':'Try a higher price limit or remove an amenity filter.'}</p><button class="btn g sm" style="margin-top:12px" onclick="Q=QDEF();rResorts()">Clear filters</button></div>`}
/* ===== Detail ===== */
