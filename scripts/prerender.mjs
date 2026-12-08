// Prerender: after `vite build`, write a real HTML file for every page,
// with its title, description, share card, structured data and readable
// content, so crawlers, link previews and readers without JavaScript see
// the page. The app replaces this content when it starts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pages } from './prerender/pages.mjs';

const SITE = process.env.SITE_URL || 'https://cordal-way.vercel.app';
const template = readFileSync('dist/index.html', 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const NAV = `<nav aria-label="Main"><a href="/">The Cordal Way</a> · <a href="/stages">Stages</a> · <a href="/conditions">Conditions</a> · <a href="/planner">Planner</a> · <a href="/safety">Hazards</a> · <a href="/stay">Where to sleep</a> · <a href="/transport">Transport</a></nav>`;

const urls = [];
for (const p of pages()) {
  const title = p.title ? `${p.title} – The Cordal Way` : 'The Cordal Way – a 371 km waymarked walk';
  const image = `${SITE}/og/${p.image || 'overview.png'}`;
  const head = [
    `<link rel="canonical" href="${SITE}${p.path}">`,
    `<meta property="og:type" content="${p.type || 'website'}">`,
    `<meta property="og:title" content="${esc(p.title || 'The Cordal Way')}">`,
    `<meta property="og:description" content="${esc(p.description)}">`,
    `<meta property="og:url" content="${SITE}${p.path}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="600"><meta property="og:image:height" content="315">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...(p.jsonld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${esc(p.description)}" />`)
    .replace('<!--head-->', head)
    .replace('<!--app-->', `<header class="site-header">${NAV}</header><main id="main" class="wrap">${p.body}</main>`);
  const file = p.path === '/' ? 'dist/index.html' : p.path === '/404' ? 'dist/404.html' : `dist${p.path}/index.html`;
  mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  writeFileSync(file, html);
  if (p.path !== '/404') urls.push(p.path);
}
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`prerendered ${urls.length} pages`);
