/* Cloudflare Pages Functions: search-engine pages.
   /destination/<name>-<id8>, /district/..., /stay/..., /activity/..., /program/... return the normal site (index.html) with that
   page's own title, description, canonical link, share image, structured data (JSON-LD) and a plain-text copy of its content, so Google
   can index every destination / district / stay / activity by name. The app then opens the same page for the visitor (window.SEO).
   Data comes from Supabase with the public anon key (read from js/config.js), so only published rows are ever visible. */

const SITE = 'https://vayow.in';
let CFG = null;

async function cfg(env, origin) {
  if (CFG) return CFG;
  const t = await (await env.ASSETS.fetch(new URL('/js/config.js', origin))).text();
  const u = t.match(/SUPABASE_URL:\s*'([^']+)'/), k = t.match(/SUPABASE_ANON_KEY:\s*'([^']+)'/);
  if (!u || !k) throw new Error('config.js has no Supabase settings');
  CFG = { url: u[1], key: k[1] };
  return CFG;
}
export async function sb(env, origin, path) {
  const c = await cfg(env, origin);
  const r = await fetch(c.url + '/rest/v1/' + path, { headers: { apikey: c.key, Authorization: 'Bearer ' + c.key } });
  return r.ok ? r.json() : null;
}

export const slugOf = (name, id) =>
  ((name || '').toString().toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item') + '-' + String(id || '').slice(0, 8);

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clip = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; };
const js = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
const first = p => (Array.isArray(p) && p[0]) || '';

/* what to read from the database for each kind of page */
const KINDS = {
  destination: { table: 'destinations', select: 'id,name,city,state,type,description,tagline,photos,photo,place_id,town,maps_link', filter: 'status=eq.published', ld: 'TouristAttraction' },
  district: { table: 'places', select: 'id,city,state,country,description,photos', filter: '', ld: 'TouristDestination' },
  stay: { table: 'listings', select: 'id,name,description,tagline,photos,price,town,place_id,places(city,state,country)', filter: 'status=eq.published&kind=eq.stay', ld: 'LodgingBusiness' },
  activity: { table: 'listings', select: 'id,name,description,tagline,photos,price,town,place_id,places(city,state,country)', filter: 'status=eq.published&kind=eq.activity', ld: 'TouristAttraction' },
  program: { table: 'programs', select: 'id,name,description,tagline,photos,city,state,town,location,program_date,end_date,start_time,is_free,place_id', filter: 'status=eq.published', ld: 'Event' }
};

