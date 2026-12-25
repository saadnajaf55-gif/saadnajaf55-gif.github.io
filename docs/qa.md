# SK Visual Studio search audit — 24 December 2026

Scope covers English-language enquiries from Perth, Western Australia, on [skvisualstudio.com](https://skvisualstudio.com/). The commercial target is [AI SEO in Perth](https://skvisualstudio.com/services/seo-ai-search/perth/). SK Visual Studio delivers the service remotely. The baseline uses commit `8af4eb1` and the live site. The revised [Perth overview](https://skvisualstudio.com/services/perth/) is local.

## Search baseline

The [Search Console page report](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fskvisualstudio.com%2F&time_granularity=DAY&breakdown=query&country=aus&num_of_days=28&compare_date=PREV&page=!https%3A%2F%2Fskvisualstudio.com%2Fservices%2Fseo-ai-search%2Fperth%2F) used Web, Australia, all devices and the last 28 days compared with the previous 28. The requested windows were 25 November–22 December and 28 October–24 November. The chart showed data only from 17–22 December, including in the three-month view. The comparison displayed zero earlier impressions and clicks. Earlier CTR and position are undefined. This short baseline predates the 23 December rewrite.

| Priority and intent | Observed query | Current impressions | Clicks | CTR | Average position | Decision |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 1. Commercial AI SEO | ai seo perth | 22 | 0 | 0% | 92.9 | Monitor the existing service page after recrawl. High confidence in the URL match. |
| 2. Same service | ai search optimisation perth | 7 | 0 | 0% | Unknown | Retain the existing explanation. Low sample. |
| 3. Website visibility | website ai optimisation perth | 4 | 0 | 0% | Unknown | Monitor for a clearer buyer question. Low sample. |
| 4. Generative search | generative search optimisation perth | 1 | 0 | 0% | Unknown | Retain the GEO explanation. Low sample. |

The [exact-query Pages report](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fskvisualstudio.com%2F&time_granularity=DAY&breakdown=page&country=aus&num_of_days=28&query=!ai%20seo%20perth) showed one URL, with 17 desktop, four mobile and one tablet impression. The page total was 34 impressions, zero clicks, 0% CTR and position 91.8. These are Australian impressions and averages. Perth city rankings and completed enquiries remain unverified. Compare equivalent complete periods after Google recrawls the updated page, tracking clicks, impressions, CTR, average position and qualified enquiries where available.

The [90-day Western Australia Trends comparison](https://trends.google.com/trends/explore?date=today%203-m&geo=AU-WA&q=ai%20seo%20perth,ai%20search%20optimisation%20perth,website%20ai%20optimisation%20perth,generative%20search%20optimisation%20perth&hl=en) used Web Search, all categories and four search terms. Relative averages were 1, 0, 0 and 0 in table order. Related queries and the 12-month exact comparison lacked sufficient data. A [broader 12-month comparison](https://trends.google.com/trends/explore?date=today%2012-m&geo=AU-WA&q=ai%20seo,ai%20search%20optimisation,local%20seo,ai%20seo%20perth&hl=en) showed averages of 1, 0, 15 and 0 respectively. “AI SEO services” appeared in Top and Rising for AI SEO. Its Australian Search Console query returned no data. Keep it as a hypothesis. [Google Trends explains relative values](https://support.google.com/trends/answer/4365533).

## Decisions and index status

The service page already answers who delivers AI SEO, where and how. Its six FAQs cover the work, measurement, packages, remote delivery and ranking uncertainty. The [AI search guide](https://skvisualstudio.com/blog/get-business-in-ai-search-answers/) and [Australian service page](https://skvisualstudio.com/services/seo-ai-search/australia/) link directly to it. The [City of Perth source](https://www.perth.wa.gov.au/businesses/small-business-advice) supports the sector examples. The examples describe potential work. Google’s [AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) favours original evidence. A documented Perth project with permission and measured outcomes would give buyers stronger evidence.

The overview previously said “helps businesses in Perth help customers”. The local revision gives a direct answer and matching description through `src/data/location.ts` and `src/components/MarketServices.astro`. The regression test in `tests/browser/service-pages.spec.js` failed on the old answer and passed on the new one. The local answer reads “SK Visual Studio helps Perth businesses get enquiries through websites, local marketing and AI search optimisation. We work remotely across Australia.”

Search Console showed delegated ownership of the HTTPS URL-prefix property and inherited generative AI control **Include**. Each inspected URL returned “URL is on Google” and “Page is indexed”. Googlebot smartphone fetched each successfully, with crawling and indexing allowed. Google selected the inspected URL in each case, matching the declared canonical. The discovery field showed “Temporary processing error” for sitemaps.

| URL inspection | Last crawl | Referring page |
| --- | --- | --- |
| [Perth AI SEO](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fskvisualstudio.com%2F&id=MDTg2b32YpkKhJD9MW4ORw) | 21 December | /services/local-marketing/perth/ |
| [Perth overview](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fskvisualstudio.com%2F&id=XNEv2jZ8vsDCFbN2ryffQA) | 19 December | /services/australia/ |
| [AI search guide](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fskvisualstudio.com%2F&id=ZhlLfuTKqI-K9pTDvQD70w) | 20 December | HTTP version of the guide and /blog/schema-markup-small-business/ |

## QA checklist

Local evidence comes from `pnpm deployment-check`, focused Chromium checks and inspection of `dist`. Live evidence comes from public HTTP GET and HEAD requests, Chrome and Search Console. The four pages above form the browser sample.

| Check | Result | Evidence |
| --- | --- | --- |
| 1. Sitemap | PASS | Local and live XML each contained 1,163 unique HTTPS URLs. All local destinations exist. All four live pages returned 200 and appeared once. |
| 2. Robots | PASS | Root [robots.txt](https://skvisualstudio.com/robots.txt) returned 200, allows crawling and identifies the HTTPS sitemap. |
| 3. Indexing | PASS | Four live pages returned index, follow and large previews without X-Robots-Tag. The build excluded the error page. A missing live path returned 404. |
| 4. Canonicals | PASS | Four exact HTTPS canonicals matched the sitemap and internal destinations. The slashless Perth service URL redirected once with 301. |
| 5. Titles | PASS | The build checked uniqueness. The live Perth service title is “AI SEO Perth \| AEO & GEO Services \| SK Visual Studio”. |
| 6. Descriptions | PASS locally | The revised overview description matches the visible answer. Production still serves the earlier wording. |
| 7. H1 | PASS | Each sampled page has one main H1. |
| 8. Heading hierarchy | PASS | Service sections use H2s and nested H3s. The overview groups service headings under its section heading. |
| 9. Alternatives | PASS | Decorative logo images have empty alt text, the home link has a name and guide images have descriptive alternatives. |
| 10. Structured data | PASS locally | JSON-LD parsed and matched the build audit. The service identifies Perth in Australia and the studio as provider. The revised overview WebPage description matches the answer. Rich-result eligibility remains unverified for this run. |
| 11. Internal links | PASS | The overview, guide and Australian service page link to the Perth service. The no-script browser tests followed the overview and guide links. |
| 12. Broken links | PASS for sample | All 215 local same-origin link and asset references resolved, including checked anchors. The City of Perth link opened in Chrome after a scripted request returned 403. |
| 13. Images | PASS | Guide hero uses eager loading and reserved dimensions. Below-fold images use lazy loading. The sampled pages passed the asset budgets. |
| 14. Core Web Vitals | NOT VERIFIED for field data | Search Console reported insufficient mobile and desktop usage over 90 days. Lab checks passed separately. |
| 15. Mobile | PASS | Reflow and keyboard checks passed at 320, 768 and 1280 CSS pixels. Visual review covered the overview at 320 dark and 1280 light. |
| 16. HTTPS | FAIL | HTTPS succeeded. HTTP GET and HEAD returned 200 directly for the Perth service page. Enable [Enforce HTTPS in GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) and verify the redirect. |
| 17. Slugs | PASS | Existing readable trailing-slash paths and the original canonical destinations were retained. |
| 18. Social images | PASS | The shared PNG and guide WebP returned 200. The build checked preview URLs and alt metadata. |
| 19. Search Console | FAIL for sitemap submission | The [submitted sitemaps table](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fskvisualstudio.com%2F) was empty. The [public sitemap](https://skvisualstudio.com/sitemap.xml) works. Submission requires separate authorisation. |
| 20. Text index | PASS | [llms.txt](https://skvisualstudio.com/llms.txt) returned 200. All 1,163 local page links matched the sitemap. The local overview entry carries the revised answer. |

## Verification

- `pnpm deployment-check` passed with zero Astro errors or warnings, 79 unit tests, three integration tests and three search tests across 1,164 HTML documents. Comparing 157 market overviews showed only the Perth description and answer changed among the checked titles, descriptions, answers, canonicals and links.
- `pnpm design-check` passed 19 browser journeys and 24 reflow checks. `pnpm accessibility-check` passed 36 checks with no outstanding axe review attachments. The two Perth journeys passed in Chromium, Firefox and WebKit.
- The local keyboard review followed the Perth service link, opened the booking dialog and returned focus with Escape at both widths. WhatsApp requests were blocked during the review. The accessibility tree was reviewed. A live screen-reader session remains unverified.
- `pnpm performance-check` passed 12 lab checks across the four pages. Maximum sampled LCP was 508 ms, INP 144 ms and CLS 0.068. These are local measurements.

The working tree contains the revision and this report. Account settings, sitemap submission and indexing requests require independent authorisation.
