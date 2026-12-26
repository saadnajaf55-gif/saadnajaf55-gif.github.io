# SK Visual Studio contributor instructions

These rules apply to ChatGPT, Codex, Claude, Gemini and any other assistant working in this repository.

## Git

- Work locally. Never push, publish or deploy.
- Commit only when asked. Check both `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT` first. Use the configured real human identity for both. If it is missing, automated or ambiguous, stop before committing and ask the owner. Never invent or override an identity.
- Use a single human author. Omit all co-author trailers, AI attribution and generated-by lines.
- Run `pnpm test` before handing off changes. The pre-push hook and the GitHub Actions test job also run only `pnpm test`. Keep the hook enabled. The Pages build requires the unit test job to pass.
- Preserve existing work. Keep credentials, local environment files and build output out of Git.

## Implementation and testing

1. Write tests alongside each change. Cover new behaviour, regressions and relevant failure cases as you implement them.
2. At the end, run all tests for the change, including the full unit suite. Diagnose and fix failures, then rerun the affected checks and confirm the suite passes.
3. Cover pure logic with Vitest in `tests/unit`, build and configuration integration in `tests/integration`, and browser interactions and rendered output with Playwright in `tests/browser`. Check both themes, keyboard access and narrow viewports when reviewing UI changes.
4. Run other checks locally on demand. Use `pnpm design-check <path>` for layout and rendered UI, `pnpm accessibility-check <path>` for accessibility, `pnpm performance-check <path>` for performance, `pnpm fixture-check` for the isolated browser fixtures, and `pnpm deployment-check` for production build and discovery. Supply affected routes or representative routes for the templates under review. Use `pnpm verify` when a full local run is requested. Report what ran and any failures or gaps.

## Architecture

- Use static Astro, JavaScript ES modules, Tailwind CSS and pnpm. Follow the structure in [README.md](README.md). Keep JavaScript type-checked with JSDoc where needed.
- Apply SOLID through small modules with a single responsibility. Compose components and keep their inputs narrow. Keep pure logic independent of browser APIs. Pass dependencies into reusable functions and preserve existing contracts when extending them.
- Use the shared layout, theme control and CSS tokens. Honour the system preference until a visitor makes a choice. Keep the site usable when storage is unavailable.
- Follow the brand and accessibility guidance in the README. Keep the home page below the shared header empty until content is requested.

## Design and artwork

- Before any design or artwork task, consult `/Users/janshair/Business Setup/Clients/sk-visual-studio/branding/final/`. Check the current `documents/sk-visual-studio-brand-spec.json` and matching artwork. Ignore superseded versions in `documents/archive/`.
- Preserve the approved artwork and match its variant to the surface. Use the supplied navy-and-coral and white-and-coral compact SVGs for the header. Give the home link the accessible name “SK Visual Studio”. Keep necessary assets in the repository so builds are portable.
- Every design must work on mobile, tablet and laptop screens in both light and dark modes. Check intermediate widths and both sides of responsive breakpoints. Test manual theme changes and system preferences, with no overflow, clipped content or unreadable controls.

## SEO, AEO and GEO for every feature

- Review each change for search engine optimisation (SEO), answer engine optimisation (AEO) and generative engine optimisation (GEO). Follow the [publication checklist](README.md#search-and-answer-visibility) and update tests alongside the implementation.
- Use `SiteLayout` and make an explicit indexing decision. Public pages need unique metadata, one visible H1, a concise visible `<p data-answer>` and crawlable links from the public site. Keep key information in static HTML. Exclude placeholders and utility pages deliberately. Never use exclusion to silence a failed public page check.
- Write for the visitor's question. Identify the entity, explain the answer in context and support material claims with evidence. Keep sources, dates, authorship and schema accurate. Never invent business details, testimonials or results.
- For interactive features, preserve meaningful HTML without JavaScript, descriptive links, accessible media and mobile performance. Avoid hidden search content and thin duplicate pages.
- Extend shared metadata and discovery code with tests. Never hand-edit generated files. Check the rendered HTML and verify factual accuracy. Use `pnpm deployment-check` for on-demand checks of indexing, metadata, discovery or the production build. Report any remaining editorial or technical limitations.

## Accessibility and performance for every feature

- Target WCAG 2.2 Level AA across complete journeys, including empty, loading, error and interactive states. Follow the [accessibility and performance checklist](README.md#accessibility-and-performance).
- Start with native semantic HTML. Preserve skip navigation, logical keyboard order, visible and unobscured focus, labels, contrast in both themes, zoom, reflow and reduced motion. Include keyboard and screen reader review of new workflows.
- Add Playwright tests for each new state or interaction. Use `checkAccessibility` on opened controls and feedback states. Add representative performance tests with `measurePage` and `checkPerformance` for new interactions. The shared suite covers theme changes and opening the mobile menu.
- Keep the primary content in the initial HTML. Reserve layout space, optimise responsive media, keep the LCP resource eager and minimise client JavaScript. Stay within the shared budgets in `scripts/quality.mjs`.
- Use the focused commands when reviewing affected layouts, interactions and performance locally. Use `pnpm fixture-check` when reviewing shared layout or audit changes against the isolated site. Fix regressions at their source. Document any budget changes and their evidence. Report manual checks, outstanding axe review items and lab results separately from observed field data. Never infer conformance from a passing automated scan.
