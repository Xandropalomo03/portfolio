import { effect, inject, Pipe, PipeTransform } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { marked } from 'marked';
import cvData from '../../cv/cv-data.json';
import projectsFile from '../content/projects.json';
import postsFile from '../content/posts.json';
import certsFile from '../content/certificates.json';
import site from '../content/site.json';

export const SITE_URL = site.url;

export type Lang = 'nl' | 'en';
export const LANGS: Lang[] = ['nl', 'en'];
export type Text = string | { nl: string; en: string };

export interface Project {
  slug: string;
  year: string;
  context: Text;
  tags: string[];
  image: string;
  github: string;
  downloads: { label: Text; url: string }[];
  title: Text;
  summary: Text;
  body: Text;
}
export interface Post {
  slug: string;
  date: string;
  tags: string[];
  title: Text;
  summary: Text;
  body: Text;
}

export const cv = cvData;
export const projects: Project[] = projectsFile.items;
export const certs: { name: Text; date: string }[] = certsFile.items;
export const posts: Post[] = (postsFile.items as Post[]).sort((a, b) => b.date.localeCompare(a.date));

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
    const full = p.title ? `${p.title} · ${cv.name}` : cv.name;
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
