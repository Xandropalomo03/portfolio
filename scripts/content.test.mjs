// Self-check for scripts/content.mjs and the real content. Run: npm run test:content
import assert from 'node:assert/strict';
import { certDate, dayDate, loadContent, period, validate, visibleFor } from './content.mjs';

// Period text
assert.equal(period({ start: '2025-01', end: '2025-05' }, 'nl'), 'jan 2025 – mei 2025');
assert.equal(period({ start: '2025-01', end: '' }, 'en'), 'Jan 2025 – present');
assert.equal(period({ start: '2023', end: '2025' }, 'nl'), '2023 – 2025');
assert.equal(period({ start: '2024', end: '2024' }, 'nl'), '2024');
assert.equal(period({ start: '2025-01', end: '2025-08', period: { nl: 'jan 2025 – zomer 2025', en: 'x' } }, 'nl'), 'jan 2025 – zomer 2025');
assert.equal(certDate('2025-05', 'nl'), 'mei 2025');
assert.equal(certDate('2025-05', 'en'), 'May 2025');
assert.equal(dayDate('2026-11-02', 'nl'), '2 nov 2026');

// Validation catches the typical CMS mistakes
const base = () => structuredClone(loadContent());
const fails = (mutate, message) => {
  const c = base();
  mutate(c);
  assert.throws(() => validate(c), (e) => e.message.includes(message), message);
};
fails((c) => (c.experience[0].end = '2024-01'), 'einddatum ligt voor de startdatum');
fails((c) => (c.certificates[0].date = '05/2025'), 'datum moet JJJJ-MM zijn');
fails((c) => (c.skills[0].items.en = ''), 'Engelse tekst ontbreekt');
fails((c) => (c.projects[1].slug = c.projects[0].slug), 'slug bestaat al');
fails((c) => (c.projects[0].category = 'other'), 'sectie moet');

// Filtering and sorting
const c = validate(base());
const site = visibleFor(c, 'onSite');
const cv = visibleFor(c, 'onCv');
assert(site.projects.every((p) => p.onSite), 'site only gets onSite projects');
assert(!site.projects.some((p) => p.slug === 'audithound'), 'AuditHound stays off the website');
assert(cv.projects.some((p) => p.slug === 'audithound'), 'AuditHound is on the CV');
const ends = site.education.map((e) => e.end || '9999');
assert.deepEqual(ends, [...ends].sort().reverse(), 'education newest first');
const hidden = base();
hidden.certificates[0].onCv = false;
assert.equal(visibleFor(hidden, 'onCv').certificates.length, c.certificates.length - 1, 'onCv: false hides a certificate on the CV');
assert.equal(visibleFor(hidden, 'onSite').certificates.length, c.certificates.length, '...but keeps it on the website');

console.log('content tests: ok');
