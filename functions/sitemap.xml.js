/* /sitemap.xml built from the database: the home page + every published destination, district, stay, activity and upcoming program. */
import { sb, slugOf } from './_lib/seo.js';

export async function onRequestGet({ request, env }) {
  const origin = new URL(request.url).origin, S = 'https://vayow.in';
  const get = async p => { try { return (await sb(env, origin, p)) || []; } catch (e) { return []; } };
  const today = new Date().toISOString().slice(0, 10);
  const [pl, de, li, pr] = await Promise.all([
    get('places?select=id,city&limit=1000'),
    get('destinations?select=id,name,city&status=eq.published&limit=5000'),
    get('listings?select=id,name,kind&status=eq.published&limit=5000'),
    get(`programs?select=id,name&status=eq.published&or=(program_date.gte.${today},end_date.gte.${today})&limit=2000`)
  ]);
  const urls = [{ u: S + '/', p: '1.0', f: 'daily' }]
    .concat(pl.map(x => ({ u: `${S}/district/${slugOf(x.city, x.id)}`, p: '0.8', f: 'weekly' })))
    .concat(de.map(x => ({ u: `${S}/destination/${slugOf(x.name || x.city, x.id)}`, p: '0.9', f: 'weekly' })))
    .concat(li.map(x => ({ u: `${S}/${x.kind === 'activity' ? 'activity' : 'stay'}/${slugOf(x.name, x.id)}`, p: '0.8', f: 'weekly' })))
    .concat(pr.map(x => ({ u: `${S}/program/${slugOf(x.name, x.id)}`, p: '0.6', f: 'daily' })));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(x => `  <url><loc>${x.u.replace(/&/g, '&amp;')}</loc><changefreq>${x.f}</changefreq><priority>${x.p}</priority></url>`).join('\n') + '\n</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
