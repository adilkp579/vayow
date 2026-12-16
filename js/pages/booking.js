/* ===== Booking flow ===== */
let BD=null; /* keeps form entries when you tap Back from the review step */
function bookForm(id,mod){const r=find(id),b=mod?S.bookings.find(x=>x.id===mod):null,d=(!mod&&BD&&BD.id===id)?BD:{};
modal((b?'Modify booking':'Book')+' — '+esc(r.name),`<form id="bf" novalidate><div class="two"><div><label>Check-in<input type="date" id="bi" min="${today()}" value="${b?.in||d.bi||Q.in||''}"></label><div class="err" id="e_bi"></div></div><div><label>Check-out<input type="date" id="bo" min="${today()}" value="${b?.out||d.bo||Q.out||''}"></label><div class="err" id="e_bo"></div></div>
<div><label>Room type<select id="br">${typesOf(r,'stay').map(t=>`<option value="${esc(t.name)}" ${(b?.room||d.br||(DOPT.id===id?DOPT.name:''))==t.name?'selected':''}>${esc(t.name)} · ${money(t.price)}</option>`).join('')}</select></label></div><div><label>Guests<input type="number" id="bg" min="1" max="${r.cap||6}" value="${b?.guests||d.bg||Q.g||2}"></label><div class="err" id="e_bg"></div><div id="brw" hidden><label>Rooms to book<select id="brm"><option value="1">1</option></select></label><div class="sub" id="brh" style="margin-top:4px"></div><div class="err" id="e_brm"></div></div></div>
<div><label>Guest name<input id="bn" value="${esc(b?.guest||d.bn||S.profile.name)}"></label><div class="err" id="e_bn"></div></div>${contactHtml('b',b?.phone||d.bp||S.profile.phone,b?.whatsapp||d.bw||S.profile.wa)}</div>
<div class="sum" id="bsum"></div><div class="row"><button class="btn g">${b?'Save changes':'Review summary'}</button></div></form>`);
contactBind('b');
const nr=()=>+($('#brm')&&$('#brm').value)||1;
const sumUp=()=>{const a=$('#bi').value,o=$('#bo').value,n=a&&o?nights(a,o):0;$("#bsum").innerHTML=n>0?(c=>`<div><span>${money(rateOf(r,$('#br').value))} × ${n} night${n>1?'s':''}${nr()>1?' × '+nr()+' rooms':''}</span><span>${money(c.base)}</span></div><div><span>Taxes (${c.rule.tax_pct}%)</span><span>${money(c.tax)}</span></div>${c.fee>0?`<div><span>Service fee</span><span>${money(c.fee)}</span></div>`:''}<div><b>Estimated total</b><b class="price">${money(c.total)}</b></div>`)(calc(r,$('#br').value,n,nr())):'<span class="sub">Choose dates to see your estimated price.</span>'};
/* rooms to book: default 1; up to what is still free on every night (needs a daily limit > 1 set by the owner) */
const CAP=Math.max(1,r.daily||1),RU={},RT={};let want=+(b?.rooms||d.brm||1);
const leftOn=day=>RT[day]?0:CAP-(RU[day]||0);
const roomsSync=()=>{const w=$('#brw');if(CAP<2){w.hidden=true;return}const a=$('#bi').value,o=$('#bo').value;let mx=CAP;
 if(a&&o&&o>a){const x=new Date(a+'T00:00:00Z'),z=new Date(o+'T00:00:00Z');for(;x<z;x.setUTCDate(x.getUTCDate()+1))mx=Math.min(mx,leftOn(x.toISOString().slice(0,10)))}
 mx=Math.min(Math.max(mx,0),CAP);w.hidden=false;const sel=$('#brm'),cur=Math.min(+sel.value||want,Math.max(mx,1));
 sel.innerHTML=Array.from({length:Math.max(mx,1)},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join('');sel.value=cur;want=cur;
 $('#brh').textContent=mx>=1?(mx===1?'Only 1 room is left for these dates.':`You can book up to ${mx} rooms for these dates.`):'No rooms left for these dates.'};
Promise.all([API.unavailable(id,b?b.id:null),API.roomsUsed(id,b?b.id:null)]).then(([t,u])=>{t.forEach(x=>{RT[x.day]=1});u.forEach(x=>{RU[x.day]=x.used});roomsSync();sumUp()});
$$('#bf input,#bf select').forEach(i=>i.oninput=()=>{if(i.id==='bi'||i.id==='bo')roomsSync();sumUp()});
const syncOut=()=>{const a=$('#bi').value;if(!a)return;const nx=new Date(a);nx.setUTCDate(nx.getUTCDate()+1);const m=nx.toISOString().slice(0,10);$('#bo').min=m;if($('#bo').value&&$('#bo').value<m)$('#bo').value=''};
$('#bi').addEventListener('input',()=>{syncOut();roomsSync();sumUp()});syncOut();
const AV=availAttach({id:r.id,ref:b?b.id:null,anchor:$('#bo').closest('label').parentElement,inEl:$('#bi'),outEl:$('#bo')});
$$('#bf input,#bf select').forEach(i=>i.addEventListener('input',()=>{i.classList.remove('bad');const e=$('#e_'+i.id);if(e)e.textContent=''}));sumUp();
$('#bf').onsubmit=e=>{e.preventDefault();$$('.err').forEach(x=>x.textContent='');$$('#bf .bad').forEach(x=>x.classList.remove('bad'));const E={};const a=$('#bi').value,o=$('#bo').value,g=+$('#bg').value;
if(!a)E.bi='Pick a check-in date';else if(a<today())E.bi='Check-in can\u2019t be in the past';
if(!o)E.bo='Pick a check-out date';else if(a&&o<=a)E.bo='Check-out must be after check-in';
if(!(g>=1&&g<=(r.cap||6)))E.bg=`Guests must be 1–${r.cap||6}`;if(!$('#bn').value.trim())E.bn='Enter the guest name';
contactErr('b',E);
if(Object.keys(E).length){for(const k in E){$('#e_'+k).textContent=E[k];$('#b'+k.slice(1)).classList.add('bad')}return}
if(AV.conflict()){AV.show(true);return}
const n=nights(a,o),c=calc(r,$('#br').value,n,nr()),data={guest:$('#bn').value.trim(),in:a,out:o,room:$('#br').value,rooms:nr(),guests:g,total:c.total};
if(!b)BD={id,bi:a,bo:o,br:$('#br').value,brm:nr(),bg:g,bn:data.guest,bp:$('#bp').value,bw:$('#bw').value};
if(b){const btn=$('#bf .btn');if(!b.key)return toast('This older booking can\u2019t be changed online. Please contact the host.');btn&&(btn.disabled=true);API.modifyBooking(b.id,b.key,{in:data.in,out:data.out,room:data.room,rooms:data.rooms,guests:data.guests,name:data.guest}).then(r=>{Object.assign(b,{in:data.in,out:data.out,room:data.room,guests:data.guests,guest:data.guest,total:r.total,pay:r.pay||b.pay});save();dlg.close();toast('Booking updated');go('bookings')}).catch(e=>{btn&&(btn.disabled=false);toast(e.message||'Could not update the booking')});return}
CK={kind:'stay',id,data,n,c,phone:$('#bp').value.trim(),wa:$('#bw').value.trim()};dlg.close();go('checkout')}}
