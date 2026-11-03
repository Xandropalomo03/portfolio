// Renders the CV from src/content (via scripts/content.mjs, items marked "Zichtbaar op cv") to
// out/cv-<lang>.html and prints each to PDF with headless Edge/Chrome.
// Two variants: cv/*.pdf (private, with the phone number from the gitignored private.json)
// and public/cv/*.pdf (served by the website, without phone number).
// Usage: npm run cv
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { certDate, loadContent, period, validate, visibleFor } from '../scripts/content.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const data = visibleFor(validate(loadContent(join(here, '..'))), 'onCv');
const out = join(here, 'out');
mkdirSync(out, { recursive: true });

const LABELS = {
  nl: { profile: 'Profiel', experience: 'Werkervaring', projects: 'Projecten', skills: 'Vaardigheden', certs: 'Certificaten & attesten', education: 'Opleiding', languages: 'Talen', interests: 'Interesses', ongoing: 'in ontwikkeling' },
  en: { profile: 'Profile', experience: 'Experience', projects: 'Projects', skills: 'Skills', certs: 'Certifications', education: 'Education', languages: 'Languages', interests: 'Interests', ongoing: 'in progress' },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const privatePath = join(here, 'private.json');
const { phone = '' } = existsSync(privatePath) ? JSON.parse(readFileSync(privatePath, 'utf8')) : {};

const render = (lang, phone) => {
  const t = (v) => esc(v && typeof v === 'object' ? v[lang] : (v ?? ''));
  const L = LABELS[lang];
  const p = data.profile;
  const c = p.contact;
  const contact = [c.location, phone, `<a href="mailto:${c.email}">${c.email}</a>`, `<a href="https://${c.linkedin}">${c.linkedin}</a>`, `<a href="https://${c.github}">${c.github}</a>`, t(c.license)]
    .filter(Boolean).map((x) => `<span>${x}</span>`).join('');
  const section = (label, items, html) => (items.length ? `<section><h2>${label}</h2>${html}</section>` : '');

  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(p.name)} – CV</title><link rel="stylesheet" href="../cv.css"></head><body>
<header><img src="../../public${p.photo}" alt=""><div><h1>${esc(p.name)}</h1><div class="title">${t(p.title)}</div><div class="contact">${contact}</div></div></header>
<section><h2>${L.profile}</h2><p>${t(p.summary)}</p></section>
${section(L.experience, data.experience, data.experience.map((e) => `<div class="item"><div class="row"><b>${t(e.role)} – ${esc(e.org)}</b><span class="date">${esc(period(e, lang))}</span></div>${e.note?.[lang] ? `<div class="sub">${t(e.note)}</div>` : ''}<ul>${(e.bullets ?? []).map((b) => `<li>${t(b)}</li>`).join('')}</ul></div>`).join(''))}
${section(L.projects, data.projects, data.projects.map((x) => `<div class="item"><div class="row"><b>${t(x.title)}${x.ongoing ? `<span class="tag">${L.ongoing}</span>` : ''}</b><span class="date">${esc(x.year)}</span></div>${x.cvContext?.[lang] ? `<div class="sub">${t(x.cvContext)}</div>` : ''}<p>${t(x.cvSummary)}</p></div>`).join(''))}
${section(L.skills, data.skills, `<dl class="skills">${data.skills.map((s) => `<div><dt>${t(s.cat)}<small>${t(s.level)}</small></dt><dd>${t(s.items)}</dd></div>`).join('')}</dl>`)}
${section(L.certs, data.certificates, `<div class="certs">${data.certificates.map((x) => `<div class="row"><span>${t(x.name)}</span><span class="date">${certDate(x.date, lang)}</span></div>`).join('')}</div>`)}
${section(L.education, data.education, data.education.map((e) => `<div class="item"><div class="row"><b>${t(e.what)}</b><span class="date">${esc(period(e, lang))}</span></div><div class="sub">${esc(e.school)}</div></div>`).join(''))}
${section(L.languages, p.languages, `<p>${p.languages.map((l) => `${t(l.name)} (${t(l.level)})`).join(' · ')}</p>`)}
${section(L.interests, p.interests, `<p>${p.interests.map(t).join(' · ')}</p>`)}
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
  }
}
