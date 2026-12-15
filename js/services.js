/* Services: load server data into the in-memory store (S) and keep it in sync.
   Pages read S synchronously; only this file talks to the API layer for reads. */
/* Every loader keeps only the visitor's country (see location.js > COUNTRY). Rows of other countries are never shown. */
async function loadPlaces() { RAWP = await API.places(); S.places = RAWP.filter(p => !CTRY || countryOf(p) === CTRY); }
async function loadStates() { const st = ctryStates(); S.states = (await API.states()).filter(x => !CTRY || st.has(String(x.name).toLowerCase())); }
async function loadFamous() { S.famous = (await API.famous()).filter(inCountryRow); }
/* Admin-defined option lists replace the built-in ones; a kind with no rows keeps its defaults. */
async function loadOptions() {
  const rows = await API.options(), by = k => rows.filter(r => r.kind === k).map(r => r.name);
  const pick = k => (by(k).length ? by(k) : OPT_DEF[k]);
  TYPES = pick('resort_type'); AMEN = pick('amenity'); ACAT = pick('activity_category'); DEST_TYPES = pick('destination_type');
}
async function loadPricing() { S.pricing = await API.pricing(); }
async function loadHero() { S.hero = (await API.heroCards()).filter(h => !h.place_id || inCountryPlace(h.place_id)); }   // no district = shown to every country
async function loadDestinations() { S.dests = (await API.destinations()).filter(inCountryRow); const st = await API.destStats(); S.dsoc = { ...(S.dsoc || {}), ...st}; }
async function loadPrograms() { S.progs = (await API.programs()).filter(inCountryRow); }
/* the signed-in owner's paid programs (ticket cards in Profile). Needs the latest supabase/schema.sql. */
async function loadMyProgs() { S.myProgs = S.account ? await API.myPrograms(S.account.id) : []; }

async function loadListings() {
  const [pub, mine, lst, hosts] = await Promise.all([API.published(), S.account ? API.mine(S.account.id) : [], API.listingStats().catch(() => null), API.hosts().catch(() => [])]), m = new Map();   // all four requests at the same time
  [...pub, ...mine].forEach(r => m.set(r.id, r));
  const L = [...m.values()].filter(x => inCountryPlace(x.place_id) || (S.account && x.owner === S.account.id));   // an owner always sees their own listings
  S.props = L.filter(x => x.type);          // stays
  S.prods = L.filter(x => x.cat);           // activities
  L.forEach(x => { if (x.photos && x.photos.length) IMGS[x.id] = x.photos; });
  if (lst) S.dsoc = { ...(S.dsoc || {}), ...lst };
  S.hosts = hosts || [];
}

async function loadOwnerBookings() { S.inbox = S.session ? await API.ownerBookings() : []; }

/* Called after login and on startup. Only owner accounts may use the site; admins use their own dashboard. */
async function afterAuth() {
  const u = await API.currentUser();
  if (!u) { S.account = null; S.session = false; S.inbox = []; S.myProgs = []; return; }
  if (u.banned_until && new Date(u.banned_until) > new Date()) {
    await API.signOut(); S.account = null; S.session = false;
    const left = Math.ceil((new Date(u.banned_until) - Date.now()) / 864e5);
    throw new Error(`This account is banned until ${new Date(u.banned_until).toLocaleDateString()} (${left} day${left === 1 ? '' : 's'} left).${u.ban_reason ? ' Reason: ' + u.ban_reason : ''}`);
  }
  if (u.role !== 'owner') {
    await API.signOut(); S.account = null; S.session = false;
    throw new Error('This is an admin account. Please use the admin dashboard.');
  }
  S.account = { id: u.id, business: u.business_name, phone: u.phone, email: u.email, type: 'Business owner', name: u.display_name || '', loc: u.loc || '', avatar: u.avatar || '', cover: u.cover || '', maps: u.maps_link || '', wa: u.whatsapp || '' };
  S.session = true;
  await Promise.all([loadListings(), loadOwnerBookings(), loadMyProgs().catch(() => { S.myProgs = []; })]);
}

/* Refresh the guest's own bookings (host may have confirmed / declined them) */
async function syncGuest() {
  const all = [...S.bookings, ...S.tickets].filter(x => x.key);
  if (!all.length || !API.ready() || !CLOUD.ready()) return;
  for (let i = 0; i < all.length; i += 20) {
    const chunk = all.slice(i, i + 20), rows = await API.guestStatuses(chunk.map(x => ({ ref: x.id, key: x.key })));
    const m = new Map(rows.map(r => [r.ref, r]));
    chunk.forEach(x => { const r = m.get(x.id); if (!r) return;
      x.status = r.status; x.by = r.cancelled_by || undefined; x.conf = r.status === 'Upcoming'; x.total = r.total;
      if (r.pay) x.pay = r.pay; });
  }
  S.bookings = S.bookings.filter(x => x.status !== 'Expired');     // an unpaid hold that timed out was never a booking
  S.tickets = S.tickets.filter(x => x.status !== 'Expired');
  save();
}

let lastSync = 0;
function syncBookings() {
  if (!API.ready() || Date.now() - lastSync < 15000) return;
  lastSync = Date.now();
  Promise.all([syncGuest(), S.session ? loadOwnerBookings() : null])
    .then(() => { if ($('#bookings').classList.contains('on')) rBookings(true); })
    .catch(() => {});
}

