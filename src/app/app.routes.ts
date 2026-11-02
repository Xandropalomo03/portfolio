import { Routes } from '@angular/router';
import { Lang, LANGS } from './content';
import { Layout } from './layout';
import { Blog, Certificates, Contact, CvPage, Home, PostPage, ProjectPage, Projects } from './pages';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'nl' },
  {
    path: ':lang',
    component: Layout,
    canMatch: [(_route, segments) => LANGS.includes(segments[0]?.path as Lang)],
    children: [
      { path: '', component: Home },
      { path: 'projects', component: Projects },
      { path: 'projects/:slug', component: ProjectPage },
      { path: 'blog', component: Blog },
      { path: 'blog/:slug', component: PostPage },
      { path: 'certificates', component: Certificates },
      { path: 'cv', component: CvPage },
      { path: 'contact', component: Contact },
    ],
  },
  { path: '**', redirectTo: 'nl' },
];
