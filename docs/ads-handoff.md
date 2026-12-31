# Project status and roadmap

**Hold measurement, CRM v2 and spend pending owner sign-off.** This is the central status page. Update it at the end of each phase and keep the detail in the linked guides.

| Guide                                         | Use it for                                                              |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| [Setup and event reference](ads-readiness.md) | Consent, attribution, events and build variables                        |
| [GTM, GA4 and Ads setup](ads-phase-2.md)      | Configuring tags, triggers and conversion actions                       |
| [Account inventory](ads-phase-3.md)           | What exists in GTM and GA4 and what is unpublished                      |
| [CRM owner guide](crm-upgrade.md)             | Schema, preflight, migration, notifications, sales columns and rollback |
| [CRM review and evidence](ads-phase-4.md)     | Phase 4 findings, decisions, test results and limitations               |
| [Contact form setup](contact-enquiries.md)    | First installation of the script and web app                            |
| [Privacy review](privacy-review.md)           | Open business and legal decisions                                       |

## Roadmap

| Phase                                   | Status                                                                       |
| --------------------------------------- | ---------------------------------------------------------------------------- |
| 1. Measurement, consent and attribution | Complete in code and deployed with every switch off                          |
| 2. Tracking integration and corrections | Complete in code and deployed with every switch off                          |
| 3. GA4 property and GTM draft           | Draft saved, 46 unpublished changes at the last check on 30 December 2026    |
| 4. CRM migration and lead reliability   | Verified locally on 31 December 2026. Google rehearsal awaits owner approval |
| 5. CRM rehearsal, then production       | Not started. Follow the [CRM owner guide](crm-upgrade.md)                    |
| 6. Ads account, GTM preview and publish | Blocked until the owner confirms the correct Google Ads account              |
| 7. Privacy and legal sign-off           | Outstanding. Needed before phases 5 and 6 go live                            |
| 8. Landing pages and first campaign     | Not started                                                                  |

## Waiting on the owner

- Approval to create the test spreadsheet, script, web app and inbox for the rehearsal.
- The workbook’s sharing setting. Its address was public in this repository’s documentation and remains in the Git history.
- The GA4 setting that allows ad personalisation, last seen on in 307 of 307 regions. The owner is handling it. Nobody has confirmed the change.
- Review of the GTM consent template. Read access to ga-disable-G-7FH9TR3R6X was added in Phase 3 without separate approval. Check it before publishing.
- The correct Google Ads customer account, tag ID and two conversion labels. An earlier session opened another business’s account, so leave that one alone.
- Business and legal details listed in the [privacy review](privacy-review.md).

## Current status

| Area                                              | Status                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Measurement, events and receipt checks            | Verified locally with simulated tags                                                  |
| Consent and campaign capture                      | Verified locally. Live vendor behaviour is untested                                   |
| CRM migration, recovery and sales setup           | Verified locally. Never run on Google                                                 |
| Live website                                      | Deployed at 9866a2b with measurement and CRM v2 off. Phase 4 changes are not deployed |
| GTM-WWQ23RZ7                                      | Published version is empty. Do not use the automatic container GTM-MBDGWDT4           |
| Tag delivery, paid attribution, CRM row and email | Awaiting production verification                                                      |
| Screen reader, contrast and table header review   | Outstanding                                                                           |
| Offline and enhanced conversions                  | Out of scope. Leave disabled                                                          |

## Release sequence

- [ ] Confirm the business and legal details. Approve the notices and the consent evidence process.
- [ ] Complete the CRM rehearsal, then the production migration with PUBLIC_CRM_VERSION still unset.
- [ ] Validate the GTM draft on an isolated origin for every consent choice, with no request to a denied destination, no automatic form capture and no personal URLs.
- [ ] Verify the two Ads actions and transaction IDs. Use one conversion source per lead and keep secondary events out of bidding.
- [ ] Turn on the CRM payload, then measurement, each with separate approval and its own check.
- [ ] Verify a signed-out enquiry, a refused choice, matching reference and email, the WhatsApp link and a retry. Compare website events with the tab.
- [ ] Record sign-off before spending.

## Earlier evidence

The Phase 1 pnpm verify run took 2.6 hours for its quality stage, with 14,201 passes, four skips and two failures. The Canberra paid advertising page exceeded the interaction budget and the Texas SEO page exceeded the layout shift budget, both at 320 px. The service layout now preloads its display font, and both pages passed five isolated reruns. The full quality stage has not been repeated since. These are local lab results. [Phase 3](ads-phase-3.md#local-evidence) and [Phase 4](ads-phase-4.md#test-evidence) hold the later results.
