import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, Directive, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { certs, cv, Lang, MdPipe, posts, projects, seo, tr, TrPipe } from './content';
import { ui, WEB3FORMS_KEY } from './i18n';

const cvPdf = (lang: Lang) => `/cv/Xandro-Palomo-Fernandez-CV-${lang.toUpperCase()}.pdf`;

/** Base for every page: the :lang route param plus the matching UI strings. */
@Directive()
abstract class Page {
  readonly lang = input.required<Lang>();
  protected readonly t = computed(() => ui[this.lang()]);
  protected readonly cv = cv;
  protected readonly certs = certs;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, TrPipe],
  template: `
    <section class="hero">
      <img src="/assets/images/me.png" alt="{{ cv.name }}" width="140" height="140" />
      <div>
        <h1>{{ cv.name }}</h1>
        <p class="lead">{{ cv.title | tr: lang() }}</p>
        <div class="actions">
          <a class="btn primary" [routerLink]="['/', lang(), 'projects']">{{ t().viewProjects }}</a>
          <a class="btn" [href]="pdf()" download>{{ t().downloadCv }}</a>
        </div>
      </div>
    </section>

    <ul class="stats">
      <li><strong>{{ sophos }}</strong><span>{{ t().statCerts }}</span></li>
      <li><strong>{{ projectCount }}</strong><span>{{ t().statProjects }}</span></li>
      <li><strong>2018</strong><span>{{ t().statSince }}</span></li>
    </ul>

    <section>
      <h2>{{ t().about }}</h2>
      <h3 class="section-title">{{ t().aboutTitle }}</h3>
      <div class="prose">@for (p of t().aboutStory; track $index) {<p>{{ p }}</p>}</div>
    </section>

    <section>
      <h2>{{ t().experience }}</h2>
      @for (e of cv.experience; track $index) {
        <div class="entry">
          <div class="row"><strong>{{ e.role | tr: lang() }} – {{ e.org }}</strong><span class="muted">{{ e.period | tr: lang() }}</span></div>
          <p class="muted">{{ e.note | tr: lang() }}</p>
          <ul>@for (b of e.bullets[lang()]; track $index) {<li>{{ b }}</li>}</ul>
        </div>
      }
    </section>

    <section>
      <h2>{{ t().featured }}</h2>
      <div class="cards">
        @for (p of featured; track p.slug) {
          <a class="card" [routerLink]="['/', lang(), 'projects', p.slug]">
            <h3>{{ p.title | tr: lang() }}</h3>
            <p>{{ p.summary | tr: lang() }}</p>
            <ul class="tags">@for (tag of p.tags; track tag) {<li>{{ tag }}</li>}</ul>
          </a>
        }
      </div>
      <p><a [routerLink]="['/', lang(), 'projects']">{{ t().allProjects }} →</a></p>
    </section>

    <section>
      <h2>{{ t().skills }}</h2>
      <dl class="skills">
        @for (s of cv.skills; track $index) {
          <div>
            <dt>{{ s.cat | tr: lang() }} <small>{{ s.level | tr: lang() }}</small></dt>
            <dd>{{ s.items | tr: lang() }}</dd>
          </div>
        }
      </dl>
    </section>

    <section>
      <h2>{{ t().education }}</h2>
      <ol class="timeline">
        @for (e of cv.education; track $index) {
          <li>
            <span class="muted">{{ lang() === 'en' && e.periodEn ? e.periodEn : e.period }}</span>
            <strong>{{ e.what | tr: lang() }}</strong>
            <span class="muted">{{ e.school }}</span>
          </li>
        }
      </ol>
    </section>

    <section>
      <h2>{{ t().certificates }}</h2>
      <ul class="list">
        @for (c of certs.slice(0, 4); track $index) {
          <li><span>{{ c.name | tr: lang() }}</span><span class="muted">{{ c.date }}</span></li>
        }
      </ul>
      <p><a [routerLink]="['/', lang(), 'certificates']">{{ t().allCerts }} →</a></p>
    </section>

    <section class="cta">
      <h3>{{ t().ctaTitle }}</h3>
      <p class="muted">{{ t().contactIntro }}</p>
      <div class="actions">
        <a class="btn primary" [routerLink]="['/', lang(), 'contact']">{{ t().contact }}</a>
        <a class="btn" [href]="'https://' + cv.contact.linkedin" rel="noopener" target="_blank">LinkedIn ↗</a>
      </div>
    </section>
  `,
})
export class Home extends Page {
  protected readonly featured = projects.slice(0, 3);
  protected readonly projectCount = projects.length;
  protected readonly sophos = certs.filter((c) => tr(c.name, 'en').startsWith('Sophos')).length;
  protected readonly pdf = computed(() => cvPdf(this.lang()));
  constructor() {
    super();
    seo(() => ({ title: '', description: this.t().metaHome }));
  }
}

