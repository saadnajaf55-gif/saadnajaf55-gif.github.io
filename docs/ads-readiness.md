# Google Ads readiness and owner checklist

**Hold campaign spend.** This is a local implementation. Use the checklist below to verify the account, deployment, privacy review and real delivery before launch. The website has no built-in Ads or GA4 account IDs. No campaign, offline upload, enhanced conversion or live tag is created by the code.

## Flow and configuration

SiteLayout provides CookieSettings, the booking dialog and the shared footer. The contact and meeting forms use the same request and receipt validation. The consent module is the only loader for GTM. Tag Manager owns all vendor tags. The website never adds a second Google tag, a tracking iframe or a pre-consent fallback pixel.

| Build variable     | Owner action                                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| PUBLIC_ENQUIRY_URL | Keep the verified Apps Script web app HTTPS /exec URL. Use a separate test web app for testing.                                                      |
| PUBLIC_CRM_VERSION | Leave empty for the existing eight-field POST. Set to 2 only after the migration and updated web app are verified.                                   |
| PUBLIC_MEASUREMENT | Leave empty to disable GTM. Set to enabled only after review.                                                                                        |
| PUBLIC_GTM_ID      | Public GTM web container ID. Invalid or absent IDs disable loading.                                                                                  |
| PUBLIC_VALUETRACK  | Optional comma-separated subset of campaignid,adgroupid,keyword,matchtype,device,network,creative. Empty allows all seven. Unknown keys are ignored. |
| SITE_URL           | HTTPS canonical origin. Production uses https://skvisualstudio.com.                                                                                  |

See [.env.example](../.env.example). The GitHub Pages build reads repository variables. Static output must be rebuilt when these change. Never put the spreadsheet ID, inbox, credentials or private settings in the site. The browser requires a production build served on the canonical origin, explicit configuration and permission. A dev server, normal loopback preview and default tests cannot load GTM. A configured preview on the canonical origin is a real deployment for this purpose. Keep test variables empty. Browser tests simulate activation on loopback and intercept external requests.

## Consent and attribution

The first visit with measurement or CRM v2 enabled presents equal Accept all and Reject all buttons and separate analytics and advertising choices. Closing the prompt without choosing keeps tracking off for the page. Use Cookie settings in the footer to revisit decisions. When tracking is disabled the footer shows that state. No JS means no tag loading or optional attribution. A Global Privacy Control signal or Do Not Track value of 1 suppresses both purposes. This conservative rule is independent of location. No IP geolocation or fingerprinting is used.

The browser stores the choice, UTC epoch milliseconds and policy version under sk-visual-studio:consent. Expiry is 180 days. Increment policyVersion after material changes. Rejection is remembered too. Storage failure limits persistence to the current page. The record is local, replaceable and not a central audit trail. Retain approved text and release versions separately. Assess whether a consent log or managed CMP is necessary before launch. Do not collect visitor identities for consent evidence by default.

A grant enables the relevant tags. Analytics maps to analytics_storage. Advertising maps to ad_storage and ad_user_data. Ad personalisation remains denied for every choice. The page queues all four denied defaults before the GTM bootstrap, then sk_consent with the current states, then sk_ready. No GTM request precedes permission. The container must implement the consent template below. Withdrawal suppresses future events, removes applicable browser records, attempts to expire accessible Google cookies and signals GTM. It cannot undo prior transmission, erase third-party cookies or cancel an in-flight request. Audit the live container for automatic background requests. If it cannot stop denied activity on the current document, keep it disabled until resolved.

Only advertising permission allows reading or storing campaign data. On the landing page the parser accepts gclid, gbraid, wbraid, utm_source, utm_medium, utm_campaign, utm_id, utm_term, utm_content and the configured ValueTrack keys. Duplicate keys, oversized queries, malformed codes, formula prefixes, email syntax, phone-like values and query delimiters are rejected. Use only approved non-personal campaign labels and keywords. Syntax checks cannot reliably distinguish a person's name from a keyword. Do not use customer names, search queries, audience identifiers or dynamic personal values in URLs. Do not use click IDs as GA4 dimensions.

First touch is the first permitted landing. Last non-direct is the latest valid tagged or external referral visit. Direct visits and same-origin navigation preserve it. The CRM uses last non-direct, falling back to first. A click ID takes precedence for source and medium (google and cpc), then UTM, then referring domain. Explicit campaign and keyword fields take precedence over utm_id and utm_term. Only the domain is retained from referrals. The page uses the canonical path for events and CRM. Before GTM starts, the browser replaces the address with the canonical path, known fragment and, only with advertising permission, validated current click IDs for Conversion Linker. The site suppresses GTM when a raw referrer contains a query, fragment or credentials. Never send the original page URL or referrer into custom fields. Verify Google tag network payloads in Preview.

