---
title: 'Google Analytics 4 for small businesses: the basics'
seoTitle: 'Google Analytics 4 basics for small businesses'
description: 'How to set up Google Analytics 4 on a small business website, mark enquiries as key events and read three useful reports each month.'
summary: 'To set up Google Analytics 4, create a property and a web data stream, add your measurement ID to your website and check the Realtime report. Next, mark the actions that matter, such as a sent contact form or a completed booking, as key events. Then read three reports each month: Traffic acquisition, Landing page, and Pages and screens. They show where visitors come from and which pages lead to enquiries.'
slug: google-analytics-4-small-business
pubDate: '2026-12-22'
author: SK Visual Studio
category: SEO & AI Search
tags: [Google Analytics, Website analytics, SEO]
featuredImage: '../../assets/blog/google-analytics-4-small-business-hero.webp'
imageAlt: 'A shop owner works on a laptop at a desk in front of shelves of leather bags.'
faqs:
  - question: 'How long does Google Analytics take to show data?'
    answer: 'Google says data collection may take up to 30 minutes to begin after you add the tag. Check the Realtime report first. Standard reports take longer to fill, and a newly marked key event can take up to 24 hours to appear in them.'
  - question: 'What is the difference between a key event and a conversion?'
    answer: 'A key event is an action in Google Analytics that you have marked as important to your business. A conversion belongs to Google Ads. You can create a Google Ads conversion from an Analytics key event, but they are not the same thing.'
  - question: 'Do I need Google Analytics if I already use Search Console?'
    answer: 'They answer different questions. Search Console shows how people find you in Google Search. Analytics shows what visitors from every source do once they reach your website. You can link the two.'
draft: false
---

Google Analytics 4, or GA4, can answer two questions that matter to a small business: where do your website visitors come from, and which pages turn them into enquiries? It also contains dozens of reports you can safely ignore.

This guide covers the setup, the few actions worth tracking and the three reports to read each month. The steps come from Google's Analytics help pages, checked in December 2026. Google moves its menus from time to time, so a label may look slightly different when you follow along.

![Google Analytics 4 in three steps: install the Google tag, mark your key events such as a sent contact form, and read three reports each month: Traffic acquisition, Landing page, and Pages and screens.](../../assets/blog/google-analytics-4-small-business-graphic.webp)

## How do you set up Google Analytics 4?

Use a Google account that belongs to the business, not to a freelancer or a member of staff who may leave. Then follow Google's [setup steps](https://support.google.com/analytics/answer/9304153):

1. **Create an account and a property.** Go to analytics.google.com and follow the prompts. Set the reporting time zone and currency to match your business.
2. **Add a web data stream.** In **Admin**, open **Data streams**, choose **Web**, then enter your website address and a name. Leave enhanced measurement on.
3. **Copy your measurement ID.** It starts with "G-" and appears in the stream details.
4. **Add it to your website.** Shopify, Wix, Squarespace, WooCommerce and several other platforms have a field for the ID. On other sites, you or your developer can paste the Google tag into the code of every page.
5. **Check that it works.** Visit your own website, then open **Reports > Realtime**. Your visit should appear. Google says data collection can take up to 30 minutes to begin.

Add the tag only once. If a plugin and your theme both load it, your visits may be counted twice.

## What does GA4 track without extra work?

