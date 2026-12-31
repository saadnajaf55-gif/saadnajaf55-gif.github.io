# SK Visual Studio

A static Astro site built with JavaScript and Tailwind CSS. The shared header links home through the studio symbol and includes Services, Packages, Blog, Contact and the theme control. The shared footer provides navigation, the service catalogue and business contact links on every page. The site follows the device setting on first visit and remembers a manual selection in this browser.

## Run locally

Use Node.js 22.12 or newer and pnpm 11.19.0. From the repository root, run the following once per checkout.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox webkit
git config --local core.hooksPath .githooks
```

Run `pnpm dev` and open the local URL shown in the terminal. The build works without external brand directories. The contact form needs a configured web app URL to accept enquiries.

| Command                    | Purpose                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------ |
| `pnpm dev`                 | Start Astro with live updates                                                        |
| `pnpm check`               | Check Astro templates and JavaScript                                                 |
| `pnpm test`                | Run unit tests during implementation, before push and in CI                          |
| `pnpm test:integration`    | Run the Astro build and Playwright configuration integration tests                   |
| `pnpm build`               | Build, audit HTML and generate discovery files in `dist/`                            |
| `pnpm preview`             | Serve the last build locally                                                         |
| `pnpm test:browser`        | Build and test in Chromium, WebKit and Firefox on local port 4323                    |
| `pnpm test:quality`        | Build and run accessibility and performance checks                                   |
| `pnpm test:fixtures`       | Test the shared layout against isolated content pages                                |
| `pnpm design-check`        | Run responsive checks and applicable Chromium journeys                               |
| `pnpm accessibility-check` | Run axe, reflow and keyboard checks for selected pages                               |
| `pnpm performance-check`   | Run lab performance checks for selected pages                                        |
| `pnpm fixture-check`       | Run quality checks against the isolated fixture site                                 |
| `pnpm deployment-check`    | Check the local production build and search discovery                                |
| `pnpm verify`              | Run type checks, unit and integration tests and the full site browser suites locally |
| `pnpm format`              | Format source, tests, documentation and scripts                                      |

### Choose a local verification command

```sh
pnpm design-check /services/
pnpm accessibility-check /services/ /services/london/
pnpm performance-check /
pnpm fixture-check
pnpm deployment-check
```

Design, accessibility and performance checks accept one or more site paths. They default to `/` and `/services/`. The design check also runs relevant homepage or Services browser journeys in Chromium. For a shared change, include representative pages for every template it affects. Run the relevant unit or browser tests for new behaviour that the selected profile does not exercise.

The deployment check runs Astro diagnostics, unit and integration tests, the static build audit and Chromium search checks using `https://skvisualstudio.com` by default. Set `SITE_URL` to check a different HTTPS origin. This command runs locally and leaves the production build in `dist/`.

The pre-push hook and GitHub Actions test job run `pnpm test`. After CI unit tests pass, separate jobs build the production artifact and publish it to GitHub Pages. Run the other commands locally on demand. Run browser checks sequentially within a checkout so each check has exclusive use of the build directory and preview port. For routine local handoffs, report the selected checks and results. Include full logs only when they help diagnose a failure.

## Project structure

The layout and testing conventions follow the FinTaxTech website. This project has its own assets, theme and dependencies.

| Path                                 | Responsibility                                                       |
| ------------------------------------ | -------------------------------------------------------------------- |
| `src/pages/`                         | Map URLs to pages and compose layouts                                |
| `src/layouts/SiteLayout.astro`       | Own the HTML document and restore saved preferences before paint     |
| `src/components/SiteHeader.astro`    | Render the themed logo and responsive navigation                     |
| `src/components/SiteFooter.astro`    | Render shared branding, navigation, service and contact information  |
| `src/data/brand.js`                  | Define the studio name, business-growth tagline and social profiles  |
| `src/data/footer.js`                 | Resolve available legal page links                                   |
| `src/data/navigation.js`             | Define menu labels, order and routes                                 |
| `src/components/ThemeToggle.astro`   | Render the button, handle input and synchronise its accessible state |
| `src/components/BookingButton.astro` | Render every “Book a meeting” action with one label and style        |
| `src/lib/place.js`                   | Add the article to country names in sentences, such as “the UK”      |
| `src/lib/theme.js`                   | Resolve a selection against the system preference                    |
| `src/styles/site.css`                | Define Tailwind tokens, the dark variant and page defaults           |
| `src/assets/brand/`                  | Store the approved logo variants and favicon artwork                 |
| `tests/unit/` and `tests/browser/`   | Test logic and production browser behaviour                          |

