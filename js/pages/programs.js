/* Today's programs (Home, below Activities). Works like Popular destinations:
   anyone adds a program with the + button, an admin approves it, then it shows for everyone.
   Each program has a date and is free or paid. The "Today" chip on Home changes the date. */
   let PG = { date: localDate(), pay: 'all' };               // pay: all | free | paid
   const dparse = d => { const [y, m, dd] = String(d).split('-').map(Number); return new Date(y, m - 1, dd); };
   const dnice = d => dparse(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
   const dword = d => (d === localDate() ? 'Today' : d === localDate(1) ? 'Tomorrow' : dnice(d));
   const tnice = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); };
   const ICO_CAL = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
   /* a program runs from its start date to its end date (same day when no end date was given) */
   const progOn = (p, d) => p.date <= d && d <= (p.end || p.date);
   const dshort = d => dparse(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
   const drange = p => (p.end && p.end > p.date ? dshort(p.date) + ' \u2013 ' + dshort(p.end) : '');
   const progTitle = () => (PG.date === localDate() ? 'Today’s programs' : 'Programs');
   const priceTxt = p => (p.free ? 'Free' : money(p.price));
   /* paid-program tickets: tTotal = tickets for sale (null = no limit), tSold = already booked */
   const progSold = p => !p.free && p.tTotal != null && p.tSold >= p.tTotal;
   const progLeft = p => (p.tTotal == null ? null : Math.max(0, p.tTotal - p.tSold));
   let PRG_DRAFT = null;                    // the Add-a-program form, kept while the visitor goes to sign up / log in
   const busyBtn = (b, on, txt, idle) => on ? btnBusy(b, txt) : btnReset(b, idle);
   
   /* programs in the visitor's district (everywhere when no district is chosen) */
   const progsIn = () => { const L = curLoc(); return S.progs.filter(p => !L || p.place_id === L.id); };
   const progSort = (a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99');
   const progCard = p => `<div class="dest prog" role="link" tabindex="0" style='background-image:${shade},${bgUrl(p.photos[0])}' onclick="progOpen('${p.id}')" onkeydown="if(event.key==='Enter')progOpen('${p.id}')"><span class="pbg ${progSold(p) ? 'so' : p.free ? 'fr' : 'pd'}">${progSold(p) ? 'Tickets sold' : esc(priceTxt(p))}</span><span class="pnm">${esc(p.name)}<small>${drange(p) ? esc(drange(p)) + ' · ' : ''}${p.time ? esc(tnice(p.time)) + ' · ' : ''}${esc(p.town || p.city)}</small></span></div>`;
   
   function psecHtml() {
     if (PG.date < localDate()) PG.date = localDate();   // a past date can never be shown (e.g. page left open overnight)
     const L = curLoc(), all = progsIn().filter(p => progOn(p, PG.date)).sort(progSort);
     const list = all.filter(p => PG.pay === 'all' || (PG.pay === 'free') === p.free);
     const none = `No ${PG.pay === 'all' ? '' : PG.pay + ' '}programs${L ? ' in ' + esc(L.city) : ''} on ${esc(dword(PG.date).toLowerCase() === 'today' ? 'today' : dnice(PG.date))} yet. Tap + to add one.`;
     return `<div class="prow"><button type="button" class="pdate" onclick="progPick()" aria-label="Change date">${ICO_CAL}<b>${esc(dword(PG.date))}</b><svg class="cv" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
   <div class="hch" id="ppay">${[['all', 'All'], ['free', 'Free'], ['paid', 'Paid']].map(([v, l]) => `<button type="button" data-v="${v}" class="${PG.pay === v ? 'on' : ''}" onclick="progPay('${v}')">${l}</button>`).join('')}</div></div>
   <div class="grid hs">${list.length ? list.map(progCard).join('') : `<div class="empty" style="flex:1 0 100%">${none}</div>`}</div>`;
   }
   function progPaint() { const el = $('#psec'), t = $('#ptl'); if (el) el.innerHTML = psecHtml(); if (t) t.textContent = progTitle(); }
   function progPay(v) { PG.pay = v; progPaint(); }
   let PICK = 'home';                                       // which page the date picker is changing: home | all
   function progSet(d) { if (d < localDate()) d = localDate(); dlg.close(); if (PICK === 'all') paSet(d); else { PG.date = d; progPaint(); } }
   
   /* "Today" chip: choose Today, Tomorrow or any date. Days that have programs are marked. */
   function progPick(t) {
     PICK = t === 'all' ? 'all' : 'home';
     const cur = PICK === 'all' ? paDate() : PG.date;
     const days = Array.from({ length: 14 }, (_, i) => localDate(i)), have = new Set(days.filter(d => progsIn().some(p => progOn(p, d))));
     modal('Choose a date', `<div class="pdays">${days.map(d => { const dt = dparse(d); return `<button type="button" class="pday${d === cur ? ' on' : ''}${have.has(d) ? ' has' : ''}" data-d="${d}"><small>${dt.toLocaleDateString('en-IN', { weekday: 'short' })}</small><b>${dt.getDate()}</b><small>${dt.toLocaleDateString('en-IN', { month: 'short' })}</small></button>`; }).join('')}</div>
   <p class="sub" style="margin:10px 0 0">A dot means programs are listed that day.</p>
   <label style="margin-top:14px">Or pick any date<input type="date" id="pdi" min="${localDate()}" value="${esc(cur)}"></label>
   <div class="row"><button class="btn g" id="pdt">Today</button><button class="btn o" id="pdg">Show programs</button></div>`);
     $$('.pday').forEach(b => b.onclick = () => progSet(b.dataset.d));
     $('#pdt').onclick = () => progSet(localDate());
     $('#pdg').onclick = () => { const v = $('#pdi').value; if (!v || v < localDate()) return toast('Choose today or a later date'); progSet(v); };
   }
   
   /* program page (opened from a card): main photo, the other photos, then the video links as video cards that play in place */
   let PGG = [], PGI = 0;
   function pgSet(i) {
     const m = $('#pgm'), it = PGG[i]; if (!m || !it) return;
     $$('.pgts .pt').forEach((b, k) => b.classList.toggle('on', k === i)); PGI = i;
     const old = m.querySelector('iframe'); if (old) old.remove();
     if (typeof it === 'string') { m.classList.remove('vid'); m.removeAttribute('data-k'); m.style.backgroundImage = it; }
     else { m.classList.add('vid'); m.dataset.k = it.kind; m.style.backgroundImage = 'none'; m.insertAdjacentHTML('afterbegin', vFrame(it)); }
   }
   function progTkHtml(p) {
     if (p.free || p.tTotal == null) return '';
     const sold = progSold(p), left = progLeft(p), pct = Math.min(100, Math.round(p.tSold / p.tTotal * 100));
     return `<div class="pgtk${sold ? ' sold' : ''}"><div class="tkr"><span>Tickets</span><b>${left} left <small style="font-weight:600;color:var(--muted)">of ${p.tTotal}</small></b></div><div class="tkb"><i style="width:${pct}%"></i></div>${sold ? '<p class="tkm">Tickets are sold. Booking is closed for this program.</p>' : ''}</div>`;
   }
   const progBookBtn = p => (p.free || progSold(p) || (p.status && p.status !== 'published') ? '' : `<button type="button" class="btn g" onclick="progBook('${p.id}')">Book tickets</button>`);
   /* program page (a full page like a stay's, opened from a program card) */
   let PGP = { id: '', from: 'home' };
   function progOpen(id) {
     const p = S.progs.find(x => x.id === id) || S.myProgs.find(x => x.id === id); if (!p) return;
     recAdd('p', id);
     const c = $('.page.on'), cid = c ? c.id : 'home';
     PGP = { id, from: cid === 'program' ? PGP.from : cid };
     go('program');
   }
   function rProgram() {
     const p = S.progs.find(x => x.id === PGP.id) || S.myProgs.find(x => x.id === PGP.id); if (!p) return go('home');
     const id = p.id, was = progSold(p);
     loadPrograms().then(() => { const q = S.progs.find(x => x.id === id); if (q && PGP.id === id && $('#program').classList.contains('on') && progSold(q) !== was) rProgram(); }).catch(() => {});   // pick up tickets sold meanwhile
     const vemb = (p.videos || []).map(videoEmbed), vlinks = (p.videos || []).filter((u, k) => !vemb[k] && safeUrl(u));
     PGG = [...p.photos.map(bgUrl), ...vemb.filter(Boolean)]; PGI = 0;
     $('#program').innerHTML = `<section style="padding-top:100px;padding-bottom:110px"><div class="wrap"><button class="btn o sm" style="margin-left:4px" onclick="goBack('${esc(PGP.from)}')">\u2190 Back</button>
   <div class="pgv" style="margin-top:14px"><h1 style="font-family:'Cormorant Garamond',serif;font-size:2rem;margin:0 4px 12px">${esc(p.name)}</h1><div class="phero" id="pgm" style='background-image:${PGG[0]}'></div>
   ${PGG.length > 1 ? `<div class="pts pgts">${PGG.map((x, i) => typeof x === 'string' ? `<button type="button" class="pt${i ? '' : ' on'}" aria-label="Photo ${i + 1}" onclick="pgSet(${i})" style='background-image:${x}'></button>` : `<button type="button" class="pt pv" aria-label="Play ${x.label} video" onclick="pgSet(${i})"><i>\u25b6</i><small>${x.label}</small></button>`).join('')}</div>` : ''}</div>
   ${p.tag ? `<h2 class="tgl" style="margin:16px 4px 0">${esc(p.tag)}</h2>` : ''}${p.desc ? `<p class="dtx" style="margin:${p.tag ? 8 : 16}px 4px 0">${esc(p.desc)}</p>` : ''}
   <div class="sum">${p.end && p.end > p.date ? `<div><span>Starts</span><span>${esc(dparse(p.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</span></div><div><span>Ends</span><span>${esc(dparse(p.end).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</span></div>` : `<div><span>Date</span><span>${esc(dparse(p.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</span></div>`}${p.time ? `<div><span>Starting time</span><span>${esc(tnice(p.time))}</span></div>` : ''}<div><span>Entry</span><span><span class="pbg ${p.free ? 'fr' : 'pd'} inl">${p.free ? 'Free' : esc(money(p.price)) + ' per person'}</span></span></div><div><span>Place</span><span style="text-align:right">${esc(p.city)}, ${esc(p.state)}</span></div><div><span>Address</span><span style="text-align:right">${esc(p.location)}</span></div></div>
   ${progTkHtml(p)}
   <div class="row">${progBookBtn(p)}<a class="btn ${progBookBtn(p) ? 'o' : 'g'}" style="text-decoration:none;display:inline-block" href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>${vlinks.map((u, k) => `<a class="btn o" style="text-decoration:none;display:inline-block" href="${esc(safeUrl(u))}" target="_blank" rel="noopener noreferrer">\u25b6 Watch video ${k + 1}</a>`).join('')}</div></div></div></section>`;
     const m = $('#pgm'); let x0 = null;                       // swipe the main photo on touch screens
     m.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
     m.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40 && PGG.length > 1) pgSet((PGI + (dx < 0 ? 1 : PGG.length - 1)) % PGG.length); }, { passive: true });
   }
   
   /* ---- book tickets (paid programs). The database checks the stock and locks it, so the last ticket cannot be sold twice. ---- */
   function progBook(id) {
     const p = S.progs.find(x => x.id === id); if (!p) return;
     if (progSold(p)) { toast('Tickets are sold'); return rProgram(); }
     const left = progLeft(p), max = Math.min(10, left == null ? 10 : left), pr = S.profile || {}; let q = 1;
     modal('Book tickets', `<form id=\"tbf\" novalidate>
   <p class=\"sub\" style=\"margin:0 0 10px\"><b>${esc(p.name)}</b> · ${esc(dnice(p.date))}${p.time ? ' · ' + esc(tnice(p.time)) : ''}</p>
   <p class=\"sub\" style=\"margin:0 0 4px\"><b>Number of tickets</b>${left != null ? ' · ' + left + ' left' : ''}</p>
   <div class=\"qty\"><button type=\"button\" id=\"tqm\" aria-label=\"Fewer tickets\">\u2212</button><b id=\"tqn\">1</b><button type=\"button\" id=\"tqp\" aria-label=\"More tickets\">+</button></div>
   <p class=\"sub\" style=\"margin:6px 0 12px\">Total <b id=\"tqt\"></b> · ${esc(money(p.price))} per ticket</p>
   <div class=\"two\">${fld('tbn', 'Your name', pr.name || '', 'text', 'Name on the ticket', 'maxlength=\"60\" autocomplete=\"name\"')}${fld('tbp', 'Phone number', pr.phone || '', 'tel', 'e.g. 9876543210', 'maxlength=\"15\" inputmode=\"tel\" autocomplete=\"tel\"')}</div>
   <div class=\"err\" id=\"e_tbq\"></div>
   <div class=\"row\"><button class=\"btn g\" id=\"tbo\">Confirm booking</button></div></form>`);
     const paint = () => { $('#tqn').textContent = q; $('#tqt').textContent = money(p.price * q); $('#tqm').disabled = q <= 1; $('#tqp').disabled = q >= max; };
     $('#tqm').onclick = () => { if (q > 1) { q--; paint(); } };
     $('#tqp').onclick = () => { if (q < max) { q++; paint(); } };
     paint();
     $('#tbf').onsubmit = async e => {
       e.preventDefault(); $$('#tbf .err').forEach(x => x.textContent = '');
       const nm = $('#tbn').value.trim(), ph = $('#tbp').value.replace(/[\s+\-()]/g, ''), E = {};
       if (nm.length < 2) E.tbn = 'Enter your name'; if (!/^\d{10,15}$/.test(ph)) E.tbp = 'Enter a valid phone number (10 to 15 digits)';
       if (Object.keys(E).length) { for (const k in E) $('#e_' + k).textContent = E[k]; return; }
       if (!API.ready()) return toast('Supabase is not configured (js/config.js)');
       const b = $('#tbo'); busyBtn(b, true, 'Booking…', 'Confirm booking');
       try {
         const r = await API.bookProgramTickets(id, q, nm, ph);
         p.tSold = +r.sold || p.tSold + q; progPaint(); if ($('#allprog').classList.contains('on')) rAllProg();
         modal('Tickets booked', `<div style=\"text-align:center;padding:6px 0 2px\"><p style=\"font-size:1.1rem;font-weight:600;margin:0 0 6px\">Your ${q} ticket${q > 1 ? 's are' : ' is'} booked.</p><p class=\"sub\" style=\"margin:0 0 12px\">${esc(p.name)} · ${esc(dnice(p.date))}</p><div class=\"sum\" style=\"text-align:left\"><div><span>Reference</span><span><b>${esc(r.ref)}</b></span></div><div><span>Name</span><span>${esc(nm)}</span></div><div><span>Tickets</span><span>${q}</span></div><div><span>Total</span><span>${esc(money(p.price * q))}</span></div></div><p class=\"sub\">Keep this reference number. Show it at the entrance.</p><div class=\"row\" style=\"justify-content:center\"><button class=\"btn g\" onclick=\"dlg.close()\">Done</button></div></div>`);
       } catch (err) {
         busyBtn(b, false, '', 'Confirm booking');
         const m = String(err.message || '');
         if (/SOLD_OUT/.test(m)) { p.tSold = p.tTotal == null ? p.tSold : p.tTotal; progPaint(); toast('Tickets are sold'); dlg.close(); return rProgram(); }
         const mm = m.match(/ONLY_LEFT:(\d+)/);
         if (mm) { p.tSold = p.tTotal - (+mm[1]); progPaint(); return progBook(id), toast('Only ' + mm[1] + ' ticket' + (+mm[1] === 1 ? '' : 's') + ' left'); }
         $('#e_tbq').textContent = /function|schema|relation|column/i.test(m) ? 'Run the latest supabase/schema.sql first' : (m || 'Could not book. Please try again.');
       }
     };
   }
   
   /* View all: the "Today's programs" page. Shows one day at a time (Today by default); the date button on the right moves forward
      to any later day, never back, and programs of past dates are never listed. Back returns to Home at the same spot. */
   let PA = { pay: 'all', date: localDate() };
   function progViewAll() { PA = { pay: 'all', date: localDate() }; go('allprog'); }
   function paDate() { if (!PA.date || PA.date < localDate()) PA.date = localDate(); return PA.date; }
   function paList() { const d = paDate(); return progsIn().filter(p => progOn(p, d)).sort(progSort); }
   function paShown() { return paList().filter(p => PA.pay === 'all' || (PA.pay === 'free') === p.free); }
   function paNext() { const d = paDate(), n = progsIn().filter(p => p.date > d).sort(progSort)[0]; return n ? n.date : ''; }
   function paBody() {
     const L = curLoc(), list = paShown(), d = paDate();
     if (list.length) return `<div class="vagrid">${list.map(progCardV).join('')}</div>`;
     const nx = paNext();
     return `<div class="empty">No ${PA.pay === 'all' ? '' : PA.pay + ' '}programs${L ? ' in ' + esc(L.city) : ''} on ${esc(d === localDate() ? 'today' : dnice(d))}.${nx ? `<br><button type="button" class="btn o sm" style="margin-top:12px" onclick="paSet('${nx}')">See ${esc(dword(nx))} \u00b7 ${esc(dnice(nx))}</button>` : ''}</div>`;
   }
   function paSet(d) { PA.date = d < localDate() ? localDate() : d; rAllProg(); }
   /* View all programs card: same layout as View all destinations (photo, then name + Go to button) */
   const progCardV = p => `<div class="dcv"><div class="dest" role="link" tabindex="0" aria-label="${esc(p.name)}" style='background-image:${shade},${bgUrl(p.photos[0])}' onclick="progOpen('${p.id}')" onkeydown="if(event.key==='Enter')progOpen('${p.id}')"><span class="pbg ${progSold(p) ? 'so' : p.free ? 'fr' : 'pd'}">${progSold(p) ? 'Tickets sold' : esc(priceTxt(p))}</span></div><div class="dcr"><span class="dnm" onclick="progOpen('${p.id}')">${esc(p.name)}</span><button type="button" class="dgo" data-pid="${p.id}" onclick="pGo('${p.id}')">${esc(dgoTxt(p))}</button></div></div>`;
   function pGo(id) { const p = S.progs.find(x => x.id === id); if (p && /^https:\/\//.test(p.link || '')) window.open(p.link, '_blank', 'noopener'); }
   function pgoFill() {
     const upd = () => $$('#allprog .dgo').forEach(b => { const p = S.progs.find(x => x.id === b.dataset.pid); if (p) b.textContent = dgoTxt(p); });
     if (navigator.geolocation) navigator.geolocation.getCurrentPosition(x => { DGPS = [x.coords.latitude, x.coords.longitude]; upd(); }, () => {}, { enableHighAccuracy: true, maximumAge: 15000, timeout: 25000 });
     const base = (window.VAYOW_CONFIG || {}).API_BASE; if (!base) return;
     paShown().filter(p => !dxyOf(p) && !DXF.has(p.link) && /^https:\/\//.test(p.link || '')).forEach(async p => {
       try { const r = await fetch(base + '/v1/geo/resolve?u=' + encodeURIComponent(p.link) + '&n=' + encodeURIComponent([p.town, p.city, p.state].filter(Boolean).join(', '))); if (r.ok) { const j = await r.json(); DXY[p.link] = [j.lat, j.lng, 1]; upd(); } else DXF.add(p.link); } catch (e) { DXF.add(p.link); }
     });
   }
   function paPay(v) {
     PA.pay = v; $$('#papay button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
     $('#pabody').innerHTML = paBody(); paSub(); pgoFill();
   }
   function paSub() { const n = paShown().length, L = curLoc(); $('#pasub').textContent = (L ? L.city + ' \u00b7 ' : '') + n + ' program' + (n === 1 ? '' : 's') + (paDate() === localDate() ? '' : ' \u00b7 ' + dnice(paDate())); }
   function rAllProg() {
     const d = paDate();
     $('#allprog').innerHTML = `<section style="padding-top:100px"><div class="wrap"><div class="vahd"><button class="btn o sm" onclick="goBack('home')">\u2190 Back</button><div class="vat"><h1>${d === localDate() ? 'Today\u2019s programs' : 'Programs'}</h1><div class="sub" id="pasub"></div></div></div>
   <div class="prow"><div class="hch" id="papay">${[['all', 'All'], ['free', 'Free'], ['paid', 'Paid']].map(([v, l]) => `<button type="button" data-v="${v}" class="${PA.pay === v ? 'on' : ''}" onclick="paPay('${v}')">${l}</button>`).join('')}</div><button type="button" class="pdate" onclick="progPick('all')" aria-label="Change date">${ICO_CAL}<b>${esc(dword(d))}</b><svg class="cv" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button></div>
   <div id="pabody">${paBody()}</div></div></section>`;
     paSub(); pgoFill();
   }
   
   /* ---- add a program ---- */
   function progForm(draft) {
     CLOUD.warm();
     if (!draft) PRG_DRAFT = null;
     if (!S.places.length) return modal('Add a program', '<div class="empty"><p>Programs can be added once districts are available. Please check back soon.</p></div>');
     const ph = draft ? [...draft.ph] : [], states = statesList();
     modal('Add a program', `<form id="pf" novalidate>
   <p class="sub" style="margin-bottom:12px">Organising something? Share it. Our team reviews every program before it appears in Today’s programs.</p>
   <p class="sub" style="margin-bottom:6px"><b>Photos</b> · up to 3 (1 main + 2 more), landscape <b>960 × 540 px (16:9)</b> or larger, under 8 MB each. They are cropped to 16:9 automatically.</p>
   <div class="slots wide">${slotsHtml('psl', true)}</div><div class="err" id="e_pph"></div>
   <div class="two" style="margin-top:12px">${fld('psn', 'Your name', '', 'text', 'Who is adding this program?', 'maxlength="60" autocomplete="name"')}${fld('psp', 'Your phone number', '', 'tel', 'e.g. 9876543210', 'maxlength="15" inputmode="tel" autocomplete="tel"')}</div>
   <div style="margin-top:12px">${fld('pnm', 'Program name', '', 'text', 'e.g. Beach cleanup drive')}</div>
   <div class="two" style="margin-top:12px">${fld('pdd', 'Start date', localDate(), 'date', '', `min="${localDate()}"`)}${fld('ped', 'End date (optional)', '', 'date', '', `min="${localDate()}"`)}</div>
   <p class="sub" style="margin:4px 0 0">Leave the end date empty for a one-day program.</p>
   <div style="margin-top:12px">${fld('ptm', 'Start time (optional)', '', 'time')}</div>
   <div style="margin-top:12px"><p class="sub" style="margin:0 0 6px"><b>Entry</b></p><div class="hch" id="ppy"><button type="button" data-v="free" class="on">Free</button><button type="button" data-v="paid">Paid</button></div><div class="err" id="e_ppy"></div>
   <div id="ppw" hidden style="margin-top:8px"><div class="two">${fld('ppr', 'Ticket price per person (₹)', '', 'number', 'e.g. 300', 'min="1" max="100000" step="1" inputmode="numeric"')}${fld('ppt', 'How many tickets are you selling?', '', 'number', 'e.g. 100', 'min="1" max="100000" step="1" inputmode="numeric"')}</div><p class="sub" style="margin:4px 0 0">When all tickets are sold, the program shows “Tickets are sold” and nobody can book more.</p></div></div>
   <div class="two" style="margin-top:12px"><div><label>State<select id="pst"><option value="">Select state</option>${states.map(s => `<option>${esc(s)}</option>`).join('')}</select></label><div class="err" id="e_pst"></div></div>
   <div><label>District<select id="pci" disabled><option value="">Select district</option></select></label><div class="err" id="e_pci"></div></div></div>
   <div class="two" style="margin-top:12px">${fld('ptw', 'Town', '', 'text', 'e.g. Panchayath')}${fld('psr', 'Venue / street', '', 'text', 'e.g. Cliff Road')}</div>
   <div style="margin-top:12px">${fld('plm', 'Landmark (optional)', '', 'text', 'e.g. Near the lighthouse')}</div>
   <div style="margin-top:12px">${fld('pmp', 'Google Maps link', '', 'url', 'Paste the share link from Google Maps')}</div>
   <div style="margin-top:12px"><p class="sub" style="margin:0 0 4px"><b>Video links</b> \u00b7 optional. YouTube, Instagram (post/reel) or Facebook. They come after the photos and play on the program page.</p><div id="pvw"></div><div class="err" id="e_pvd"></div><button type="button" class="btn o sm" id="pvadd">+ Add more link</button></div>
   <label style="margin-top:12px">Short heading (optional)<input id="ptg" maxlength="80" value="" placeholder="A short line that sums it up"></label><div class="err" id="e_ptg"></div><label style="margin-top:12px">Description (optional)<textarea id="pde" rows="3" maxlength="600" placeholder="What happens at this program?"></textarea></label>
   <div id="pacc" hidden class="pacc"></div><div class="err" id="e_pac"></div>
   <input id="php" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0">
   <div class="row"><button class="btn g" id="pgo">Submit program</button></div></form>`);
   
     let free = true;
     const goAuth = tab => {                                 // keep everything typed so far, go to sign up / login, come back here afterwards
       PRG_DRAFT = { free, ph: [...ph], videos: PV.get(), pst: $('#pst').value, v: {} };
       ['psn', 'psp', 'pnm', 'pdd', 'ped', 'ptm', 'ppr', 'ppt', 'ptw', 'psr', 'plm', 'pmp', 'ptg', 'pde', 'pci'].forEach(k => { PRG_DRAFT.v[k] = $('#' + k).value; });
       AUTHTAB = tab; dlg.close(); go('profile'); setTimeout(() => { const a = $('#authp'); if (a) a.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80);
     };
     const paAcc = () => {
       const el = $('#pacc'); if (!el) return;
       if (S.session && S.account) { el.innerHTML = `<p class=\"sub\" style=\"margin:0\"><b>Paid program</b> · this will be added with your business account <b>${esc(S.account.business || S.account.name || S.account.email || '')}</b>. It shows as a ticket card in Profile › My uploads until the program date is over.</p>`; return; }
       el.innerHTML = `<p class=\"sub\" style=\"margin:0 0 8px\"><b>An account is needed for paid programs.</b> Create one or log in. You come straight back to this form and everything you filled in stays as it is.</p><button type=\"button\" class=\"btn g\" id=\"pacb\">Create new account</button><br><button type=\"button\" class=\"plink\" id=\"pali\">I already have an account · Login</button><div class=\"err\" id=\"e_pac\"></div>`;
       $('#pacb').onclick = () => goAuth('new'); $('#pali').onclick = () => goAuth('in');
     };
     const setPay = (f, foc) => { free = f; $$('#ppy button').forEach(x => x.classList.toggle('on', (x.dataset.v === 'free') === free)); $('#ppw').hidden = free; $('#pacc').hidden = free; if (!free) { paAcc(); if (foc) $('#ppr').focus(); } };
     $$('#ppy button').forEach(b => b.onclick = () => setPay(b.dataset.v === 'free', true));
     $('#pst').onchange = () => {
       const s = $('#pst').value;
       $('#pci').innerHTML = '<option value="">Select district</option>' + S.places.filter(p => p.state === s).sort((a, b) => a.city.localeCompare(b.city)).map(p => `<option value="${p.id}">${esc(p.city)}</option>`).join('');
       $('#pci').disabled = !s;
     };
     $('#pdd').onchange = () => { const s = $('#pdd').value || localDate(); $('#ped').min = s; if ($('#ped').value && $('#ped').value < s) $('#ped').value = ''; };
     const L = curLoc(); if (L) { $('#pst').value = L.state; $('#pst').onchange(); $('#pci').value = L.id; }
     photoSlots('#pf', 'psl', ph, $('#e_pph'), crop169, true);
     const PV = vlRows($('#pvw'), $('#pvadd'), $('#e_pvd'), draft ? draft.videos : []);
     if (draft) {                                            // back from sign up / login: put every answer back
       const V = draft.v;
       ['psn', 'psp', 'pnm', 'pdd', 'ptm', 'ppr', 'ppt', 'ptw', 'psr', 'plm', 'pmp', 'ptg', 'pde'].forEach(k => { if (V[k] != null) $('#' + k).value = V[k]; });
       if (draft.pst) { $('#pst').value = draft.pst; $('#pst').onchange(); $('#pci').value = V.pci || ''; }
       $('#pdd').onchange(); if (V.ped) $('#ped').value = V.ped;
       if (!draft.free) setPay(false, false);
     }
   
     $('#pf').onsubmit = async e => {
       e.preventDefault(); $$('#pf .err').forEach(x => x.textContent = '');
       const v = id => $('#' + id).value.trim(), E = {}, pl = placeById(v('pci')), price = Math.round(+v('ppr'));
       if (!ph[0]) E.pph = 'Add the main photo';
       if (v('psn').length < 2) E.psn = 'Enter your name'; else if (v('psn').length > 60) E.psn = 'Max 60 characters';
       if (!/^\d{10,15}$/.test(v('psp').replace(/[\s+\-()]/g, ''))) E.psp = 'Enter a valid phone number (10 to 15 digits)';
       if (v('pnm').length < 2) E.pnm = 'Enter the program name'; else if (v('pnm').length > 80) E.pnm = 'Max 80 characters';
       if (!/^\d{4}-\d{2}-\d{2}$/.test(v('pdd'))) E.pdd = 'Choose the program date'; else if (v('pdd') < localDate()) E.pdd = 'The date cannot be in the past';
       if (v('ped')) { const maxEnd = (() => { const d = dparse(v('pdd') || localDate()); d.setDate(d.getDate() + 365); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
         if (!/^\d{4}-\d{2}-\d{2}$/.test(v('ped'))) E.ped = 'Choose a valid end date'; else if (v('ped') < localDate() || v('ped') < v('pdd')) E.ped = 'The end date cannot be before the start date'; else if (v('ped') > maxEnd) E.ped = 'A program can run for at most one year'; }
       if (!free && !(price >= 1 && price <= 100000)) E.ppr = 'Enter the ticket price (₹1 to ₹1,00,000)';
       const tix = Math.round(+v('ppt'));
       if (!free && !(tix >= 1 && tix <= 100000)) E.ppt = 'Enter how many tickets you are selling (1 to 1,00,000)';
       if (!v('pst')) E.pst = 'Choose a state';
       if (!pl) E.pci = 'Choose a district';
       if (v('ptw').length < 2) E.ptw = 'Enter the town'; else if (v('ptw').length > 60) E.ptw = 'Max 60 characters';
       if (v('psr').length < 2) E.psr = 'Enter the venue or street'; else if (v('psr').length > 100) E.psr = 'Max 100 characters';
       if (v('plm') && (v('plm').length < 2 || v('plm').length > 80)) E.plm = 'Use 2 to 80 characters';
       if (!MAPS_OK.test(v('pmp'))) E.pmp = 'Paste a Google Maps link (google.com/maps or maps.app.goo.gl)';
       if (PV.get().some(x => !videoEmbed(x))) E.pvd = 'Use a full YouTube, Instagram (post/reel) or Facebook video link';
       if (!free && !(S.session && S.account)) E.pac = 'Create a new account or log in first, using the button above.';
       if (Object.keys(E).length) return formFail(E, $('#pgo'));
       if ($('#php').value) return progThanks(false);                       // honeypot
       if (!API.ready()) return toast('Supabase is not configured (js/config.js)');
       const b = $('#pgo'); busyBtn(b, true, 'Sending…', 'Submit program');
       try {
         await API.submitProgram({ owner: (!free && S.session && S.account) ? S.account.id : null, sname: v('psn'), sphone: v('psp').replace(/[\s+\-()]/g, ''), name: v('pnm'), place_id: pl.id, state: pl.state, city: pl.city, town: v('ptw'), street: v('psr'), landmark: v('plm'),
           location: `${v('psr')}, ${v('ptw')}` + (v('plm') ? ` (near ${v('plm')})` : ''), maps_link: v('pmp'), tagline: v('ptg'), date: v('pdd'), end: v('ped') && v('ped') !== v('pdd') ? v('ped') : '', time: v('ptm'), free, price, tickets: free ? null : tix, description: v('pde'), videos: PV.get(), photos: ph.filter(Boolean) });
         if (!free && S.account) await loadMyProgs().catch(() => {});
         await btnDone(b, 'Submitted');
         progThanks(!free);
       } catch (err) { btnFail(b, 'Submit program'); toast(/function|schema|relation/i.test(err.message || '') ? 'Run the latest supabase/schema.sql first' : (err.message || 'Could not send. Please try again.')); }
     };
   }
   function progThanks(paid) {
     PRG_DRAFT = null;
     modal('Thank you!', `<div style="text-align:center;padding:10px 0 4px"><p style="font-size:1.1rem;font-weight:600;margin-bottom:8px">Your program has been submitted.</p><p class="sub">Our team will review it. Once an admin approves it, it will appear on its date(s) in Today’s programs for everyone.${paid ? ' Your ticket card is already in Profile › My uploads and disappears when the program date is over.' : ''}</p><div class="row" style="justify-content:center;margin-top:18px"><button class="btn g" onclick="dlg.close()">Done</button></div></div>`);
   }
   
   /* back from sign up / login: open the program form again with everything the visitor had filled in */
   function progResume() { const d = PRG_DRAFT; if (!d) return false; go('home'); progForm(d); return true; }
   /* a paid program's ticket card leaves Profile by itself once its last day has passed (checked every minute) */
   setInterval(() => { const d = localDate(); if (S.myProgs.some(p => p.end < d)) { S.myProgs = S.myProgs.filter(p => p.end >= d); if ($('#profile').classList.contains('on')) rProfile(); } }, 60000);
   