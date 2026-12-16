/* ===== Resorts (same search bar + filter panel as Home) ===== */
/* type bar under the search bar: icon on top, one-line name below; "All" shows every stay */
const TIC={all:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
    resort:'<path d="M12 21V11"/><path d="M12 11C9.5 6 5.5 6.5 4 9"/><path d="M12 11c2.5-5 6.5-4.5 8-2"/><path d="M12 11c-1.5-3.5-.5-6 0-7"/><path d="M7 21h10"/>',
    hotel:'<rect x="5" y="3" width="14" height="18" rx="1.8"/><path d="M9 7.5h2M13 7.5h2M9 11.5h2M13 11.5h2M10 21v-4h4v4"/>',
    villa:'<path d="M2.5 12 12 4l9.5 8"/><path d="M4.5 10.5V20h15v-9.5"/><path d="M9.5 20v-5h5v5"/>',
    homestay:'<path d="M4 11.5 12 5l8 6.5V20H4z"/><path d="M12 17.200c-2.200-1.5-3.200-2.5-3.200-3.700a1.8 1.8 0 0 1 3.200-1.100 1.8 1.8 0 0 1 3.200 1.100c0 1.200-1 2.200-3.200 3.700z"/>',
    bed:'<path d="M3 18V7"/><path d="M3 14h18v4"/><path d="M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>'};
    const tIcon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${TIC[String(n).toLowerCase().replace(/[^a-z]/g,'')]||TIC.bed}</svg>`;
    const typeTabs=cur=>`<div class="ttabs" id="ttabs" role="tablist" aria-label="Stay type">${['',...TYPES].map(v=>`<button type="button" role="tab" data-v="${esc(v)}" class="${cur===v?'on':''}" aria-selected="${cur===v}"><i>${v?tIcon(v):`<svg viewBox="0 0 24 24" aria-hidden="true">${TIC.all}</svg>`}</i><span>${esc(v||'All')}</span></button>`).join('')}</div>`;
    function rResorts(){
    $('#resorts').innerHTML=`<section class="htop"><div class="wrap"><h2 class="fh">Find <em>your</em> stay</h2><span class="rule"></span></div></section>
    <div class="sbar"><div class="wrap sbw"><form class="hsr" id="rsr">${SRCH}<input id="q" placeholder="Search name, city or state" value="${esc(Q.q)}" enterkeyhint="search" autocomplete="off"><span class="vr"></span><button type="button" class="hfl" id="rfl" aria-label="Filters" aria-expanded="false">${FLTR}</button></form>
    <div class="hfp" id="rfp" hidden>
    ${locChips('data-k="loc"',Q.all)}
    ${sortSel('sort')}
    ${priceRange('mx','pv',Q.max)}
    ${amenChips('data-k="am"',Q.am)}
    <button type="button" class="btn o sm" id="rreset" style="margin-top:14px">Reset filters</button></div></div></div>
    <div class="ttw">${typeTabs(Q.type)}</div>
    <section class="hsec" style="padding-top:10px"><div class="wrap"><div id="rg" class="grid"></div></div></section>`;
    $('#sort').value=Q.sort;
    rangeFill($('#mx'),Q.max);
    $('#rsr').onsubmit=e=>{e.preventDefault();$('#q').blur()};
    $('#q').oninput=e=>{Q.q=e.target.value;list()};
    $('#rfl').onclick=toggleFp($('#rfl'),$('#rfp'));
    $$('#rfp .hch').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;
     if(g.dataset.k==='am'){Q.am=Q.am.includes(v)?Q.am.filter(x=>x!==v):[...Q.am,v];b.classList.toggle('on')}
     else if(g.dataset.k==='loc'){Q.all=v==='all';$$('button',g).forEach(x=>x.classList.toggle('on',x===b))}
     else{Q.type=v;$$('button',g).forEach(x=>x.classList.toggle('on',x===b))}list()});
    $('#ttabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;Q.type=b.dataset.v;$$('#ttabs button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});const rw=$('#ttabs');try{rw.scrollTo({left:b.offsetLeft-(rw.clientWidth-b.offsetWidth)/2,behavior:'smooth'})}catch(_){}list()};
    $('#sort').onchange=e=>{Q.sort=e.target.value;list()};
    $('#mx').oninput=e=>{Q.max=+e.target.value;$('#pv').textContent=money(Q.max);rangeFill($('#mx'),Q.max);list()};
    $('#rreset').onclick=()=>{Q=QDEF();rResorts()};
    list()}
    function list(){const AK=areaKeys(Q.q);let L=all().filter(r=>((`${r.name} ${r.city} ${r.state} ${r.town||''}`).toLowerCase().includes(Q.q.trim().toLowerCase())||AK.has(areaKey(r)))&&r.price<=Q.max&&r.rating>=Q.rating&&(Q.all||inLoc(r))&&(!Q.type||r.type===Q.type)&&Q.am.every(a=>r.am.includes(a)));
    const k={near:(a,b)=>nearCmp(a,b)||b.pop-a.pop||b.rating-a.rating,pop:(a,b)=>b.pop-a.pop,pl:(a,b)=>a.price-b.price,ph:(a,b)=>b.price-a.price,rt:(a,b)=>b.rating-a.rating}[Q.sort];L.sort(k);
    const g=$('#rg');if(g)g.innerHTML=L.length?L.map(card).join(''):`<div class="empty" style="grid-column:1/-1"><h3>No stays match yet</h3><p>Try a higher price limit or remove an amenity filter.</p><button class="btn g sm" style="margin-top:12px" onclick="Q=QDEF();rResorts()">Clear filters</button></div>`}
    /* ===== Detail ===== */
    