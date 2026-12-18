# Blog authoring and publication

Use Markdown and the [article template](article-template.md). Keep drafts and production content in `src/content/blog/`, with original optimised images in `src/assets/blog/`. The live blog is served at `/blog/` and its feed at `/rss.xml`.

## Prepare the article

- Identify the visitor's primary search intent, relevant natural search terms and the article's distinct purpose. Avoid competing articles answering the same question.
- Write for small business owners in clear British English. Use Pakistani examples where relevant and respect the service areas already established on our Services pages. Identify invented examples as illustrative.
- Start with a self-contained summary answering the main question directly. Explain the subject and business context, then use natural customer questions as headings where appropriate. Include practical steps, comparisons and original insights or documented experience when available.
- Support consequential claims with credible sources, preferably primary sources. Link descriptively to sources and relevant pages on our own site. Check pricing, dates, statistics, business details and authorship against reliable evidence. Never invent experience, results or testimonials.
- Avoid keyword stuffing, duplicated content and unsupported claims about rankings or AI citations.

## Front matter and article structure

| Field           | Requirement                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| `title`         | The visible article heading. Use `seoTitle` when the heading would exceed the search title limit.                   |
| `seoTitle`      | Optional distinct search title. The effective title, including the brand when it fits, is limited to 60 characters. |
| `description`   | Unique, accurate search description, 20–155 characters.                                                             |
| `summary`       | A self-contained, substantive answer of at least 20 characters.                                                     |
| `slug`          | Unique lower-case words separated by hyphens. Keep published slugs stable.                                          |
| `pubDate`       | Actual publication date written as a quoted `YYYY-MM-DD` date.                                                      |
| `updatedDate`   | Optional actual date of a meaningful revision, on or after publication.                                             |
| `author`        | Real human author name, or `SK Visual Studio` when the studio is genuinely the author.                              |
| `category`      | One of the six service category names below.                                                                        |
| `tags`          | Relevant topics, or an empty array.                                                                                 |
| `featuredImage` | Optional relative path to a local image in `src/assets/blog/`.                                                      |
| `imageAlt`      | Required descriptive alternative text when a featured image is supplied.                                            |
| `faqs`          | Optional useful additional questions and accurate answers.                                                          |
| `draft`         | Defaults to `true`. Set `false` only after factual and editorial approval.                                          |

The accepted categories are Branding & Design, Social Media & Video, Websites & Online Shops, Paid Advertising, Local Marketing, and SEO & AI Search. The schema uses the shared service catalogue to validate these values.

Start Markdown body headings at level two (`##`). The template renders the only H1, summary, dates, author, featured image, FAQs and consultation CTA. Use readable paragraphs, meaningful link text, accessible tables with descriptive column headings, and concise lists. Supply useful alternative text for body images, use local optimised images with reserved dimensions, and add captions when they clarify the content. The generated HTML makes table containers keyboard-scrollable.

Only include FAQs addressing genuine additional questions. Their answers are rendered visibly. The site emits BlogPosting and BreadcrumbList metadata. FAQ rich result markup is reserved for eligible sites under Google's [structured data guidance](https://developers.google.com/search/blog/2023/08/howto-faq-changes), so the studio's FAQs use visible semantic HTML.

## Review and publish

1. Copy the template, set the real metadata, and leave `draft: true` while preparing and reviewing the article.
2. Review factual claims and sources, authorship, images and permissions, accessibility, the title, description, summary and internal links. Confirm the article offers independent value and answers the question clearly.
3. After human editorial approval, use the actual publication date and set `draft: false`. Validate with `pnpm test` and `pnpm deployment-check` locally. Preview the rendered article and use `pnpm design-check /blog/ /blog/<slug>/`, `pnpm accessibility-check /blog/ /blog/<slug>/` and `pnpm performance-check /blog/ /blog/<slug>/` for the affected routes.
4. Use `pnpm fixture-check` when changing the article templates or shared Markdown pipeline. Verify image alternatives, keyboard access, tables, both themes and mobile reflow. Review any outstanding manual accessibility and metadata validation checks.
5. The production build automatically includes eligible articles in the blog index, related articles, RSS, sitemap and llms.txt. Drafts and articles with a publication date in the future have no public article route. A new build on or after a scheduled date is required for a future article to appear.

Automated checks validate structure, metadata and publication rules. Editorial quality and factual accuracy require human judgement.
