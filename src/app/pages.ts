import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, Directive, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { certs, education, experience, Lang, MdPipe, posts, profile, projects, seo, skills, stats, tr, TrPipe } from './content';
import { ui, WEB3FORMS_KEY } from './i18n';

const cvPdf = (lang: Lang) => `/cv/Xandro-Palomo-Fernandez-CV-${lang.toUpperCase()}.pdf`;

/** Base for every page: the :lang route param plus the matching UI strings. */
@Directive()
abstract class Page {
  readonly lang = input.required<Lang>();
  protected readonly t = computed(() => ui[this.lang()]);
  protected readonly profile = profile;
  protected readonly experience = experience;
  protected readonly education = education;
  protected readonly skills = skills;
  protected readonly certs = certs;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, TrPipe],
  template: `
    <section class="hero">
      <div class="mesh" aria-hidden="true"></div>
      <div>
        <img class="hero-photo" src="/assets/images/me.jpg" alt="{{ profile.name }}" width="64" height="64" fetchpriority="high" />
        <h1>{{ t().heroTitle }}</h1>
        <p class="lead">{{ t().heroLead.replace('{name}', profile.name) }}</p>
        <div class="actions">
          <a class="btn primary" [routerLink]="['/', lang(), 'projects']">{{ t().viewProjects }} →</a>
          <a class="btn" [href]="pdf()" download>{{ t().downloadCv }}</a>
          <a class="btn" [href]="'https://' + profile.contact.github" rel="noopener" target="_blank">GitHub ↗</a>
        </div>
      </div>
      <!-- Decorative: a trimmed Ansible run from the IaC project. -->
      <div class="console" aria-hidden="true" ngPreserveWhitespaces><div class="dots"><i></i><i></i><i></i></div><span class="c"># ansible-playbook playbooks/totaal.yml</span>
<span class="k">TASK</span> [pfsense_portforward] ....... <span class="s">ok</span>
<span class="k">TASK</span> [tailscale : subnet router] . <span class="s">changed</span>
<span class="k">TASK</span> [postgresql : database] ..... <span class="s">ok</span>
<span class="k">TASK</span> [keycloak : realm] .......... <span class="s">ok</span>

<span class="c">PLAY RECAP</span>
keycloak   <span class="s">ok=52</span>  changed=0  failed=0
database   <span class="s">ok=42</span>  changed=0  failed=0</div>
    </section>

    <ul class="stats">
      <li><strong>{{ stats.sophos }}</strong><span>{{ t().statCerts }}</span></li>
      <li><strong>{{ projectCount }}</strong><span>{{ t().statProjects }}</span></li>
      <li><strong>{{ stats.since }}</strong><span>{{ t().statSince }}</span></li>
    </ul>

    <section class="about">
      <h2>{{ profile.aboutTitle | tr: lang() }}</h2>
      <div>@for (p of profile.about; track $index) {<p>{{ p | tr: lang() }}</p>}</div>
    </section>

    <section>
      <h2>{{ t().experience }}</h2>
      @for (e of experience; track $index) {
        <div class="entry">
          <div class="row"><strong>{{ e.role | tr: lang() }} – {{ e.org }}</strong><span class="muted">{{ e.period | tr: lang() }}</span></div>
          <p class="muted">{{ e.note | tr: lang() }}</p>
          <ul>@for (b of e.bullets; track $index) {<li>{{ b | tr: lang() }}</li>}</ul>
        </div>
      }
    </section>

    <section>
      <h2>{{ t().featured }}</h2>
      <div class="cards">
        @for (p of featured; track p.slug) {
          <a class="card" [routerLink]="['/', lang(), 'projects', p.slug]">
            @if (p.image) {<img [src]="p.image" alt="" width="1600" height="900" loading="lazy" />}
            <h3>{{ p.title | tr: lang() }}</h3>
            <p>{{ p.summary | tr: lang() }}</p>
            <ul class="tags">@for (tag of p.tags.slice(0, 4); track tag) {<li>{{ tag }}</li>}</ul>
          </a>
        }
      </div>
      <p><a [routerLink]="['/', lang(), 'projects']">{{ t().allProjects }} →</a></p>
    </section>

    <section>
      <h2>{{ t().skills }}</h2>
      <dl class="skills">
        @for (s of skills; track $index) {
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
        @for (e of education; track $index) {
          <li>
            <time>{{ e.period | tr: lang() }}</time>
            <div><strong>{{ e.what | tr: lang() }}</strong><span class="muted">{{ e.school }}</span></div>
          </li>
        }
      </ol>
    </section>

    <section>
      <h2>{{ t().certificates }}</h2>
      <ul class="list">
        @for (c of certs.slice(0, 4); track $index) {
          <li><span>{{ c.name | tr: lang() }}</span><span class="muted">{{ c.date | tr: lang() }}</span></li>
        }
      </ul>
      <p><a [routerLink]="['/', lang(), 'certificates']">{{ t().allCerts }} →</a></p>
    </section>

    <section class="cta">
      <div>
        <h3>{{ t().ctaTitle }}</h3>
        <p class="muted">{{ t().contactIntro }}</p>
      </div>
      <div class="actions">
        <a class="btn primary" [routerLink]="['/', lang(), 'contact']">{{ t().contact }}</a>
        <a class="btn" [href]="'https://' + profile.contact.github" rel="noopener" target="_blank">GitHub ↗</a>
        <a class="btn" [href]="'https://' + profile.contact.linkedin" rel="noopener" target="_blank">LinkedIn ↗</a>
      </div>
    </section>
  `,
})
export class Home extends Page {
  protected readonly featured = projects.filter((p) => p.featured);
  protected readonly projectCount = projects.length;
  protected readonly stats = stats;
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
    @for (g of groups; track g.key) {
      @if (g.items.length) {
        <section class="project-group">
          <h2>{{ t()[g.key] }}</h2>
          <p class="muted">{{ t()[g.intro] }}</p>
          <div class="cards">
            @for (p of g.items; track p.slug) {
              <a class="card" [routerLink]="['/', lang(), 'projects', p.slug]">
                @if (p.image) {<img [src]="p.image" alt="" width="1600" height="900" loading="lazy" />}
                <h3>{{ p.title | tr: lang() }}</h3>
                <p>{{ p.summary | tr: lang() }}</p>
                <ul class="tags">@for (tag of p.tags; track tag) {<li>{{ tag }}</li>}</ul>
              </a>
            }
          </div>
        </section>
      }
    }
  `,
})
export class Projects extends Page {
  // Security work first, so it reads as one body of work; a project without a category lands in "infra".
  protected readonly groups = [
    { key: 'groupSecurity', intro: 'groupSecurityIntro', items: projects.filter((p) => p.category === 'security') },
    { key: 'groupInfra', intro: 'groupInfraIntro', items: projects.filter((p) => p.category !== 'security') },
  ] as const;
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
          @if (p.writeup || p.github || p.downloads.length) {
            <div class="actions">
              @if (p.writeup) {<a class="btn primary" [href]="writeupUrl()" rel="noopener" target="_blank">{{ t().writeupBtn }} ↗</a>}
              @if (p.github) {<a class="btn" [class.primary]="!p.writeup" [href]="p.github" rel="noopener" target="_blank">GitHub ↗</a>}
              @for (d of p.downloads; track d.url) {<a class="btn" [href]="encode(d.url)" download>↓ {{ d.label | tr: lang() }}</a>}
            </div>
          }
        </ng-template>
        <ng-container [ngTemplateOutlet]="resources" />
        @if (p.image) {<img class="cover" [src]="p.image" alt="" width="1600" height="900" fetchpriority="high" />}
        <div class="prose" [innerHTML]="p.body | tr: lang() | md"></div>
        <ul class="tags">@for (tag of p.tags; track tag) {<li>{{ tag }}</li>}</ul>
        @if (p.writeup) {
          <section class="cta">
            <div>
              <h2>{{ t().writeupTitle }}</h2>
              <p class="muted">{{ (p.writeupCta | tr: lang()) || t().writeupText }}</p>
            </div>
            <div class="actions"><a class="btn primary" [href]="writeupUrl()" rel="noopener" target="_blank">{{ t().writeupBtn }} ↗</a></div>
          </section>
        } @else {
          <div class="end"><ng-container [ngTemplateOutlet]="resources" /></div>
        }
      </article>
    } @else {
      <p>{{ t().notFound }}</p>
    }
  `,
})
export class ProjectPage extends Page {
  readonly slug = input.required<string>();
  protected readonly project = computed(() => projects.find((p) => p.slug === this.slug()));
  /** Writeup sites keep Dutch at the root and English under en/. */
  protected readonly writeupUrl = computed(() => {
    const base = this.project()?.writeup ?? '';
    return this.lang() === 'en' ? base.replace(/\/?$/, '/en/') : base;
  });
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
        <time [attr.datetime]="p.date">{{ p.dateText | tr: lang() }}</time>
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
        <p class="muted"><time [attr.datetime]="p.date">{{ p.dateText | tr: lang() }}</time></p>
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
        <li>
          <span>{{ c.name | tr: lang() }}</span>
          <span class="muted">
            @if (c.file) {<a [href]="c.file" target="_blank" rel="noopener">{{ t().viewCert }}</a> · }{{ c.date | tr: lang() }}
          </span>
        </li>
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
    <p class="prose">{{ profile.summary | tr: lang() }}</p>