With [enhanced measurement](https://support.google.com/analytics/answer/9216061) on, GA4 records several actions for you:

- page views
- scrolls to 90% of the way down a page
- clicks on links that lead to another website
- searches on your own site
- plays of embedded YouTube videos
- file downloads
- forms started and submitted

That is plenty of data, but GA4 does not know which of those actions matter to you. That is the next step.

## Which actions should you mark as key events?

Google describes a [key event](https://support.google.com/analytics/answer/9267568) as an action that is particularly important to the success of your business. For most small businesses, that means:

- a contact or quote form sent
- a booking or order completed
- a tap on your WhatsApp or phone link

Keep the list short. If everything is a key event, the number tells you nothing.

### How do you track a contact form?

The simplest reliable method is a thank-you page. Set your form to send people to a page such as /thank-you/ after they submit it. Then [create an event](https://support.google.com/analytics/answer/12844695) for visits to that page:

1. Go to **Admin**, then **Events** under **Data display**.
2. Select **Create event** and give it a clear name, such as contact_form_sent.
3. Turn on **Mark as key event**.
4. Choose **Create without code**, select **page_view** and enter the address of your thank-you page.
5. Save it, then send yourself a test enquiry.

If an event already appears in your list, such as a purchase, you can select the star next to it instead. Marking an event only affects reports from that point on, so set this up early.

### What about WhatsApp and phone links?

A WhatsApp link usually leads to another website, so it should be recorded as an outbound click. That click event also includes every other external link on your site, so do not mark it as a key event as it stands. Google's help page does not say that taps on phone number links are recorded automatically.

Ask your developer to set up a separate event for each one, usually with Google Tag Manager. Remember that a tap shows interest, not a completed conversation. Our guide to [tracking results from ads](/blog/track-ad-conversions/) explains how to count the chats and calls that become customers.

## Which three reports should you read each month?

![A man writes notes beside an open laptop and a coffee at a café table.](../../assets/blog/google-analytics-4-small-business-photo.webp)

Compare the last full month with the month before. For seasonal businesses, compare it with the same month last year once you have the data.

### 1. Traffic acquisition: where do visitors come from?

Open **Reports > Acquisition > [Traffic acquisition](https://support.google.com/analytics/answer/12923437)**. It groups visits by channel, such as organic search, paid search, social and direct. Look at the key events column as well as sessions. A channel that sends 40 visitors and five enquiries is worth more than one that sends 400 visitors and none.

### 2. Landing page: where do visits start?

Open **Reports > Engagement > [Landing page](https://support.google.com/analytics/answer/12931766)**. It shows the first page people see. If a page brings in plenty of visitors but no key events, check that it answers their question and has a clear next step. Our guide to [service pages that get enquiries](/blog/write-service-page-that-gets-enquiries/) can help.

### 3. Pages and screens: what do people look at?

Open **Reports > Engagement > [Pages and screens](https://support.google.com/analytics/answer/12926732)**. It counts every page viewed, not only the first. Check whether people reach your prices, services and contact pages. If they rarely do, make those links easier to find.

After each review, write down one thing to change. One improvement a month is more useful than a long report nobody acts on.

## Should you link Search Console?

Yes, if you have it. [Linking Search Console](https://support.google.com/analytics/answer/10737381) adds reports on the Google searches that bring people to your site. You need the Editor role in Analytics, and you must be a verified owner in Search Console. The new reports are unpublished at first, so look for them under **Library**.

If you have not set it up yet, start with our [Google Search Console guide](/blog/google-search-console-setup/).

## What about privacy and cookie consent?

GA4 uses cookies, and privacy rules differ from country to country. In some places, including the EU, you generally need a visitor's consent before setting analytics cookies. Check the rules where your customers live, and take legal advice if you are unsure.

Three habits help:

- **Say so in your privacy policy.** Explain that you use Google Analytics and why.
- **Use a consent banner where it is required.** Google's [consent mode](https://support.google.com/analytics/answer/9976101) lets your banner tell Google tags what each visitor chose.
- **Never send personal details to Analytics.** Google [prohibits sending information](https://support.google.com/analytics/answer/6366371) that identifies a person, such as an email address. Check that your forms do not add names or emails to the page address.

Visitors who decline cookies may be missing from your reports or only estimated. Treat the figures as a guide to trends, not an exact count.

## What should you do next?

Set up your property this week, create one key event for your main enquiry form and send a test. Then add a 20-minute review to your calendar each month, alongside your other [website maintenance checks](/blog/website-maintenance-checklist/).

If you would like help getting found and turning visits into enquiries, see our [SEO and AI search services](/services/seo-ai-search/) or compare our [packages](/packages/).

_Photos: cottonbro studio and Ono Kosuki on Pexels._