The absence of `data-theme` on the root element means the browser follows the system, including live changes. An explicit selection sets the attribute to `light` or `dark` and saves it under `sk-visual-studio:theme`. If storage is blocked, the selection lasts for the current page. Use Tailwind's `dark:` variant for theme-specific styling.

### Shared footer

`SiteLayout.astro` renders `SiteFooter.astro` immediately after the main landmark. The document uses a flexible main area to keep the footer at the bottom of short pages. All templates using the layout receive the same static footer in both themes, including when JavaScript is disabled.

- Edit the footer component for layout and presentation. It uses the approved compact symbol and the shared brand name and tagline in `src/data/brand.js`.
- Update `src/data/navigation.js` for shared navigation links, `src/data/services.js` for service names and `src/data/booking.js` for verified WhatsApp details. The footer derives its links from these definitions and uses the existing service URL helper.
- Update social profile URLs in `src/data/brand.js`. `SocialLinks.astro` displays the original vector marks from [Simple Icons 16.38.0](https://github.com/simple-icons/simple-icons) stored locally in `src/assets/social/`, using the active theme colour through CSS masks. The LinkedIn mark comes from Simple Icons 13.21.0, because later versions no longer include it.
- Maintain confirmed international partner names and website URLs in `src/data/brand.js`.
- Legal links appear automatically when a dedicated Privacy Policy, Cookie Policy or Terms page exists at `/privacy-policy/`, `/cookie-policy/`, `/terms/` or `/terms-and-conditions/`. Use `SiteLayout`, accurate metadata and the publication checklist for new legal pages. The copyright year is calculated at build time.
- Run `pnpm test`, the footer browser test (`pnpm exec playwright test --project=chromium tests/browser/footer.spec.js` after a build), the focused design, accessibility and performance checks for representative templates, `pnpm fixture-check` and `pnpm deployment-check` after changing shared footer content or layout.

### Ads readiness and privacy

Start with the [project status and roadmap](docs/ads-handoff.md) and the [Phase 3 account inventory](docs/ads-phase-3.md). Use the [Phase 2 GTM, GA4 and Ads setup guide](docs/ads-phase-2.md). The [owner setup and event reference](docs/ads-readiness.md) covers GTM, GA4, Ads, consent, attribution and pre-launch checks. The shared layout renders CookieSettings, and the footer provides the settings control and policy links. src/lib/measurement handles consent, validated context, optional campaign storage and event dispatch. Keep account tags in GTM. Use [.env.example](.env.example) and leave measurement disabled until reviewed. Never add tracking directly to a page or send form data to GTM.

The [CRM guide](docs/crm-upgrade.md) covers the schema, read-only preflight, migration, sales columns, notification recovery and rollback. [Phase 4](docs/ads-phase-4.md) records the review and evidence. The owner tools live in `apps-script/Migration.gs` and `apps-script/Sales.gs`, and `tests/support/spreadsheet.js` simulates the spreadsheet for tests. Enable PUBLIC_CRM_VERSION only after the script and Sheet are ready. The [private review draft](docs/privacy-review.md) lists unresolved business and legal decisions. The three noindex policy routes contain operational notices and verified package facts. Keep drafts outside src/pages and public. Test the opt-in journey using simulated services in tests/browser/measurement.spec.js and tests/quality/measurement.spec.js.

### Contact enquiries

The homepage, Contact page, service heroes and package enquiries submit to a private Google Sheet through Apps Script. The owner configures the inbox and authorises the script. Set `PUBLIC_ENQUIRY_URL` at build time. See the [owner setup and verification guide](docs/contact-enquiries.md) for deployment, retrying notifications and testing the actual origin.

`ServiceHero.astro` places the shared `ContactForm.astro` beside the introduction on wide screens and below it on narrow screens. Individual service pages supply the service name from the catalogue. Overview pages let visitors select a service. Keep one contact form per page and use the shared receipt, retry and WhatsApp flow.

`src/data/booking.js` is the shared WhatsApp destination. Change only whatsappNumber in this module to update the international chat URL. The confirmation dialog offers a prefilled WhatsApp link and a copyable draft. The draft contains the reference and any selected package, without the visitor’s contact details or free text. Regenerate the Apps Script configuration when the destination or service catalogue changes.

### Meeting requests

`BookingDialog.astro`, rendered by `SiteLayout`, provides one accessible booking form for meeting and consultation links. Add `data-booking-trigger` to a link that opens this dialog and optionally set `data-booking-context` to include its service or package context in the enquiry. Retain the direct WhatsApp destination as a fallback when JavaScript is unavailable. The dialog uses the contact form’s saved-enquiry flow and the same PUBLIC_ENQUIRY_URL. It sends the full meeting message, including the preferred time and context, to the Sheet and business inbox. The service defaults to “Not sure yet” when no service matches. After confirmation, visitors can copy the reference and continue on WhatsApp.

## Brand guidance

For every design or artwork task, first check `/Users/janshair/Business Setup/Clients/sk-visual-studio/branding/final/`. The current reference is `documents/sk-visual-studio-brand-spec.json` v1.1, dated 16 December 2026. Use the current files outside the archive. Keep approved assets in `src/assets/brand/` and verify the hashes against the asset registry when updating them.

All designs must support phones, tablets and laptops in both themes. At widths below 52rem the header uses a menu button with Escape dismissal. With JavaScript disabled the links remain expanded. Wider screens show the links in a row. The logo returns to the home page, and the active section is underlined.

- Use Midnight navy `#17273D` on white `#FFFFFF` and reverse them for dark mode. Reserve Coral `#CB543E` for accents and Warm paper `#F4F3F0` for supporting surfaces.
- Use the shared classes in `src/styles/site.css`: `button-primary` for main actions, `heading-section` (30px) for page sections and `heading-panel` (24px) for headings inside panels, forms and articles. Reserve outlined boxes for links and use a paper fill or coral markers for plain information.
- Use Manrope for body copy and controls, and Source Serif 4 for display headings. The site serves Manrope Latin 700 locally for navigation. Load additional licensed weights when the content needs them.
- Use the transparent Focus Frame symbol for the header, with navy and coral on light surfaces and white and coral on dark surfaces. Allow at least 24 px visible width and one accent-square width of clear space. Use the dedicated SVG favicon with its ICO fallback.
- Keep the full logo and “Driving Value Through Visuals.” tagline intact wherever the full lockup is used. Allow a minimum visible width of 320 px plus one coral square of clear space on each side.
- Target WCAG 2.2 AA. Preserve visible keyboard focus and accessible control names. Use rounded 2 px outline icons on a 24 px grid.

## Accessibility and performance

Every feature targets [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) and good [Core Web Vitals](https://web.dev/articles/vitals). The same requirements apply to search-excluded pages. The production site ships no axe or performance measurement code.

### What runs automatically

- `pnpm build` checks rendered HTML for a zoomable viewport, a main landmark, unique IDs, tab order, media dimensions, parser-blocking scripts, priority conflicts and HTML size.
- `pnpm test:quality` builds the site and tests every generated HTML route in Chromium at 320, 768 and 1280 CSS pixels. It scans both themes with axe, checks reflow with increased text spacing and tests keyboard navigation, focus in forced colours and reduced motion. It also measures loading, layout shifts and an actual theme toggle and mobile menu interaction.
- `pnpm verify` runs the local type, unit, integration and cross-browser checks, then runs the quality suite on a single worker to reduce CPU contention during performance measurements. Use `pnpm fixture-check` to exercise the shared layout on isolated content and section pages, including skip navigation and LCP.
- Open the invocation’s `playwright-report/run-*/index.html` to review performance measurements and any `axe-review` attachments that need human judgement. Traces and the failed-test list live in the matching `test-results/run-*/` directory. To rerun failed quality cases, pass that run’s `.last-run.json` to `pnpm exec playwright test --project=quality --workers=1 --last-failed --last-failed-file <path>`. Fixture runs use the same layout under `tests/fixtures/`.

### Performance budgets

| Measure                         | Limit                              | How to stay within it                                                                                       |
| ------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Largest Contentful Paint (LCP)  | 2.5 s                              | Render primary content in HTML. Size responsive images appropriately and avoid lazy loading the main image. |
| Interaction to Next Paint (INP) | 200 ms                             | Keep handlers short, update feedback promptly and defer expensive work.                                     |
| Cumulative Layout Shift (CLS)   | 0.1                                | Reserve space for controls, images, video, embeds and late content. Match font fallback metrics.            |
| HTML                            | 100 KiB per document               | Keep repeated markup and embedded data small.                                                               |
| JavaScript and CSS              | 100 KiB JS and 64 KiB CSS per page | Use native HTML, scoped styles and small modules. Defer third-party code.                                   |
| Total page data                 | 1 MiB per page                     | Compress media, use responsive sources, subset fonts and lazy-load offscreen assets.                        |

The byte caps are local project budgets. Chromium counts decoded response bodies through the sampled interaction. Inline scripts and style blocks count toward their respective budgets and only once in the overall page total. The 320 px test uses 4× CPU slowdown, 150 ms latency and 1.6 Mbps download speed. The desktop run is unthrottled. Measurement starts before navigation and includes a one-second observation window after load. All routes require an LCP measurement.

For a new feature, write a test under `tests/quality/`. Reuse `checkAccessibility(page, info)` from `accessibility.js` after opening a dialog or displaying an error. Pass an interaction callback to `measurePage(page, route, interact)` from `measure.js`, then pass the result to `checkPerformance` from `scripts/quality.mjs`. Exercise each important interaction in a fresh test. Cover end-to-end journeys in `tests/browser/`.

These are synthetic regression checks. After launch, review field data for each metric at the 75th percentile separately on mobile and desktop using Search Console or Chrome UX Report when available. Check affected page groups after releases and record insufficient data as unknown. The [INP measurement guide](https://web.dev/articles/inp) explains why interactions in a lab run only cover part of a real visit.

### Manual review before handoff

[Automated tools cover only part of accessibility](https://www.w3.org/WAI/test-evaluate/tools/selecting/). Review applicable A and AA criteria for the complete task and record what was tested, any issues and outstanding checks.

- **Keyboard and assistive technology.** Navigate with Tab and Shift+Tab, activate controls, dismiss overlays and check focus restoration. Ensure sticky elements never cover focus. Use VoiceOver with Safari or NVDA with Firefox to check reading order, headings, names, states, instructions, errors and announcements.
- **Visual access.** Review both themes, forced colours, 200% text resizing, 400% zoom and 320 CSS pixel reflow. Check clipping and overlays after increasing text spacing. Meet 4.5 to 1 contrast for normal text and 3 to 1 for large text and essential UI graphics. Provide cues besides colour.
- **Input and feedback.** Prefer native controls. Meet the 24 by 24 CSS pixel target-size criterion or an applicable exception. Aim for 44 by 44 or larger. Offer alternatives to dragging. Label fields, help users correct errors and allow paste and password managers.
- **Media and motion.** Review alternative text in context. Provide captions, audio description and transcripts as applicable. Honour reduced motion, provide pause controls where needed and avoid flashing.
- **Responsiveness.** Try real device input, slow networks and long content. Check layout while resources load, modal states, delayed updates, and the slowest interactions. Confirm that important information remains available without JavaScript.

## Search and answer visibility

### Missing pages

`src/pages/404.astro` is the shared branded error page. Astro generates `dist/404.html`, which GitHub Pages serves for missing URLs. Its canonical URL is fixed to `/404.html` and its indexing setting excludes it from discovery files. Keep its recovery links functional without JavaScript. Check the page with `pnpm design-check /404.html`, `pnpm accessibility-check /404.html`, `pnpm performance-check /404.html` and `pnpm deployment-check`.

### Service and location pages

The shared service catalogue provides the six service names, IDs and descriptions. `src/data/service-details.js` supplies the individual page content and package references. `src/data/location.ts` and `src/data/us-states.ts` define the supported country, city and state routes and their local business guidance. `src/data/service-locations.js` records remote service availability and individually reviewed service-location articles.

`src/lib/service-markets.ts` generates a static page for every available combination of service and supported location, including the USA country pages. It uses the reviewed entry when one exists and otherwise combines the location's existing practical guidance with service-specific advice from `src/data/service-location-guidance.js`. The shared service layout supplies deliverables, packages, FAQs and contact actions. The country-specific service pages link to the relevant city and state service pages, and the location overviews link directly to all available services. State city names without independent overview routes remain informational listings.

When adding a location, supply actual local customer needs and useful guidance in the location catalogue. When adding a service, keep the market availability, service details and location guidance aligned. To refine a service-location page, add an individually reviewed entry with its unique description, practical priorities, examples, FAQs and credible external sources where factual claims need support. Set `published: true` after reviewing the content and availability. Generated pages provide practical advice about remote services without creating unverified local business addresses or claims. Review their usefulness and follow Google's [doorway abuse guidance](https://developers.google.com/search/docs/essentials/spam-policies) and [structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).

The build checks every required route, correct metadata and schema, direct links from location overviews, unique indexable titles and descriptions, and reachability. It generates the sitemap and supplementary text index from the audited pages. Run `pnpm deployment-check` for publication and discovery changes, and use the focused design, accessibility and performance checks for representative country, state and city templates. Market coverage describes remote digital service delivery. Indexing decisions remain with search engines.

### Blog publication

Articles use Astro Content Collections with Markdown in `src/content/blog/` and images in `src/assets/blog/`. Start with the [article template](docs/blog/article-template.md) and follow the [authoring and publication guide](docs/blog/authoring-guide.md) for SEO, AEO, GEO, accessibility and factual review.

Keep `draft: true` until a real author and editor have reviewed the content. A publication requires valid metadata, a unique slug and a publication date at or before the build date. Set `draft: false` after approval. Run `pnpm test`, `pnpm deployment-check` and the focused design, accessibility and performance commands for `/blog/` and the affected article route. Use `pnpm fixture-check` to validate the populated blog templates without introducing test articles into the live site. A scheduled article becomes public only after an eligible build.

The blog lists 12 articles per page, newest first. `/blog/` holds the newest and earlier ones continue at `/blog/page/2/` onwards, so each page stays short on mobile and within the HTML budget as the blog grows. `src/lib/blog-pages.js` sets the page size and routes, and the build checks that every published article is listed once. The blog index automatically becomes indexable when the first eligible article is published. Article routes, RSS at `/rss.xml`, sitemap and llms.txt use the same publication selection.

Every feature goes through an automated build check and a human review of the content. These are project requirements for SEO, AEO and GEO. They cannot guarantee rankings, featured answers or citations.

### Publication checklist

1. **Choose the audience and question.** Give each public URL a distinct purpose. Improve an existing page when it already addresses that need. Keep temporary and utility pages out of the index with `indexable: false`. Never put secrets or private material in a static build.
2. **Write the answer.** Use a descriptive H1 and a short, self-contained opening paragraph marked `data-answer`. Identify the subject explicitly. Follow it with useful detail, original examples, limitations and a logical heading hierarchy. Use lists and tables when they help readers.
3. **Check the evidence.** Cite primary sources near consequential claims. Verify names, prices, service areas, metrics and permissions. For editorial content, show the real author and meaningful publication or revision dates. Keep related schema consistent with visible facts. Only add specialised types when supported by real content.
4. **Make it discoverable.** Supply a distinct, accurate title and description. Link from relevant public pages with descriptive anchor text and real `href` values. Use trailing slashes for page URLs. Keep important content available without scripts, with useful image alternatives, explicit media dimensions and transcripts for essential audio or video.
5. **Verify the feature.** Run `pnpm deployment-check` for publication and discovery changes, and run the focused checks that cover the page’s layout and behaviour. Check the built page on narrow screens, in both themes and with keyboard input. Review layout shifts, responsiveness and media weight. Check schema extensions with the [Schema.org validator](https://validator.schema.org/) and applicable [Google rich results tests](https://search.google.com/test/rich-results). Automated checks cannot judge whether an answer is useful or true.

### Adding a public page

Use the shared layout. The layout supplies `main`. The following example is test content only.

```astro
---
import SiteLayout from '../layouts/SiteLayout.astro';

const page = {
  indexable: true,
  title: 'Design services | SK Visual Studio',
  description: 'Explore graphic, video and website design for businesses and professionals.',
};
---

<SiteLayout page={page}>
  <h1>What does SK Visual Studio design?</h1>
  <p data-answer>SK Visual Studio designs graphics, videos and websites.</p>
</SiteLayout>
```

The four section destinations currently use heading-only placeholders in `src/pages/[section].astro`. When adding a dedicated section page, exclude its path from the placeholder generator. Keep the shared navigation entry. Give completed pages accurate public metadata and visible content. When adding home page content, update the empty-main test and make the home page indexable before publishing linked pages. See [the isolated test site](tests/fixtures/src/pages/index.astro) for a working example. Test routes stay outside the production site.

### How the checks work

- `src/lib/search.js` and `SearchHead.astro` create canonical URLs and indexing directives. Public pages also receive descriptions, Open Graph and Twitter card metadata, and a JSON-LD graph linking the organisation, website and page. Pages without a featured image share `public/social-card.png`. The organisation entry uses `public/logo.png` and the profiles in `src/data/brand.js`. Article sitemap entries carry their publication or revision date.
- Maintain the confirmed Google Business Profile URL, review link, service countries and hours in `src/data/brand.js`. The home and Contact pages present the business details in static HTML. The organisation graph identifies the same Maps listing and its contact availability, and the supplementary text index includes the listing when a visible public page links to it. The studio delivers services remotely and has no public business address, so use `Organization` and its service areas.
- `scripts/search-integration.mjs` runs `scripts/discovery.mjs` on every HTML file after Astro builds it. Missing or conflicting metadata, missing image alt attributes, invalid page structure, duplicate titles or descriptions, broken page links and unreachable public pages fail the build. The browser suite checks the public answers with JavaScript disabled.
- `pnpm build` produces `dist/robots.txt`. Once there is public content, it also writes `sitemap.xml` and a supplementary `llms.txt` from the audited URLs and visible answers. Inspect these files with `pnpm preview`. The development server skips the production build hook.
- The default production origin is `https://skvisualstudio.com`, also listed on the Google Business Profile. Run `SITE_URL=https://studio.example pnpm verify` to test an origin override.

Crawlers can fetch pages to read [noindex directives](https://developers.google.com/search/docs/crawling-indexing/block-indexing). The wildcard rule allows search crawlers and does not opt out of training crawlers. [OpenAI documents independent controls](https://developers.openai.com/api/docs/bots) for those purposes. The supplementary text index is optional. [Google's guidance for AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) focuses on useful, accessible content and ordinary search fundamentals.

## Contributing

Read [AGENTS.md](AGENTS.md) before editing. Share it with ChatGPT when working outside the repository. Codex uses it directly and the Claude and Gemini entry files reference it.

Write tests alongside implementation. Before handoff, run `pnpm test` and the focused checks covering the change. Fix failures and rerun the affected checks until they pass. Use `pnpm verify` for the full local suite when requested. The local pre-push hook runs the same unit suite and blocks a push on failure. Use the command router for extra local checks when needed. Only a human may push. Use the configured human Git author and committer, with no co-authors.