@Component({
  selector: 'app-projects',
  imports: [RouterLink, TrPipe],
  template: `
    <h1>{{ t().projects }}</h1>
    <p class="lead">{{ t().projectsIntro }}</p>
    <div class="cards">
      @for (p of projects; track p.slug) {
        <a class="card" [routerLink]="['/', lang(), 'projects', p.slug]">
          @if (p.image) {<img [src]="p.image" alt="" loading="lazy" />}
          <h3>{{ p.title | tr: lang() }}</h3>
          <p>{{ p.summary | tr: lang() }}</p>
          <ul class="tags">@for (tag of p.tags; track tag) {<li>{{ tag }}</li>}</ul>
        </a>
      }
    </div>
  `,
})
export class Projects extends Page {
  protected readonly projects = projects;
  constructor() {
    super();
    seo(() => ({ title: this.t().projects, description: this.t().projectsIntro }));
  }
}

@Component({
  selector: 'app-project',
  imports: [RouterLink, TrPipe, MdPipe, NgTemplateOutlet],
  template: `
    <p><a [routerLink]="['/', lang(), 'projects']">← {{ t().projects }}</a></p>
    @if (project(); as p) {
      <article>
        <h1>{{ p.title | tr: lang() }}</h1>
        <p class="lead">{{ p.summary | tr: lang() }}</p>
        <p class="muted">{{ p.year }}{{ p.year ? ' · ' : '' }}{{ p.context | tr: lang() }}</p>
        <ng-template #resources>
          @if (p.github || p.downloads.length) {
            <div class="actions">
              @if (p.github) {<a class="btn primary" [href]="p.github" rel="noopener" target="_blank">GitHub ↗</a>}
              @for (d of p.downloads; track d.url) {<a class="btn" [href]="encode(d.url)" download>↓ {{ d.label | tr: lang() }}</a>}
            </div>
          }
        </ng-template>
        <ng-container [ngTemplateOutlet]="resources" />
        @if (p.image) {<img class="cover" [src]="p.image" alt="" />}
        <div class="prose" [innerHTML]="p.body | tr: lang() | md"></div>
        <ul class="tags">@for (tag of p.tags; track tag) {<li>{{ tag }}</li>}</ul>
        <div class="end"><ng-container [ngTemplateOutlet]="resources" /></div>
      </article>
    } @else {
      <p>{{ t().notFound }}</p>
    }
  `,
})
export class ProjectPage extends Page {
  readonly slug = input.required<string>();
  protected readonly project = computed(() => projects.find((p) => p.slug === this.slug()));
  protected readonly encode = encodeURI;
  constructor() {
    super();
    seo(() => ({
      title: tr(this.project()?.title, this.lang()),
      description: tr(this.project()?.summary, this.lang()),
      image: this.project()?.image,
    }));
  }
}

@Component({
  selector: 'app-blog',
  imports: [RouterLink, TrPipe],
  template: `
    <h1>{{ t().blog }}</h1>
    <p class="lead">{{ t().blogIntro }}</p>
    @for (p of posts; track p.slug) {
      <a class="post-row" [routerLink]="['/', lang(), 'blog', p.slug]">
        <time>{{ p.date }}</time>
        <h3>{{ p.title | tr: lang() }}</h3>
        <p>{{ p.summary | tr: lang() }}</p>
      </a>
    } @empty {
      <p class="muted">{{ t().noPosts }}</p>
    }
  `,
})
export class Blog extends Page {
  protected readonly posts = posts;
  constructor() {
    super();
    seo(() => ({ title: this.t().blog, description: this.t().blogIntro }));
  }
}