The local campaign record expires after 30 days per touch. The selected package is kept in the tab for up to 24 hours. Expiry is enforced on use, not by a background cleanup service. The website records an explicitly selected service or page context. A target market is a page label, not the visitor's residence. Browser storage is best effort. A denied submission stays functional and sends only the type and denial status under v2.

## Event reference

The shared dataLayer is an output channel, not proof of delivery. All events carry page_type and canonical page_path. Optional fields reset to null on every event to prevent stale GTM values. service_id and service_name come from the catalogue. package_category is a slug and package_name is a plan label. market and location are page slugs. form_type is contact or meeting. cta_location describes the originating area. contact_method distinguishes form and WhatsApp. event_id is only the opaque submission UUID for confirmed leads. Never map input text, reference, email, phone, names, raw URL, form DOM, error text or click IDs to event parameters.

| Event                     | Trigger                                                           | Suggested treatment                                     |
| ------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------- |
| generate_lead             | Readable saved contact receipt matching the submission ID         | GA4 recommended event. Primary Ads candidate            |
| meeting_request_submitted | Matching saved meeting or consultation request                    | Custom. Primary Ads candidate, not a booked appointment |
| whatsapp_click            | Intentional direct chat link click, including manual continuation | Secondary. Automatic windows excluded                   |
| meeting_form_open         | Booking dialog opens                                              | Secondary                                               |
| contact_form_start        | First contact form input                                          | Secondary                                               |
| package_select            | Package link or category selected                                 | Secondary                                               |
| package_compare           | Comparison link activated                                         | Secondary                                               |
| view_pricing              | Packages page viewed                                              | Secondary                                               |
| view_service              | Individual service page viewed                                    | Secondary                                               |
| copy_whatsapp_message     | Clipboard write succeeds                                          | Secondary                                               |
| enquiry_submission_error  | Missing endpoint, uncertain result or server limit                | Diagnostic only                                         |
| enquiry_validation_error  | Invalid field or rejected input                                   | Diagnostic only                                         |

Only the two saved events are eligible for Ads-only consent. Analytics permission enables the full event set. For both lead events, the browser checks saved, the original submission ID and the reference format before emitting. It deduplicates in memory and in session storage for up to 24 hours (100 recent IDs). Retries reuse the ID. The CRM deduplicates independently. Use event_id as the Ads transaction ID. Multiple fresh submissions with different IDs are distinct requests. An email failure after a saved row still counts as a save.

An opaque or unreadable response is uncertain. Confirm with Google posts the same ID using the HTML fallback. It deliberately has no tracking or cross-window success signal. A hosted-only save can be missing from analytics. A later readable retry may confirm it. Reconcile the CRM against Ads before relying on volume. Never infer a conversion from the fallback click, a WhatsApp tab or a form button.

## Account setup and launch checklist

