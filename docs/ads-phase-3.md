# Google Ads P0 Phase 3

**Hold measurement, CRM v2 and spend.** This is a recorded account check and a local implementation review. See the [setup guide](ads-phase-2.md) for field mappings and the [event reference](ads-readiness.md) for the website contract.

## Verified deployment

On 30 December 2026 both Pages runs completed successfully. The [Phase 2 run](https://github.com/saadnajaf55-gif/saadnajaf55-gif.github.io/actions/runs/52850226006) deployed 26e89f2, following [a39a3a4](https://github.com/saadnajaf55-gif/saadnajaf55-gif.github.io/actions/runs/52847639611). After the interruption, the [newer Pages run](https://github.com/saadnajaf55-gif/saadnajaf55-gif.github.io/actions/runs/52925330816) succeeded for 783ec4e, the article update now on main. The seven public routes passed the same checks again after the newer run. The grant counters and deliberate WhatsApp click check are local changes awaiting an authorised release.

PUBLIC_GTM_ID matches GTM-WWQ23RZ7. PUBLIC_ENQUIRY_URL matches the existing Apps Script endpoint. PUBLIC_MEASUREMENT, PUBLIC_CRM_VERSION and PUBLIC_VALUETRACK were unset. The workflow uses https://skvisualstudio.com.

The home, Contact, Packages, Texas SEO service and three policy routes returned HTTP 200 and the expected canonicals. Policy pages use noindex, follow. Cookie settings reported optional tracking off. There was no data layer, CRM v2 marker or attempted third-party request in the passive browser check. No enquiry was submitted.

## External account inventory

The accessible account had no matching property under the studio name or either domain variant. With owner approval, the new SK Visual Studio property uses America/New_York, USD, Business & Industrial, 1–10 employees and Generate leads. The verified SK Visual Studio Website web stream for https://skvisualstudio.com has measurement ID **G-7FH9TR3R6X**. Enhanced measurement, Google Signals and user-provided data collection are off. GA4 reports no data received.

Google also provisioned GTM-MBDGWDT4 during stream creation. Keep the existing GTM-WWQ23RZ7 as the sole website loader. Do not install the suggested snippet. Advertising personalisation remains allowed in 307 of 307 regions in GA4. The owner will manage this setting under Admin → Data collection → Advanced settings to allow for ads personalization. Verify zero allowed regions before activation. [Property setup](https://support.google.com/analytics/answer/9304153) · [Enhanced measurement](https://support.google.com/analytics/answer/9216061) · [Signals](https://support.google.com/analytics/answer/9445345)

The Ads session opened a setup flow for another business. The studio’s account identity, currency, reporting zone, auto-tagging, existing tag, actions, links, duplicates, campaigns and verification status remain unverified. Confirm the correct customer account before changing settings. Use the two direct actions in [Ads setup](ads-phase-2.md#3-google-ads-actions). Both are Primary, Count One, with no assigned value. Use Submit lead form for contact and Contact for meeting requests, which are pending appointments. Keep duplicate imports, enhanced conversions, offline imports, audiences and remarketing off.

Use the Contact goal for a meeting request because the form records a request for follow-up, before an appointment is confirmed. Review both goals in campaign settings and check for duplicate actions. [Google Ads conversion goals](https://support.google.com/google-ads/answer/10995103)

## GTM draft

GTM-WWQ23RZ7 showed one accessible workspace with no prior changes, tags, triggers, custom variables or templates. Live version 1 is Empty Container. The existing workspace now has 46 unpublished changes including a dedicated Phase 3 folder. The editor exposed the existing workspace without a separate workspace creation control. Items are listed individually in the workspace.

- **29 user-defined variables**. Version 2 DLV · variables read analytics_storage, ad_storage, ad_user_data, ad_personalization, analytics_start, advertising_start, analytics_epoch, advertising_epoch, page_type, page_path, service_id, service_name, package_category, package_name, market, location, form_type, cta_location, contact_method and event_id. Current · variables read the four consent fields from skMeasurementConsent and the two counters from skMeasurementEpoch.analytics and skMeasurementEpoch.advertising. Constant · GA4 ID is G-7FH9TR3R6X. Constant · Origin is https://skvisualstudio.com. Clean · Page URL accepts only approved paths. Built-in Event is available.
- **One template and seven tags**. SK · Consent bridge uses write-only consent permissions. SK · Defaults sets all four types denied once per page on Consent Initialization. SK · Update reads the four Current values on SK · Consent changed (sk_consent) including withdrawal. Personalisation stays denied. The template overwrites only ga-disable-G-7FH9TR3R6X with read/write permission and no execution access. Its gaId input is unused. The revised template passed the withdrawal sandbox run.
- **Five GA4 tags**. SK · GA4 base and SK · GA4 · page_view share SK · GA4 start and fire once per page. Automatic page views, signals and personalisation are disabled in the base. The explicit view requires successful base setup. SK · GA4 · interactions uses Event for the ten allowed events. SK · GA4 · generate_lead and SK · GA4 · meeting_request_submitted use exact matching triggers and map the receipt UUID. All five require analytics_storage. The tags use Clean · Page URL and a blank page_referrer. Verify actual network values before release.
- **Eight custom triggers**. SK · Consent changed, SK · GA4 start and SK · Ads start, SK · GA4 · interactions and two receipt triggers per destination. Both start gates use sk_ready with their specific start flag. All destination gates require the clean origin, denied personalisation and matching queued and current grants. Ads requires both ad_storage and ad_user_data. The five event gates additionally compare the corresponding DLV and Current grant counters. Each receipt gate checks form_type and UUID v4 event_id.

The GA4 interaction trigger uses this exact list.

```text
^(whatsapp_click|meeting_form_open|contact_form_start|package_select|package_compare|view_pricing|view_service|copy_whatsapp_message|enquiry_submission_error|enquiry_validation_error)$
```

The other two events are generate_lead for contact and meeting_request_submitted for meeting. Every event supplies a fresh context with nulls for missing fields. Only a validated saved receipt supplies the UUID. Counters change only when their purpose changes, stay in memory and must never be sent to destinations.

The GTM template sandbox executed successfully for denied defaults, analytics only, advertising only, both and withdrawal. The analytics-only run included a contradictory personalisation grant. The code always sets ad_personalization to denied. These runs confirm execution, with state assertions and network checks still required in Preview.

## Destination work remaining

1. Confirm the owner’s regional setting and verify the two lead key events and optional custom dimensions in GA4 before any further account changes. Confirm the base and page view fire once and that the event map excludes personal details.
2. Add Constant · Ads ID and distinct Contact and Meeting labels only after verifying the customer account and actions. Use SK · Ads start for the Ads base. Confirm whether a separate Conversion Linker is needed. Use one tag per receipt with DLV · event_id as Transaction ID. Keep all other events out of Ads.
3. Verify the consent template in the editor and the complete draft in an isolated origin using test destinations and intercepted enquiries. Inspect every request in the browser and compare Tag Assistant, DebugView and Ads diagnostics. Stop if any denied destination receives traffic, if automatic collection captures fields or if a stale event survives withdrawal. Check tag background activity separately from site events. [Consent APIs](https://developers.google.com/tag-platform/tag-manager/templates/consent-apis)
4. Require [privacy approval](privacy-review.md) before activation. Separately complete the [Phase 4 checklist](crm-upgrade.md). Only an authorised future release can establish actual delivery, attribution, CRM rows and notifications.

## Local evidence

The local deployment check passed Astro diagnostics, 114 unit tests, four integration tests, the static build and three discovery checks. The 102 browser checks passed in Chromium, Firefox and WebKit combined. The earlier focused quality run passed 23 checks, followed by 49 accessibility and 17 performance checks with overlapping coverage.

The browser tests use an intercepted container and simulated receipts. The destination model checks page views, contact starts and saved contact events. No production data or conversions were sent.

| Choice             | Expected isolated result                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| No grant or reject | No vendor loader or attribution, form still works                                                          |
| Analytics only     | One page view and approved events, no Ads or campaign storage                                              |
| Advertising only   | Only eligible Ads receipts, no GA4, personalisation denied                                                 |
| Both               | One page view, eligible events and one Ads receipt per validated submission                                |
| Withdrawal         | Stop disallowed events, clear applicable storage and reject events from earlier grants even after re-grant |

Additional checks cover blocked storage, blocked scripts, invalid IDs, canonical origin, expiry, repeat navigation, privacy signals, delayed loading, repeated choices, duplicate submits, unreadable responses, hosted confirmation, retry, automatic handoff and deliberate WhatsApp clicks. The mock tests do not establish actual Google delivery or validate a live conversion.

The focused 320 px service lab runs reported LCP of 576 ms for Canberra and 572 ms for Texas, CLS of 0.0003 and 0.0365 respectively and 32 ms interaction latency on both. The automated accessibility checks reported no violations. Review unresolved contrast readings for overlays and non-text content and the comparison row-group headers with a screen reader. These results are local lab measurements.