export function handler(kind) {
  return async ({ request, env, params }) => {
    const url = new URL(request.url), origin = url.origin;
    const slug = String(params.slug || ''), m = slug.match(/-([0-9a-f]{8})$/);
    const home = () => Response.redirect(origin + '/', 302);
    if (!m) return home();
    const K = KINDS[kind], id8 = m[1];
    let row = null;
    try {
      const q = `${K.table}?select=${encodeURIComponent(K.select)}&id=gte.${id8}-0000-0000-0000-000000000000&id=lte.${id8}-ffff-ffff-ffff-ffffffffffff${K.filter ? '&' + K.filter : ''}&limit=1`;
      const rows = await sb(env, origin, q); row = rows && rows[0];
    } catch (e) { row = null; }
    if (!row) return home();

    /* normalise: name, place text, country, photo */
    let pl = row.places || null;
    if (!pl && row.place_id && kind !== 'district') { try { const r = await sb(env, origin, `places?select=city,state,country&id=eq.${row.place_id}&limit=1`); pl = r && r[0]; } catch (e) {} }
    const name = kind === 'district' ? row.city : (row.name || row.city), city = kind === 'district' ? row.city : (row.city || (pl && pl.city) || ''), state = row.state || (pl && pl.state) || '';
    const country = (kind === 'district' ? row.country : pl && pl.country) || 'India';
    const photos = (Array.isArray(row.photos) && row.photos.length ? row.photos : [row.photo]).filter(Boolean);
    const img = first(photos) || SITE + '/img/og.jpg';
    const path = `/${kind}/${slugOf(name, row.id)}`;
    if (url.pathname !== path) return Response.redirect(origin + path + url.search, 301);   // the name changed: send people to the current address
    const canon = SITE + path;

    const where = [kind === 'destination' ? city : '', state].filter(Boolean);
    let title, desc, h1 = name, body = '';
    const lead = (row.tagline ? row.tagline + '. ' : '') + (row.description || '');
    if (kind === 'destination') {
      const at = [row.town, city, state].filter(Boolean).join(', ');
      title = `${name} — ${at || state} | Vayow`;
      desc = clip(lead || `Visit ${name} in ${at}. Photos, location, nearby destinations, stays and activities on Vayow.`, 160);
    } else if (kind === 'district') {
      title = `Resorts, stays & activities in ${city}, ${state} | Vayow`;
      desc = clip(row.description || `Find resorts, homestays, villas, activities and tourist destinations in ${city}, ${state}. Book on Vayow.`, 160);
    } else if (kind === 'stay') {
      title = `${name} — ${city}, ${state} | Vayow`;
      desc = clip(lead || `Book ${name} in ${city}, ${state} on Vayow. Real photos, exact location and secure online payment.`, 160);
    } else if (kind === 'activity') {
      title = `${name} — ${city}, ${state} | Vayow`;
      desc = clip(lead || `Book ${name} in ${city}, ${state} on Vayow. Real photos, exact location and secure online payment.`, 160);
    } else {
      title = `${name}${city ? ' — ' + city : ''} | Vayow`;
      desc = clip(lead || `${name}${city ? ' in ' + city : ''} on Vayow.`, 160);
    }
    const lines = [row.tagline && `<h2>${esc(row.tagline)}</h2>`, row.description && `<p>${esc(row.description).replace(/\n/g, '<br>')}</p>`,
      (city || state) && `<p>${esc([row.town, city, state, country].filter(Boolean).join(', '))}</p>`, row.type && `<p>${esc(row.type)}</p>`].filter(Boolean);
    body = `<h1>${esc(h1)}</h1>${lines.join('')}<p><a href="/">Vayow — resorts, stays and activities in India</a></p>`;

    /* structured data */
    const ld = { '@context': 'https://schema.org', '@type': K.ld, name: kind === 'district' ? `${city}, ${state}` : name, description: desc, url: canon, image: photos.slice(0, 3) };
    if (kind !== 'program') ld.address = { '@type': 'PostalAddress', addressLocality: city, addressRegion: state, addressCountry: country === 'India' ? 'IN' : country };
    if (kind === 'stay' || kind === 'activity') { if (row.price) ld.priceRange = '₹' + row.price + '+'; }
    if (kind === 'program') {
      ld.eventAttendanceMode = 'https://schema.org/OfflineEventAttendanceMode'; ld.eventStatus = 'https://schema.org/EventScheduled';
      if (row.program_date) ld.startDate = row.program_date + (row.start_time ? 'T' + String(row.start_time).slice(0, 5) + ':00+05:30' : '');
      if (row.end_date) ld.endDate = row.end_date;
      ld.location = { '@type': 'Place', name: row.location || city, address: { '@type': 'PostalAddress', addressLocality: city, addressRegion: state, addressCountry: 'IN' } };
      ld.isAccessibleForFree = !!row.is_free;
    }
    const crumbs = [{ n: 'Vayow', u: SITE + '/' }, state && { n: state }, kind !== 'district' && city && { n: city }, { n: name, u: canon }].filter(Boolean);
    const bc = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.n, ...(c.u ? { item: c.u } : {}) })) };

    const shell = await env.ASSETS.fetch(new URL('/', origin));
    const seo = { k: kind, id: row.id, country };
    const rw = new HTMLRewriter()
      .on('title', { element(e) { e.setInnerContent(title); } })
      .on('meta[name="description"]', { element(e) { e.setAttribute('content', desc); } })
      .on('meta[property="og:title"]', { element(e) { e.setAttribute('content', title); } })
      .on('meta[name="twitter:title"]', { element(e) { e.setAttribute('content', title); } })
      .on('meta[property="og:description"]', { element(e) { e.setAttribute('content', desc); } })
      .on('meta[name="twitter:description"]', { element(e) { e.setAttribute('content', desc); } })
      .on('meta[property="og:url"]', { element(e) { e.setAttribute('content', canon); } })
      .on('meta[property="og:image"]', { element(e) { e.setAttribute('content', img); } })
      .on('meta[name="twitter:image"]', { element(e) { e.setAttribute('content', img); } })
      .on('link[rel="canonical"]', { element(e) { e.setAttribute('href', canon); } })
      .on('link[rel="alternate"]', { element(e) { e.setAttribute('href', canon); } })
      .on('head', { element(e) { e.append(`<script>window.SEO=${js(seo)}</script><script type="application/ld+json">${js(ld)}</script><script type="application/ld+json">${js(bc)}</script>`, { html: true }); } })
      .on('body', { element(e) { e.prepend(`<main id="seo" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${body}</main>`, { html: true }); } });
    const out = rw.transform(shell);
    const h = new Headers(out.headers);
    h.set('Cache-Control', 'public, max-age=300, s-maxage=900');
    h.set('Content-Type', 'text/html; charset=utf-8');
    h.delete('Location');
    return new Response(out.body, { status: 200, headers: h });
  };
}