    <h2>{{ t().experience }}</h2>
    @for (e of experience; track $index) {
      <div class="entry">
        <div class="row"><strong>{{ e.role | tr: lang() }} – {{ e.org }}</strong><span class="muted">{{ e.period | tr: lang() }}</span></div>
        <p class="muted">{{ e.note | tr: lang() }}</p>
        <ul>@for (b of e.bullets; track $index) {<li>{{ b | tr: lang() }}</li>}</ul>
      </div>
    }

    <h2>{{ t().education }}</h2>
    @for (e of education; track $index) {
      <div class="entry">
        <div class="row"><strong>{{ e.what | tr: lang() }}</strong><span class="muted">{{ e.period | tr: lang() }}</span></div>
        <p class="muted">{{ e.school }}</p>
      </div>
    }

    <h2>{{ t().languages }}</h2>
    <p>{{ languages() }}</p>
  `,
})
export class CvPage extends Page {
  protected readonly pdf = cvPdf;
  protected readonly languages = computed(() =>
    profile.languages.map((l) => `${tr(l.name, this.lang())} (${tr(l.level, this.lang())})`).join(' · '),
  );
  constructor() {
    super();
    seo(() => ({ title: this.t().cv, description: this.t().metaCv }));
  }
}

@Component({
  selector: 'app-contact',
  // Back button after submitting restores this page from cache: unlock the form again.
  host: { '(window:pageshow)': 'sending.set(false)' },
  template: `
    <h1>{{ t().contact }}</h1>
    <p class="lead">{{ t().contactIntro }}</p>
    <ul class="list links">
      <li><span>{{ t().email }}</span><a [href]="'mailto:' + profile.contact.email">{{ profile.contact.email }}</a></li>
      <li><span>LinkedIn</span><a [href]="'https://' + profile.contact.linkedin" rel="noopener" target="_blank">{{ profile.contact.linkedin }}</a></li>
      <li><span>GitHub</span><a [href]="'https://' + profile.contact.github" rel="noopener" target="_blank">{{ profile.contact.github }}</a></li>
    </ul>
    @if (key) {
      <!-- Native POST: the browser navigates to Web3Forms; sending() only blocks a double submit meanwhile. -->
      <form class="form" method="POST" action="https://api.web3forms.com/submit" (submit)="sending.set(true)">
        <input type="hidden" name="access_key" [value]="key" />
        <input type="hidden" name="subject" value="Nieuw bericht via je portfolio" />
        <input type="hidden" name="from_name" value="Portfolio" />
        <input type="checkbox" name="botcheck" class="hp" tabindex="-1" aria-hidden="true" />
        <label>{{ t().name }}<input name="name" required autocomplete="name" /></label>
        <label>{{ t().email }}<input name="email" type="email" required autocomplete="email" spellcheck="false" /></label>
        <label>{{ t().message }}<textarea name="message" rows="6" required autocomplete="off"></textarea></label>
        <button class="btn primary" type="submit" [disabled]="sending()" [attr.aria-busy]="sending()">{{ sending() ? t().sending : t().send }}</button>
      </form>
    }
  `,
})
export class Contact extends Page {
  protected readonly key = WEB3FORMS_KEY;
  protected readonly sending = signal(false);
  constructor() {
    super();
    seo(() => ({ title: this.t().contact, description: this.t().contactIntro }));
  }
}