@Component({
  selector: 'app-post',
  imports: [RouterLink, TrPipe, MdPipe],
  template: `
    <p><a [routerLink]="['/', lang(), 'blog']">← {{ t().blog }}</a></p>
    @if (post(); as p) {
      <article>
        <h1>{{ p.title | tr: lang() }}</h1>
        <p class="muted"><time>{{ p.date }}</time></p>
        <div class="prose" [innerHTML]="p.body | tr: lang() | md"></div>
      </article>
    } @else {
      <p>{{ t().notFound }}</p>
    }
  `,
})
export class PostPage extends Page {
  readonly slug = input.required<string>();
  protected readonly post = computed(() => posts.find((p) => p.slug === this.slug()));
  constructor() {
    super();
    seo(() => ({ title: tr(this.post()?.title, this.lang()), description: tr(this.post()?.summary, this.lang()) }));
  }
}

@Component({
  selector: 'app-certificates',
  imports: [TrPipe],
  template: `
    <h1>{{ t().certificates }}</h1>
    <p class="lead">{{ t().certsIntro }}</p>
    <ul class="list">
      @for (c of certs; track $index) {
        <li><span>{{ c.name | tr: lang() }}</span><span class="muted">{{ c.date }}</span></li>
      }
    </ul>
  `,
})
export class Certificates extends Page {
  constructor() {
    super();
    seo(() => ({ title: this.t().certificates, description: this.t().certsIntro }));
  }
}

@Component({
  selector: 'app-cv',
  imports: [TrPipe],
  template: `
    <div class="cv-head">
      <h1>{{ t().cv }}</h1>
      <div class="actions">
        <a class="btn primary" [href]="pdf('nl')" download>PDF NL</a>
        <a class="btn" [href]="pdf('en')" download>PDF EN</a>
      </div>
    </div>
    <p class="prose">{{ cv.profile | tr: lang() }}</p>

    <h2>{{ t().experience }}</h2>
    @for (e of cv.experience; track $index) {
      <div class="entry">
        <div class="row"><strong>{{ e.role | tr: lang() }} – {{ e.org }}</strong><span class="muted">{{ e.period | tr: lang() }}</span></div>
        <p class="muted">{{ e.note | tr: lang() }}</p>
        <ul>@for (b of e.bullets[lang()]; track $index) {<li>{{ b }}</li>}</ul>
      </div>
    }

    <h2>{{ t().education }}</h2>
    @for (e of cv.education; track $index) {
      <div class="entry">
        <div class="row"><strong>{{ e.what | tr: lang() }}</strong><span class="muted">{{ lang() === 'en' && e.periodEn ? e.periodEn : e.period }}</span></div>
        <p class="muted">{{ e.school }}</p>
      </div>
    }

    <h2>{{ t().languages }}</h2>
    <p>{{ cv.languages | tr: lang() }}</p>
  `,
})
export class CvPage extends Page {
  protected readonly pdf = cvPdf;
  constructor() {
    super();
    seo(() => ({ title: this.t().cv, description: this.t().metaCv }));
  }
}

@Component({
  selector: 'app-contact',
  template: `
    <h1>{{ t().contact }}</h1>
    <p class="lead">{{ t().contactIntro }}</p>
    <ul class="list links">
      <li><span>{{ t().email }}</span><a [href]="'mailto:' + cv.contact.email">{{ cv.contact.email }}</a></li>
      <li><span>LinkedIn</span><a [href]="'https://' + cv.contact.linkedin" rel="noopener" target="_blank">{{ cv.contact.linkedin }}</a></li>
      <li><span>GitHub</span><a [href]="'https://' + cv.contact.github" rel="noopener" target="_blank">{{ cv.contact.github }}</a></li>
    </ul>
    @if (key) {
      <form class="form" method="POST" action="https://api.web3forms.com/submit">
        <input type="hidden" name="access_key" [value]="key" />
        <input type="checkbox" name="botcheck" class="hp" tabindex="-1" aria-hidden="true" />
        <label>{{ t().name }}<input name="name" required autocomplete="name" /></label>
        <label>{{ t().email }}<input name="email" type="email" required autocomplete="email" /></label>
        <label>{{ t().message }}<textarea name="message" rows="6" required></textarea></label>
        <button class="btn primary" type="submit">{{ t().send }}</button>
      </form>
    }
  `,
})
export class Contact extends Page {
  protected readonly key = WEB3FORMS_KEY;
  constructor() {
    super();
    seo(() => ({ title: this.t().contact, description: this.t().contactIntro }));
  }
}
