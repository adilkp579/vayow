/* Place page: a district page (from a district card) or a destination page (from a destination card).
   Main photo, other photos to swap it, description, Google Maps button, video, then the cards.
   Cards are two columns, also on phones: Stays (rooms) on the left, Activities on the right. */
   let PLC = { title: '', sub: '', type: '', photos: [], desc: '', location: '', link: '', video: '', placeId: '', district: null }, PLG = [], PLI = 0;
   const bgUrl = u => `url("${esc(u)}")`;
   
   function districtGo(id) {
     const p = placeById(id); if (!p) return;
     PLC = { title: p.city, sub: p.state, type: '', desc: p.description || '', location: '', link: p.maps_link || '', video: p.video_url || '', videos: (p.video_links && p.video_links.length) ? p.video_links : (p.video_url ? [p.video_url] : []), placeId: p.id, state: '', district: p,
       photos: p.photos && p.photos.length ? p.photos.map(bgUrl) : [scene('#163D32', '#C5A46D', 4, 'forest')] };
     go('place');
   }
   function stateGo(st) {
     const ps = S.places.filter(p => p.state === st), ph = statePhotos(st), sr = stateRow(st);
     PLC = { title: st, sub: ps.length + ' district' + (ps.length === 1 ? '' : 's'), type: '', desc: (sr && sr.description) || '', location: '', link: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(st + ', ' + ((S.places.find(x => x.state === st) || {}).country || 'India')), video: '', videos: (sr && sr.video_links) || [], placeId: '', state: st, district: null,
       photos: ph.length ? ph.slice(0, 3).map(bgUrl) : [scene('#163D32', '#C5A46D', 4, 'forest')] };
     go('place');
   }
   function placeGoDest(id) {
     const d = S.dests.find(x => x.id === id); if (!d) return;
     recAdd('d', id);
     const pl = d.place_id ? placeById(d.place_id) : S.places.find(p => p.city.toLowerCase() === d.city.toLowerCase() && p.state.toLowerCase() === d.state.toLowerCase());
     PLC = { title: d.name || d.city, sub: `${d.city}, ${d.state}`, type: d.type, desc: d.desc, location: d.location, town: d.town, tag: d.tag, street: d.street, landmark: d.landmark, link: d.link, video: d.video, videos: d.videos || [], destId: d.id, placeId: pl ? pl.id : '', state: '', district: null,
       photos: d.photos.map(bgUrl) };
     go('place');
   }
   function plSet(i) {
     const m = $('#plm'), it = PLG[i]; if (!m || !it) return;
     $$('.pplts .pt').forEach((b, k) => b.classList.toggle('on', k === i)); PLI = i;
     const old = m.querySelector('iframe'); if (old) old.remove();
     if (typeof it === 'string') { m.classList.remove('vid'); m.removeAttribute('data-k'); m.style.backgroundImage = it; }
     else { m.classList.add('vid'); m.dataset.k = it.kind; m.style.backgroundImage = 'none'; m.insertAdjacentHTML('afterbegin', vFrame(it)); }
     const t = $$('.pplts .pt')[i]; if (t && t.scrollIntoView) try { t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
   }
   
   /* Video: YouTube plays inline; Instagram / Facebook open in a new tab (they block normal embedding) */
   const ytId = u => { const m = (u || '').match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i); return m ? m[1] : ''; };
   function videoBlock(u) {
     const v = videoEmbed(u);
     if (v) return `<div class="pvid ${v.kind}">${vFrame(v, 'Destination video')}</div>`;
     return `<a class="btn o sm" style="text-decoration:none;display:inline-block" href="${esc(safeUrl(u))}" target="_blank" rel="noopener noreferrer">\u25b6 Watch video</a>`;
   }
   
   /* Destinations about 5 km away (set by admin; two-way: if A lists B, B shows A too). Mobile: 1 card + half of the next. */
   function nearHtml() {
     if (!PLC.destId) return '';
     const me = S.dests.find(x => x.id === PLC.destId); if (!me) return '';
     const L = S.dests.filter(x => x.id !== me.id && ((me.nearby || []).includes(x.id) || (x.nearby || []).includes(me.id)));
     if (!L.length) return '';
     return `<div class="nbsec"><h3 class="pch">Nearby destinations <span class="sub">about 5 km</span></h3><div class="grid hs nbrow">${L.map(deCard).join('')}</div></div>`;
   }
   /* District page: Weather, Direction and State (stays + activities) as 3 equal cards on one line */
   function pinfo3(s, a) {
     const d = PLC.district || { state: PLC.state }, to = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent((d.city ? d.city + ', ' : '') + d.state);
     return `<div class="p3"><div class="p3c"><b id="wxt">--\u00b0</b><span id="wxs">Weather</span></div><a class="p3c" href="${esc(to)}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 21 3l-8 18-2-8z"/></svg><span>Direction</span></a><div class="p3c"><b>${esc(d.state)}</b><span>${s} stay${s === 1 ? '' : 's'} \u00b7 ${a} activit${a === 1 ? 'y' : 'ies'}</span></div></div>`;
   }
   async function wxFill(d) {
     try {
       let at = dxyOf({ lat: d.lat, lng: d.lng, link: d.maps_link });
       if (!at) {
         const g = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=10&countryCode=IN&name=' + encodeURIComponent(d.city))).json();
         const L = g.results || [], r = L.find(x => String(x.admin1).toLowerCase() === d.state.toLowerCase()) || L[0];
         if (!r) return; at = [r.latitude, r.longitude];
       }
       const c = (await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${at[0]}&longitude=${at[1]}&current=temperature_2m,weather_code`)).json()).current;
       if (!c || (PLC.district !== d && PLC.destId !== d.id && PLC.state !== d.forState) || !$('#wxt')) return;
       const k = c.weather_code;
       $('#wxt').textContent = Math.round(c.temperature_2m) + '\u00b0C';
       $('#wxs').textContent = k === 0 ? 'Clear' : k <= 3 ? 'Cloudy' : k <= 48 ? 'Fog' : k <= 67 ? 'Rain' : k <= 77 ? 'Snow' : k <= 82 ? 'Showers' : 'Thunderstorm';
     } catch (e) {}
   }
   /* Destination view page: Weather | distance and travel time, 2 buttons under like and comment.
      Time is an estimate (road ~1.3 x straight line, ~35 km/h); tapping opens Google Maps for the exact route. */
   function dinfo2(d) {
     const b = dxyOf(d), to = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(b && !dxyApprox(d) ? b.join(',') : [d.name, d.city, d.state].join(', '));
     return `<div class="p3 p2"><div class="p3c"><b id="wxt">--\u00b0</b><span id="wxs">Weather</span></div><a class="p3c" href="${esc(to)}" target="_blank" rel="noopener noreferrer"><b id="dkm">Direction</b><span id="dmin">Allow location for km and time</span></a></div>`;
   }
   async function dinfoFill(d) {
     wxFill(Object.assign(d, { maps_link: d.link }));
     const show = () => {
       const a = DGPS || LIVEXY, b = dxyOf(d);
       if (!a || !b || PLC.destId !== d.id || !$('#dkm')) return;
       const km = hav(a, b), m = Math.max(1, Math.round(km * 1.3 / 35 * 60));
       $('#dkm').textContent = (dxyApprox(d) ? '~' : '') + dKm(km);
       $('#dmin').textContent = '~' + (m < 60 ? m + ' min' : Math.floor(m / 60) + ' hr ' + (m % 60) + ' min') + ' to reach';
     };
     show();
     if (navigator.geolocation) navigator.geolocation.getCurrentPosition(x => { DGPS = [x.coords.latitude, x.coords.longitude]; show(); }, () => {}, { enableHighAccuracy: true, maximumAge: 15000, timeout: 25000 });
     const base = (window.VAYOW_CONFIG || {}).API_BASE;
     if (!dxyOf(d) && base && /^https:\/\//.test(d.link || '')) try { const r = await fetch(base + '/v1/geo/resolve?u=' + encodeURIComponent(d.link) + '&n=' + encodeURIComponent([d.name, d.city, d.state].join(', '))); if (r.ok) { const j = await r.json(); DXY[d.link] = [j.lat, j.lng, 1]; show(); } } catch (e) {}
   }
   function rPlace() {
     if (!PLC.title) return go('home');
     const hit = x => PLC.placeId ? x.place_id === PLC.placeId : !!PLC.state && (placeById(x.place_id) || {}).state === PLC.state;
     /* the destination's own town first, then the visitor's town / district, then nearer districts */
     const rel = x => (PLC.town && sameTown(PLC.town, x.town) ? 0 : 1), byNear = (a, b) => rel(a) - rel(b) || nearCmp(a, b) || b.rating - a.rating;
     const stays = all().filter(hit).sort(byNear);
     const acts = allActs().filter(hit).sort(byNear);
     const vemb = (PLC.videos || []).map(videoEmbed), vlinks = (PLC.videos || []).filter((u, k) => !vemb[k]);
     PLG = [...PLC.photos, ...vemb.filter(Boolean)]; PLI = 0;
     const col = (h, L, fn, none) => `<div class="pcol"><h3 class="pch">${h} <span class="sub">${L.length}</span></h3><div class="pcards">${L.length ? L.map(fn).join('') : `<div class="empty">${none}</div>`}</div></div>`;
     $('#place').innerHTML = `<section style="padding-top:100px"><div class="wrap"><div class="plhd"><button class="btn o sm" onclick="goBack('home')">\u2190 Back</button><h1 class="plname">${esc(PLC.title)}</h1></div>
   <div class="phero" id="plm" style='background-image:${PLC.photos[0]}'>${PLC.type ? `<div class="phb"><span class="tag">${esc(PLC.type)}</span></div>` : ''}</div>
   ${PLG.length > 1 ? `<div class="pts pplts">${PLG.map((x, i) => typeof x === 'string' ? `<button class="pt${i ? '' : ' on'}" aria-label="Photo ${i + 1}" onclick="plSet(${i})" style='background-image:${x}'></button>` : `<button class="pt pv" aria-label="Play ${x.label} video" onclick="plSet(${i})"><i>\u25b6</i><small>${x.label}</small></button>`).join('')}</div>` : ''}
   ${PLC.district || PLC.state ? pinfo3(stays.length, acts.length) : `<div class="pbar"${PLC.destId ? ` data-did="${PLC.destId}"` : ''}><div class="psoc" style="margin:0">${PLC.destId ? socBtns(PLC.destId, dsoc(PLC.destId)) : ''}</div><div class="dsr2"><b>${esc(PLC.sub)}</b><span>${stays.length} stay${stays.length === 1 ? '' : 's'} \u00b7 ${acts.length} activit${acts.length === 1 ? 'y' : 'ies'}</span></div></div>${PLC.destId && S.dests.some(x => x.id === PLC.destId) ? dinfo2(S.dests.find(x => x.id === PLC.destId)) : ''}`}
   ${PLC.tag ? `<h2 class="tgl" style="margin:18px 4px 0">${esc(PLC.tag)}</h2>` : ''}${PLC.desc ? `<p class="dtx" style="margin:${PLC.tag ? 8 : 16}px 4px 0">${esc(PLC.desc)}</p>` : ''}
   ${PLC.town ? `<div class="sum"><div><span>Town</span><span>${esc(PLC.town)}</span></div><div><span>Street</span><span style="text-align:right">${esc(PLC.street)}</span></div>${PLC.landmark ? `<div><span>Landmark</span><span style="text-align:right">${esc(PLC.landmark)}</span></div>` : ''}</div>` : PLC.location ? `<div class="sum"><div><span>Location</span><span style="text-align:right">${esc(PLC.location)}</span></div></div>` : ''}
   ${vlinks.length ? `<div class="row" style="margin:14px 4px 0">${vlinks.filter(safeUrl).map((u, k) => `<a class="btn o sm" style="text-decoration:none;display:inline-block" href="${esc(safeUrl(u))}" target="_blank" rel="noopener noreferrer">\u25b6 Watch video ${k + 1}</a>`).join('')}</div>` : ''}
   ${famHtml()}
   <div class="row" style="margin:16px 4px 0">${PLC.link && safeUrl(PLC.link) ? `<a class="btn g sm" style="text-decoration:none;display:inline-block" href="${esc(safeUrl(PLC.link))}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>` : ''}${PLC.district ? `<button class="btn o sm" onclick="locSet('${PLC.district.id}')">Set as my location</button>` : ''}</div>
   ${nearHtml()}
   <div class="pcols">${col('Stays', stays, card, 'No stays here yet.')}${col('Activities', acts, actCard, 'No activities here yet.')}</div></div></section>`;
     if (PLC.district) wxFill(PLC.district);
     const sp = PLC.state && S.places.find(x => x.state === PLC.state);   // state weather is taken from its first district
     if (sp) wxFill(Object.assign({}, sp, { forState: PLC.state }));
     const dd = PLC.destId && S.dests.find(x => x.id === PLC.destId); if (dd) dinfoFill(dd);
     const m = $('#plm'); let x0 = null;                      // swipe the main photo on touch screens
     m.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
     m.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40 && PLG.length > 1) plSet((PLI + (dx < 0 ? 1 : PLG.length - 1)) % PLG.length); }, { passive: true });
   }
   