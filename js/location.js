/* Location: "live" (GPS -> nearest admin-added district) or a district the visitor picks manually.
   The whole site (home, stays, activities, popular destinations) works for the selected district. */
   let LIVETOWNS = [], LIVE = null, LIVEXY = null, DET = null, locMsg = 'Detecting\u2026';   // DET = district found from GPS that has no admin-added place yet
   const LIVE_RADIUS_KM = 150;       // farther than this from every district: ask the visitor to choose
   
   const hav = (a, b) => { const t = x => x * Math.PI / 180, dl = t(b[0] - a[0]), dg = t(b[1] - a[1]), q = Math.sin(dl / 2) ** 2 + Math.cos(t(a[0])) * Math.cos(t(b[0])) * Math.sin(dg / 2) ** 2; return 12742 * Math.asin(Math.sqrt(q)); };
   const placeById = id => S.places.find(p => p.id === id);
   const coordOf = p => (p && p.lat != null && p.lng != null ? [+p.lat, +p.lng] : null);
   const curLoc = () => (S.locMode === 'manual' ? (placeById(S.locId) || null) : (LIVE ? placeById(LIVE) || null : null));
   const inLoc = x => { const L = curLoc(); return !L || x.place_id === L.id; };
   const locLabel = () => { const L = curLoc(); return S.locMode !== 'manual' && DET ? DET.name : L ? L.city : locMsg; };
   
   /* ---------- COUNTRY ----------
      The visitor's country is found automatically (IP at start, GPS as soon as it is known). The "Country" button in the
      Choose-location window lists the countries the admin added and lets the visitor switch to another one (remembered in S.ctryPick).
      The admin adds countries (Districts / States pages). The site shows only the data of the visitor's country:
      states, districts, stays, activities, destinations, programs, hero + famous cards, and the location picker.
      A country the admin has not added yet falls back to the default country (India if added, else the biggest one). */
   let CTRY = '', CTRYDET = '', RAWP = [], GPSC = null, IPC = null;       // CTRY = admin-added country shown; CTRYDET = country detected (may not be added yet)
   const CALIAS = { unitedstatesofamerica: 'unitedstates', usa: 'unitedstates', us: 'unitedstates', uae: 'unitedarabemirates', uk: 'unitedkingdom', unitedkingdomofgreatbritainandnorthernireland: 'unitedkingdom', greatbritain: 'unitedkingdom', england: 'unitedkingdom', russianfederation: 'russia', republicofkorea: 'southkorea', korea: 'southkorea' };
   const cnorm = s => { const k = String(s || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/\bthe\b/g, '').replace(/[^a-z]/g, ''); return CALIAS[k] || k; };
   const sameCountry = (admin, det) => !!det && !!det.name && (cnorm(admin) === cnorm(det.name) || (det.code && cnorm(admin) === String(det.code).toLowerCase()));
   const countryOf = p => (p && p.country) || 'India';
   const countryList = () => [...new Set(RAWP.map(countryOf))];
   /* the admin-added country that matches the detected one, else the default country */
   function autoCountry(det) {
     const all = countryList(); if (!all.length) return '';
     const hit = det && all.find(c => sameCountry(c, det));
     if (hit) return hit;
     const cnt = c => RAWP.filter(p => countryOf(p) === c).length;
     return all.find(c => cnorm(c) === 'india') || all.slice().sort((a, b) => cnt(b) - cnt(a))[0];
   }
   /* country in use: the visitor's own choice (Country button) if the admin still has it, else the detected / default one */
   const pickCountry = det => (S.ctryPick && countryList().includes(S.ctryPick) ? S.ctryPick : autoCountry(det));
   /* place_ids of the visitor's country; every list below keeps only rows that belong to them */
   const inCountryPlace = id => !CTRY || RAWP.some(p => p.id === id && countryOf(p) === CTRY);
   const ctryStates = () => new Set(RAWP.filter(p => !CTRY || countryOf(p) === CTRY).map(p => String(p.state).toLowerCase()));
   const inCountryRow = r => r.place_id ? inCountryPlace(r.place_id) : !CTRY || ctryStates().has(String(r.state || '').toLowerCase());
   /* country from the visitor's IP (no permission needed). Resolves { name, code } or null */
   async function ipCountry() {
     /* remembered from the last visit (6 h): no waiting for an outside service on every page load; refreshed in the background when older than 1 h */
     try { const c = JSON.parse(localStorage.getItem('vy_ipc') || 'null'); if (c && c.name && Date.now() - c.t < 6 * 36e5) { if (Date.now() - c.t > 36e5) ipFetch(); return { name: c.name, code: c.code || '' }; } } catch (e) { }
     return ipFetch();
   }
   async function ipFetch() {
     try {
       const ac = new AbortController(), t = setTimeout(() => ac.abort(), 3000);
       const r = await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en', { signal: ac.signal });
       clearTimeout(t); if (!r.ok) return null;
       const j = await r.json(); if (!j.countryName) return null;
       const v = { name: j.countryName, code: j.countryCode || '' }; try { localStorage.setItem('vy_ipc', JSON.stringify({ ...v, t: Date.now() })); } catch (e) { }
       return v;
     } catch (e) { return null; }
   }
   /* GPS gave a country: if it differs from the one in use, switch to it and reload the country-based data */
   async function gpsCountry(det) {
     if (!det || !det.name || !RAWP.length) return;
     CTRYDET = det.name;
     if (S.ctryPick && countryList().includes(S.ctryPick)) return;      // the visitor chose a country: keep it
     const c = pickCountry(det); if (!c || c === CTRY) return;
     CTRY = c; await reloadCountryData(); LIVE = null; DET = null; if (S.locMode === 'manual' && !curLoc()) S.locMode = 'live'; save(); refreshLoc();
   }
   
   /* Name matching: spelling variants of Kerala districts count as the same place */
   const ALIAS = { alleppey: 'alappuzha', cochin: 'kochi', ernakulam: 'kochi', trivandrum: 'thiruvananthapuram', calicut: 'kozhikode', palghat: 'palakkad', trichur: 'thrissur', cannanore: 'kannur', quilon: 'kollam', cottayam: 'kottayam' };
   const norm = s => { const k = String(s || '').toLowerCase().replace(/\b(district|city|taluk|municipality|corporation)\b/g, '').replace(/[^a-z]/g, ''); return ALIAS[k] || k; };
   
   /* GPS -> district name (free reverse-geocoding, no key). Returns { names:[best first], state } or null */
   async function geoName(lat, lng) {
     try {
       const ac = new AbortController(), t = setTimeout(() => ac.abort(), 3000);
       const r = await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en&latitude=' + lat + '&longitude=' + lng, { signal: ac.signal });
       clearTimeout(t); if (!r.ok) return null;
       const j = await r.json(), adm = (j.localityInfo && j.localityInfo.administrative) || [];
       const dd = adm.find(a => /district/i.test(a.name || ''));
       const names = [dd && dd.name, j.city, j.locality, ...adm.map(a => a.name)].filter(Boolean);
       const towns = [j.locality, j.city].filter(Boolean);                  // the visitor's own town / locality, for "same town first"
       return names.length ? { names, towns, state: j.principalSubdivision || '', country: j.countryName ? { name: j.countryName, code: j.countryCode || '' } : null } : null;
     } catch (e) { return null; }
   }
   
   /* distance (km) from the selected location to a listing; 0 = same district, null = unknown */
   const dist = r => {
     const L = curLoc(); if (!L) return null;
     if (r.place_id && r.place_id === L.id) return 0;
     const a = coordOf(L) || LIVEXY, b = coordOf(placeById(r.place_id));
     return a && b ? hav(a, b) : null;
   };
   /* PROXIMITY ORDER used by every list (stays, activities, destinations):
      1) same TOWN as the visitor (live GPS only: the town comes from the reverse-geocode)   -> rank -2
      2) same DISTRICT                                                                       -> rank -1
      3) other districts, nearest first by distance between district centres                 -> rank = km
      4) unknown distance (no location / no coordinates) goes last                           -> rank 1e9 */
   const sameTown = (a, b) => { a = norm(a); b = norm(b); return a.length > 2 && b.length > 2 && (a === b || a.includes(b) || b.includes(a)); };
   const townHit = x => { const L = curLoc(); return !!(L && S.locMode !== 'manual' && x.place_id === L.id && x.town && LIVETOWNS.some(t => sameTown(t, x.town))); };
   const proxRank = x => { if (townHit(x)) return -2; const d = dist(x); return d == null ? 1e9 : d === 0 ? -1 : d; };
   const nearCmp = (a, b) => proxRank(a) - proxRank(b);
   const kmTxt = r => { if (townHit(r)) return 'In your town'; const d = dist(r); return d == null ? '' : d < 20 ? 'In your area' : Math.round(d) + ' km away'; };
   
   let locResolve = null; const locSettled = () => { if (locResolve) { locResolve(); locResolve = null; } };
   function refreshLoc() { locSettled(); if (document.body.classList.contains('noloc') && (curLoc() || DET)) { setNoLoc(false); if (dlg.open && dlg.classList.contains('lpgate')) dlg.close(); } HST = ''; badge(); const pg = $('.page.on').id; if (['home', 'resorts', 'activities'].includes(pg)) go(pg); }
   function locFail(msg, manual) {
     locSettled(); LIVE = null; DET = null; locMsg = 'Choose location'; badge(); if (manual) toast(msg);
     /* no permission / not found and no chosen district: keep the skeleton page and open the Choose location list; the site loads only after a location is picked */
     if (!manual && !curLoc() && S.places.length) { setNoLoc(true); openLocGate(); }
   }
   /* skeleton page on/off */
   function setNoLoc(on) {
     if (on && !$('#locsk')) { const d = document.createElement('div'); d.id = 'locsk'; d.setAttribute('aria-busy', 'true'); d.setAttribute('aria-label', 'Choose a location to load the site'); d.innerHTML = SKH; $('main').prepend(d); }
     document.body.classList.toggle('noloc', on);
   }
   /* open the picker (after the loading screen is gone); it cannot be dismissed until a location exists */
   function openLocGate() {
     const t = () => { if (!document.body.classList.contains('noloc')) return; if (document.getElementById('splash')) { setTimeout(t, 250); return; } if (!(dlg.open && dlg.classList.contains('lpk'))) locPicker(); };
     setTimeout(t, 300);
   }
   dlg.addEventListener('cancel', e => { if (dlg.classList.contains('lpgate') && document.body.classList.contains('noloc')) e.preventDefault(); });
   
   /* GPS fix + reverse-geocode in one step. Resolves { here, g } or null (denied / unavailable). It needs no admin data, so it can start before the districts have loaded. */
   const locFix = () => new Promise(res => navigator.geolocation.getCurrentPosition(
     async p => { const here = [p.coords.latitude, p.coords.longitude]; LIVEXY = here; const g = await geoName(here[0], here[1]); LIVETOWNS = g ? g.towns.map(norm).filter(n => n.length > 2) : []; if (g && g.country) { GPSC = g.country; await gpsCountry(g.country); } res({ here, g }); },
     () => res(null), { timeout: 8000, maximumAge: 600000 }));
   /* started the moment the page opens (app.js), in parallel with loading the districts */
   let LOCPRE = null;
   const locPrefetch = () => { if (navigator.geolocation) LOCPRE = locFix(); };
   
   function autoLoc(manual) {
     const pr = new Promise(r => { locResolve = r; });
     if (!navigator.geolocation) { locFail('Location is not available on this device', manual); return pr; }
     /* last known live district (3 days): shown immediately; the GPS result below confirms or corrects it a moment later */
     if (!manual && S.locMode !== 'manual') { try { const c = JSON.parse(localStorage.getItem('vy_live') || 'null'); if (c && c.id && Date.now() - c.t < 3 * 864e5 && placeById(c.id)) { LIVE = c.id; DET = c.det || null; S.locMode = 'live'; refreshLoc(); } } catch (e) { } }
     if (!(LIVE || DET)) { locMsg = 'Detecting\u2026'; badge(); }
     const src = (!manual && LOCPRE) || locFix(); LOCPRE = null;
     src.then(fix => {
       if (!fix) return locFail('Allow location access, or choose a district', manual);
       const { here, g } = fix;
       /* 1) the district GPS says we are in, if the admin has added it */
       let best = null;
       if (g) for (const n of g.names) { best = S.places.find(pl => norm(pl.city) === norm(n)); if (best) break; }
       /* 2) otherwise the nearest admin-added district that has map coordinates */
       if (!best) {
         let bd = 1e9, near = null;
         S.places.forEach(pl => { const c = coordOf(pl); if (!c) return; const d = hav(here, c); if (d < bd) { bd = d; near = pl; } });
         if (near && bd <= LIVE_RADIUS_KM) best = near;
       }
       if (best) { const exact = g && g.names.some(n => norm(n) === norm(best.city)); LIVE = best.id; DET = g ? (exact ? { name: best.city, state: best.state } : { name: String(g.names[0]).replace(/\s+district$/i, ''), state: g.state }) : null; S.locMode = 'live'; save(); try { localStorage.setItem('vy_live', JSON.stringify({ id: best.id, det: DET, t: Date.now() })); } catch (e) { } refreshLoc(); if (manual) toast('Live location: ' + best.city); return; }
       /* 3) we know the district but no stays are listed there yet */
       if (g) { const nm = String(g.names[0]).replace(/\s+district$/i, ''); LIVE = null; DET = { name: nm, state: g.state }; S.locMode = 'live'; save(); refreshLoc(); toast('No stays added in ' + nm + ' yet. Showing all districts.'); return; }
       locFail(S.places.some(coordOf) ? 'You are not near any available district. Choose one manually.' : 'Could not find your district. Choose one manually.', manual);
     });
     return pr;
   }
   
   function locSet(id) {
     const p = placeById(id); if (!p) return;
     S.locMode = 'manual'; S.locId = id; save();
     if (dlg.open) dlg.close();
     refreshLoc(); toast('Location: ' + p.city);
   }
   
   /* ---------- Country button (next to the "Choose location" title) ----------
      Shows the country in use (detected automatically from the admin-added countries). Tapping it lists every country the admin added;
      choosing one switches the whole site to that country: only what is uploaded there is shown. */
   let LPC = [];
   const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 4 5.6 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.6-4-9s1.4-6.4 4-9z"/></svg>';
   function lpCountryHtml() {
     LPC = countryList().sort((a, b) => a.localeCompare(b)); if (!LPC.length) return '';
     const cur = CTRY || LPC[0], n = c => RAWP.filter(p => countryOf(p) === c).length, multi = true;      // always tappable: the list shows every country added so far
     const CHK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>';
     return `<div class="lp-cw${multi ? '' : ' one'}"><button type="button" class="lp-ctry" id="lpc" ${multi ? 'aria-haspopup="listbox" aria-expanded="false" aria-controls="lpcm" onclick="lpCtryMenu(event)"' : 'disabled'} aria-label="Country: ${esc(cur)}${multi ? '. Tap to change' : ''}"><i class="gl">${GLOBE}</i><span class="tx"><small>Country</small><b>${esc(cur)}</b></span>${multi ? '<svg class="cv" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' : ''}</button>
   ${multi ? `<div class="lp-cm" id="lpcm" role="listbox" aria-label="Countries" hidden><div class="in">${LPC.map((c, i) => `<button type="button" role="option" aria-selected="${c === cur}" class="${c === cur ? 'on' : ''}" onclick="switchCountry(${i})"><span>${esc(c)}</span><em>${n(c)} ${n(c) === 1 ? 'place' : 'places'}</em>${c === cur ? CHK : ''}</button>`).join('')}</div>${LPC.length === 1 ? '<p class="lp-cn">More countries will appear here once they are added.</p>' : ''}</div>` : ''}</div>`;
   }
   function lpCtryMenu(e) {
     if (e) e.stopPropagation();
     const m = $('#lpcm'), b = $('#lpc'); if (!m || !b) return;
     const open = m.hidden; m.hidden = !open; b.setAttribute('aria-expanded', open);
     if (open) requestAnimationFrame(() => { const on = m.querySelector('.on'); on && on.scrollIntoView({ block: 'nearest' }); m.scrollIntoView({ block: 'nearest' }); });
   }
   /* tap anywhere else inside the window closes the country list */
   dlg.addEventListener('click', e => { const m = $('#lpcm'); if (m && !m.hidden && !e.target.closest('.lp-cw')) { m.hidden = true; const b = $('#lpc'); b && b.setAttribute('aria-expanded', 'false'); } });
   async function switchCountry(i) {
     const c = LPC[i], m = $('#lpcm'); if (!c) return;
     if (m) m.hidden = true;
     if (c === CTRY) return;
     const prev = CTRY, prevPick = S.ctryPick, b = $('#lpc'); if (b) b.classList.add('busy');
     try {
       CTRY = c; S.ctryPick = c === autoCountry(GPSC || IPC) ? '' : c;      // the detected country is not a "manual" choice
       await reloadCountryData();
     } catch (e) {
       CTRY = prev; S.ctryPick = prevPick; S.places = RAWP.filter(p => !CTRY || countryOf(p) === CTRY);
       if (b) b.classList.remove('busy'); return toast('Could not switch country. Check your connection.');
     }
     /* the old district belongs to the other country: start fresh, the whole country is shown until a district is picked */
     LIVE = null; DET = null; S.locMode = 'manual'; S.locId = ''; locMsg = 'Choose location'; save();
     const pg = $('.page.on').id;
     if (['home', 'resorts', 'activities'].includes(pg)) refreshLoc(); else { HST = ''; badge(); go('home'); }
     locPicker(); toast('Showing ' + c);
   }
   
   /* Header location button: two-pane glass picker. Left = states, right = districts of the selected state only.
      Opens on the state of the current / detected location. */
   let LPST = '';
   const lpStates = () => [...new Set(S.places.map(p => p.state))].sort((a, b) => a.localeCompare(b));
   function locPicker() {
     const cur = curLoc(), manual = S.locMode === 'manual', live = !manual && (cur || DET), st = lpStates();
     const now = live ? (DET ? DET.name : cur.city) : cur ? cur.city : '';
     const want = (cur && cur.state) || (DET && DET.state) || '';
     LPST = st.find(x => x.toLowerCase() === String(want).toLowerCase()) || st[0] || '';
     LPQ = ''; const gate = document.body.classList.contains('noloc');
     modal('Choose location', `${gate ? '<p class="lp-gt">Choose a location to see stays and activities.</p>' : ''}${st.length ? '<div class="lp-sw"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="lq" type="search" placeholder="Search district or state" autocomplete="off" aria-label="Search district or state" oninput="locFilter(this.value)"></div>' : ''}<div class="lp-top">${now ? `<p class="lp-now"><span>${live ? '\ud83d\udccd Detected' : 'Selected'}</span><b>${esc(now)}</b>${cur ? `<em>${esc(cur.state)}</em>` : DET && DET.state ? `<em>${esc(DET.state)}</em>` : ''}</p>` : '<p class="lp-now"><span>Pick your state, then your district</span></p>'}
   <button class="lp-live" onclick="dlg.close();autoLoc(true)"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8"/></svg>${live ? 'Detect again' : 'Use my live location'}</button></div>
   ${st.length ? `<div class="lp"><div class="lp-s" id="lps" role="tablist" aria-label="States"></div><div class="lp-d"><p class="lp-h" id="lph"></p><div id="lpd"></div></div></div>` : '<div class="empty"><p>No districts have been added yet.</p></div>'}`);
     dlg.classList.add('glass', 'lpk'); if (gate) dlg.classList.add('lpgate');
     /* the country button sits in the top bar, next to the title; the search box takes its old place at the top of the body */
     const cx = dlg.querySelector('.dh button[aria-label="Close"]'), cb = lpCountryHtml();
     if (cx && cb) cx.insertAdjacentHTML('beforebegin', cb);
     if (st.length) lpPaint();
   }
   let LPQ = '';
   function lpPaint() {
     const st = lpStates(), cur = curLoc(), q = LPQ.trim().toLowerCase();
     $('#lps').innerHTML = st.map((x, i) => { const n = S.places.filter(p => p.state === x).length, on = !q && x === LPST; return `<button type="button" role="tab" aria-selected="${on}" class="${on ? 'on' : ''}" onclick="lpState(${i})"><span>${esc(x)}</span><small>${n}</small></button>`; }).join('');
     /* typing in the search box looks through every state of the country; otherwise only the selected state is listed */
     const D = (q ? S.places.filter(p => p.city.toLowerCase().includes(q) || String(p.state).toLowerCase().includes(q)) : S.places.filter(p => p.state === LPST)).sort((a, b) => a.city.localeCompare(b.city)), liveId = S.locMode !== 'manual' && LIVE;
     $('#lph').textContent = q ? `Search results (${D.length})` : `Districts in ${LPST}${CTRY ? ', ' + CTRY : ''}`;
     $('#lpd').innerHTML = D.map(p => { const on = cur && cur.id === p.id; return `<button type="button" data-c="${esc(p.city.toLowerCase())}" class="${on ? 'on' : ''}" onclick="locSet('${p.id}')"><span>${esc(p.city)}${q ? `<small class="lp-st">${esc(p.state)}</small>` : ''}</span>${liveId === p.id ? '<em>Live</em>' : ''}${on ? '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>' : ''}</button>`; }).join('');
     const old = $('#lpe'); if (old) old.remove();
     if (!D.length) { const e = document.createElement('p'); e.id = 'lpe'; e.className = 'lp-e'; e.textContent = 'No district found'; $('#lpd').after(e); }
   }
   function lpState(i) { LPST = lpStates()[i]; LPQ = ''; const q = $('#lq'); if (q) q.value = ''; lpPaint(); const d = $('#lpd'); if (d) d.scrollTop = 0; }
   function locFilter(v) { LPQ = v || ''; lpPaint(); const d = $('#lpd'); if (d) d.scrollTop = 0; }
   
   /* ---------- Location tip: a medium popup under the location button, 5 seconds after the site opens (once per visit) ---------- */
   const LOCTIP_KEY = 'vy_loctip';
   function locTipClose(el) { try { sessionStorage.setItem(LOCTIP_KEY, '1'); } catch (_) { } const t = el || document.getElementById('loctip'); if (t) t.remove(); removeEventListener('resize', locTipPlace); removeEventListener('scroll', locTipPlace); }
   function locTipPlace() {
     const t = document.getElementById('loctip'), b = document.querySelector('.top .loc'); if (!t || !b) return;
     const r = b.getBoundingClientRect(), w = t.offsetWidth, m = 12;
     const left = Math.max(m, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - m));
     t.style.left = left + 'px'; t.style.top = Math.max(m, r.bottom + 14) + 'px';
     t.style.setProperty('--ax', Math.max(22, Math.min(r.left + r.width / 2 - left, w - 22)) + 'px');
   }
   function locTipShow() {
     if (document.getElementById('loctip') || !document.querySelector('.top .loc')) return;
     const manual = S.locMode === 'manual', name = esc(locLabel());
     const msg = manual
       ? `You are viewing <b>${name}</b>, the location you selected. You can change it manually at any time, or switch back to your live location.`
       : `We are showing stays, activities and programs near <b>${name}</b>, based on your live location. You can change the location manually at any time.`;
     const t = document.createElement('div'); t.id = 'loctip'; t.className = 'loctip'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', 'Location');
     t.innerHTML = `<i class="lta" aria-hidden="true"></i><button type="button" class="ltx" aria-label="Close">×</button><div class="ltt"><span class="ltd${manual ? ' m' : ''}"></span>${manual ? 'Selected location' : 'Live location'}</div><p>${msg}</p><div class="ltb"><button type="button" class="lt1">Change location</button>${manual ? '<button type="button" class="lt2">Use live location</button>' : ''}</div>`;
     document.body.appendChild(t);
     t.querySelector('.ltx').onclick = () => locTipClose(t);
     t.querySelector('.lt1').onclick = () => { locTipClose(t); locPicker(); };
     const l2 = t.querySelector('.lt2'); if (l2) l2.onclick = () => { locTipClose(t); autoLoc(true); };
     addEventListener('resize', locTipPlace); addEventListener('scroll', locTipPlace, { passive: true });
     locTipPlace(); requestAnimationFrame(() => t.classList.add('on'));
   }
   (function locTipSchedule() {
     try { if (sessionStorage.getItem(LOCTIP_KEY)) return; } catch (_) { }
     let tries = 0;
     const attempt = () => {
       /* wait for the loading screen to go and for a location to be known; never on top of the Choose location picker */
       const ready = !document.getElementById('splash') && !document.body.classList.contains('noloc') && !(typeof dlg !== 'undefined' && dlg.open) && !!(curLoc() || DET) && !!document.querySelector('.top .loc');
       if (ready) return locTipShow();
       if (++tries < 30) setTimeout(attempt, 1000);
     };
     setTimeout(attempt, 5000);
   })();
   document.addEventListener('keydown', e => { if (e.key === 'Escape') locTipClose(); });
   