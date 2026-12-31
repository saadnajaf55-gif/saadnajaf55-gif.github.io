import { describe, expect, it } from 'vitest';
import { services } from '../../src/data/services.js';
import { serviceDetails } from '../../src/data/service-details.js';
import { serviceLocationEntries, marketAvailability } from '../../src/data/service-locations.js';
import {
  publishedLocationPages,
  servicePackageGroups,
  servicePackages,
} from '../../src/lib/service-pages.js';
import { serviceHref, serviceLocationHref } from '../../src/data/navigation.js';
import { locations } from '../../src/data/location';
import { serviceLocationPage, serviceLocations } from '../../src/lib/service-markets';
import { packageId } from '../../src/lib/package-navigation.js';

describe('service publication', () => {
  it('lists all matching subscriptions once, in catalogue order', () => {
    const web = ['web-development-starter', 'web-development-essential', 'web-development-premium'];
    const social = [
      'digital-marketing-starter',
      'digital-marketing-essential',
      'digital-marketing-premium',
    ];
    const bundle = [
      'all-in-one-starter',
      'all-in-one-essential',
      'all-in-one-premium',
      'all-in-one-elite',
    ];
    const ids = (service) =>
      servicePackages(service).map(({ category, plan }) => packageId(category.id, plan.name));
    expect(ids()).toEqual([...web, ...social, ...bundle]);
    expect(ids('branding-design')).toEqual([...social, ...bundle.slice(1)]);
    expect(ids('social-media-video')).toEqual([...social, ...bundle]);
    expect(ids('websites-online-shops')).toEqual([...web, ...bundle]);
    expect(ids('paid-advertising')).toEqual([...social.slice(1), ...bundle.slice(2)]);
    expect(ids('local-marketing')).toEqual([
      ...web.slice(1),
      ...social.slice(1),
      ...bundle.slice(1),
    ]);
    expect(ids('seo-ai-search')).toEqual([...web.slice(1), ...bundle.slice(1)]);
  });
  it('groups the matching packages by category without losing or reordering any', () => {
    for (const id of [undefined, ...services.map(({ id }) => id)]) {
      const groups = servicePackageGroups(id);
      expect(groups.every(({ plans }) => plans.length > 0)).toBe(true);
      expect(
        groups.flatMap(({ category, plans }) => plans.map((plan) => ({ category, plan }))),
      ).toEqual(servicePackages(id));
    }
    expect(servicePackageGroups().map(({ plans }) => plans.length)).toEqual([3, 3, 4]);
    expect(servicePackageGroups('seo-ai-search').map(({ category }) => category.name)).toEqual([
      'Web Development',
      'All-in-One',
    ]);
  });

  it('has details and applicable package prices for every service', () => {
    expect(Object.keys(serviceDetails).sort()).toEqual(services.map(({ id }) => id).sort());
    for (const { id } of services) {
      expect(serviceHref(id)).toBe(`/services/${id}/`);
      expect(servicePackages(id).length).toBeGreaterThan(0);
    }
    expect(servicePackages('paid-advertising')[0].plan.monthly).toBe(179);
    expect(servicePackages('seo-ai-search')[0].plan.monthly).toBe(179);
  });

  it('publishes only explicitly approved, substantive combinations in marketed countries', () => {
    const published = publishedLocationPages(serviceLocationEntries);
    expect(published).toHaveLength(28);
    expect(
      new Set(published.map((entry) => serviceLocationHref(entry.service, entry.location))).size,
    ).toBe(28);
    for (const [location, market] of [
      ['london', 'uk'],
      ['new-york', 'usa'],
      ['toronto', 'canada'],
      ['sydney', 'australia'],
    ]) {
      const city = published.filter((entry) => entry.location === location);
      expect(city.map(({ service }) => service).sort()).toEqual(
        services.map(({ id }) => id).sort(),
      );
      expect(city.every((entry) => entry.market === market)).toBe(true);
    }
    expect(
      published.some(
        ({ service, location }) => service === 'branding-design' && location === 'new-york',
      ),
    ).toBe(true);
    expect(Object.keys(marketAvailability)).toEqual([
      'usa',
      'uk',
      'canada',
      'australia',
      'pakistan',
    ]);
    const sample = published[0];
    expect(publishedLocationPages([{ ...sample, published: false }])).toEqual([]);
    expect(() => publishedLocationPages([sample, sample])).toThrow(/duplicate/i);
    expect(() => publishedLocationPages([{ ...sample, context: '' }])).toThrow(/content/i);
    expect(() => publishedLocationPages([{ ...sample, context: 'Local services.' }])).toThrow(
      /content/i,
    );
    expect(() => publishedLocationPages([{ ...sample, market: 'unknown' }])).toThrow(/market/i);
  });

  it('keeps Bournemouth in the UK catalogue and serves the reviewed SEO page at its existing URL', () => {
    const page = serviceLocationPage('/services/seo-ai-search/bournemouth/');
    expect(page?.market.slug).toBe('uk');
    expect(page?.entry.title).toMatch(/^SEO Bournemouth/);
    expect(page?.entry.context).toContain('Bournemouth Pier');
    expect(publishedLocationPages()).toContainEqual(page?.entry);
  });

  it('uses the reviewed AI SEO page for Perth with a local source and practical search questions', () => {
    const entry = serviceLocationPage('/services/seo-ai-search/perth/')?.entry;
    expect(entry).toMatchObject({
      market: 'australia',
      title: 'AI SEO Perth | AEO & GEO Services | SK Visual Studio',
      headline: 'AI SEO Services for Perth Businesses',
      description: expect.stringContaining('delivered remotely'),
      source: { href: 'https://www.perth.wa.gov.au/businesses/small-business-advice' },
    });
    expect(entry?.context).toContain('City of Perth');
    expect(entry?.priorities.join(' ')).toContain('Search Console');
    expect(entry?.faqs.map(({ question }) => question)).toContain(
      'How is AI SEO performance measured?',
    );
    expect(publishedLocationPages()).toContainEqual(entry);
  });

  it('covers every service in every supported country, city and region with unique local content', () => {
    const expected = locations.flatMap((market) =>
      [market, ...market.cities, ...(market.regions ?? [])].flatMap((area) =>
        services.map(({ id }) => serviceLocationHref(id, area.slug)),
      ),
    );
    expect(
      serviceLocations
        .map(({ entry }) => serviceLocationHref(entry.service, entry.location))
        .sort(),
    ).toEqual(expected.sort());
    const perth = serviceLocations.find(
      ({ entry }) => entry.service === 'branding-design' && entry.location === 'perth',
    );
    expect(perth?.entry.context).toContain('call-out fee');
    expect(perth?.entry.headline).toContain('Perth');
    const distinct = new Set(serviceLocations.map(({ entry }) => entry.context));
    expect(distinct.size).toBe(expected.length);
    for (const approved of publishedLocationPages()) {
      expect(
        serviceLocations.find(
          ({ entry }) => entry.service === approved.service && entry.location === approved.location,
        )?.entry,
      ).toEqual(approved);
    }
  });
});
