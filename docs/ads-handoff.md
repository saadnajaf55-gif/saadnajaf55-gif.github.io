# P0 launch checklist

**Hold spend pending owner sign-off.** See the [Phase 3 inventory](ads-phase-3.md) for the live build and unpublished draft. Use [the setup and event reference](ads-readiness.md), [CRM migration and test procedure](crm-upgrade.md) and [private policy review](privacy-review.md) together.

| Area                                                      | Status                           | Release condition                                                                                                                     |
| --------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Shared measurement, event taxonomy and receipt validation | Implemented and tested locally   | Simulated tags and receipts only. The site does not contain a live container.                                                         |
| Consent and campaign capture                              | Implemented and tested locally   | Test live vendor network behaviour for each choice, including withdrawal.                                                             |
| Legal routes and form notices                             | Implemented and tested locally   | Three noindex pages show operational facts. Review the final wording before release.                                                  |
| CRM extension and recovery                                | Implemented and tested locally   | Verify the owner migration and existing submissions on a restricted copy before enabling v2.                                          |
| Google accounts, GTM tags and Ads conversion actions      | Draft consent controls saved     | Complete the destination tags with verified identifiers. Check the two Ads actions and avoid duplicate imports.                       |
| Business and privacy disclosures                          | Awaiting legal review            | Confirm identity, privacy contact, provider and transfer arrangements, retention, rights, dates, scope, cancellation and other terms. |
| Actual tag delivery, paid attribution, CRM row and email  | Awaiting production verification | Confirm Tag Assistant, DebugView, Ads diagnostics, one row and one notification per authorised test.                                  |
| Manual accessibility review                               | Outstanding                      | Check screen reader announcements, focus, forced colours, zoom and mobile interaction. Review axe contrast and table header items.    |
| Offline and enhanced conversions                          | Outside P0                       | Leave disabled. Review separately before considering an upload.                                                                       |

## Release sequence

- [ ] Confirm the business and legal details. Approve the actual notices and consent evidence process.
- [ ] Prepare an isolated CRM and test inbox. Verify idempotent migration and the old and new payloads.
- [ ] Validate the GTM workspace and granular consent, with no request to a denied destination. Check no automatic form capture or personal URLs.
- [ ] Verify the two saved actions and the deduplication identifiers. Choose only one Ads conversion source for each lead. Keep secondary events out of bidding.
- [ ] Back up the production workbook. Upgrade and verify Apps Script first. Enable the new website payload only after that succeeds.
- [ ] Verify a signed-out customer journey, denied submission, matching reference and email, optional WhatsApp handoff and retry. Compare website events with the Sheet.
- [ ] Check the published site, confirm the settings match the approved privacy wording, and record sign-off before spending.

## Local verification

Astro diagnostics passed. The final build audited 1,181 pages, including 1,177 indexable pages. The final unit, integration and three-browser suites passed 113, 4 and 273 tests respectively. The focused design, accessibility, performance, fixture and deployment checks passed. The fixture suite ran 190 cases and skipped 25 outside the fixture scope. The measurement tests used intercepted services and the local Apps Script harness.

The full pnpm verify run took 2.6 hours for its quality stage. It recorded 14,201 passes, four skips and two failures, so the command exited unsuccessfully. On the 320 px Canberra paid advertising page, theme switching took 472 ms against a 200 ms budget. On the 320 px Texas SEO page, the heading rewrapped after the font arrived, producing a layout shift of 0.220 against a 0.1 budget. The service layout now preloads its display font. Both cases passed five consecutive isolated reruns on the new build. Canberra INP was 32 ms on every rerun, and Texas CLS peaked at 0.041. The full quality stage was not repeated on the revised build.

These are local lab values. Review the axe contrast and table-header items manually, including the booking dialog and package comparison tables. Screen-reader checks and field performance remain open. No live Google service, customer record or email delivery was tested.

## Files

New files include .env.example, apps-script/Crm.gs, src/components/CookieSettings.astro, src/layouts/PolicyLayout.astro, src/pages/{privacy-policy,cookie-policy,terms-and-conditions}.astro, src/lib/measurement/{consent,attribution,events,runtime}.ts and the four ads, migration and policy guides in docs. New tests are tests/unit/measurement.test.js, tests/browser/measurement-helper.js, tests/browser/measurement.spec.js and tests/quality/measurement.spec.js.

Updated files include README.md, docs/contact-enquiries.md, .github/workflows/deploy-pages.yml, apps-script/Code.gs, src/layouts/{SiteLayout,ServiceLayout}.astro, src/components/{BookingDialog,ContactForm,MarketServices,PackageCard,SiteFooter,SocialLinks}.astro, src/data/footer.js, src/lib/{contact-form,copy-message}.ts and src/styles/site.css. Existing tests updated include tests/browser/{booking,footer,search,service-pages}.spec.js, tests/integration/search-build.test.js, tests/support/apps-script.js and tests/unit/{enquiries,footer}.test.js. The package style extraction keeps the page under 100 KiB. The footer and booking changes also address cross-browser focus and touch target tests.
