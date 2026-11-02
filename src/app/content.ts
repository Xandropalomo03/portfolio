import { effect, inject, Pipe, PipeTransform } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { marked } from 'marked';
import cvData from '../../cv/cv-data.json';
import projectsFile from '../content/projects.json';
import postsFile from '../content/posts.json';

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

/** Keeps the document title in sync with a page's (language-dependent) title. */
export function pageTitle(fn: () => string) {
  const title = inject(Title);
  effect(() => title.setTitle(fn() ? `${fn()} · ${cv.name}` : cv.name));
}
