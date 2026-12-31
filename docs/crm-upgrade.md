# Owner procedure for CRM v2

The public website must keep PUBLIC_CRM_VERSION empty until the deployed web app accepts the optional tracking field. The old endpoint rejects additional fields. Never test with the live workbook or mailbox without explicit owner authorisation. The current deployment and data are untouched by repository changes.

## Prepare a restricted copy

Phase 4 can proceed independently of GA4 and GTM. Keep both public switches unset during preparation. Before any production change, record the owner’s approval and check each item against the procedure below.

- [ ] Restrict the test workbook, script and inbox. Back up the original rows, headers and script version and verify recovery.
- [ ] Confirm script properties and permissions. Migrate a copy twice, verify A:I and existing references, and compare J:AR with the schema. Check a legacy submission, a denied v2 submission and an advertising-approved submission.
- [ ] Verify attribution fields, one row and one notification per ID, retry after a lost response, and recovery from a mail failure. Check both forms and the hosted fallback.
- [ ] After separate approval, install the backwards-compatible endpoint first. Check legacy submissions before setting PUBLIC_CRM_VERSION to 2 and rebuilding. Verify both forms on the authorised origin.
- [ ] For rollback, clear PUBLIC_CRM_VERSION and rebuild first. Keep the compatible endpoint for cached clients. Preserve new rows and IDs, reconcile notifications and verify legacy saves before considering a script rollback.

1. Make a protected backup. For testing, create a separate private spreadsheet with an empty tab named exactly **Sk Visual Studio Enquiries** and use a dedicated test inbox. Use the test spreadsheet ID and tab gid in Script properties SHEET_ID and SHEET_TAB_ID. Set BUSINESS_INBOX to the controlled test address. Restrict editor access.
2. Use a separate Apps Script project. Install Code.gs, Crm.gs, Confirmation.html and the generated Config.gs from `node scripts/prepare-enquiries.mjs`. Use the repository manifest, enable the Google Sheets advanced service v4 and authorise Sheets and MailApp. Review [the existing setup guide](contact-enquiries.md). Keep recipient and other private settings in Apps Script. No spreadsheet trigger is needed.
3. Run setupEnquiries_ to initialise an empty tab. Check A:I against the current headers. On an existing tab verify the destination, permissions and empty J:AR range first, including formulas and hidden data. Stop if other data occupies the range. Keep the workbook free of simultaneous edits during migration.
4. In the owner editor use a temporary wrapper `function runOnce() { migrateCrm_(); }`. Run once, inspect the headers, run again and confirm no changes. Remove the wrapper. The function locks the script, checks the tab ID, name and A:I, extends grid capacity if needed, and adds only the missing header row for an empty J:AR. A matching schema is a no-op. Conflicts stop migration. Existing rows are not backfilled. Verify the row count and compare A:I to the backup. Never sort the live table during submissions.
5. On the test web app deploy a new version, executing as the owner, available to anonymous visitors. Test the old POST and the new one against the isolated copy. Check only one email and one row per submission ID. A legacy request remains valid. With no migrated headers the script preserves A:I and omits extensions. Confirm the full schema before enabling v2.
6. After approval, repeat the backup, script update and migration on the intended workbook. Edit the **existing** web app deployment with a new version to retain the URL. Check the old form first. Set the build variable PUBLIC_CRM_VERSION to 2 only after verifying the new endpoint. If rolling back, first restore an eight-field website and check it is live. Keep the compatible script until cached v2 pages expire. Do not delete columns or overwrite a live workbook from a backup.

## Schema

A:I stay Submission ID, Reference, Submitted (UTC), Name, Email, Phone, Service, Message and Notification. The server appends one RAW row under a lock and confirms the range before attempting mail. Retries compare the original fields and reuse the existing receipt. A retry cannot overwrite attribution or sales fields. Browser consent declarations and campaign values are unverified inputs. Do not use them as proof of payment or identity.

| Columns | Fields                                                                                                                                |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| J–M     | Enquiry type, original landing page, conversion page, referring domain                                                                |
| N–Q     | Traffic source, traffic medium, campaign name, campaign ID                                                                            |
| R–W     | Ad group ID, keyword, match type, device, network, creative ID                                                                        |
| X–Z     | GCLID, GBRAID, WBRAID                                                                                                                 |
| AA–AC   | UTM parameters, first touch, last non-direct touch as bounded JSON                                                                    |
| AD–AH   | Selected service, package category, selected package, target market, location                                                         |
| AI–AJ   | Attribution consent and attribution timestamp in UTC                                                                                  |
| AK–AR   | Lead status, qualified date, proposal date, won or lost date, customer value, currency, lost reason, offline conversion import status |

The optional tracking JSON is validated on the server. Only the type and denied consent are accepted without advertising permission. Unexpected fields, duplicates and sales values are rejected. A legacy submission has unknown consent. New rows start at New. Use New, Contacted, Qualified, Proposal sent, Won, Lost or Spam. Only authorised staff should update sales columns. Use ISO dates and real values and currency when known. Limit Sheet sharing and protect internal fields. RAW prevents formula execution in Sheets. Treat any exported CSV as untrusted and escape spreadsheet formulas before opening it elsewhere.

## Authorised manual verification

- Use a separate test build, controlled inbox and dummy phone. Label each test and record the reference. Check contact on the homepage and /contact/, and a consultation from a local service. Verify the service, meeting time, message and reply-to. A meeting request is not a confirmed appointment.
- Test in a signed-out browser. Reject all and submit. Check a single A:I row, denied in AI and no campaign fields. Then use a clean browser with an approved test URL such as `/services/branding-design/london/?utm_source=google&utm_medium=cpc&utm_campaign=sample&campaignid=42`. Grant advertising permission, follow a package link and submit from Contact. Verify the original and conversion paths, campaign fields and package. Do not use a real click ID in a test.
- Inspect the browser POST and redirects. A readable matching saved receipt should show a confirmation dialog. Open WhatsApp only by choosing its follow-up link. Verify the manual continuation link with blocked popups. Stop before sending a chat. When a response is unreadable, choose Confirm with Google or retry without editing. Check one row, one email and the same reference. The hosted fallback is deliberately unmeasured. Avoid reloading the form during a retry.
- Check column I. SENT means MailApp accepted the notification. FAILED means the row is saved. Investigate mail permissions and quotas and use the owner-only retryFailedNotifications_ function. For SENDING, check execution history and the inbox before changing status. Never resend a successful notification or delete a submission ID to force a retry.
- Review access, retention, deletion and data subject procedures with the owner. Before any future offline imports, confirm consent, account permissions, matching rules, supported identifiers, time zones, deduplication, conversion windows and approved reporting values. Use separate qualified and won actions with verified stage dates. Keep uploads and enhanced conversions disabled until a separate assessment and authorisation.

See [Google Apps Script deployments](https://developers.google.com/apps-script/concepts/deployments) and [Sheets RAW values](https://developers.google.com/sheets/api/reference/rest/v4/ValueInputOption).
