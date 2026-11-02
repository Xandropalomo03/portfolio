import { RenderMode, ServerRoute } from '@angular/ssr';
import { LANGS, posts, projects } from './content';

const perLang = (path: string): ServerRoute => ({
  path,
  renderMode: RenderMode.Prerender,
  getPrerenderParams: async () => LANGS.map((lang) => ({ lang })),
});

export const serverRoutes: ServerRoute[] = [
  {
    path: ':lang/projects/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => LANGS.flatMap((lang) => projects.map((p) => ({ lang, slug: p.slug }))),
  },
  {
    path: ':lang/blog/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => LANGS.flatMap((lang) => posts.map((p) => ({ lang, slug: p.slug }))),
  },
  ...['', '/projects', '/blog', '/certificates', '/cv', '/contact'].map((p) => perLang(':lang' + p)),
  { path: '', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
