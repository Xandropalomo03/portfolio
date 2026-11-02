# Portfolio Xandro Palomo Fernandez

Angular 22, volledig statisch geprerenderd (NL + EN). Draait op elke statische host (GitHub Pages, Cloudflare Pages, Netlify, eigen server).

## Commando's

- `npm start`: dev-server op http://localhost:4200
- `npm run build`: statische site in `dist/portfolio/browser`
- `npm run cv`: cv-pdf's opnieuw bouwen (via Edge/Chrome)

## Content aanpassen

| Wat | Waar |
| --- | --- |
| Cv, skills, ervaring, opleiding | `cv/cv-data.json` (voedt zowel de pdf als de website) |
| Certificaten | `src/content/certificates.json` of via `/admin` (voedt ook de pdf) |
| Projecten | `src/content/projects.json` of via `/admin` |
| Blogposts | `src/content/posts.json` of via `/admin` |
| Teksten van de interface | `src/app/i18n.ts` |
| Contactformulier | zet een Web3Forms-key in `WEB3FORMS_KEY` (`src/app/i18n.ts`) |

Je gsm-nummer staat in `cv/private.json` (niet in git). Het komt alleen in de privé-pdf's in `cv/`; de pdf's in `public/cv/` (website) bevatten het niet.

## Hosting (Cloudflare Workers)

Het project draait als Cloudflare Worker met static assets; `wrangler.jsonc` wijst naar de build-map.

Build-instellingen in Cloudflare (**Settings → Build**):

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: leeg (de root van de repo)
- Production branch: `main`

Node-versie komt uit `.node-version` (24).

Het publieke adres staat in `src/content/site.json`. Pas het daar aan zodra je een eigen domein hebt: canonical-links, hreflang, Open Graph, `sitemap.xml` en `robots.txt` (gemaakt door `scripts/postbuild.mjs`) volgen automatisch.

Elke push naar `main` (ook een opslag via het CMS) bouwt de site opnieuw. `public/_redirects` stuurt `/` naar `/nl`, `public/_headers` zet basis-security-headers, en de `postbuild`-stap maakt een `404.html` die onbekende URL's naar de homepage brengt. Een eigen domein koppel je later via **Custom domains** in hetzelfde project.

## CMS

Pas je cv-gegevens of certificaten aan (ook via het CMS)? Dan maakt de GitHub Action `.github/workflows/cv.yml` de publieke cv-pdf's opnieuw en commit ze; Cloudflare deployt daarna vanzelf. De privé-pdf's met gsm-nummer maak je lokaal met `npm run cv`. Het script faalt als de cv geen 2 pagina's meer is.

`/admin` laadt Sveltia CMS. Log in met een GitHub personal access token (repo-rechten). Elke opslag is een commit op `main`, waarna de host de site opnieuw bouwt.
