# Portfolio Xandro Palomo Fernandez

Angular 22, volledig statisch geprerenderd (NL + EN). Draait op elke statische host (GitHub Pages, Cloudflare Pages, Netlify, eigen server).

## Commando's

- `npm start`: dev-server op http://localhost:4200
- `npm run build`: statische site in `dist/portfolio/browser`
- `npm run cv`: cv-pdf's opnieuw bouwen (via Edge/Chrome)
- `npm run test:content`: zelftest van de contentlaag (sorteren, filteren, validatie)

## Content aanpassen

Alles staat in `src/content/` en is te bewerken via `/admin`. Website én cv bouwen zichzelf op uit dezelfde bestanden.

| Wat | CMS (`/admin`) | Bestand |
| --- | --- | --- |
| Naam, titel, profieltekst, over mij, contact, talen, interesses | Cv & profiel → Profiel | `profile.json` |
| Werkervaring (jobs, stages, studentenjobs, freelance, vrijwilligerswerk) | Cv & profiel → Werkervaring | `experience.json` |
| Opleidingen | Cv & profiel → Opleiding | `education.json` |
| Vaardigheden | Cv & profiel → Vaardigheden | `skills.json` |
| Certificaten | Cv & profiel → Certificaten | `certificates.json` |
| Projecten (website én cv) | Website → Projecten | `projects.json` |
| Blogposts | Website → Blog | `posts.json` |
| Teksten van de interface | — | `src/app/i18n.ts` |
| Contactformulier | — | `WEB3FORMS_KEY` in `src/app/i18n.ts` |

- **Zichtbaarheid:** elk item heeft twee vinkjes, *Zichtbaar op website* en *Zichtbaar op cv*. Zet je *website* uit, dan komt het item niet in de websitecode terecht (`scripts/prebuild.mjs` filtert het vóór de build).
- **Volgorde:** werkervaring, opleiding en certificaten sorteren zichzelf op datum (nieuwste eerst). Datums zijn `JJJJ-MM` (opleiding: `JJJJ`); leeg einde = nog bezig. Vaardigheden en projecten volgen de volgorde in de lijst.
- **Periodes** ("jan 2025 – mei 2025", "2025 – nu") worden automatisch gemaakt; vul *Eigen periodetekst* in voor iets als "zomer 2025".
- **Fouten:** `scripts/content.mjs` controleert alles vóór elke build (bv. ontbrekende Engelse tekst, einddatum vóór startdatum). Bij een fout faalt de build met een Nederlandse uitleg in de Cloudflare- of Actions-log; de vorige versie blijft dan online.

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

Pas je iets aan in `src/content/` (ook via het CMS)? Dan maakt de GitHub Action `.github/workflows/cv.yml` de publieke cv-pdf's opnieuw en commit ze; Cloudflare deployt daarna vanzelf. De cv groeit mee over zoveel pagina's als nodig. De privé-pdf's met gsm-nummer maak je lokaal met `npm run cv`.

`/admin` laadt Sveltia CMS. Log in met een GitHub personal access token (repo-rechten). Elke opslag is een commit op `main`, waarna de host de site opnieuw bouwt.
