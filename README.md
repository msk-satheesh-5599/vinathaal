# PaperSangam

Tamil Nadu SSLC and HSC question paper directory built with Angular 20 SSR and a Node/Express server.

## Run locally

```bash
npm install
npm run build
npm run serve:ssr:papersangam
```

Open http://localhost:4000. The Node server exposes `/api/papers`, `/api/books`, `/api/pdf/:type/:id`, `/api/health`, `/robots.txt`, and `/sitemap.xml`. For deployment, set `NG_ALLOWED_HOSTS` to the public hostname (comma separated if needed) and set `PORT`.

The root page asks students to select a state. Tamil Nadu is available at `/states/tamil-nadu`; other states are labelled as coming soon until their sources are checked. Paper, textbook, and worked-answer URLs are nested under the Tamil Nadu route. Older URLs redirect there.

## Netlify with Git continuous deployment

The Netlify build is configured in `netlify.toml`: Node 22 from `.nvmrc`, `npm run build:netlify`, publish directory `dist/papersangam/browser`, and a Netlify Function in `netlify/functions/api.mts` for the PDF proxy and catalog endpoints. Angular pre-renders the launch page, Tamil Nadu library, worked answers, and each document viewer. The fallback serves `index.csr.html` for client-routed paths.

1. Create a repository in your GitHub, GitLab, or Bitbucket account and push this project to its `main` branch. The current Git remote is the ChatGPT Sites source repository; add a **separate** remote for your Git provider rather than replacing it. Keep `node_modules`, `dist`, and `tmp` ignored.
2. In Netlify, create a project from that repository. Use the repository root. Netlify reads `netlify.toml`; confirm the build command and publish directory shown above. A push to `main` then triggers a production deploy. Pull requests can use Deploy Previews for review.
3. Test `/`, `/states/tamil-nadu`, a document viewer, and `/api/pdf/paper/HSC-2022-Physics` on the Netlify URL. PDF streaming uses a Function, so check its bandwidth and execution usage as traffic grows.
4. Choose a short domain that you control, ideally an `.in` name for the India-focused site. Check name and trademark availability before purchase. Add the domain in Netlify **Domain management → Production domains**. Use Netlify DNS or follow its exact external DNS instructions for your registrar. Keep existing mail records if the domain already receives email. Wait for Netlify's HTTPS certificate to finish provisioning, then set the preferred `www` or apex address.
5. After the custom domain works, submit its `/sitemap.xml` to Google Search Console. Keep the ChatGPT Sites URL as a preview or redirect it separately when you choose a primary domain; do not assume a DNS change will move that existing deployment.

## Hosted build

The Sites deployment uses pre-rendered Angular pages and a Cloudflare Worker that serves them with the same catalog and PDF endpoints. Build it with `npm run build` followed by `node scripts/build-sites.mjs`; the deployable Worker is `dist/server/index.js`. This build embeds the compressed static pages and assets so the hosted PDF viewer can proxy source files, including range requests. The local Node/Express server remains available with `npm run serve:ssr:papersangam`.

## What is published

- SSLC coverage from 2012–2026 and HSC coverage from 2013–2026. Each year is shown with its exam month. The [current DGE Question Bank](https://apply1.tndge.org/dge-notification/questbank) supplies multi-subject source PDFs for 2021–2026; the catalog lists each verified subject separately and opens its start page. Downloads of those entries contain the complete DGE source PDF. The [DGE SSLC archive](https://dge.tn.gov.in/sslc.html) and [DGE HSC archive](https://dge.tn.gov.in/hsc.html) supply individual subject PDFs for selected earlier years. Verified direct PDF links from Education Observer and TN Schools fill years absent from those DGE archives.
- The 2020 SSLC public exam was cancelled, so there is no public exam paper for that year. The 2021 entries are for the September session and the 2022 entries for May.
- Clickable year and month cards, plus search and filters for level, year, subject, and language.
- An in-site PDF viewer with a download endpoint and a link to the original source. The server streams PDFs from allowlisted catalog URLs without storing copies. The viewer has a fallback if a PDF cannot be displayed.
- A 30-book Tamil Nadu SCERT textbook library (Tamil and English medium), using checked direct PDF links from the external Padanool mirror. Books are labelled with their edition and source. The publisher catalog is at [Tamil Nadu Textbook Corporation](https://textbookcorp.tn.gov.in/textbook1.php).
- A dedicated `/papers/sslc/2026/mathematics` page with independent worked solutions for all 44 questions in DGE paper 9212, source-page links, and timed practice.
- The Maths solutions link to the verified chapter start pages of the Class 10 Tamil and English textbooks. These are topic references, not claims that the textbook contains each exam answer. The paper is bilingual, while the independent worked explanations are currently in English.
- Older papers are marked **Answers pending**. The new worked solutions are clearly labelled as independent and awaiting teacher review.

The PDFs remain on their source sites; this project does not store copies. The catalog lives in `src/app/papers.ts`; textbook links live in `src/app/books.ts`; the 2026 Maths solutions live in `src/app/maths2026.data.ts`. Check every new URL and its year, subject, language, and exam session before adding it. External sources may contain answer keys supplied by their publishers; PaperSangam does not mark them as reviewed.

## Answer publishing standard

Before adding an answer page, record: paper ID, question number, exact question reference, answer, worked explanation, source URL or textbook page, reviewer name, review date, and correction history. A second person should check maths/science calculations and language translations. Label any unofficial answer clearly. Only publish as **Reviewed** after that check. Add a correction contact and update visible corrections promptly.

Do not scrape answers from third party sites or present model generated answers as verified. The current DGE Question Bank lists the 2026 paper, but no official answer key was used for the worked solutions. Arrange a qualified Tamil Nadu Class 10 Maths teacher review before changing their status to reviewed.

## Traffic and revenue plan

The first useful niche is Tamil Nadu Class 10 and 12. Add original, reviewed solutions for a small set of high use subjects (SSLC Maths and Science, HSC Maths, Physics, Chemistry) before expanding to every year. Give each paper and question a descriptive, server rendered URL, a unique explanation, and clear source details. Submit the sitemap to Search Console after launch and measure queries, clicks, and return visits. Update the library around the exam season.

AdSense [requires original, high quality content](https://support.google.com/adsense/answer/9724). A directory of official links alone is unlikely to be a strong application. Sponsorship is best approached after real traffic and audience data exist; offer clearly marked placements and keep them away from answer text. Revenue is not guaranteed by visitor count.

University semester papers are deferred until a university, course, regulation year, semester, and permission/source policy are selected. Do not combine different university syllabi under one generic “college” label.

Nationwide expansion is deferred until each state's board, exam structure, session, medium, and textbook edition are identified. Language labels are shown only where the source PDF has been checked. The first release remains Tamil Nadu focused.
