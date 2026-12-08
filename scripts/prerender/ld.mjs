// Structured data, written by hand. Trail and stages as schema.org Place
// with geo coordinates and their distance/ascent as properties.
import { route } from '../../src/data/generated/route.js';
import { ends } from '../../src/data/places.js';

const SITE = process.env.SITE_URL || 'https://cordal-way.vercel.app';
const prop = (name, value, unitText) => ({ '@type': 'PropertyValue', name, value, ...(unitText ? { unitText } : {}) });

export const orgLd = () => ({
  '@context': 'https://schema.org', '@type': 'Organization', name: 'The Cordal Way Association', url: SITE,
  description: 'Volunteer association that waymarks and maintains the Cordal Way.', email: 'info@cordalway.example',
});

export const trailLd = () => ({
  '@context': 'https://schema.org', '@type': 'TouristAttraction', name: 'The Cordal Way', url: `${SITE}/trail`,
  description: 'A waymarked long-distance walking trail in twenty stages.',
  geo: { '@type': 'GeoShape', line: route.stages.map((s) => s.start.join(' ')).concat(route.stages[19].end.join(' ')).join(' ') },
  additionalProperty: [prop('length', +(route.total.distance / 1000).toFixed(1), 'km'), prop('total ascent', route.total.ascent, 'm'), prop('stages', 20)],
});

export function stageLd(n) {
  const s = route.stages[n - 1];
  return {
    '@context': 'https://schema.org', '@type': 'Place', name: `Cordal Way stage ${n}: ${ends[n - 1].name} to ${ends[n].name}`,
    url: `${SITE}/stages/${n}`, containedInPlace: { '@type': 'TouristAttraction', name: 'The Cordal Way', url: `${SITE}/trail` },
    geo: { '@type': 'GeoShape', line: `${s.start.join(' ')} ${s.end.join(' ')}` },
    additionalProperty: [prop('distance', +(s.distance / 1000).toFixed(1), 'km'), prop('ascent', s.ascent, 'm'), prop('descent', s.descent, 'm'), prop('highest point', s.maxEle, 'm')],
  };
}

export const articleLd = (p) => ({
  '@context': 'https://schema.org', '@type': 'Article', headline: p.title, datePublished: p.date,
  author: { '@type': p.author === 'The association' ? 'Organization' : 'Person', name: p.author.split(',')[0] },
  publisher: { '@type': 'Organization', name: 'The Cordal Way Association' }, url: `${SITE}/journal/${p.slug}`,
});

export const crumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...items].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});
