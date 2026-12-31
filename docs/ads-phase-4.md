# Google Ads P0 Phase 4 · CRM migration and lead reliability

**The CRM is tested locally and is not ready for production.** Nothing here has run on Google. The next step is the owner-approved [rehearsal on isolated Google services](crm-upgrade.md#1-rehearse-on-isolated-google-services). See the [project status](ads-handoff.md) for the wider plan.

## Starting state, 31 December 2026

- main matched origin/main at 9866a2b. Phase 3 (0d84126) and four later commits had been pushed and [deployed](https://github.com/saadnajaf55-gif/saadnajaf55-gif.github.io/actions/runs/52988210379). They added package enquiry forms, forms on service pages, numbered blog pages and a shared confirmation dialog, so some Phase 3 notes describe an older site.
- Five public routes returned HTTP 200 with no container ID, no CRM v2 marker and no Tag Manager reference in the HTML. The live form still sends the original eight fields.
- The migration existed and was tested for the simple case only. No preflight, sales setup or rollback detail existed.

## Review findings

Each finding was reproduced on the inherited code before it was fixed.

| Severity | Finding                                                                                                                                   | Result now                                                                                  |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| High     | One row added by hand with a date and no email made every new enquiry fail. Thirty such rows blocked the form as rate limited             | Hand-added rows no longer block enquiries                                                   |
| High     | With CRM v2 on, a visitor whose clock ran over five minutes fast, or whose campaign expired while sending, had the whole enquiry rejected | Only the unusable campaign visit is dropped. The enquiry is saved                           |
| High     | If Google saved a row but its response was lost, a retry confirmed the enquiry and no notification was ever sent                          | The script looks for the row and sends the notification in the same request                 |
| Medium   | Migration added columns before checking for conflicts, so a refused migration still changed the tab                                       | All checks run first. Columns and headings are applied as one update                        |
| Medium   | A brief Google failure while reading the CRM headings saved the enquiry without attribution, with no trace                                | Headings and enquiries are read together. A failure saves nothing and the visitor can retry |
| Medium   | Notification status was written to a remembered row number, so sorting or inserting rows could mark the wrong enquiry                     | The row is found again by submission ID                                                     |
| Medium   | Retrying failed notifications held the lock for the whole run, so new enquiries could time out                                            | Each notification takes its own lock, and the run stops at the daily quota                  |
| Medium   | Reloading a paid landing page replaced the campaign name, ID and keyword with the click ID alone                                          | The same click keeps its original details and time                                          |
| Medium   | Visiting a numbered blog page erased a permitted campaign                                                                                 | The saved choice is respected there                                                         |
| Medium   | The package columns could show an earlier package click instead of the package on the form                                                | The package on the form is recorded                                                         |
| Low      | Phone numbers pasted with non-breaking spaces or invisible direction marks were rejected                                                  | They are cleaned before validation                                                          |
| Low      | A meeting request with very long contact details could exceed the 600-character limit and be refused                                      | The repeated contact lines are left out of the message. They have their own columns         |
| Low      | Failures left nothing in the execution log                                                                                                | Fixed messages without visitor details                                                      |
| Low      | The live workbook’s address was in this public repository                                                                                 | Removed from the guide. It remains in Git history, so check link sharing                    |

The existing validation, honeypot, fixed recipient, literal-text writes, consent rules, event names and receipt matching were sound and are unchanged.

## Decisions

- **Refuse, never repair.** Migration only fills blank headings that have nothing below them. Anything else stops for the owner, because the script cannot know what unexpected data means.
- **Reports show positions and counts.** Owners can share a report without exposing a customer.
- **The enquiry comes first.** A campaign with an impossible date is dropped. A malformed or unexpected field is still rejected, because the website never sends one.
- **Email stays inside the lock.** This keeps one enquiry to one attempt. A busy period can make a visitor wait or retry, and the retry reuses the same ID.
- **Sales setup is separate.** Migration.gs holds the essential work and Sales.gs the optional formatting, so a formatting problem cannot affect enquiries.
- **No new permissions and no uploads.** The manifest is unchanged. AR is reserved for a future import.

## Architecture

The website posts to Code.gs, which validates the fields, takes the script lock, checks for the same submission ID, applies the limits, saves one row, then attempts one email. Crm.gs validates the tracking field and maps it to J:AR. A request can only reach doPost. The [exact schema](crm-upgrade.md#schema), [preflight states](crm-upgrade.md#read-the-preflight-report), [migration procedure](crm-upgrade.md#2-migrate-production), [notification recovery](crm-upgrade.md#notifications), [sales columns](crm-upgrade.md#work-the-sales-columns) and [rollback](crm-upgrade.md#3-roll-back) are in the owner guide. [Consent and attribution rules](ads-readiness.md#consent-and-attribution) are in the readiness guide.

## Test evidence

All results are from 31 December 2026 on one computer, using dummy data, simulated Google services and intercepted network requests. They do not verify Google Sheets, Apps Script, Gmail, Tag Manager, GA4 or Ads.

| Check                                | Result                                                                                              |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| pnpm test                            | 188 passed, up from 120. The 13 earlier enquiry tests pass unchanged                                |
| pnpm deployment-check                | Passed. Type checks clean, 188 unit, 4 integration and 3 search tests, 1,187 pages audited          |
| Full browser suite                   | 432 passed across Chromium, WebKit and Firefox                                                      |
| pnpm accessibility-check             | 67 passed on five routes                                                                            |
| pnpm performance-check               | 23 passed on the same routes                                                                        |
| pnpm design-check                    | 105 passed on the same routes                                                                       |
| pnpm fixture-check                   | 190 passed, 37 skipped as outside the fixture scope                                                 |
| Removing 17 safeguards one at a time | Tests caught 16. The other guard was redundant and was removed, and its remaining bound was checked |

The five routes are /, /contact/, /packages/, /services/branding-design/london/ and /blog/page/2/. The full pnpm verify run was not repeated because its quality stage covers every page and takes hours. No page layout or styling changed.

The rehearsal covers blank, legacy, migrated, partial and conflicting tabs, grids of 9 to 60 columns, formulas, long and multilingual text, international numbers, each notification status, repeated IDs, a rejected update, a lost response, a simultaneous edit and a submission during migration. Tests live in `tests/unit/crm-migration.test.js`, `tests/unit/enquiry-reliability.test.js` and `tests/browser/attribution.spec.js`.

Screen reader, contrast and table header reviews are still outstanding from earlier phases.

## Known limitations

- Google’s real append, lock, protection, filter and email behaviour is unverified. The rehearsal must confirm it.
- If Google saves a row after the script has already looked for it, the row stays SENDING with no email. The preflight counts these rows for review.
- Reloading the page after an unconfirmed enquiry starts a new one, because the browser stores no enquiry details. This can leave two rows for one person.
- If staff correct a contact detail while the visitor is still retrying, the visitor sees an unconfirmed message. The original row is safe.
- Numbered blog pages and the error page sit outside the measured path format. An enquiry sent from one is recorded as denied with no campaign. Changing the format would also need a GTM change.
- X:Z describe the last non-direct visit. An ad click followed by a visit from another site leaves the click ID only in First touch.
- The Google confirmation page is not measured, so CRM rows can exceed measured conversions.
- The overall limit of 30 enquiries in ten minutes protects the inbox, and a flood of spam could also block real visitors for that time.

## Before production

1. Approve and complete the isolated rehearsal, and fix any difference it reveals.
2. Confirm the workbook, its sharing and the current script and deployment versions.
3. Complete the [privacy review](privacy-review.md), including access, retention and deletion.
4. Follow the production procedure. Keep PUBLIC_CRM_VERSION unset until its ninth step.

**Next recommended phase.** Run the isolated rehearsal. Google Ads account verification and GTM preview testing can proceed separately. Landing pages and spending come after both.
