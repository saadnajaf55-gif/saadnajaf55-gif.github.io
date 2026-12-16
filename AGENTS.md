# SK Visual Studio contributor instructions

These rules apply to ChatGPT, Codex, Claude, Gemini and any other assistant working in this repository.

## Git

- Work locally. Never push, publish or deploy.
- Commit only when asked. Check both `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT` first. Use the configured real human identity for both. If it is missing, automated or ambiguous, stop before committing and ask the owner. Never invent or override an identity.
- Use a single human author. Omit all co-author trailers, AI attribution and generated-by lines.
- Run `pnpm verify` before handing off changes. Every future human push must pass a fresh verification. Keep the pre-push hook enabled and never bypass checks.
- Preserve existing work. Keep credentials, local environment files and build output out of Git.

## Test-driven development

1. Write a failing test for each new behaviour or bug. Run it and check that it fails for the intended reason.
2. Implement the smallest change that passes. Refactor while keeping tests green.
3. Cover pure logic with Vitest in `tests/unit`. Cover interactions and rendered output with Playwright in `tests/browser`. Check both themes, keyboard access and narrow viewports for UI changes.
4. Run `pnpm verify` and report any failures or checks you could not run.

## Architecture

- Use static Astro, JavaScript ES modules, Tailwind CSS and pnpm. Follow the structure in [README.md](README.md). Keep JavaScript type-checked with JSDoc where needed.
- Apply SOLID through small modules with a single responsibility. Compose components and keep their inputs narrow. Keep pure logic independent of browser APIs. Pass dependencies into reusable functions and preserve existing contracts when extending them.
- Use the shared layout, theme control and CSS tokens. Honour the system preference until a visitor makes a choice. Keep the site usable when storage is unavailable.
- Follow the brand and accessibility guidance in the README. Keep the initial home page empty apart from the sun button until more content is requested.
