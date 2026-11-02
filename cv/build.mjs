// Renders cv-data.json to out/cv-<lang>.html and prints each to PDF with headless Edge.
// Two variants: cv/*.pdf (private, with the phone number from the gitignored private.json)
// and public/cv/*.pdf (served by the website, without phone number).
// Usage: npm run cv
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, 'cv-data.json'), 'utf8'));
// Certificates live with the website content so the CMS can edit them.
const certs = JSON.parse(readFileSync(join(here, '..', 'src', 'content', 'certificates.json'), 'utf8')).items;
const out = join(here, 'out');
mkdirSync(out, { recursive: true });

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const privatePath = join(here, 'private.json');
const { phone = '' } = existsSync(privatePath) ? JSON.parse(readFileSync(privatePath, 'utf8')) : {};

const render = (lang, phone) => {
  const t = (v) => esc(v && typeof v === 'object' ? v[lang] : (v ?? ''));
  const L = data.labels[lang];
  const c = data.contact;
  const contact = [c.location, phone,`<a href="mailto:${c.email}">${c.email}</a>`, `<a href="https://${c.linkedin}">${c.linkedin}</a>`, `<a href="https://${c.github}">${c.github}</a>`, t(c.license)]
    .filter(Boolean).map((x) => `<span>${x}</span>`).join('');

  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(data.name)} – CV</title><link rel="stylesheet" href="../cv.css"></head><body>
<header><img src="${data.photo}" alt=""><div><h1>${esc(data.name)}</h1><div class="title">${t(data.title)}</div><div class="contact">${contact}</div></div></header>
<section><h2>${L.profile}</h2><p>${t(data.profile)}</p></section>
<section><h2>${L.experience}</h2>${data.experience.map((e) => `<div class="item"><div class="row"><b>${t(e.role)} – ${esc(e.org)}</b><span class="date">${t(e.period)}</span></div><div class="sub">${t(e.note)}</div><ul>${e.bullets[lang].map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>`).join('')}</section>
<section><h2>${L.projects}</h2>${data.projects.map((p) => `<div class="item"><div class="row"><b>${t(p.name)}${p.ongoing ? `<span class="tag">${L.ongoing}</span>` : ''}</b><span class="date">${esc(p.period)}</span></div><div class="sub">${t(p.sub)}</div><p>${t(p.text)}</p></div>`).join('')}</section>
<section class="page2"><h2>${L.skills}</h2><dl class="skills">${data.skills.map((s) => `<dt>${t(s.cat)}<small>${t(s.level)}</small></dt><dd>${t(s.items)}</dd>`).join('')}</dl></section>
<section class="certs"><h2>${L.certs}</h2>${certs.map((x) => `<div class="row"><span>${t(x.name)}</span><span class="date">${esc(x.date)}</span></div>`).join('')}</section>
<section><h2>${L.education}</h2>${data.education.map((e) => `<div class="item"><div class="row"><b>${t(e.what)}</b><span class="date">${esc(lang === 'en' && e.periodEn ? e.periodEn : e.period)}</span></div><div class="sub">${esc(e.school)}</div></div>`).join('')}</section>
<section><h2>${L.languages}</h2><p>${t(data.languages)}</p></section>
<section><h2>${L.interests}</h2><p>${t(data.interests)}</p></section>
</body></html>`;
};

const browser = [
  process.env.CHROME_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!browser) throw new Error('Edge or Chrome not found (set CHROME_PATH)');

const publicDir = join(here, '..', 'public', 'cv');
mkdirSync(publicDir, { recursive: true });

for (const [variant, dir, tel] of [['private', here, phone], ['public', publicDir, '']]) {
  for (const lang of ['nl', 'en']) {
    const html = join(out, `cv-${lang}-${variant}.html`);
    const markup = render(lang, tel);
    if (variant === 'public' && phone && markup.includes(phone)) throw new Error('phone number leaked into public CV');
    writeFileSync(html, markup);
    const pdf = join(dir, `Xandro-Palomo-Fernandez-CV-${lang.toUpperCase()}.pdf`);
    // virtual-time-budget gives the bundled font time to load before printing.
    execFileSync(browser, ['--headless', '--disable-gpu', '--no-sandbox', '--no-pdf-header-footer', '--virtual-time-budget=5000', `--print-to-pdf=${pdf}`, pathToFileURL(html).href], { stdio: 'ignore' });
    const pages = (readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    console.log(`${variant} ${lang}: ${pdf} (${pages} pages)`);
    if (pages !== 2) throw new Error(`CV must be exactly 2 pages, ${variant} ${lang} has ${pages}`);
  }
}
