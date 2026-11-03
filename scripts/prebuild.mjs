// Runs before `ng build` / `ng serve`: validates src/content and writes the website's view of it to
// src/app/generated/content.json. Angular only imports that file, so items without "Zichtbaar op
// website" (and CV-only fields) never end up in the site or its JavaScript bundle.
import { mkdirSync, writeFileSync } from 'node:fs';
import { certDate, dayDate, loadContent, period, validate, visibleFor } from './content.mjs';

const both = (fn) => ({ nl: fn('nl'), en: fn('en') });
const c = visibleFor(validate(loadContent()), 'onSite');

const site = {
  profile: c.profile,
  experience: c.experience.map(({ onSite, onCv, ...x }) => ({ ...x, period: both((l) => period(x, l)) })),
  education: c.education.map(({ onSite, onCv, ...x }) => ({ ...x, period: both((l) => period(x, l)) })),
  skills: c.skills.map(({ onSite, onCv, ...x }) => x),
  certificates: c.certificates.map(({ onSite, onCv, ...x }) => ({ ...x, date: both((l) => certDate(x.date, l)) })),
  projects: c.projects.map(({ onSite, onCv, cvSummary, cvContext, ...x }) => x),
  posts: c.posts.map((x) => ({ ...x, dateText: both((l) => dayDate(x.date, l)) })),
  stats: {
    sophos: c.certificates.filter((x) => x.issuer === 'Sophos').length,
    since: Math.min(...c.education.map((x) => +x.start)),
  },
};

mkdirSync('src/app/generated', { recursive: true });
writeFileSync('src/app/generated/content.json', JSON.stringify(site, null, 2) + '\n');
console.log(`prebuild: ${site.projects.length} projects, ${site.certificates.length} certificates, ${site.experience.length} jobs on the website`);
