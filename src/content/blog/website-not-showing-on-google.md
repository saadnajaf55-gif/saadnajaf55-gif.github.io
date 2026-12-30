---
title: 'Why is my website not showing up on Google?'
seoTitle: 'Why is my website not showing on Google?'
description: 'Find out why your website isn’t showing on Google. Use one quick search to see if it’s missing or ranking low, then follow the right steps to fix it.'
summary: 'Search Google for site: followed by your web address. If nothing appears, Google may not have added your site yet: it may be new, blocked by a noindex tag or robots.txt, or hard to reach. Check it in Search Console and request indexing. If your pages do appear, Google has your site but ranks it low for the words you tried, so work on clear service pages, titles, links and reviews.'
slug: website-not-showing-on-google
pubDate: '2026-12-31'
author: SK Visual Studio
category: SEO & AI Search
tags: [Google Search, Search Console, Indexing]
featuredImage: '../../assets/blog/website-not-showing-on-google-hero.webp'
imageAlt: 'The Google homepage with an empty search box fills a screen.'
faqs:
  - question: 'How long does it take for a new website to show up on Google?'
    answer: 'Google says it typically takes from a day or two to a few weeks. Submit your sitemap in Search Console, then wait at least a week before you assume something is wrong. No one can guarantee a date.'
  - question: 'Can I pay Google to add my website to its search results?'
    answer: 'No. Google doesn’t charge to include websites in its normal results, and paying for ads doesn’t improve your unpaid ranking. Ads appear separately and are labelled as sponsored.'
  - question: 'Why does my website show when I search my business name but not my service?'
    answer: 'Google has your site, but other pages seem more useful for that service. Many more businesses compete for a service than for your name. Create a clear page for each main service, say where you work, and earn genuine links and reviews.'
draft: false
---

You search for your business on Google and your website isn't there. It's worrying, but there are only two likely explanations. Either Google doesn't have your site, or it has your site and shows other pages first.

These problems have different fixes, so find out which one you have before you change anything.

## Is your website missing, or just ranking low?

Go to Google and search for **site:** followed by your web address, with no space. For example: **site:yourwebsite.com**

![A decision chart. If a site: search shows nothing, check the site’s age, noindex, robots.txt, public access and Search Console. If pages appear, improve service pages, titles, answers, links and reviews.](../../assets/blog/website-not-showing-on-google-graphic.webp)

