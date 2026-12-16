# SK Visual Studio

A static Astro site built with JavaScript and Tailwind CSS. The home page contains one sun button. It switches between white and Midnight navy, follows the device setting on first visit and remembers a manual selection in this browser.

## Run locally

Use Node.js 22.12 or newer and pnpm 11.19.0. From the repository root, run the following once per checkout.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox webkit
git config --local core.hooksPath .githooks
```

Run `pnpm dev` and open the local URL shown in the terminal. The build needs no environment variables or external brand directories.

| Command             | Purpose                                                           |
| ------------------- | ----------------------------------------------------------------- |
| `pnpm dev`          | Start Astro with live updates                                     |
| `pnpm check`        | Check Astro templates and JavaScript                              |
| `pnpm test`         | Run the Vitest unit suite                                         |
| `pnpm build`        | Generate the static site in `dist/`                               |
| `pnpm preview`      | Serve the last build locally                                      |
| `pnpm test:browser` | Build and test in Chromium, WebKit and Firefox on local port 4323 |
| `pnpm verify`       | Run checks, unit tests, the production build and browser tests    |
| `pnpm format`       | Format source, tests, documentation and scripts                   |

## Project structure

The layout and testing conventions follow the FinTaxTech website. This project has its own assets, theme and dependencies.

| Path                               | Responsibility                                                       |
| ---------------------------------- | -------------------------------------------------------------------- |
| `src/pages/`                       | Map URLs to pages and compose layouts                                |
| `src/layouts/SiteLayout.astro`     | Own the HTML document and restore saved preferences before paint     |
| `src/components/ThemeToggle.astro` | Render the button, handle input and synchronise its accessible state |
| `src/lib/theme.js`                 | Resolve a selection against the system preference                    |
| `src/styles/site.css`              | Define Tailwind tokens, the dark variant and page defaults           |
| `src/assets/brand/`                | Keep the supplied Focus Frame PNG available for future pages         |
| `tests/unit/` and `tests/browser/` | Test logic and production browser behaviour                          |

The absence of `data-theme` on the root element means the browser follows the system, including live changes. An explicit selection sets the attribute to `light` or `dark` and saves it under `sk-visual-studio:theme`. If storage is blocked, the selection lasts for the current page. Use Tailwind's `dark:` variant for theme-specific styling.

## Brand guidance

Follow SK Visual Studio brand specification 1.0, dated 16 December 2026 (`sk-visual-studio-brand-spec.json`).

- Use Midnight navy `#17273D` on white `#FFFFFF` and reverse them for dark mode. Reserve Coral `#CB543E` for accents and Warm paper `#F4F3F0` for supporting surfaces.
- Use Manrope for body copy and controls, and Source Serif 4 for display headings. The CSS defines the font stacks. Add licensed font files when visible copy is introduced.
- Preserve the complete Focus Frame lockup and “Driving Value Through Visuals.” tagline. Allow a minimum visible width of 320 px plus one coral square of clear space on each side. Use a white field for the full-colour PNG. Leave the browser favicon at its default until a compact mark is approved.
- Target WCAG 2.2 AA. Preserve visible keyboard focus and accessible control names. Use rounded 2 px outline icons on a 24 px grid.

## Contributing

Read [AGENTS.md](AGENTS.md) before editing. Share it with ChatGPT when working outside the repository. Codex uses it directly and the Claude and Gemini entry files reference it.

Write the failing test first, implement the change, then refactor. Run `pnpm verify` on the latest changes before every push. The local pre-push hook runs this command and blocks a push on failure. Only a human may push. Use the configured human Git author and committer, with no co-authors.