1. Create a GTM **Web** container for the website. Record the GTM ID and restrict publishing rights. Create a GA4 property and Web stream for the canonical origin. Record the G- measurement ID. Obtain the Google Ads account ID, Google tag AW- ID and one conversion label for each chosen action. Keep the G- and AW- IDs and labels inside GTM.
2. In GA4 Admin, link the intended Ads account under Product links. Verify the account association and permissions. Keep ad personalisation and Google signals off. Enable auto-tagging in Ads account settings. Verify redirects retain approved click IDs. For optional ValueTrack, use a final URL suffix such as `campaignid={campaignid}&adgroupid={adgroupid}&device={device}&network={network}&creative={creative}`. Add keyword and matchtype only for approved search campaigns. Avoid any free-text customer data.
3. In Google Ads Goals, create separate Website conversion actions for contact and meeting requests. Choose the lead category that matches each action, Count One, no invented value, and an owner-approved attribution window. Set saved contact and meeting requests as primary only if both should drive bidding. Keep other signals observational or secondary. Do not import the same GA4 events as additional Ads conversions. Do not use URL-based conversions or automatic form detection.
4. In GTM create Data Layer Variables for the four consent fields and event parameters above. Configure a custom consent template using the [GTM consent APIs](https://developers.google.com/tag-platform/tag-manager/templates/consent-apis). Grant write permission for the four consent types only. Use Consent Initialization for denied defaults and a separate custom event trigger on sk_consent for updates. Map the four variables into the template. Keep other tags off Consent Initialization, Initialization, All Pages, history and automatic click triggers. Example sandboxed template code for review in the GTM editor

```js
const setDefault = require('setDefaultConsentState');
const update = require('updateConsentState');
const states = {
  analytics_storage: data.analytics_storage === 'granted' ? 'granted' : 'denied',
  ad_storage: data.ad_storage === 'granted' ? 'granted' : 'denied',
  ad_user_data: data.ad_user_data === 'granted' ? 'granted' : 'denied',
  ad_personalization: 'denied',
};
if (data.defaults) {
  states.analytics_storage = 'denied';
  states.ad_storage = 'denied';
  states.ad_user_data = 'denied';
  setDefault(states);
} else {
  update(states);
}
data.gtmOnSuccess();
```

5. Use separate consent-gated triggers for each destination. Configure the GA4 Google tag on sk_ready with required analytics_storage, once per page. Disable enhanced measurement, automatic form and outbound-link capture and automatic user-provided data. Set page_location from the canonical origin plus page_path, blank page_referrer and disable automatic page views. Send one explicit page_view with the clean path after analytics permission. Check the page-view trigger fires once even when preferences change. Add GA4 event tags for the table using exact event names, analytics_storage required and only the approved parameters. Keep event_id out of registered custom dimensions.
6. Configure an Ads Google tag and Conversion Linker on sk_ready with additional ad_storage and ad_user_data requirements. Use once per page and keep cross-domain linking and URL passthrough off. Avoid duplicate linkers if the Google tag already handles linking. Configure Ads conversion tags for the two exact saved events with their own labels and event_id as Transaction ID. Require both advertising permissions. Do not enable remarketing, enhanced conversions or user-provided data. Verify that Google tag destinations are isolated and that no linked destination starts under the wrong consent choice.
7. Complete the [privacy review](privacy-review.md) and [CRM upgrade](crm-upgrade.md) before opting in. Set the GitHub Actions repository variables under Settings → Secrets and variables → Actions → Variables. Build a restricted test copy first with a test Sheet, inbox and GTM workspace. Keep production flags empty until the owner approves release. Do not paste test credentials in a public build.
8. Verify GTM Preview and Tag Assistant on an authorised origin. Inspect Consent Initialization, sk_consent, sk_ready, then every interaction. Test reject, analytics only, advertising only, both and withdrawal. Check Network for blocked destinations and no PII in URLs, payloads or headers. Test an invalid endpoint, blocked GTM, blocked popup and a failed notification. Verify the number of leads matches readable receipts. Use a new browser profile to test first visit and re-open a saved choice.
9. Verify GA4 DebugView with debug mode limited to the test session. Inspect the page path, event names and approved parameters. Check Ads conversion diagnostics for the correct labels, consent state and transaction IDs. Confirm there are no duplicate imports, automatic conversions or invented values. Do not use fake clicks to claim successful Ads attribution. Check actual attribution separately with authorised campaign traffic.
10. Verify both forms with the owner using the [manual procedure](crm-upgrade.md). Check the Sheet, inbox, reply-to and WhatsApp handoff. Review server errors and compare saved references against measured counts. Test privacy withdrawals and retention handling. Publish only after independent owner approval. Record the date, versions and screenshots without personal information.

A portable container export would require actual account-specific destinations and consent checks. Use the reviewed setup above and export the real workspace after validation. No unvalidated JSON import is supplied.

### Official references

- [Basic consent mode](https://developers.google.com/tag-platform/security/concepts/consent-mode), [consent implementation](https://developers.google.com/tag-platform/security/guides/consent), [data layer](https://developers.google.com/tag-platform/tag-manager/datalayer) and [Tag Assistant verification](https://developers.google.com/tag-platform/security/guides/consent-debugging).
- [GA4 events](https://developers.google.com/analytics/devguides/collection/ga4/reference/events), [PII safeguards](https://support.google.com/analytics/answer/6366371), [Ads linking](https://support.google.com/analytics/answer/9379420), [auto-tagging](https://support.google.com/google-ads/answer/3095550) and [ValueTrack](https://support.google.com/google-ads/answer/6305348).
- [Conversion Linker](https://support.google.com/tagmanager/answer/7549390) and [transaction IDs](https://support.google.com/google-ads/answer/6386790).
