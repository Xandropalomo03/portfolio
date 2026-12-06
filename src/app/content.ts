import { effect, inject, Pipe, PipeTransform } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { marked } from 'marked';
// Written by scripts/prebuild.mjs: only what is marked "Zichtbaar op website".
import content from './generated/content.json';
import site from '../content/site.json';

export const SITE_URL = site.url;

export type Lang = 'nl' | 'en';
export const LANGS: Lang[] = ['nl', 'en'];
export type Text = string | { nl: string; en: string };

export interface Project {
  slug: string;
  category: 'security' | 'infra';
  year: string;
  context: Text;
  tags: string[];
  image: string;
  github: string;
  /** Base URL of an external writeup site (Dutch at the root, English under en/). */
  writeup: string;
  writeupCta: Text;
  downloads: { label: Text; url: string }[];
  title: Text;
  summary: Text;
  body: Text;
  featured: boolean;
}
export interface Post {
  slug: string;
  date: string;
  dateText: Text;
  tags: string[];
  title: Text;
  summary: Text;
  body: Text;
}

export const profile = content.profile;
export const experience = content.experience;
export const education = content.education;
export const skills = content.skills;
export const certs = content.certificates;
export const stats = content.stats;
export const projects = content.projects as Project[];
export const posts: Post[] = (content.posts as Post[]).sort((a, b) => b.date.localeCompare(a.date));

export const tr = (v: Text | undefined, lang: Lang): string => (v && typeof v === 'object' ? v[lang] : (v ?? ''));

@Pipe({ name: 'tr' })
export class TrPipe implements PipeTransform {
  transform(v: Text | undefined, lang: Lang) {
    return tr(v, lang);
  }
}

@Pipe({ name: 'md' })
export class MdPipe implements PipeTransform {
  transform(v: string) {
    return marked.parse(v, { async: false });
  }
}

/** Keeps title, description and Open Graph tags in sync with a page's (language-dependent) content. */
export function seo(page: () => { title: string; description: string; image?: string }) {
  const title = inject(Title);
  const meta = inject(Meta);
  effect(() => {
    const p = page();
    const full = p.title ? `${p.title} · ${profile.name}` : profile.name;
    // Social previews don't render SVG, so fall back to the profile photo.
    const image = SITE_URL + (p.image && !p.image.endsWith('.svg') ? p.image : '/assets/images/me.png');
    title.setTitle(full);
    meta.updateTag({ name: 'description', content: p.description });
    meta.updateTag({ property: 'og:title', content: full });
    meta.updateTag({ property: 'og:description', content: p.description });
    meta.updateTag({ property: 'og:image', content: encodeURI(image) });
    meta.updateTag({ property: 'og:type', content: 'website' });
  });
}
