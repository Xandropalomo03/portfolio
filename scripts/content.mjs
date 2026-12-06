// Shared content layer for the website build and the CV build.
// Loads src/content/*.json, validates it (Dutch error messages, since edits come from the CMS),
// sorts lists newest first and filters per target with the onSite / onCv checkboxes.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const LOCALE = { nl: 'nl-BE', en: 'en-GB' };
const monthYear = (d, lang) =>
  new Intl.DateTimeFormat(LOCALE[lang], { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}-01T00:00:00Z`));
const NOW = { nl: 'nu', en: 'present' };
const YEAR = /^\d{4}$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export function loadContent(root = '.') {
  const read = (name) => JSON.parse(readFileSync(join(root, 'src', 'content', name), 'utf8'));
  return {
    profile: read('profile.json'),
    experience: read('experience.json').items,
    education: read('education.json').items,
    skills: read('skills.json').items,
    certificates: read('certificates.json').items,
    projects: read('projects.json').items,
    posts: read('posts.json').items,
  };
}

const fmt = (d, lang) => (MONTH.test(d) ? monthYear(d, lang) : d);

/** "jan 2025 – mei 2025", "2023 – 2025", "2025 – nu"; a filled-in period text wins. */
export function period(item, lang) {
  if (item.period?.[lang]) return item.period[lang];
  const end = item.end ? fmt(item.end, lang) : NOW[lang];
  return item.start === item.end ? fmt(item.start, lang) : `${fmt(item.start, lang)} – ${end}`;
}

const newestFirst = (key) => (a, b) => (b[key] || '9999').localeCompare(a[key] || '9999') || b.start?.localeCompare(a.start ?? '') || 0;

export function validate(c) {
  const errors = [];
  const text = (v, where, required = true) => {
    if (!required) return;
    if (!v || typeof v !== 'object') return errors.push(`${where}: tekst ontbreekt`);
    if (!v.nl?.trim()) errors.push(`${where}: Nederlandse tekst ontbreekt`);
    if (!v.en?.trim()) errors.push(`${where}: Engelse tekst ontbreekt`);
  };
  const dates = (x, where, pattern, label) => {
    if (!pattern.test(x.start ?? '')) errors.push(`${where}: startdatum moet ${label} zijn`);
    if (x.end && !pattern.test(x.end)) errors.push(`${where}: einddatum moet ${label} zijn (of leeg voor "heden")`);
    if (x.end && x.start && x.end < x.start) errors.push(`${where}: einddatum ligt voor de startdatum`);
  };

  const p = c.profile;
  if (!p.name?.trim()) errors.push('Profiel: naam ontbreekt');
  text(p.title, 'Profiel: titel');
  text(p.summary, 'Profiel: profieltekst');
  p.about?.forEach((a, i) => text(a, `Profiel: over-mij alinea ${i + 1}`));
  if (!p.contact?.email) errors.push('Profiel: e-mailadres ontbreekt');

  c.experience.forEach((x, i) => {
    const where = `Werkervaring #${i + 1} (${x.org || '?'})`;
    text(x.role, `${where}: functie`);
    dates(x, where, MONTH, 'JJJJ-MM');
    x.bullets?.forEach((b, j) => text(b, `${where}: punt ${j + 1}`));
  });
  c.education.forEach((x, i) => {
    const where = `Opleiding #${i + 1} (${x.school || '?'})`;
    text(x.what, `${where}: opleiding`);
    dates(x, where, YEAR, 'een jaartal (JJJJ)');
  });
  c.skills.forEach((x, i) => {
    text(x.cat, `Vaardigheid #${i + 1}: categorie`);
    text(x.items, `Vaardigheid #${i + 1}: items`);
  });
  c.certificates.forEach((x, i) => {
    const where = `Certificaat #${i + 1} (${x.name?.nl || '?'})`;
    text(x.name, `${where}: naam`);
    if (!MONTH.test(x.date ?? '')) errors.push(`${where}: datum moet JJJJ-MM zijn`);
  });
  const slugs = new Set();
  c.projects.forEach((x, i) => {
    const where = `Project #${i + 1} (${x.slug || '?'})`;
    text(x.title, `${where}: titel`);
    if (!/^[a-z0-9-]+$/.test(x.slug ?? '')) errors.push(`${where}: slug mag enkel kleine letters, cijfers en - bevatten`);
    if (slugs.has(x.slug)) errors.push(`${where}: slug bestaat al`);
    if (!['security', 'infra'].includes(x.category)) errors.push(`${where}: sectie moet 'security' of 'infra' zijn`);
    slugs.add(x.slug);
    if (x.onSite) ['summary', 'body'].forEach((f) => text(x[f], `${where}: ${f} (nodig voor de website)`));
    if (x.onCv) text(x.cvSummary, `${where}: cv-tekst (nodig voor de cv)`);
  });

  if (errors.length) throw new Error(`Content bevat fouten:\n- ${errors.join('\n- ')}`);
  return c;
}

/** Sorted lists with only the items visible for one target ('onSite' or 'onCv'). */
export function visibleFor(c, flag) {
  const show = (x) => x[flag] !== false;
  return {
    profile: c.profile,
    experience: c.experience.filter(show).sort(newestFirst('end')),
    education: c.education.filter(show).sort(newestFirst('end')),
    skills: c.skills.filter(show),
    certificates: c.certificates.filter(show).sort((a, b) => b.date.localeCompare(a.date)),
    projects: c.projects.filter(show),
    posts: c.posts,
  };
}

/** Certificate date "2025-05" as shown to visitors: "mei 2025" / "May 2025". */
export const certDate = (d, lang) => monthYear(d, lang);

/** Blog date "2026-11-02" as "2 nov 2026" / "2 Nov 2026". */
export const dayDate = (d, lang) =>
  new Intl.DateTimeFormat(LOCALE[lang], { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
