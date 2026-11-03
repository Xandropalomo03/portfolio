import { Component, computed, DOCUMENT, effect, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Lang, LANGS, profile, SITE_URL } from './content';
import { ui } from './i18n';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="skip" href="#main" (click)="skipToMain($event)">{{ t().skip }}</a>
    <header class="site-header">
      <div class="wrap bar">
        <a class="brand" [routerLink]="['/', lang()]">Xandro P.F.</a>
        <nav aria-label="Main">
          @for (item of nav; track item) {
            <a [routerLink]="['/', lang(), item]" routerLinkActive="active">{{ t()[item] }}</a>
          }
        </nav>
        <div class="tools">
          <a class="lang" [routerLink]="otherUrl()" [attr.hreflang]="otherLang()">{{ otherLang().toUpperCase() }}</a>
          <button type="button" class="theme" (click)="toggleTheme()" [attr.aria-label]="t().theme" [title]="t().theme"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor"/></svg></button>
          <a class="btn primary" [routerLink]="['/', lang(), 'contact']" routerLinkActive="active">{{ t().contact }}</a>
        </div>
      </div>
    </header>
    <main id="main" class="wrap" tabindex="-1"><router-outlet /></main>
    <footer class="wrap site-footer">
      <span>© {{ year }} {{ name }}</span>
      <span>
        <a [href]="'mailto:' + contact.email">E-mail</a> ·
        <a [href]="'https://' + contact.linkedin" rel="noopener" target="_blank">LinkedIn</a> ·
        <a [href]="'https://' + contact.github" rel="noopener" target="_blank">GitHub</a>
      </span>
    </footer>
  `,
})
export class Layout {
  readonly lang = input.required<Lang>();
  protected readonly t = computed(() => ui[this.lang()]);
  protected readonly nav = ['projects', 'blog', 'certificates', 'cv'] as const;
  protected readonly name = profile.name;
  protected readonly contact = profile.contact;
  protected readonly year = new Date().getFullYear();
  protected readonly otherLang = computed<Lang>(() => (this.lang() === 'nl' ? 'en' : 'nl'));

  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly otherUrl = computed(() => this.url().replace(/^\/(nl|en)(?=\/|$)/, '/' + this.otherLang()));

  private readonly doc = inject(DOCUMENT);

  constructor() {
    effect(() => (this.doc.documentElement.lang = this.lang()));
    // Canonical + hreflang alternates so search engines pair the NL and EN version of each page.
    effect(() => {
      const path = this.url().split(/[?#]/)[0].replace(/\/$/, '');
      const rest = path.replace(/^\/(nl|en)/, '');
      this.setLink('canonical', SITE_URL + path);
      for (const lang of LANGS) this.setLink('alternate', `${SITE_URL}/${lang}${rest}`, lang);
      this.setLink('alternate', `${SITE_URL}/nl${rest}`, 'x-default');
    });
  }

  private setLink(rel: string, href: string, hreflang?: string) {
    const selector = `link[rel="${rel}"]` + (hreflang ? `[hreflang="${hreflang}"]` : '');
    let link = this.doc.head.querySelector<HTMLLinkElement>(selector);
    if (!link) {
      link = this.doc.createElement('link');
      link.rel = rel;
      if (hreflang) link.hreflang = hreflang;
      this.doc.head.appendChild(link);
    }
    link.href = href;
  }

  /** Skip link: move focus to <main> without the router treating "#main" as a route. */
  protected skipToMain(e: Event) {
    e.preventDefault();
    this.doc.getElementById('main')?.focus();
  }

  protected toggleTheme() {
    const root = this.doc.documentElement;
    const current = root.dataset['theme'] ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset['theme'] = current === 'dark' ? 'light' : 'dark';
    // Keep the mobile address bar in step with the chosen theme, not only the system one.
    const color = root.dataset['theme'] === 'dark' ? '#0b1226' : '#ffffff';
    this.doc.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', color));
    try {
      localStorage.setItem('theme', root.dataset['theme']);
    } catch {}
  }
}
