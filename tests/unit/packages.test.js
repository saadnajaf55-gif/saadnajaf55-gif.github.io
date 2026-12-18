import { describe, expect, it } from 'vitest';
import {
  categories,
  firstPayment,
  startingPrice,
  defaultCategory,
} from '../../src/data/packages.js';
import { categoryForHash, packageId } from '../../src/lib/package-navigation.js';
import { packageEnquiryHref } from '../../src/lib/package-enquiry.js';

describe('package catalogue', () => {
  it('prefills a package enquiry to the confirmed WhatsApp Business number', () => {
    const category = categories[2];
    const plan = category.plans[3];
    const url = new URL(packageEnquiryHref(category, plan));
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/923144245331');
    expect(url.searchParams.get('text')).toBe(
      "Hi SK Visual Studio! I'm interested in your All-in-One Elite package at $499 per month + VAT, with a one-time setup fee of $1,499 + VAT. I'd like to discuss how this package could help my business.",
    );
  });
  it('lists all plans in ascending order with accurate initial charges', () => {
    expect(categories.map(({ name }) => name)).toEqual([
      'Web Development',
      'Digital Marketing & Social Media',
      'All-in-One',
    ]);
    expect(
      categories.map(({ plans }) =>
        plans.map((plan) => [plan.monthly, plan.setup, firstPayment(plan)]),
      ),
    ).toEqual([
      [
        [99, 249, 348],
        [179, 499, 678],
        [299, 999, 1298],
      ],
      [
        [99, 249, 348],
        [179, 499, 678],
        [299, 999, 1298],
      ],
      [
        [99, 249, 348],
        [169, 499, 668],
        [299, 999, 1298],
        [499, 1499, 1998],
      ],
    ]);
    expect(startingPrice).toEqual({ monthly: 99, setup: 249 });
    for (const category of categories) {
      expect(category.plans.filter((plan) => plan.recommended).map((plan) => plan.name)).toEqual([
        'Premium',
      ]);
      for (const plan of category.plans) {
        expect(plan.highlights.length).toBeGreaterThanOrEqual(6);
        expect(plan.highlights.length).toBeLessThanOrEqual(8);
        expect(plan.highlights.every((id) => plan.features[id])).toBe(true);
      }
      const starter = category.plans[0];
      expect(starter.exclusions).toContain('SEO');
      for (const id of ['seo', 'localSeo', 'aeo', 'geo', 'campaigns'])
        expect(starter.features[id]).toBeFalsy();
    }
  });

  it('replaces inherited allowances and preserves explicit exclusions', () => {
    const [web, social, all] = categories;
    expect(web.plans[2].features).toMatchObject({
      pages: 15,
      updates: 10,
      articles: 2,
      products: 30,
      seo: 'Included',
      aeo: true,
      geo: true,
    });
    expect(social.plans[2].features).toMatchObject({
      platforms: 4,
      posts: 20,
      reels: 8,
      stories: 12,
      campaigns: 3,
      googleAds: true,
    });
    expect(social.plans[1].features).toMatchObject({
      localSeo: true,
      seo: false,
      aeo: false,
      geo: false,
    });
    expect(all.plans[0].features).toMatchObject({ pages: 1, platforms: 1, posts: 4, reels: 0 });
    expect(all.plans[1].features).toMatchObject({
      pages: 3,
      updates: 2,
      seo: 'Basic',
      aeo: false,
      geo: false,
    });
    expect(all.plans[3].features).toMatchObject({
      pages: 15,
      updates: 10,
      posts: 20,
      reels: 8,
      stories: 12,
      articles: 2,
      products: 30,
      campaigns: 3,
      meeting: 60,
    });
  });

  it('recognises category, comparison and individual package deep links', () => {
    expect(defaultCategory).toBe('all-in-one');
    const destinations = categories.map(({ id, plans }) => ({
      id,
      packageIds: plans.map((plan) => packageId(id, plan.name)),
    }));
    expect(categoryForHash('#web-development', destinations)).toBe('web-development');
    expect(categoryForHash('#digital-marketing-comparison', destinations)).toBe(
      'digital-marketing',
    );
    expect(categoryForHash('#faq', destinations)).toBeUndefined();
    for (const { id, packageIds } of destinations) {
      for (const packageId of packageIds)
        expect(categoryForHash(`#${packageId}`, destinations)).toBe(id);
    }
    expect(categoryForHash('#web-development-unknown', destinations)).toBeUndefined();
  });
});