- **Nothing appears.** Google may not have your site in its index, which is the huge list of pages it can show. Start with the next section.
- **Your pages appear.** Google has your site. Go to [why your site ranks low](#why-does-my-site-appear-but-rank-low).

You can check a single page the same way by adding its full address after **site:**. Google says this search [doesn't always show every page it has](https://developers.google.com/search/docs/fundamentals/get-on-google), so confirm the answer in Search Console.

## How do you check in Search Console?

Google Search Console is free and gives you a more reliable answer. If you haven't used it, follow our [Search Console setup guide](/blog/google-search-console-setup/) first.

1. Paste the address of your homepage into the inspection bar at the top.
2. Read the result. It will say either "URL is on Google" or "URL is not on Google".
3. If it isn't on Google, open the page indexing details to see the reason.
4. Click **Test live URL** to check the page as it is today.

Even "URL is on Google" means the page [can appear, not that it definitely will](https://support.google.com/webmasters/answer/9012289).

## Why is my website missing from Google?

Work through these five checks in order. The first two are quick.

### 1. Is the site new?

Google needs time to find a new site, read it and add it. It says this typically takes [from a day or two to a few weeks](https://support.google.com/webmasters/answer/7474347). If you launched last weekend, the answer may simply be to wait.

You can help by submitting your sitemap in Search Console and linking to your site from places you already control, such as your Google Business Profile and social media pages.

### 2. Is a "noindex" setting switched on?

A noindex tag tells Google to keep a page out of its results. Developers often use it while they build a site, then forget to remove it.

Look for a setting with a name like one of these:

- "Discourage search engines from indexing this site"
- "Hide this page from search results"
- "Password protected" or "Coming soon" mode

Search Console will show the reason as "URL marked 'noindex'". Switch the setting off, then [ask Google to look at the page again](https://support.google.com/webmasters/answer/7440203).

### 3. Is robots.txt blocking Google?

Robots.txt is a small file that tells search engines which parts of a site they can visit. Add /robots.txt to the end of your web address to see yours.

These two lines together block the whole site:

- User-agent: \*
- Disallow: /

If you see them, ask whoever looks after your website to change the file. Don't guess, because some blocked areas, such as the basket or admin pages, may be blocked on purpose.

### 4. Can Google open the page?

Open your website in a private or incognito window, where you aren't signed in. If you see a login page, an error or a blank screen, Google may see the same.

Then check these:

- **Old addresses.** If you've changed your domain, do the old links lead to the new site?
- **Redirect loops.** Does the page keep reloading or send you in circles?
- **Text inside pictures.** If your services only appear in an image, Google may not understand them. Write them as normal text too.

### 5. Has Google seen the page and left it out?

Search Console may say one of these:

- **"Discovered – currently not indexed"** means Google knows about the page but hasn't visited it yet.
- **"Crawled – currently not indexed"** means Google has visited the page but hasn't added it.
- **"Duplicate"** means Google has chosen another page with very similar content.

None of these is always a fault. Google says you [shouldn't expect every address on your site to be indexed](https://support.google.com/webmasters/answer/7440203). Worry about it only when an important page is left out.

If that happens, make the page more useful. Ten area pages with the same words and a different town name don't help anyone. One detailed page with real prices, photos and answers is better.

## How do you ask Google to add your page?

Once you've fixed the problem:

1. Inspect the page in Search Console and run the live test again.
2. Click **Request indexing**.
3. Submit your sitemap if you've changed many pages.
4. Wait. Google says it can take [a few days to a few weeks](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

Asking again and again doesn't make it faster. A request isn't a promise either, so be careful with anyone who guarantees that your site will be indexed or ranked first.

## Why does my site appear but rank low?

If the **site:** search shows your pages, Google has you. You just aren't near the top for the words you tried. Check these next:

- **Your search words.** Ranking for your name is much easier than ranking for "plumber". Our [keyword research guide](/blog/keyword-research-small-business/) helps you find the words customers use.
- **Your pages.** Each main service needs its own page. If all your services share one short list, there isn't much for Google to match.
- **Your titles.** "Home" tells people nothing. See how to write [page titles and descriptions](/blog/page-titles-meta-descriptions/).
- **Your content.** Say what you do, where you do it, what it costs and what happens next. Our guide to [homepage writing](/blog/what-to-write-on-homepage/) has an outline you can copy.
- **Your reputation.** Genuine links from suppliers, local groups and news sites help Google find and trust you.

Don't judge your position from your own phone alone. Results change with location and other factors. The Performance report in Search Console shows your average position across real searches.

## What if you're missing from Google Maps?

![A florist takes notes while speaking to a customer on the phone.](../../assets/blog/website-not-showing-on-google-photo.webp)

That's a different problem. The map results use your Google Business Profile, not just your website. You can have a perfect website and still be missing from the map if you haven't created or verified your profile.

Start with our [Google Business Profile setup guide](/blog/google-business-profile-setup-guide/), then use the [local SEO checklist](/blog/local-seo-checklist/) to check your details match everywhere.

## What if your site suddenly disappeared?

If your site was on Google last month and has now gone, look for something that changed:

- Did you launch a new design or move to a new platform?
- Has your domain or hosting expired?
- Has someone switched on a maintenance or privacy setting?
- Does Search Console show a message under **Manual actions** or **Security issues**?

Fix the cause before you request indexing. If Search Console mentions hacked content, contact your hosting company or developer straight away.

## What should you do next?

Do the **site:** search now. It takes a few seconds and tells you which half of this guide you need. Then set up Search Console, even if everything looks fine, so you'll find out about problems early.

If you'd like someone to find the cause and fix it, see our [SEO and AI search service](/services/seo-ai-search/) and what's included in our [packages](/packages/).

_Photos: Sarah Blocksidge and Amina Filkins on Pexels._
