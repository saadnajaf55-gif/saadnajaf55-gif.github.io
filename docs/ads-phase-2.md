# SK Visual Studio · Google Ads P0 Phase 2

**Current decision: hold measurement and spend.** See the [Phase 3 inventory](ads-phase-3.md) for the latest account status. Build the configuration in stages, verify it against an isolated test origin, and stop before publishing. This guide uses the actual website contract. The [event reference](ads-readiness.md) describes the visitor journeys. The [owner migration guide](crm-upgrade.md) and [private review](privacy-review.md) are separate release checks.

## 1. GitHub Actions and live status

Historical baseline from 30 December 2026. [Repository variables](https://github.com/saadnajaf55-gif/saadnajaf55-gif.github.io/settings/variables/actions) and the [GTM workspace](https://tagmanager.google.com/?authuser=0#/container/accounts/6442008172/containers/330341908/workspaces/2) agree on the ID. The only version is Empty Container. Tags lists no configured tags. The accessible Analytics account picker returned no match for SK Visual Studio or skvisualstudio. This does not establish whether another account has a property. No Ads account or conversion identifiers were verified.

| Setting            | Observed                                         | Action                                                                                  |
| ------------------ | ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| PUBLIC_GTM_ID      | GTM-WWQ23RZ7, repository variable                | Keep it. The workflow reads vars, not secrets.                                          |
| PUBLIC_ENQUIRY_URL | Existing /exec URL matches both public forms     | Keep it.                                                                                |
| PUBLIC_MEASUREMENT | Unset                                            | Keep unset. A GTM ID alone cannot load GTM.                                             |
| PUBLIC_CRM_VERSION | Unset                                            | Keep unset. The old endpoint rejects the extended payload.                              |
| PUBLIC_VALUETRACK  | Unset                                            | Keep unset. The parser allows all seven supported keys if attribution is enabled later. |
| SITE_URL           | Fixed by build job to https://skvisualstudio.com | No separate variable needed.                                                            |

The [Pages run for a39a3a4](https://github.com/saadnajaf55-gif/saadnajaf55-gif.github.io/actions/runs/52847639611) was queued during inspection. The live homepage and Contact page returned HTTP 200 with the existing endpoint but no consent component, Cookie settings, privacy link or dataLayer. An isolated browser blocked external requests and observed no attempt to load GTM or other Google scripts. The earlier deployment cannot demonstrate live rejection, preference persistence or withdrawal. A later deployment with measurement disabled should have the footer control, an empty data-measurement attribute and an inactive settings dialog. A missing control is a deployment or runtime issue. An inactive control with the flag absent is expected. An empty GTM container is a separate account configuration issue.

## 2. GA4 first

1. Open [Analytics](https://analytics.google.com/). Check the account picker for the correct studio property and ownership. If absent, open Admin → Create → Property in the intended account, or create an account first. Set the reporting time zone and currency according to the business. Do not reuse the unrelated general-shops property. [Create a property and stream](https://support.google.com/analytics/answer/9304153)
2. Admin → Data collection and modification → Data streams → Add stream → Web. Use https://skvisualstudio.com and name it SK Visual Studio Website. Disable Enhanced measurement before creating it. If a matching stream exists, edit that stream. Copy the G- Measurement ID from stream details. Skip the manual installation snippet. [Find the ID](https://support.google.com/analytics/answer/9539598)
3. Under the stream, turn off Enhanced measurement, especially form interactions, automatic history page views, outbound clicks and site search. Under Configure tag settings review automatic event detection, user-provided data and cross-domain settings. Keep automated form collection, automatic user-data collection and cross-domain linking off. Enable email redaction and redact personal query keys such as email, name, phone and message as a backstop. Verify that URLs never contain personal data. [Enhanced measurement](https://support.google.com/analytics/answer/9216061) · [Redaction](https://support.google.com/analytics/answer/13544947)
4. Admin → Data collection and modification → Data retention. Start with two months of event data and disable resetting retention on new activity. Review this choice with the owner before extending it. It does not set CRM retention. Under Data collection keep Google signals off. Under the Ads link keep personalised advertising off. [Retention](https://support.google.com/analytics/answer/7667196?hl=en) · [Google signals](https://support.google.com/analytics/answer/9445345)
5. For a known office egress IP only, use Data streams → Web stream → Configure tag settings → Show more → Define internal traffic → Create. Set traffic_type to internal and use the verified IP or range. In Admin → Data filters set the internal exclusion to Testing. Verify the test filter name in Explore before activation. Activation permanently excludes matching future data. Skip if the office IP is unknown or shared with customers. [Internal traffic](https://support.google.com/analytics/answer/10104470)
6. Admin → Data display → Custom definitions → Create custom dimension. Use Event scope. Create Page type (page_type), Service ID (service_id), Service name (service_name), Package category (package_category), Package name (package_name), Market (market), Location (location), Form type (form_type), CTA location (cta_location) and Contact method (contact_method). Use GA4's built-in Page path for page_path. Keep event_id, click IDs and consent flags out of custom dimensions. [Custom dimensions](https://support.google.com/analytics/answer/14240153)
7. Admin → Data display → Events → Key events. Mark generate_lead and meeting_request_submitted. If absent, add the names as new key events without creating a derived rule or a duplicate event. Keep the other ten events observational or diagnostic. No default values. [Key events](https://support.google.com/analytics/answer/13128484)
8. Admin → Product links → Google Ads links → Link. Select the correct Ads customer account, confirm permissions, leave personalised advertising off and verify auto-tagging. Do not import either GA4 key event into Ads. Link only the intended account, especially when a manager account is available. [Link Ads](https://support.google.com/analytics/answer/9379420)

## 3. Google Ads actions

1. In the intended Ads account, check the account ID and which account owns conversion tracking. Admin → Account settings → Auto-tagging. Enable tagging of ad destination URLs. Do not start a campaign. [Auto-tagging](https://support.google.com/google-ads/answer/7688384?hl=en)
2. Goals → Conversions → Summary → Create conversion action. Choose Conversions on a website, enter skvisualstudio.com and select the correct Google tag as data source. Choose manual setup with code, then Use Google Tag Manager. Skip URL, form auto-detection and GA4 import options. Record the shared Google Ads tag ID (AW- followed by digits) and the distinct case-sensitive conversion labels. In a numeric-only Conversion ID field use the digits after AW-. [Website conversions](https://support.google.com/google-ads/answer/16560108) · [GTM conversion fields](https://support.google.com/tagmanager/answer/6105160)
3. Create these two actions. Set each to Primary, Count One, no assigned value, and data-driven attribution where available. Recommended initial windows for owner review are 30 days click-through, 3 days engaged-view and 1 day view-through where offered. Use actual lead-cycle evidence to adjust them. Neither request is a sale or a confirmed appointment.

| Action name                        | Category         | Event                     | Tag label              |
| ---------------------------------- | ---------------- | ------------------------- | ---------------------- |
| SK Visual Studio - Contact Enquiry | Submit lead form | generate_lead             | Contact label from Ads |
| SK Visual Studio - Meeting Request | Contact          | meeting_request_submitted | Meeting label from Ads |

4. Under Goals → Summary check each action's source and optimisation setting. Use one direct Ads tag per action. Exclude any duplicate GA4 imports from bidding and reporting totals. Keep WhatsApp clicks, copies and form openings in GA4 only. If a separate observation is ever needed, use Secondary and keep it outside custom bidding goals. Leave automatic user data, enhanced conversions, remarketing and offline imports disabled. [Primary and secondary](https://support.google.com/google-ads/answer/11461796) · [Count](https://support.google.com/google-ads/answer/3438531) · [Windows](https://support.google.com/google-ads/answer/3123169) · [Attribution](https://support.google.com/google-ads/answer/6259715)

## 4. GTM workspace configuration

Use the existing Web container GTM-WWQ23RZ7. Build in an unpublished workspace. GTM is the only tag loader. Keep GA4 and Ads as distinct destinations with separate permissions. Do not add the install snippet, a noscript iframe, a second container or an automatic page, form, history or click trigger. If the two Google tags are combined destinations, stop and separate them before testing.

### Variables

In Variables → User-defined variables → New, create the following. Use Data Layer Variable, Version 2, no default, for each key below. The exact name is **DLV ·** followed by a space and the key. For example, DLV · event_id reads event_id. In Preview compare each variable against the selected event's Data Layer tab. Missing or null context should never inherit a prior value.

- Consent fields: analytics_storage, ad_storage, ad_user_data, ad_personalization.
- Startup booleans: analytics_start, advertising_start. Grant counters: analytics_epoch, advertising_epoch.
- Event fields: page_type, page_path, service_id, service_name, package_category, package_name, market, location, form_type, cta_location, contact_method, event_id.

Create four **JavaScript Variable** items named **Current · analytics_storage**, **Current · ad_storage**, **Current · ad_user_data**, **Current · ad_personalization**. Their Global Variable Names are skMeasurementConsent.analytics_storage, skMeasurementConsent.ad_storage, skMeasurementConsent.ad_user_data and skMeasurementConsent.ad_personalization respectively. Use the current state as a second check on queued events. A missing value must fail the granted condition. Add Current · analytics_epoch and Current · advertising_epoch as JavaScript Variables reading skMeasurementEpoch.analytics and skMeasurementEpoch.advertising.

Create **Constant · GA4 ID**, **Constant · Ads ID**, **Constant · Contact label** and **Constant · Meeting label** with your verified G- ID, AW- ID and two labels. Use **Constant · Origin** = https://skvisualstudio.com. For an isolated preview use the exact test origin and separate test identifiers. Use **Clean · Page URL** as a Custom JavaScript variable returning only the approved origin and path.

```js
function () {
  var path = {{DLV · page_path}};
  return typeof path === 'string' && /^\/(?:[a-z][a-z0-9-]{0,79}\/){0,5}$/.test(path)
    ? {{Constant · Origin}} + path : undefined;
}
```

Check this variable on sk_ready and every event. It must never include a query, hash, click ID, raw referrer or form field. Do not use Page URL, Click URL, Click Text, Form Text, Form URL or DOM scraping. Use the built-in Event variable for the event name only.

### Consent template

Templates → Tag Templates → New. Name it **SK · Consent bridge**. Create checkbox field defaults and text fields analytics_storage, ad_storage, ad_user_data, ad_personalization. The existing gaId field is unused. Use the following sandboxed code. Give Accesses consent state write permission only for the four listed types, and Accesses global variables read/write access for overwrite only to the exact ga-disable-G-… property for this stream. For a test stream replace the literal key and its permission together. The template never sends a request. The GA4 opt-out switch is an extra safeguard for an already loaded tag. It cannot retract an earlier request.

```js
const setDefault = require('setDefaultConsentState');
const update = require('updateConsentState');
const setInWindow = require('setInWindow');
const analytics = !data.defaults && data.analytics_storage === 'granted';
const ads = !data.defaults && data.ad_storage === 'granted' && data.ad_user_data === 'granted';
const state = {
  analytics_storage: analytics ? 'granted' : 'denied',
  ad_storage: ads ? 'granted' : 'denied',
  ad_user_data: ads ? 'granted' : 'denied',
  ad_personalization: 'denied',
};
setInWindow('ga-disable-G-7FH9TR3R6X', !analytics, true);
if (data.defaults) setDefault(state);
else update(state);
data.gtmOnSuccess();
```

Test defaults, analytics only, ads only, both, missing variables and withdrawal in the template editor. Verify ad_personalization is always denied, even if the input says granted. Do not add a wait timer or use a Custom HTML gtag consent command. The site queues denied defaults before gtm.js, then sk_consent. Only a new purpose emits sk_ready. The current state may already have changed before GTM consumes the queue.

### Triggers and tags

Custom triggers are **Custom Event**, exact name except for the anchored interaction allowlist, Some Custom Events when conditions are shown. Use the two checks for each relevant consent type: both DLV and Current must equal granted. Require Current · ad_personalization to equal denied. Require Clean · Page URL to match the approved origin on destination triggers. All tag frequencies are in Advanced Settings. Add the specified additional consent checks even when a tag has built-in checks.

| Trigger name                         | Event and conditions                                                                              | Tag and configuration                                                                           | Frequency and additional consent                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| SK · Consent initialization          | Built-in Consent Initialization – All Pages, only inside the permission-loaded container          | SK · Defaults, SK · Consent bridge, defaults checked, no other inputs | Once per page, no additional check                  |
| SK · Consent changed                 | sk_consent, every change including withdrawal                                                     | SK · Update, same template, defaults unchecked, map all four Current variables   | Once per event, no additional check                 |
| SK · GA4 start                       | sk_ready, analytics_start equals true, analytics_storage granted                                  | SK · GA4 base, Google tag, Constant · GA4 ID                                                    | Once per page, require analytics_storage            |
| SK · Ads start                       | sk_ready, advertising_start equals true, ad_storage and ad_user_data granted                      | SK · Ads base, Google tag, Constant · Ads ID                                                    | Once per page, require ad_storage and ad_user_data  |
| SK · GA4 start (shared)              | sk_ready, analytics_start equals true, analytics_storage granted                                  | SK · GA4 · page_view, GA4 Event, GA4 ID, page_location = Clean · Page URL, page_referrer empty  | Once per page, require analytics_storage            |
| SK · Ads · generate_lead             | generate_lead, form_type equals contact, valid event_id, both Ads permissions granted             | SK · Ads · Saved contact, Google Ads Conversion Tracking, Ads ID and Contact label              | Once per event, require ad_storage and ad_user_data |
| SK · Ads · meeting_request_submitted | meeting_request_submitted, form_type equals meeting, valid event_id, both Ads permissions granted | SK · Ads · Saved meeting, Google Ads Conversion Tracking, Ads ID and Meeting label              | Once per event, require ad_storage and ad_user_data |

Use the Google tag configuration settings send_page_view = false, allow_google_signals = false, allow_ad_personalization_signals = false, page_location = Clean · Page URL and page_referrer = empty string. Disable automatic data collection and URL passthrough. Use Tag Sequencing for the explicit GA4 page view to run SK · GA4 base first, with the base tag once per page. Verify that sk_ready with only advertising_start cannot fire page_view. A later consent change must not generate another page view. The page_view tag is separate from the 12 site events.

The Ads base tag loads on every eligible page. Google says a separate Conversion Linker is unnecessary when the destination Google tag is loaded on every page. If the account requires a standalone linker instead, use **SK · Ads linker**, type Conversion Linker, trigger SK · Ads start, once per page, require ad_storage and ad_user_data, default first-party settings, cross-domain linking and URL passthrough off. Verify a permitted test landing in the isolated browser. Do not duplicate linkers. [Conversion Linker](https://support.google.com/tagmanager/answer/7549390)

For both Ads conversion tags set Transaction ID to DLV · event_id. Require the UUID v4 regex `^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89aAbB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$`. Leave value and currency empty. Do not use the human reference, email or phone as an identifier. Verify one tag per matching receipt and none for the other form. [Transaction IDs](https://support.google.com/google-ads/answer/6386790)

### The twelve GA4 event tags

Use three GA4 Event tags, each once per event with Constant · GA4 ID, additional analytics_storage consent, both analytics checks, denied personalisation and a clean origin. For the two leads use the exact event and form match and UUID condition as for Ads. For the other ten use **SK · GA4 · interactions** with the anchored allowlist in [Phase 3](ads-phase-3.md) and the built-in Event variable as event name.

For all five interaction and receipt triggers, require the corresponding DLV grant counter to equal its Current variable. Do not apply this check to the once-per-page startup or to consent updates. Send page_location = Clean · Page URL, page_referrer = empty string, page_path and the ten event fields from section 2. Only the two receipt tags get event_id. Omit nulls and never map grant counters, consent flags, form values, references, raw errors or queries.

| Website event             | Expected Preview result                                                |
| ------------------------- | ---------------------------------------------------------------------- |
| generate_lead             | One validated contact receipt, form_type contact. Key event.           |
| meeting_request_submitted | One validated meeting receipt, form_type meeting. Key event.           |
| whatsapp_click            | One deliberate click on a direct chat link. Automatic popups excluded. |
| meeting_form_open         | Dialog opens, without a saved lead.                                    |
| contact_form_start        | First input in the contact form.                                       |
| package_select            | A category or package link is selected.                                |
| package_compare           | A comparison link is activated.                                        |
| view_pricing              | The Packages page becomes measurable.                                  |
| view_service              | An individual service page becomes measurable.                         |
| copy_whatsapp_message     | A clipboard write succeeds.                                            |
| enquiry_submission_error  | Missing endpoint, rate limiting or uncertain result.                   |
| enquiry_validation_error  | Invalid input or server rejection.                                     |

A readable receipt must match saved, submissionId and the reference format. A timeout, a button press or the hosted Google confirmation tab cannot prove a conversion. An unchanged retry reuses the original UUID. The browser deduplicates in memory and in session storage. The script deduplicates the CRM row. The Ads transaction ID deduplicates repeat delivery for the same action. A fresh enquiry with a new ID is a different request. No browser event measures the Google-hosted fallback alone.

### Verification before publishing

Use a restricted test origin and separate test destinations. Do not use production leads, real customer data or a live campaign. In GTM Preview connect to that test origin. Use Tag Assistant to inspect Consent Initialization, sk_consent, sk_ready and the event sequence. Connect before granting consent. A blocked container before consent is expected. Check DevTools Network as well as tags fired. Never assume a blocked GTM trigger stops every background request from a previously loaded Google library.

| Choice                    | Expected result                                                                                                                                                                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First visit or reject all | No GTM request, no destination requests, no optional storage. Reject again after navigation to check persistence without an extra prompt.                                                                                              |
| Analytics only            | GTM once, one clean GA4 page view and allowed GA4 events. No Ads or click storage.                                                                                                                                                     |
| Advertising only          | GTM once, Ads base and eligible saved conversions. No GA4 or automatic page views.                                                                                                                                                     |
| Both                      | The two destinations fire independently. One page view and one Ads action for a matching receipt.                                                                                                                                      |
| Change to both            | Only the newly allowed purpose starts. No duplicate page view. If advertising is newly granted, the browser can recover the same-document landing URL from the navigation entry after permission. It never restores a withdrawn click. |
| Withdraw                  | sk_consent reflects denial, the GA4 opt-out is set, revoked data is removed and no further revoked events should fire. Check background traffic, tab changes and navigation. Test a delayed GTM load after withdrawal.                 |

If a revoked destination continues sending requests, keep the production flag unset. A script already downloaded can continue to run and consent updates may themselves cause vendor pings. The site cannot cancel requests already in flight. The Google-hosted fallback has no measurement script. Verify it with a simulated endpoint only. Never test a production conversion by pushing artificial lead events.

In GA4 Admin → Data display → DebugView select the test device. Use Preview debug mode for the test session only. Verify the names, consent state, one page_view, clean paths, no automatic form_submit or form_start and no submitted details. In Ads → Goals → Summary inspect the Status column and diagnostics for each action. Check the conversion ID, distinct labels and transaction ID. Use Tag Assistant for tag debugging, not an artificial production conversion. No real conversions or attribution can be certified from a preview.

A portable GTM import is **blocked**. The draft has no validated export of the required destination tags, and the real destination IDs and labels are missing. No fabricated JSON is included. Once the owner has configured and verified the workspace, export it via Admin → Export Container. Import into a separate disposable workspace using Admin → Import Container. Review the changes, permissions, triggers and identifiers and repeat the consent matrix before considering reuse. Do not overwrite an existing production workspace.

## Owner sequence

1. **Now** create or verify the SK Visual Studio GA4 property and web stream. Record the G- ID. Leave the GitHub variables as checked above.
2. Configure the two manual Ads actions and record the AW- ID and labels.
3. Build the GTM consent template, variables and tags in the unpublished workspace. Verify on an isolated origin before publication.
4. Complete privacy approval, CRM migration testing and production verification separately. Keep the measurement and CRM switches off until the appropriate checks pass.

## Official references

- [Basic consent mode](https://developers.google.com/tag-platform/security/concepts/consent-mode), [consent templates](https://developers.google.com/tag-platform/tag-manager/templates/consent-apis), [sandboxed APIs](https://developers.google.com/tag-platform/tag-manager/templates/api), [GTM consent checks](https://support.google.com/tagmanager/answer/10718549), [data layer](https://developers.google.com/tag-platform/tag-manager/datalayer) and [Google privacy controls](https://developers.google.com/tag-platform/security/guides/privacy).
- [Google tag in GTM](https://support.google.com/tagmanager/answer/9442095), [manual page views](https://developers.google.com/analytics/devguides/collection/ga4/views), [PII safeguards](https://support.google.com/analytics/answer/6366371), [Tag Assistant](https://developers.google.com/tag-platform/security/guides/consent-debugging), [DebugView](https://support.google.com/analytics/answer/7201382) and [container import and export](https://support.google.com/tagmanager/answer/6106997).
- [Ads diagnostics](https://support.google.com/google-ads/answer/1722021) and [GitHub Actions variables](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables).