/* Re-load everything that depends on the country (used when GPS shows a different country than the IP did) */
async function reloadCountryData() {
  await loadPlaces();
  await Promise.all([loadStates().catch(() => { S.states = []; }), loadFamous().catch(() => { S.famous = []; }), loadHero().catch(() => { S.hero = []; }), loadDestinations().catch(() => {}), loadPrograms().catch(() => {}), loadListings().catch(() => {})]);
}

async function boot() {
  if (!API.ready()) { console.warn('Supabase is not configured: edit js/config.js'); return; }
  try {
    const det = ipCountry();                       // the visitor's country, found automatically
    await loadPlaces();                            // all places first, to know which countries the admin added
    const ipc = await det; IPC = ipc; const dc = GPSC || ipc; CTRY = (window.SEO && SEO.country && RAWP.some(p => countryOf(p) === SEO.country)) ? SEO.country : pickCountry(dc); CTRYDET = dc ? dc.name : '';
    if (CTRY) S.places = RAWP.filter(p => countryOf(p) === CTRY);
    if (dc && CTRY && !S.ctryPick && !sameCountry(CTRY, dc)) setTimeout(() => toast('Not available in ' + dc.name + ' yet. Showing ' + CTRY + '.'), 2500);
    /* everything below is independent, so it loads at the same time (it used to be one request after another) */
    const hasTok = (() => { try { return Object.keys(localStorage).some(k => k === 'vayow-owner-auth' || /^sb-.+-auth-token$/.test(k)); } catch (e) { return true; } })();   // no saved login = a guest: skip the sign-in check
    await Promise.all([
      loadOptions().catch(() => {}),   // tables exist only after supabase/schema.sql
      loadPricing().catch(() => {}),   // tax / service fee / advance % set by the admin (built-in defaults until then)
      loadHero().catch(() => { S.hero = []; }),
      loadStates().catch(() => { S.states = []; }),
      loadFamous().catch(() => { S.famous = []; }),
      loadDestinations().catch(() => {}),
      loadPrograms().catch(() => {}),
      hasTok ? afterAuth().catch(() => {}).then(() => { if (!S.session) return loadListings(); }) : loadListings()   // afterAuth already loads the listings of a signed-in owner
    ]);
  } catch (e) { toast('Could not load data. Check your connection.'); }
}

/* ===== Live updates: new / approved / removed stays, activities, destinations and programs show up on every open page without a refresh =====
   Two triggers: Supabase Realtime (instant, needs the publication lines at the end of schema.sql) and a 45 s check as a fallback
   (also runs when the tab is shown again). The page is redrawn only when something really changed, never while a pop-up is open
   or someone is typing, and the scroll position (also of the sideways rows) is kept. */
const LIVEP = { home: () => rHome(), resorts: () => rResorts(), activities: () => rActs(), place: () => rPlace(), alldest: () => rAllDest(), allprog: () => rAllProg(), allres: () => rAllRes(), allstays: () => rAllStays() };
let LIVESIG = '', LIVEBUSY = false, LIVET = 0, LIVEX = 0;
const liveSig = () => { try { return JSON.stringify([S.props, S.prods, S.dests, S.progs, S.hero, S.famous, S.places]); } catch (e) { return String(Math.random()); } };
async function liveSync(force) {
  if (LIVEBUSY || !API.ready() || (document.hidden && !force)) return;
  if (!LIVESIG) LIVESIG = liveSig();
  LIVEBUSY = true;
  try {
    await Promise.all([loadPlaces(), loadHero().catch(() => {}), loadFamous().catch(() => {}), loadDestinations().catch(() => {}), loadPrograms().catch(() => {}), loadListings().catch(() => {})]);
    const sig = liveSig(); if (sig === LIVESIG) return; LIVESIG = sig;
    const cur = NAVS.get(NAVI), fn = cur && LIVEP[cur.p], ae = document.activeElement;
    if (!fn || dlg.open || (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) return;   // data is fresh; the page redraws on the next visit
    const y = scrollY, h = [...document.querySelectorAll('#' + cur.p + ' .hs')].map(e => e.scrollLeft);
    fn();
    const back = () => { document.querySelectorAll('#' + cur.p + ' .hs').forEach((e, i) => { if (h[i] != null) e.scrollLeft = h[i]; }); if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' }); };
    back(); requestAnimationFrame(back);
  } catch (e) { /* try again at the next check */ } finally { LIVEBUSY = false; }
}
function liveStart() {
  if (LIVEX || !API.ready()) return; LIVEX = 1;
  const kick = () => { clearTimeout(LIVET); LIVET = setTimeout(liveSync, 800); };   // many changes at once = one reload
  setInterval(liveSync, 45000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) liveSync(); });
  addEventListener('online', () => liveSync());
  try {
    if (typeof SB !== 'undefined' && SB && SB.channel) {
      let ch = SB.channel('vayow-live');
      ['listings', 'destinations', 'programs', 'places', 'hero_cards', 'famous_places'].forEach(t => { ch = ch.on('postgres_changes', { event: '*', schema: 'public', table: t }, kick); });
      ch.subscribe();
    }
  } catch (e) { /* the 45 s check still works */ }
}
