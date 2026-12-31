# Private policy review draft

**Owner and legal review required.** Keep this document outside the public site. The three noindex utility routes contain operational information and verified package facts. They are accessible by link. They do not contain unapproved legal terms, invented business details or claims of compliance. The owner must approve the public wording before publication and confirm which optional tools will actually run.

## Privacy policy draft for review

Phase 3 review remains open. The deployed site has optional measurement and CRM v2 off. The unpublished container includes consent controls and GA4 tags. GA4 still allows personalisation in all regions pending the owner’s change. Verify the regional setting separately from the denied tag signal. The proposed measurement payload includes approved page and service context, package, market, CTA, form type and an opaque submission UUID for a saved request. Treat that UUID as linkable to a CRM record. Confirm access, retention and removal procedures for it. Grant counters stay in memory and are excluded from destination parameters.

Keep names, email, phone, message, preferred time, field values, references, spreadsheet identifiers and private settings out of Google tags. Do not map raw URLs, referrers or campaign identifiers to GA4. With advertising permission the linker can see an approved click ID in the landing address. Verify the actual requests and storage before approval, including any automatic Google collection after withdrawal.

SK Visual Studio responds to enquiries and meeting requests using the details visitors provide. A request can include contact details, a service or package, a preferred contact time and a message. Google Apps Script validates the request and saves a reference and submission ID alongside it in a private Google Sheet. The studio receives an email notification. The visitor can choose to follow up on WhatsApp. The chat opens only when the visitor selects the follow-up link.

With permission, the site uses Google Tag Manager to activate Google Analytics and Google Ads measurement. Advertising permission allows campaign details to be linked to the enquiry. The studio uses this information to assess which campaigns bring enquiries. Form details are excluded from measurement events. The website does not require optional advertising permission to reply to an enquiry. Visitors may change cookie choices in the footer and contact the studio to ask about their information. Withdrawal stops future collection for that purpose. It does not automatically remove an existing CRM row.

Before approval, add the responsible legal identity, business and privacy contact, provider roles, actual processing countries and transfer safeguards, purpose-specific legal bases, retention and deletion schedules, relevant rights and complaint routes, effective date and update procedure. Confirm whether messages, backups and sales records have separate retention periods. Verify how requests are authenticated and answered. Review the hosting, Google and WhatsApp agreements and any other providers with access. A partner link is not evidence of a data-sharing relationship.

Phase 4 did not change what the website collects or sends. The script now writes fixed error messages to the Apps Script execution log, without names, contact details, messages or spreadsheet IDs. Include these logs when reviewing retention. The owner should also decide:

- Who can open the workbook. The enquiry tab sits in a shared CRM workbook, and anyone with access to that workbook can read every enquiry. A separate workbook would limit this.
- Whether the workbook’s link sharing is restricted. Its address appeared in this public repository’s documentation and remains in the Git history. The address alone gives no access if sharing is restricted.
- How to find and remove a person’s details on request, across the tab, the inbox, backups and any sales notes.
- Whether the script’s access is acceptable. It asks for all of the account’s spreadsheets and permission to send mail. Google’s narrower per-file permission only covers files the script created or was given through a file picker, so it would need a different setup. No permission was added in Phase 4.

## Cookie policy review

Check the live storage inventory against /cookie-policy/. Confirm actual cookie names, domains, lifetimes and renewal behaviour for each consent state. Check analytics retention and Google Ads conversion windows separately from browser expiry. The site uses a versioned consent choice, a theme setting and optional campaign, package and receipt records. Confirm whether the local record provides sufficient consent evidence. Decide whether to maintain separate evidence of policy versions and withdrawal. Test privacy signals and cross-tab changes.

Google's certified CMP requirements for publishers serving personalised ads are distinct from measuring an advertiser's website. This custom implementation is not certified. Review the applicable Google agreements and regional obligations before any launch. Consider an independently audited CMP where central proof, region-specific rules, vendor inventories or publisher integrations are required. Never introduce a second tag loader.

## Terms review

The published catalogue lists remote services, monthly prices plus VAT, a one-time setup fee, no minimum commitment, cancellation at any time and advertising spend paid directly to the platform. Confirm the contracting party, taxes, billing currency, payment timing, cancellation process and effective date, refunds, service scope, approvals, intellectual property, third-party costs, dispute handling and applicable law before drafting contractual commitments. Confirm whether terms differ by country or customer type. Do not infer company registration or jurisdiction from the partner or branding.

## Review sources

- UK [ICO storage and access guidance](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-the-rules-apply-to-online-advertising) and [European Commission data protection guidance](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/obligations_en). Ask counsel to assess the EEA, UK and Switzerland separately.
- US [California Attorney General privacy guidance](https://oag.ca.gov/privacy/ccpa), Canada [Office of the Privacy Commissioner consent guidance](https://www.priv.gc.ca/en/privacy-topics/privacy-for-businesses/appropriate-handling-of-personal-information/collecting-personal-information-and-consent/consent/gl_omc_201805) and Australia [OAIC collection notices](https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-5-app-5-notification-of-the-collection-of-personal-information). Check coverage, other state and provincial requirements and applicable Pakistan rules with local counsel. No legal determination is made here.
- Google [publisher CMP requirements](https://support.google.com/adsense/answer/13554116) and [GA4 cookie usage](https://support.google.com/analytics/answer/11397207).
