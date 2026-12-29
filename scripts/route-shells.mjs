import { readFile, writeFile, mkdir } from 'node:fs/promises';

export const ROUTE_TITLES = {
  '': 'SUPRAGNA 2K27 | 19 & 20 February 2027',
  events: 'Events & Competitions', aboutus: 'About', register: 'Register', contact: 'Contact', support: 'Support',
  sponsors: 'Sponsors', mediaPartners: 'Media Partners', brochure: 'Brochure',
  'school-of-engineering': 'School of Engineering', 'school-of-science': 'School of Science',
  'school-of-management': 'School of Management', 'school-of-arts-and-commerce': 'School of Arts & Commerce',
  'school-of-law': 'School of Law',
};
export const ROUTE_ALIASES = { schools: 'events' };
export const { origin: SITE_ORIGIN } = JSON.parse(await readFile(new URL('../site-origin.json', import.meta.url), 'utf8'));
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
export async function writeRouteShells(directory = 'dist') {
  const template = await readFile(`${directory}/index.html`, 'utf8');
  const assetBase = template.match(/<script[^>]*src="([^"]*)assets\//)?.[1] || '/';
  const description = 'SUPRAGNA 2K27, 19 & 20 February 2027, Siddhartha Academy of Higher Education, Vijayawada. Central events and competitions across five schools.';
  const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8');
  await writeFile(`${directory}/robots.txt`, robots.replaceAll('__SITE_ORIGIN__', SITE_ORIGIN));
  const locations = Object.keys(ROUTE_TITLES).map(route => `<url><loc>${SITE_ORIGIN}/${route}</loc></url>`).join('');
  await writeFile(`${directory}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locations}</urlset>`);
  const shells = { ...ROUTE_TITLES, ...Object.fromEntries(Object.entries(ROUTE_ALIASES).map(([alias, route]) => [alias, ROUTE_TITLES[route]])) };
  for (const [route, label] of Object.entries(shells)) {
    const title = route ? `${label} | SUPRAGNA 2K27` : label;
    const url = `${SITE_ORIGIN}/${ROUTE_ALIASES[route] || route}`;
    const preload = route ? '' : `<link rel="preload" as="image" href="${assetBase}images/intro/torii.webp" fetchpriority="high">`;
    const head = `${preload}<title data-static-metadata>${escape(title)}</title><meta data-static-metadata name="description" content="${escape(description)}"><link rel="canonical" href="${url}">`;
    const html = template.replace('</head>', `${head}</head>`)
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${escape(title)}`)
      .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
      .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${escape(title)}`)
      .replace(/(<meta name="twitter:url" content=")[^"]*/, `$1${url}`);
    const folder = route ? `${directory}/${route}` : directory;
    await mkdir(folder, { recursive: true });
    await writeFile(`${folder}/index.html`, html);
  }
}
if (process.argv[1]?.endsWith('route-shells.mjs')) await writeRouteShells();
