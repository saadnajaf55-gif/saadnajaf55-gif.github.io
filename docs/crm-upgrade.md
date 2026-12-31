# Owner procedure for CRM v2

This is the reference for the enquiry schema, migration, sales setup and rollback. [Phase 4](ads-phase-4.md) records the review and test evidence. [Contact enquiries](contact-enquiries.md) covers the first installation.

Keep PUBLIC_CRM_VERSION empty until the deployed web app accepts the tracking field and the tab is migrated. Get the owner’s approval before creating Google resources, sending email or touching the live workbook. Nothing in this repository changes Google by itself.

## Script files

| File                                       | Purpose                                                                                | Needed for       |
| ------------------------------------------ | -------------------------------------------------------------------------------------- | ---------------- |
| Code.gs, Crm.gs, Confirmation.html, Config | Receive, validate and save enquiries. Config comes from `prepare-enquiries.mjs`        | Every deployment |
| Migration.gs                               | checkCrm\_ (read-only preflight) and migrateCrm\_                                      | Every migration  |
| Sales.gs                                   | setupSalesPipeline\_ adds dropdowns, formats, protection and views. Needs Migration.gs | Optional         |

Owner functions end in an underscore, so the web page cannot call them and the editor’s Run menu hides them. To run one, add a temporary file containing `function runOnce() { return checkCrm_(); }`, run it, read the execution log, then delete the file. Delete it before deploying a new version.

Use one Apps Script project per workbook. The lock that keeps enquiries and migrations apart covers a single project. A second project writing to the same tab would bypass it.

## Schema

Row 1 holds these exact headings. A:I are the original columns. J:AR are the CRM extension.

| Column | Heading               | Column | Heading               | Column | Heading                          |
| ------ | --------------------- | ------ | --------------------- | ------ | -------------------------------- |
| A      | Submission ID         | P      | Campaign name         | AE     | Package category                 |
| B      | Reference             | Q      | Campaign ID           | AF     | Selected package                 |
| C      | Submitted (UTC)       | R      | Ad group ID           | AG     | Target market                    |
| D      | Name                  | S      | Keyword               | AH     | Location                         |
| E      | Email                 | T      | Match type            | AI     | Attribution consent              |
| F      | Phone                 | U      | Device                | AJ     | Attribution timestamp (UTC)      |
| G      | Service               | V      | Network               | AK     | Lead status                      |
| H      | Message               | W      | Creative ID           | AL     | Qualified date                   |
| I      | Notification          | X      | GCLID                 | AM     | Proposal date                    |
| J      | Enquiry type          | Y      | GBRAID                | AN     | Won or lost date                 |
| K      | Original landing page | Z      | WBRAID                | AO     | Customer value                   |
| L      | Conversion page       | AA     | UTM parameters        | AP     | Currency                         |
| M      | Referring domain      | AB     | First touch           | AQ     | Lost reason                      |
| N      | Traffic source        | AC     | Last non-direct touch | AR     | Offline conversion import status |
| O      | Traffic medium        | AD     | Selected service      |        |                                  |

- The website writes A:AJ and sets AK to New. AL:AR start blank and only staff fill them. A request cannot set any sales, notification or import field.
- N:Z describe the last non-direct touch, or the first touch if there is no other. If someone clicks an ad and later returns from another site, the click ID stays in First touch and X:Z describe the later visit.
- Consent is granted, denied or unknown (an older form). Denied enquiries store only the type and that choice. Campaign values come from the visitor’s browser, so they are evidence and never proof.
- Values are stored as literal text, which stops formulas running in Sheets. Escape formulas before opening an exported CSV elsewhere.

## Read the preflight report

checkCrm\_ reads the tab and changes nothing. The log contains positions and counts, with no customer details, spreadsheet ID or inbox.

| State       | Meaning                                                | Next step                                                 |
| ----------- | ------------------------------------------------------ | --------------------------------------------------------- |
| blank       | The tab is empty                                       | Run setupEnquiries\_, then check again                    |
| legacy      | A:I match and J:AR are empty (schema 1)                | Ready to migrate                                          |
| partial     | Some CRM headings are missing, with nothing below them | Ready. Migration adds only the missing headings           |
| migrated    | All 44 headings match (schema 2)                       | Nothing to do                                             |
| conflict    | See blocking for the exact cells                       | Resolve by hand on a copy first. Never clear unknown data |
| unavailable | Wrong ID, tab or setting, or Google did not respond    | Fix the named setting or try again                        |

