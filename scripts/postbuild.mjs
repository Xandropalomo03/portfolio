// Runs after `ng build`: adds 404.html, sitemap.xml and robots.txt to the static output.
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import assert from 'node:assert/strict';

const out = 'dist/portfolio/browser';
const { url } = JSON.parse(readFileSync('src/content/site.json', 'utf8'));

// Unknown URLs get the client-side app with a 404 status; its router redirects to /nl.
copyFileSync(join(out, 'index.csr.html'), join(out, '404.html'));

// Every prerendered page lives in <path>/index.html; the root index.html is only a redirect.
const pages = readdirSync(out, { recursive: true })
  .filter((f) => f.endsWith(`${sep}index.html`) && /^(nl|en)([\\/]|$)/.test(f))
  .map((f) => '/' + relative(out, join(out, f, '..')).split(sep).join('/'))
  .sort();
assert(pages.includes('/nl') && pages.includes('/en'), 'expected prerendered /nl and /en');
assert(pages.length % 2 === 0, `every page should exist in both languages, got ${pages.length}`);

const entries = pages.map((p) => `  <url><loc>${url}${p}</loc></url>`).join('\n');
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nDisallow: /admin/\n\nSitemap: ${url}/sitemap.xml\n`);
console.log(`postbuild: 404.html, robots.txt and sitemap.xml with ${pages.length} pages`);