ready must be true before migrating. Warnings do not block. They count repeated IDs or references, rows without an ID and unresolved notifications. Resolve them separately.

migrateCrm\_ repeats these checks under the script lock and stops before writing if anything conflicts. It sends any extra columns and the headings to Google as one update, then reads the tab again and compares A:I. It never fills in old rows, deletes anything or undoes someone else’s edit. A second run makes no changes.

## 1. Rehearse on isolated Google services

Needs owner approval because it creates resources and sends test email. Use dummy data only. Never copy real enquiries.

- [ ] Create a private test spreadsheet with a tab named exactly **Sk Visual Studio Enquiries**. Share it with nobody else.
- [ ] Create a separate Apps Script project. Add every file in the table above, generate Config with `node scripts/prepare-enquiries.mjs`, and use the repository [manifest](../apps-script/appsscript.json) so the Sheets advanced service is on.
- [ ] Set the script properties SHEET_ID, SHEET_TAB_ID (the number after gid= in the tab’s address) and BUSINESS_INBOX (a test inbox you control). Authorise the project.
- [ ] Run setupEnquiries\_, then checkCrm\_. Expect legacy and ready.
- [ ] Deploy a test web app that runs as you and accepts anyone. Send several dummy enquiries from a local build with PUBLIC_ENQUIRY_URL set to the test address.
- [ ] Add dummy rows by hand, including a formula, a long message, an international number and a FAILED status. Save a copy of A:I for comparison.
- [ ] Type a note under column K. Confirm that migrateCrm\_ refuses to run and adds no columns, then clear the note.
- [ ] Run migrateCrm\_ twice. Expect migrated both times. Compare A:I and the row count with the copy.
- [ ] Send a legacy enquiry, then use a local build with PUBLIC_CRM_VERSION=2 to send one with advertising refused and one allowed. Check each row against the schema, the reference and one email each.
- [ ] Change one dummy row in column I to FAILED, run retryFailedNotifications\_ twice and confirm one email and SENT. A real mail failure is hard to cause on purpose, so record that it was tested locally only.
- [ ] Submit the same request twice with the same submission ID. Expect one row and one email.
- [ ] Run setupSalesPipeline\_ twice. Confirm there are no duplicates, a new enquiry still saves, and a second test account with edit access can change AK:AQ and nothing else. Check that each filter view shows the right rows, including rows with a blank status.
- [ ] Record the results and any difference from the local tests.

## 2. Migrate production

Each step needs the owner. Stop at the first unexpected result.

1. **Approve and record.** Note who approved it and when. Confirm the workbook, tab, web app address, current script version and deployment version. Review who can open the workbook and the script project.
2. **Back up.** Make a private copy of the workbook and export A:I. Open the copy and confirm the row count, then store it with the same access limits as the original. Save the current script files.
3. **Update the script files.** Add the new files to the **existing** project and regenerate Config. The live web app keeps running its deployed version.
4. **Check.** Run checkCrm\_. Continue only with legacy or partial, ready true and warnings understood.
5. **Deploy the compatible endpoint.** Choose Deploy → Manage deployments → Edit → New version. Editing the existing deployment keeps the address. Send one authorised test from the live form and check the row, reference and email.
6. **Migrate at a quiet time.** Ask staff to close the tab. Run migrateCrm\_, then checkCrm\_. Expect migrated. Compare A:I and the row count with the backup.
7. **Test the legacy form again.** Expect Legacy in J, unknown in AI and New in AK.
8. **Set up the sales columns** if wanted, after reviewing the lists below.
9. **Turn on the new payload** after separate approval. Set PUBLIC_CRM_VERSION to 2 in the GitHub repository variables and rebuild. This also shows the cookie choices to visitors, so finish the [privacy review](privacy-review.md) first.
10. **Verify and reconcile.** Send one enquiry with advertising refused and one allowed. Match every reference to one row and one email. Check for FAILED and SENDING daily for the first week.

## 3. Roll back

1. Clear PUBLIC_CRM_VERSION, rebuild and confirm the live form sends the original eight fields.
2. Leave the new script deployed. It accepts both payloads, and visitors with an open or cached page still send the new one. The older script rejects the new payload.
3. Leave the CRM columns and all rows in place. The legacy form works with a migrated tab. Never delete J:AR or paste an old backup over the live tab, because both lose new enquiries.
4. Run checkCrm\_ and reconcile column I with the inbox.
5. Restore the earlier script version only if the new endpoint itself is faulty, and only once cached pages have expired. Verify a legacy enquiry straight afterwards.

If migrateCrm\_ reports an error, run checkCrm\_ first. Legacy means nothing changed. Migrated means the update succeeded and only the response was lost. If it says A:I changed, someone edited the tab during the migration, so compare it with the backup and keep both sets of changes. To recover a damaged row, copy that row from the backup by its submission ID.

## Notifications

| Column I | Meaning                                                               | Action                                                                   |
| -------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| SENT     | Google accepted the message. Delivery is not guaranteed               | None. Check spam if it is missing                                        |
| FAILED   | The enquiry is saved and the message was refused                      | Fix the inbox, permission or quota, then run retryFailedNotifications\_  |
| SENDING  | The outcome is unknown because the script stopped at the wrong moment | Search the inbox for the reference. Mark SENT if found, or FAILED if not |

retryFailedNotifications\_ handles one row at a time, so new enquiries can still arrive. It stops when the daily email quota is used up, and a later run continues. Google does not offer exactly-once email, so never mark a row FAILED without checking the inbox. Never delete a submission ID to force a retry.

## Work the sales columns

setupSalesPipeline\_ needs a migrated tab and never writes cell values. It replaces any existing validation in AK:AQ and number formats in AL:AO. Existing values that break a rule are flagged by Sheets and kept.

| Columns | Setup                                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------ |
| AK      | New, Contacted, Qualified, Proposal sent, Won, Lost or Spam                                                              |
| AL:AN   | A real date, shown as yyyy-mm-dd                                                                                         |
| AO, AP  | A value of 0 or more, and USD, GBP, CAD, AUD or PKR                                                                      |
| AQ      | Suggested reasons: Price, Timing, Chose another provider, No response, Service not offered, Other. Other text is allowed |
| Tab     | Row 1 frozen, long text clipped, and views for new leads, open pipeline, won customers and notifications                 |
| Locked  | Headings, A:AJ and AR. Only the account that runs the function can edit them                                             |

- The currencies follow the five countries the studio serves. The lost reasons are suggestions. Edit both lists in Sales.gs to match how the studio works before running it.
- Google’s documentation does not say who can edit a protected range when no editors are named. Confirm it in the rehearsal, then add named staff under Data → Protected sheets and ranges.
- Use the filter views and avoid sorting the tab itself. The script finds rows by submission ID, so a sort is recoverable, but it can still confuse people working in the tab.
- Record only real values and dates. A qualified or won date needs a time and time zone before it can support an advertising import.

AR and the click ID columns are ready for a future Google Ads import of qualified and won leads. Nothing uploads today. Before building it, confirm the correct Ads account, consent, supported identifiers, matching rules, time zone, deduplication, conversion windows and approved values. Use separate qualified and won actions.

## Manual checks on the website

- Use a signed-out browser, a labelled test name and an inbox you control. Check the homepage form, /contact/, a package enquiry and a meeting request from a local service page. A meeting request is not a confirmed appointment.
- For campaign checks use invented labels, such as `/services/branding-design/london/?utm_source=google&utm_medium=cpc&utm_campaign=sample&campaignid=42`. Never use a real click ID.
- When a response is unreadable, retry without editing or choose Confirm with Google. Expect one row, one email and the same reference. Reloading the page starts a new enquiry. The Google confirmation page is deliberately unmeasured.
- Open WhatsApp only from the follow-up link and stop before sending a message.

See Google’s pages on [deployments](https://developers.google.com/apps-script/concepts/deployments), [quotas](https://developers.google.com/apps-script/guides/services/quotas), [locks](https://developers.google.com/apps-script/reference/lock/lock-service) and [writing values](https://developers.google.com/workspace/sheets/api/guides/values).
